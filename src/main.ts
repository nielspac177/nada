// Ties everything together: read the controls, advance the rules at a fixed
// rate, then draw.

import { FIND_BY_ID } from './sim/finds';
import { createFinds } from './render/finds';
import * as THREE from 'three/webgpu';
import './style.css';
import { startLanguage, tr } from './i18n';
import { openReadings, RAPTURE_SECONDS, NIGHT2_FIGHT, ASKS, FILM_SECONDS, canDodge, canSweep, NIGHT2_SECONDS, decodeSave, endFilm, holdFilm, encodeSave, idleInput, newGame, restore, snapshot, step, type Ev, type Game } from './sim/game';
import { REMOTE, readBook, signBook } from './book';
import { isFloor } from './sim/dungeon';
import { QUOTES } from './sim/quotes';
import { createStage, type MoodName, type Stage } from './render/stage';
import { buildWorld, type World } from './render/world';
import { lookFor } from './render/looks';
import { createActors } from './render/actors';
import { createHud } from './hud';
import { createSound } from './audio';
import { createControls } from './input';

const TICK = 1 / 60;
const canvas = document.getElementById('game') as HTMLCanvasElement;
const hud = createHud();

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Save codes and the book: ordinary page buttons, outside the game loop. */
function wireTitle(g: Game, saveKey: string) {
  const note = byId('code-note');
  byId('copy-code').addEventListener('click', async () => {
    const code = encodeSave(snapshot(g));
    try { await navigator.clipboard.writeText(code); note.textContent = 'Save code copied. Paste it into this game on another device.'; }
    catch { prompt(tr('Copy this save code:'), code); }
  });
  byId('enter-code').addEventListener('click', () => {
    const code = prompt(tr('Paste a save code:'));
    if (!code) return;
    const data = decodeSave(code);
    // Tried on a throwaway game first, so a bad code changes nothing.
    if (data === null || !restore(newGame(1), data)) { note.textContent = 'That is not a valid save code.'; return; }
    try { localStorage.setItem(saveKey, JSON.stringify(data)); location.reload(); }
    catch { note.textContent = 'This browser would not store the save.'; }
  });

  const book = byId('book'), list = byId('book-list'), bookNote = byId('book-note');
  byId('open-book').addEventListener('click', async () => {
    book.classList.remove('gone');
    list.replaceChildren();
    bookNote.textContent = 'Reading…';
    const { entries, shared } = await readBook();
    bookNote.textContent = entries.length === 0 ? 'No one has signed yet.'
      : shared ? 'Those who reached the end, most recent first.' : 'Kept on this device only, most recent first.';
    for (const e of entries) {
      const row = document.createElement('li'), name = document.createElement('span'), day = document.createElement('time');
      name.textContent = e.name; day.textContent = e.date;
      row.append(name, day);
      list.append(row);
    }
  });
  byId('close-book').addEventListener('click', () => book.classList.add('gone'));

  const form = byId<HTMLFormElement>('sign'), signNote = byId('sign-note');
  signNote.textContent = REMOTE.url ? 'The name is sent to a shared list that anyone can read.' : 'The name stays on this device.';
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const result = await signBook(byId<HTMLInputElement>('sign-name').value);
    if (result === 'written') form.classList.add('done');
    signNote.textContent = result === 'written' ? 'Written.'
      : result === 'invalid' ? 'Use letters and spaces only, up to 24.' : 'The name could not be saved. Try again.';
  });
}

async function main() {
  startLanguage();
  let stage: Stage;
  try {
    stage = await createStage(canvas);
  } catch (err) {
    console.error(err);
    hud.fail('This browser could not start the 3D renderer.');
    return;
  }
  const sound = createSound();
  const controls = createControls(canvas);
  const actors = createActors(stage.scene);
  const finds = createFinds(stage.scene);

  const seedParam = new URLSearchParams(location.search).get('seed');
  const g: Game = newGame(seedParam ? Number(seedParam) : Date.now() % 1e9);
  // Progress is kept in this browser only.
  const SAVE_KEY = 'nada-save-v1';
  // Written whenever what is kept has changed, and again when the page is hidden or left.
  let lastSaved = '';
  let leaving = false;
  const save = () => {
    if (leaving || g.night2.active) return; // the second night is not a place to come back to
    const now = JSON.stringify(snapshot(g));
    if (now === lastSaved) return;
    try { localStorage.setItem(SAVE_KEY, now); lastSaved = now; } catch { /* private mode: play without saving */ }
  };
  try {
    const stored = localStorage.getItem(SAVE_KEY);
    // A damaged save is refused whole and the game starts fresh.
    if (stored && !restore(g, JSON.parse(stored))) localStorage.removeItem(SAVE_KEY);
  } catch { /* unreadable storage: play without it */ }
  setInterval(() => { if (started) save(); }, 3000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && started) save(); });
  window.addEventListener('pagehide', () => { if (started) save(); });
  // Starting again forgets the saved game. Nothing may write it back while the page reloads.
  const startAgain = () => { leaving = true; try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to clear */ } location.reload(); };
  hud.setResume(g.cleared, startAgain);
  document.getElementById('end-again')?.addEventListener('click', startAgain);
  wireTitle(g, SAVE_KEY);
  const DWELLING = ['', 'The First Dwelling', 'The Second Dwelling', 'The Third Dwelling', 'The Fourth Dwelling', 'The Fifth Dwelling', 'The Sixth Dwelling', ''];
  let world: World = buildWorld(g.level, 1, lookFor(g.level.kind, g.depth), g.cleared);
  stage.scene.add(world.group);
  // He is not in the mirrors until the seventh dwelling (see render/mirror.ts).
  const setMirrors = () => world.mirrors?.leaveOut(g.depth < 7 ? actors.friar.group : null, stage.light);
  setMirrors();
  stage.setMood('carmel', 0, true);

  // At home it is always a clear night, early, deep or late. Sunrise belongs to the end of the dark nights.
  const HOURS: MoodName[] = ['carmel', 'blue', 'late'];
  let filmNow: string | null = null;
  let calmFor = 99, pendingInteract = false, pendingLayDown = false;
  let started = false, acc = 0, last = performance.now(), visionWas = false, camDist = 7.5;
  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), want = new THREE.Vector3();
  const projected = new THREE.Vector3();
  let firstFrame = true;

  hud.onBegin(() => {
    started = true; sound.start(document.getElementById('film') as HTMLVideoElement);
    // A finished game opens on its ending, with the mouse left free for the form.
    if (g.ended) { hud.ending(g); return; }
    controls.lock();
    if (g.night.active) { hud.setNight(true); sound.setNight(true); }
    hud.toast(g.zone === 'carmel' ? 'The Carmel, at dusk. The gate is under the bell, to the north.' : `${DWELLING[g.depth]}, in the night.`, 7);
  });
  let retro = false;
  window.addEventListener('keydown', (e) => { if (e.code === 'KeyP') { retro = !retro; stage.setRetro(retro); } });

  const rebuildWorld = () => {
    world.dispose();
    world = buildWorld(g.level, g.zone === 'carmel' ? 1 : Math.floor(g.dwelling.spots.narrowGate.x * 31 + g.dwelling.spots.narrowGate.z), lookFor(g.level.kind, g.depth), g.cleared);
    stage.scene.add(world.group);
    setMirrors();
    firstFrame = true;
  };

  // A kill holds the world for a moment; a heavy blow shakes the view a little. Kept small on purpose.
  let hitStop = 0, shake = 0, cannonT = 6, crystalSeen = 1, quietSeen = 0, logSeen = 0, beastT = 5, dreadSeen = 0, glimpseSeen = 0;
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // The sunrise that ends a night: the sky goes from dawn to morning and the light swells and settles.
  const SUNRISE = 40;
  let sunriseT = 0, passedGate = false;
  const tDodge = document.getElementById('t-dodge') as HTMLButtonElement, tSweep = document.getElementById('t-sweep') as HTMLButtonElement;
  const handle = (ev: Ev) => {
    switch (ev.type) {
      case 'zone':
        rebuildWorld();
        // Coming home through the narrow gate: the line about the gate stays up, the place name would wipe it.
        if (passedGate) passedGate = false;
        else if (g.seventh.t <= 0) hud.toast(g.zone === 'carmel' ? 'The Carmel.' : `${DWELLING[g.depth]}${g.night.active ? ', in the night.' : '.'}`);
        if (g.zone === 'carmel') save();
        break;
      case 'swing': sound.swing(); break;
      case 'finisher': case 'sweep': sound.swing(true); shake = Math.max(shake, 0.12); break;
      case 'dodge': case 'windup': sound.step(); break;
      case 'tell': sound.tell(); break;
      case 'name': sound.name(); shake = Math.max(shake, 0.1); break;
      case 'slam': sound.slam(); shake = Math.max(shake, 0.2); break;
      case 'help':
        sound.help(); hud.say(QUOTES.angels, 9);
        break;
      case 'word': sound.word(); break;
      case 'hit': {
        sound.hit();
        if (ev.killed) { hitStop = 0.05; shake = Math.max(shake, 0.08); }
        if (g.night.active || ev.amount <= 0) break; // in the night the numbers are gone
        projected.set(ev.x, 1.6, ev.z).project(stage.camera);
        hud.number((projected.x * 0.5 + 0.5) * innerWidth, (-projected.y * 0.5 + 0.5) * innerHeight, String(ev.amount));
        break;
      }
      case 'hurt': if (ev.amount > 0) { sound.hurt(); hud.flash(); shake = Math.max(shake, 0.18); } break;
      case 'death': hud.toast('You wake in your cell.', 5); break;
      case 'pickup': hud.toast(`${ev.relic.name}: ${ev.relic.cords === 1 ? 'one cord' : ev.relic.cords + ' cords'} tied.`); break;
      case 'full': hud.toast('Your hands are full.'); break;
      case 'laydown': hud.toast('You laid it down.'); break;
      case 'bell': sound.bell(); hud.toast('A bell rings. Your brother is calling from his cell.', 6); break;
      case 'tend': hud.toast('You sat with him a while.', 5); save(); break;
      case 'cleared':
        if (g.cleared === 1) setTimeout(() => hud.toast('You are steadier on your feet. Shift, or the Step button, side-steps a blow.', 9), 9000);
        if (g.cleared === 2) setTimeout(() => hud.toast('You have learned to plant your feet. F, or the Sweep button, swings the staff all the way round.', 9), 9000);
        hud.toast(`You pass through the narrow gate. ${DWELLING[g.cleared + 1]} lies beyond the wall.`, 8);
        passedGate = true;
        sound.bell(); save();
        if (g.cleared === 5) {
          hud.say(QUOTES.dawn, 12);
          setTimeout(() => hud.toast('At home they are saying that your prayer is a show. Someone has put out the candles by your brother\'s bed.', 12), 9000);
        }
        break;
      case 'call': sound.bell(true); break;
      case 'gateWaits': sound.bell(); break;
      case 'work': hud.toast(`A good work. The count stands at ${g.works}.`, 3); break;
      case 'countGiven': hud.toast('You gave the count away. The game counts no more.', 7); save(); break;
      case 'pray': sound.bell(true); break;
      case 'draw': hud.toast('You draw the water up by hand. It is heavy.', 5); break;
      case 'water': hud.toast('The garden drinks.', 4); save(); break;
      case 'rest': hud.toast('You sleep a little.', 4); break;
      case 'gateShut': hud.say(QUOTES.gate, 9); break;
      case 'night':
        sound.setNight(true); hud.setNight(true); hud.say(null);
        hud.toast('Night has fallen. A bell rings far behind you.', 7);
        sound.bell(true);
        break;
      case 'dawn':
        rebuildWorld(); // the court now shows the trace of the third dwelling
        hud.setNight(false); sound.setNight(false); sound.bell();
        sunriseT = SUNRISE; hud.sunrise();
        hud.toast('Dawn. The night has passed. The fourth dwelling lies beyond the wall.', 9);
        save();
        break;
      case 'finished': hud.ending(g); document.exitPointerLock?.(); save(); break;
      case 'night2':
        sound.setNight(true); hud.setNight(true); hud.say(null);
        hud.toast('Night again, and deeper. They are all round you.', 7);
        break;
      case 'held':
        hud.setHeld(true);
        hud.say(QUOTES.fire, 30);
        break;
      case 'fail':
        hud.toast(ev.what === 'word' ? 'The Word will not come.' : ev.what === 'staff' ? 'The staff passes through them.'
          : ev.what === 'step' ? 'Your feet are slow.' : 'You cannot move.', 6);
        break;
      case 'thought':
        projected.set(ev.x, 2.1, ev.z).project(stage.camera);
        if (projected.z < 1) hud.whisper((projected.x * 0.5 + 0.5) * innerWidth, (-projected.y * 0.5 + 0.5) * innerHeight, ev.text);
        break;
      case 'find': {
        const f = FIND_BY_ID.get(ev.id);
        if (f) { sound.bell(true); hud.say(f, 18); save(); }
        break;
      }
      case 'candle': sound.step(); hud.toast('The candle takes.', 4); break;
      case 'elder': sound.tell(); hud.toast('Something old has its nest in this room.', 6); break;
      case 'dusk': sound.bell(true); hud.toast('The light is going. They are coming in from outside.', 7); break;
      case 'duskEnd': sound.bell(); hud.toast('A bell. The dusk lifts, and the gate shows again.', 7); break;
      case 'watch': sound.bell(true); hud.toast('A small flame, low to the ground. It is moving off.', 8); break;
      case 'flameHid': hud.toast('The flame has gone in. It will not be followed by someone still arguing.', 6); break;
      case 'flameHome': sound.bell(true); hud.toast('The flame has stopped at a doorway.', 6); break;
      case 'trust': hud.toast('You let the staff fall. You stop fighting.', 8); break;
      case 'darkFalls': sound.tell(); hud.say(null); hud.toast('The dark has come back.', 6); break;
      case 'darkLifts': sound.bell(true); hud.toast('It has passed.', 5); break;
      case 'fall': hud.flash(); hud.toast('You fall. You come to where the night began.', 7); break;
      case 'morning':
        hud.setRapture(false); hud.setNight(false); hud.setHeld(false); sound.setNight(false); sound.bell();
        sunriseT = SUNRISE; hud.sunrise();
        hud.say(null);
        hud.toast('Morning in the Carmel. The bell is ringing, and your brother is awake.', 10);
        save();
        break;
      case 'mirror': hud.say(g.depth <= 2 ? QUOTES.mirrorMist : g.depth < 6 ? QUOTES.mirrorClear : QUOTES.mirrorImage, 14); break;
      case 'quiet': sound.bell(true); hud.say(QUOTES.quiet, 12); break;
      case 'served': hud.toast(ASKS[(g.fifth.served - 1) % ASKS.length].after, 6); save(); break;
      case 'vision': hud.setVision(true); hud.say(null); break;
      case 'seventh':
        hud.setNight(false); hud.setHeld(false); sound.setNight(true); hud.say(null); hud.setRapture(true);
        save();
        break;
      case 'rapture': hud.say(null); hud.setRapture(true); save(); break;
      case 'raptureEnd': hud.setRapture(false); hud.toast('You are standing where you were. Your hands are cold.', 8); break;
      case 'light': hud.say(null); break;
      case 'read': hud.say(null); save(); break;
      case 'guide':
        if ((ev.what === 'appear' || ev.what === 'returned') && g.guide.active) {
          sound.bell(true);
          hud.say(QUOTES[g.guide.active.counsel], 12);
        } else if (ev.what === 'silenced') {
          hud.say(null);
          hud.toast('The friar who walked with you has fallen silent.', 7);
        } else hud.say(null);
        break;
    }
  };

  const frame = () => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    if (started) {
      // The held moment after a kill: the world waits, the picture does not.
      if (hitStop > 0) hitStop -= dt; else acc += dt;
      // A press is kept until a tick has used it: on a fast screen some frames run no tick at all.
      const sampled = controls.sample(dt);
      pendingInteract ||= sampled.interact;
      pendingLayDown ||= sampled.layDown;
      let inp = { ...sampled, interact: pendingInteract, layDown: pendingLayDown };
      while (acc >= TICK) {
        step(g, inp, TICK);
        acc -= TICK;
        // A key press counts once, however many ticks this frame holds.
        pendingInteract = pendingLayDown = false;
        inp = { ...inp, interact: false, layDown: false };
      }
      for (const ev of g.events.splice(0)) handle(ev);
    } else {
      controls.yaw += dt * 0.05;
      step(g, idleInput(), 0);
    }

    if (visionWas && g.vision.active <= 0) {
      hud.setVision(false);
      hud.toast('Seeing it changes nothing that you carry.', 7);
    }
    visionWas = g.vision.active > 0;

    actors.update(g, dt, t);
    // In the sixth dwelling even the one record is taken away for a while.
    world.setRecord(g.cleared === 5 ? 0 : Math.max(0, g.brother.tended - g.brother.neglected));
    world.setGarden(g.home.garden);
    // In the nights the light is still there and is not seen: "oscuréceles Dios toda esta luz" (Dark Night I.8.3).
    crystalSeen += ((g.night2.active || g.dark.t > 0 ? 0.03 : g.night.active || g.dusk.t > 0 ? 0.12 : 1) - crystalSeen) * (1 - Math.exp(-0.6 * dt));
    // In the sixth dwelling the crystal brightens now and then, slowly, like thunder that makes no noise.
    const flash = g.depth === 6 && g.zone === 'dwelling' && crystalSeen > 0.9 ? Math.exp(-(((t % 23) - 2) ** 2) * 2.5) : 0;
    world.setCrystal(crystalSeen * (1 + flash * 1.3));
    // The log does not answer to anything he does. It only goes on.
    const logGoal = g.night2.fightT > 0 ? 0.6 * (1 - g.night2.fightT / NIGHT2_FIGHT) : 0.6 + 0.4 * Math.min(1, g.night2.t / (NIGHT2_SECONDS - FILM_SECONDS));
    logSeen = g.night2.active ? logSeen + (logGoal - logSeen) * (1 - Math.exp(-0.8 * dt)) : 0;
    world.setLog(g.night2.active ? logSeen : null, t);
    quietSeen += ((g.quiet.activeT > 0 && g.zone === 'dwelling' ? 1 : 0) - quietSeen) * (1 - Math.exp(-0.7 * dt));
    glimpseSeen += ((g.glimpse.t > 1.2 ? 1 : 0) - glimpseSeen) * (1 - Math.exp(-1.6 * dt));
    world.setGlimpse(glimpseSeen);
    world.drift(t, quietSeen, g.player.x, g.player.z);
    const heard = world.noisy ? Math.max(0, 1 - Math.hypot(world.noisy.x - g.player.x, world.noisy.z - g.player.z) / 26) : 0;
    sound.setWater(heard * heard);
    // The hour: night in the nights, a slow round of four hours at home, and one fixed, odd hour for each dwelling.
    sunriseT = Math.max(0, sunriseT - dt);
    const hour: MoodName = g.night2.active || g.dark.t > 0 ? 'night' : g.night.active || g.dusk.t > 0 ? 'nightfall'
      : sunriseT > 0 && g.zone === 'carmel' ? (sunriseT > SUNRISE * 0.6 ? 'dawn' : 'morning')
      : g.zone === 'carmel' ? (g.cleared >= 6 ? 'morning' : HOURS[(Math.floor(g.time / 100) + g.cleared) % HOURS.length])
      : (`ruin${g.depth}` as MoodName);
    stage.setMood(hour, dt);
    world.setSky(stage.morn, stage.skyLevel, stage.skyTint);
    dreadSeen += ((g.zone === 'carmel' && hour === 'night' || hour === 'nightfall' ? 1 : 0) - dreadSeen) * (1 - Math.exp(-0.9 * dt));
    world.setDread(dreadSeen);
    if (world.gateLight) world.gateLight.visible = !g.night.active && !g.night2.active && g.dusk.t <= 0;
    finds.update(g, t);
    // When the quiet comes, the same light is simply seen more clearly.
    // In the second night it is dark, and then the dark itself turns to fire.
    const burn = g.night2.active ? 0.1 + Math.pow(g.night2.t / (NIGHT2_SECONDS - FILM_SECONDS), 3) * 6 : 0;
    const lit = (g.quiet.activeT > 0 || g.sixth.activeT > 0) && g.zone === 'dwelling';
    // Dusk and the nights are dark, but there is fighting in them, so the eye is given a little more.
    // By day the ruins are given more than the Carmel too: they were darker than their own nights, and the friar was lost among the creatures.
    const exposure = g.night2.active ? (g.night2.fightT > 0 ? 2.1 : burn) : lit ? 1.8 : g.dusk.t > 0 ? 2.8 : g.night.active && g.zone === 'dwelling' ? 2.3 : g.dark.t > 0 ? 2.0
      : g.seventh.t > 0 ? 1.0 : g.rapture.t > 0 ? 2.1 : (g.zone === 'dwelling' ? 1.7 : 1.1) + (sunriseT > 0 ? 0.9 * Math.sin(Math.PI * (1 - sunriseT / SUNRISE)) : 0);
    stage.renderer.toneMappingExposure += (exposure - stage.renderer.toneMappingExposure) * (1 - Math.exp(-0.8 * dt));

    // The light always comes from the gate ahead (or the west, at home).
    const p = g.player;
    let lx = -0.55, lz = -0.75;
    if (g.zone === 'dwelling') {
      const gate = g.dwelling.spots.narrowGate, d = Math.hypot(gate.x - p.x, gate.z - p.z) || 1;
      lx = (gate.x - p.x) / d; lz = (gate.z - p.z) / d;
    }
    stage.light.position.set(p.x + lx * 26, 17, p.z + lz * 26);
    stage.light.target.position.set(p.x, 0, p.z);

    stage.fill.position.set(p.x, 3.4, p.z);
    const fillGoal = g.zone !== 'dwelling' || g.seventh.t > 0 ? 0 : g.night2.active ? (g.night2.fightT > 0 ? 7 : 0) : // enough to see the friar and the log, no more
      g.night.active || g.dusk.t > 0 ? 9 : 16;
    stage.fill.intensity += (fillGoal - stage.fill.intensity) * (1 - Math.exp(-1.5 * dt));

    // Lend the four real lights to the candles nearest the friar.
    const nearest = world.candles
      .map((c) => ({ c, d: (c.x - p.x) ** 2 + (c.z - p.z) ** 2 }))
      .sort((a, b) => a.d - b.d);
    stage.candleLights.forEach((lightSrc, i) => {
      const n = nearest[i];
      lightSrc.intensity = n ? (g.night.active ? 2 : 9) * (0.9 + 0.1 * Math.sin(t * 11 + i * 2.1)) : 0;
      if (n) lightSrc.position.copy(n.c);
    });

    // While he is caught up only the sight goes up; his body stays where it is. It
    // rises toward the palace and comes back. Where less motion is asked for, it hardly moves.
    const ease = (v: number) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };
    const aloft = g.rapture.t > 0 ? ease((RAPTURE_SECONDS - g.rapture.t) / 7) * ease(g.rapture.t / 5) : 0;
    // Camera: behind and above the friar, pulled in if a wall is in the way.
    if (g.rapture.t > 0) {
      const far = world.palaceAt, high = aloft * (lessMotion.matches ? 1.5 : 44);
      want.set(p.x, 3.2 + high, p.z + 0.01);
      camPos.lerp(want, 1 - Math.exp(-1.6 * dt));
      const gaze = new THREE.Vector3(p.x, 1.5, p.z);
      if (far) gaze.lerp(new THREE.Vector3(far.x, 62, far.z), aloft);
      look.lerp(gaze, 1 - Math.exp(-1.4 * dt));
    } else if (g.vision.active > 0 && world.crucifix) {
      want.copy(world.crucifix).add(new THREE.Vector3(1.1, 2.6, 1.7));
      camPos.lerp(want, 1 - Math.exp(-1.5 * dt));
      look.lerp(world.crucifix, 1 - Math.exp(-2 * dt));
    } else {
      const pitch = controls.pitch, reach = controls.reach;
      const ox = Math.sin(controls.yaw) * Math.cos(pitch), oz = Math.cos(controls.yaw) * Math.cos(pitch);
      let clear = reach;
      for (let d = 1; d <= reach; d += 0.5) {
        if (!isFloor(g.level, p.x + ox * d, p.z + oz * d)) { clear = d - 0.6; break; }
      }
      camDist += (Math.max(0.9, clear) - camDist) * (1 - Math.exp(-10 * dt));
      // Tilting below level keeps the camera off the ground and raises its gaze to the sky.
      want.set(p.x + ox * camDist, Math.max(0.6, 1.6 + Math.sin(pitch) * camDist), p.z + oz * camDist);
      const target = new THREE.Vector3(p.x, 1.5 - Math.min(0, pitch) * 14, p.z);
      if (firstFrame) { camPos.copy(want); look.copy(target); firstFrame = false; }
      camPos.lerp(want, 1 - Math.exp(-12 * dt));
      look.lerp(target, 1 - Math.exp(-14 * dt));
    }
    stage.camera.position.copy(camPos);
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      stage.camera.position.x += Math.sin(t * 91) * shake * 0.5;
      stage.camera.position.y += Math.sin(t * 77) * shake * 0.35;
    }
    stage.camera.lookAt(look);

    // Music follows the scene. Battle music lingers a few seconds after the last creature falls.
    calmFor = g.enemies.some((e) => e.kind !== 'shade') ? 0 : calmFor + dt;
    if (started) {
      sound.setScene(g.rapture.t > 0 || g.ended || g.cleared >= 6 ? 'dawn' : g.night.active || g.night2.active ? 'night' : g.zone === 'carmel' ? (g.player.praying ? 'prayer' : 'carmel') : calmFor < 4 ? 'combat' : 'ruins');
      // Moradas I.2 and II.1: in the first dwelling they "son como mudos, que no oyen"; in the second
      // "andan los golpes y la artillería de manera, que no lo puede el alma dejar de oir".
      const day = g.zone === 'dwelling' && !g.night.active && !g.night2.active;
      // "con grandísimo silencio" (VII.3); and outside, "fieras ponzoñosas, y se oye el ruido, naide entra" (VII.2).
      sound.setDeaf(g.seventh.t > 0 || (day && g.depth === 1));
      if (g.seventh.t > 0 && (beastT -= dt) <= 0) { beastT = 8 + Math.random() * 5; sound.beasts(); }
      if (day && g.depth === 2 && (cannonT -= dt) <= 0) {
        cannonT = 5 + Math.random() * 11;
        sound.cannon(); shake = Math.max(shake, 0.05);
      }
      sound.update(dt);
    }

    // The drawn films: John's in the oratory, Teresa's and the window in the sixth dwelling, the fire at the end of the second night.
    const film = g.reading.active > 0 ? g.reading.film
      : g.vision.active > 0 ? 'john'
      : g.sixth.activeT > 0 && g.zone === 'dwelling' ? (g.sixth.seen === 1 ? 'teresa' : 'window')
      : g.night2.active && g.night2.t > NIGHT2_SECONDS - FILM_SECONDS ? 'fire' : null;
    if (film !== filmNow) { filmNow = film; hud.film(film, true, g.reading.active > 0 && openReadings(g).length > 1); sound.duck(film !== null); }
    // The picture, not the game clock, decides when a film is over: slow loading must not cut it short.
    if (filmNow && !g.night2.active) {
      const state = hud.filmState();
      if (state === 'over') endFilm(g); else if (typeof state === 'number') holdFilm(g, state);
    }

    hud.update(g);
    tDodge.hidden = !canDodge(g); tSweep.hidden = !canSweep(g);
    stage.render();
  };
  stage.renderer.setAnimationLoop(frame);

  // For checking the game from the browser console.
  Object.assign(window, { nada: { g, stage, controls, step: (inp = idleInput(), seconds = TICK) => { for (let s = 0; s < seconds; s += TICK) step(g, inp, TICK); } } });
}

main();
