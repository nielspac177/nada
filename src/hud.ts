// Words and bars drawn over the game, as ordinary page elements.

import { lang, tr } from './i18n';
import { getVolume, loudness, onVolume, setVolume, toggleMute } from './audio';
import { objective, stats, WATCH_SECONDS, type Game } from './sim/game';
import { CELL, FLOOR, cellAt, type Level } from './sim/dungeon';
import { QUOTES, type Quote } from './sim/quotes';
import { FIND_BY_ID, HIS_LEAVES } from './sim/finds';
import { clearSpot, type Box } from './place';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export interface Hud {
  update(g: Game): void;
  toast(text: string, seconds?: number): void;
  say(quote: Quote | null, seconds?: number): void;
  number(x: number, y: number, text: string): void;
  /** A thought, said by one of the pale ones, shown where it stands. */
  whisper(x: number, y: number, text: string): void;
  flash(): void;
  /** Warm light rising over the whole screen, once, at the end of a night. */
  sunrise(): void;
  setNight(on: boolean): void;
  setHeld(on: boolean): void;
  /** Nothing is on the screen while he is caught up. */
  setRapture(on: boolean): void;
  setVision(on: boolean): void;
  /** Show one of the drawn films by name, or null to fade it out. */
  film(name: string | null, skippable?: boolean, more?: boolean): void;
  /** Seconds the film has left, 'over' if it ended or failed, or null while it is still loading. */
  filmState(): number | 'over' | null;
  onBegin(fn: () => void): void;
  setResume(cleared: number, startAgain: () => void): void;
  ending(g: Game): void;
  fail(message: string): void;
}

/** How far a thought rises while it is on the screen: `drift` in style.css. */
const THOUGHT_RISE = 30;

export function createHud(): Hud {
  const thoughts: Box[] = [];
  const root = el('hud'), health = el('health'), spirit = el('spirit'), relics = el('relics');
  const prompt = el('prompt'), toastEl = el('toast'), quoteEl = el('quote'), numbers = el('numbers');
  const works = el('works'), objectiveEl = el('objective');
  const map = el<HTMLCanvasElement>('map'), pen = map.getContext('2d')!;
  const seen = new WeakMap<Level, Uint8Array>();
  let frame = 0;
  // The buttons over a film do what their keys do.
  for (const [id, code] of [['film-skip', 'KeyE'], ['film-next', 'KeyX']]) {
    const button = el(id);
    button.addEventListener('click', () => {
      button.blur(); // or the space bar would press it again
      for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code }));
    });
  }
  // The sound: a slider on the first screen, and keys (or a button, on a phone) while playing.
  const slider = el<HTMLInputElement>('volume'), soundNote = el('sound-note'), soundButton = el('t-sound');
  let noteTimer = 0, first = true;
  onVolume((v) => {
    slider.value = String(Math.round(v * 100));
    soundButton.classList.toggle('off', v === 0);
    const film = el<HTMLVideoElement>('film');
    film.muted = loudness() === 0; // how loud it is when it can be heard is set in audio.ts
    if (first) { first = false; return; }
    soundNote.textContent = v === 0 ? 'Sound: off' : `Sound: ${Math.round(v * 100)}%`;
    soundNote.classList.add('show');
    clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => soundNote.classList.remove('show'), 1600);
  });
  slider.addEventListener('input', () => setVolume(Number(slider.value) / 100));
  soundButton.addEventListener('click', toggleMute);
  window.addEventListener('keydown', (e) => {
    // Not while a name or a save code is being written.
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyN' && !e.repeat) toggleMute();
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') setVolume(getVolume() - 0.1);
    else if (e.code === 'Equal' || e.code === 'NumpadAdd') setVolume(getVolume() + 0.1);
  });
  window.addEventListener('keydown', (e) => { if (e.code === 'KeyM') map.classList.toggle('off'); });
  // A film and its narration stop with the page, and pick up where they were.
  document.addEventListener('visibilitychange', () => {
    const film = el<HTMLVideoElement>('film');
    if (!film.classList.contains('show')) return;
    if (document.hidden) film.pause(); else film.play().catch(() => {});
  });

  // North is up. The Carmel is shown whole; the ruins appear as the friar walks them.
  const drawMap = (g: Game) => {
    const lv = g.level, p = g.player;
    let known = seen.get(lv);
    if (!known) { known = new Uint8Array(lv.w * lv.h); if (lv.kind === 'carmel') known.fill(1); seen.set(lv, known); }
    const cx = Math.floor(p.x / CELL), cy = Math.floor(p.z / CELL);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x >= 0 && y >= 0 && x < lv.w && y < lv.h && dx * dx + dy * dy <= 18) known[y * lv.w + x] = 1;
    }
    const size = map.width, s = size / Math.max(lv.w, lv.h);
    const ox = (size - lv.w * s) / 2, oy = (size - lv.h * s) / 2;
    pen.clearRect(0, 0, size, size);
    pen.fillStyle = lv.kind === 'carmel' ? 'rgba(200, 170, 130, 0.5)' : 'rgba(150, 155, 175, 0.5)';
    for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) {
      if (known[y * lv.w + x] && cellAt(lv, x, y) === FLOOR) pen.fillRect(ox + x * s, oy + y * s, s + 0.5, s + 0.5);
    }
    const at = (wx: number, wz: number): [number, number] => [ox + (wx / CELL) * s, oy + (wz / CELL) * s];
    const mark = (wx: number, wz: number, colour: string, label: string) => {
      const [mx, my] = at(wx, wz);
      pen.fillStyle = colour;
      pen.fillRect(mx - 3, my - 3, 6, 6);
      if (label) { pen.font = '9px Georgia, serif'; pen.textAlign = 'center'; pen.fillText(tr(label), mx, my - 5); }
    };
    if (lv.kind === 'carmel') {
      const sp = lv.spots;
      mark(sp.gate.x, sp.gate.z, '#e6dcc6', 'gate');
      mark(sp.oratory.x, sp.oratory.z, '#d9b26a', 'oratory');
      mark(sp.brother.x, sp.brother.z, g.brother.needs ? '#ffb45a' : '#d9b26a', 'brother');
      mark(sp.store.x, sp.store.z, '#d9b26a', 'store');
      mark(sp.well.x, sp.well.z, '#9db8d8', 'well');
      mark(sp.tree.x, sp.tree.z, '#7f9a6a', 'garden');
      mark(sp.cell.x, sp.cell.z, '#d9b26a', 'cell');
      mark(sp.lectern.x, sp.lectern.z, '#e6dcc6', 'lectern');
      if (g.cleared === 4) mark(sp.bench.x, sp.bench.z, '#ffb45a', 'bench');
    } else {
      if (!g.night.active || g.flame?.arrived || (g.night.t >= WATCH_SECONDS && !g.flame)) mark(lv.spots.wayBack.x, lv.spots.wayBack.z, '#ffb45a', 'home');
      // In the night the gate is dark, and the map does not show it either.
      if (!g.night.active) mark(lv.spots.narrowGate.x, lv.spots.narrowGate.z, '#ffffff', 'gate');
      // Things off the road show once he has been near them. Candles he lit show always.
      const dot = (wx: number, wz: number, colour: string) => {
        if (!known![Math.floor(wz / CELL) * lv.w + Math.floor(wx / CELL)]) return;
        const [mx, my] = at(wx, wz);
        pen.fillStyle = colour; pen.fillRect(mx - 1.5, my - 1.5, 3, 3);
      };
      for (const f of g.finds) if (f.id !== 'niche' && !g.found.has(f.id)) dot(f.x, f.z, '#cdbfff');
      for (const c of g.stands) if (c.lit) dot(c.x, c.z, '#ffb45a');
      if (g.flame && g.flame.hideT <= 0) { const [fx, fy] = at(g.flame.x, g.flame.z); pen.fillStyle = '#ffd27a'; pen.fillRect(fx - 2, fy - 2, 4, 4); }
    }
    const [px, py] = at(p.x, p.z);
    pen.save();
    pen.translate(px, py);
    pen.rotate(Math.PI - p.face);
    pen.fillStyle = '#ffffff';
    pen.beginPath(); pen.moveTo(0, -6); pen.lineTo(4, 5); pen.lineTo(-4, 5); pen.closePath(); pen.fill();
    pen.restore();
  };
  let toastUntil = 0, quoteUntil = 0, lastRelics = '';
  const dust = document.createElement('div');
  dust.id = 'dust';
  root.prepend(dust);

  const rule = QUOTES.word;
  el('rule').textContent = `“${rule.text}”`;
  el('rule-source').textContent = rule.source;

  const showQuote = (q: Quote) => {
    quoteEl.replaceChildren();
    const text = document.createElement('p'); text.textContent = `“${q.text}”`;
    const src = document.createElement('cite'); src.textContent = `${q.who}, ${q.source}`;
    quoteEl.append(text, src);
    quoteEl.classList.add('show');
  };

  return {
    update(g) {
      const st = stats(g), now = performance.now();
      health.style.width = `${Math.max(0, (g.player.hp / st.maxHp) * 100)}%`;
      spirit.style.width = `${g.player.spirit}%`;
      const key = g.relics.map((r) => r.id).join(',');
      if (key !== lastRelics) {
        lastRelics = key;
        relics.replaceChildren();
        if (g.relics.length) {
          const head = document.createElement('div');
          head.className = 'cords';
          head.textContent = st.cords === 1 ? '1 cord' : `${st.cords} cords`;
          relics.append(head);
        }
        for (const r of g.relics) {
          const row = document.createElement('div');
          row.className = r.family;
          row.textContent = `${r.name} · ${r.affixes.map((a) => a.label).join(', ')}`;
          relics.append(row);
        }
      }
      const tending = g.player.tending > 0 ? ' …' : '';
      prompt.textContent = g.prompt + tending;
      objectiveEl.textContent = objective(g);
      if (frame++ % 5 === 0) drawMap(g);
      const counting = g.cleared === 2 && !g.countGiven && g.works > 0;
      works.textContent = counting ? `Good works: ${g.works}` : '';
      prompt.classList.toggle('show', !!g.prompt);
      root.classList.toggle('doubt', g.player.doubtT > 0 || g.dark.t > 0 || (g.night2.active && g.night2.fightT > 0));
      // In the first dwelling the trouble is in the eyes, not in the room. Nothing the player does clears it.
      dust.classList.toggle('on', g.zone === 'dwelling' && g.depth === 1 && !g.night.active && !g.night2.active && g.glimpse.t <= 0);
      if (now > toastUntil) toastEl.classList.remove('show');
      if (now > quoteUntil) quoteEl.classList.remove('show');
    },
    toast(text, seconds = 4) {
      toastEl.textContent = text;
      toastEl.classList.add('show');
      toastUntil = performance.now() + seconds * 1000;
    },
    say(quote, seconds = 12) {
      if (!quote) { quoteUntil = 0; quoteEl.classList.remove('show'); return; }
      showQuote(quote);
      quoteUntil = performance.now() + seconds * 1000;
    },
    number(x, y, text) {
      const n = document.createElement('span');
      n.textContent = text;
      n.style.left = `${x}px`; n.style.top = `${y}px`;
      numbers.append(n);
      setTimeout(() => n.remove(), 700);
    },
    whisper(x, y, text) {
      const n = document.createElement('span');
      n.className = 'thought';
      n.textContent = text;
      numbers.append(n);
      // Each thought rises a little as it fades, so it needs the room above it too.
      const box = { x, y: Math.max(60, y) - THOUGHT_RISE, w: n.offsetWidth, h: n.offsetHeight + THOUGHT_RISE };
      // Nor does it go over anything else there is to read.
      const taken = ['prompt', 'toast', 'quote', 'objective', 'map'].map((id) => el(id))
        .filter((e) => e.textContent !== '' || e.id === 'map').filter((e) => Number(getComputedStyle(e).opacity) > 0.05)
        .map((e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
      const spot = { ...box, ...clearSpot(box, [...thoughts, ...taken], innerWidth, innerHeight) };
      thoughts.push(spot);
      n.style.left = `${spot.x}px`; n.style.top = `${spot.y + THOUGHT_RISE}px`;
      setTimeout(() => { n.remove(); thoughts.splice(thoughts.indexOf(spot), 1); }, 3200);
    },
    sunrise() {
      const sun = document.createElement('div');
      sun.className = 'sunrise';
      document.body.append(sun);
      setTimeout(() => sun.remove(), 26000);
    },
    flash() {
      root.classList.remove('hurt');
      void root.offsetWidth;
      root.classList.add('hurt');
    },
    setNight(on) { root.classList.toggle('night', on); },
    setHeld(on) { root.classList.toggle('held', on); },
    setRapture(on) { root.classList.toggle('rapture', on); },
    setVision(on) { root.classList.toggle('vision', on); },
    filmState() {
      const film = el<HTMLVideoElement>('film');
      if (film.ended || film.error) return 'over';
      if (!Number.isFinite(film.duration) || film.readyState < 2) return null;
      return film.duration - film.currentTime;
    },
    film(name, skippable = true, more = false) {
      el('film-next').hidden = !more;
      const film = el<HTMLVideoElement>('film');
      el('film-hint').classList.toggle('show', name !== null && skippable);
      root.classList.toggle('vision', name !== null); // bars, map and direction step back while a film shows
      if (name === null) { film.classList.remove('show'); setTimeout(() => { if (!film.classList.contains('show')) film.pause(); }, 700); return; }
      // The Spanish films sit in their own folder, with the same names.
      const path = `vision/${lang === 'es' ? 'es/' : ''}${name}.mp4`;
      if (!film.src.endsWith(path)) film.src = `${import.meta.env.BASE_URL}${path}`;
      film.currentTime = 0;
      film.muted = loudness() === 0;
      // If the browser refuses sound here, play it silent: the words are on the picture too.
      film.play().catch(() => { film.muted = true; film.play().catch(() => {}); });
      film.classList.add('show');
    },
    setResume(cleared, startAgain) {
      if (cleared <= 0) return;
      el('begin').textContent = 'Continue';
      const again = el('again');
      again.hidden = false;
      again.addEventListener('click', startAgain);
    },
    onBegin(fn) {
      el('begin').addEventListener('click', () => { el('title').classList.add('gone'); root.classList.add('on'); document.body.classList.add('playing'); fn(); });
    },
    ending(g) {
      const q = QUOTES.end;
      el('end-quote').textContent = `“${q.text}”`;
      el('end-source').textContent = `${q.who}, ${q.source}`;
      const times = g.brother.tended === 1 ? 'once' : `${g.brother.tended} times`;
      el('end-record').textContent = `You sat with your brother ${times}. The game kept no other record.`;
      el('end-leaves').textContent = HIS_LEAVES.every((id) => g.found.has(id)) ? 'On the sill of his cell lay a notebook with five leaves torn out.' : '';
      el('ending').classList.add('show');
      root.style.opacity = '0';
    },
    fail(message) {
      el('title').classList.add('gone');
      el('end-quote').textContent = message;
      el('ending').classList.add('show');
    },
  };
}
