// Effects are made in the browser from tones and noise. Music is recorded
// chant and one battle piece, streamed as it plays and faded by scene.
// Sources and licences: CREDITS.md.

export type Scene = 'carmel' | 'prayer' | 'ruins' | 'combat' | 'night' | 'dawn';

interface Track { file: string; volume: number }
/**
 * What plays where. The recordings differ a lot in loudness, so each has its own
 * volume (measured: see docs/plan-moradas-pintadas.md).
 * round: one piece after another, with a silence between them, and then again.
 * loop: one piece over and over. once: one piece, one time.
 */
export const MUSIC: Record<Scene, { mode: 'round' | 'loop' | 'once'; tracks: Track[] }> = {
  // Chant and lute take turns at home. While he prays there is only the chant.
  carmel: { mode: 'round', tracks: [{ file: 'salve', volume: 0.8 }, { file: 'adieu', volume: 0.85 }, { file: 'elslein', volume: 0.85 }] },
  prayer: { mode: 'loop', tracks: [{ file: 'salve', volume: 0.8 }] },
  // Calm pieces, and the chant now and then. None of it is heard in the first dwelling.
  ruins: { mode: 'round', tracks: [{ file: 'priamell', volume: 0.42 }, { file: 'sarabande', volume: 0.4 }, { file: 'dies', volume: 0.3 }] },
  combat: { mode: 'loop', tracks: [{ file: 'corruption', volume: 0.1 }] },
  night: { mode: 'once', tracks: [{ file: 'ecce', volume: 0.22 }] },
  dawn: { mode: 'once', tracks: [{ file: 'veni', volume: 0.5 }] },
};

/** The piece that comes after this one. */
export const nextTrack = (scene: Scene, index: number): number =>
  MUSIC[scene].mode === 'round' ? (index + 1) % MUSIC[scene].tracks.length : index;

/** Seconds of silence between two pieces of a round. */
const REST = 9;

export interface Sound {
  /** Call from a click. The films' sound then goes through the same volume as all the rest. */
  start(film: HTMLMediaElement): void;
  setScene(scene: Scene): void;
  /** Hush the game's own music while a film with its own sound plays. */
  duck(on: boolean): void;
  update(dt: number): void;
  swing(heavy?: boolean): void; step(): void; tell(): void; name(): void; slam(): void; help(): void; hit(): void; hurt(): void; word(): void; bell(soft?: boolean): void;
  setNight(on: boolean): void;
  /** In the first dwelling the soul does not hear yet: no chant, only the fight. */
  setDeaf(on: boolean): void;
  /** Fighting and artillery heard round about, from the second dwelling. */
  cannon(): void;
  /** Beasts a long way off, heard from the seventh dwelling. */
  beasts(): void;
  /** Falling water, from 0 (out of hearing) to 1. */
  setWater(level: number): void;
}

/** `?mute=1` in the address silences everything: for testing, and for anyone who wants quiet. */
export const MUTED = typeof location !== 'undefined' && new URLSearchParams(location.search).has('mute');

/** Where the sound stands until the player moves it, from 0 to 1. */
export const USUAL_VOLUME = 0.8;
const VOLUME_KEY = 'nada-volume';

/** The volume that was kept, or the usual one if what was kept makes no sense. */
export function readVolume(kept: string | null): number {
  if (kept === null || kept.trim() === '') return USUAL_VOLUME;
  const v = Number(kept);
  return v >= 0 && v <= 1 ? v : USUAL_VOLUME;
}

let volume = USUAL_VOLUME;
try { volume = readVolume(localStorage.getItem(VOLUME_KEY)); } catch { /* private mode, or no browser: the usual volume */ }
/** Where mute goes back to. */
let before = volume > 0 ? volume : USUAL_VOLUME;
const listeners: ((v: number) => void)[] = [];

export const getVolume = () => volume;
/** How loud that is. Squared, because the ear does not hear evenly. */
export const loudness = () => (MUTED ? 0 : volume * volume);
export function setVolume(v: number): void {
  volume = Math.min(1, Math.max(0, Math.round(v * 100) / 100));
  if (volume > 0) before = volume;
  try { localStorage.setItem(VOLUME_KEY, String(volume)); } catch { /* it lasts until the page is closed */ }
  for (const tell of listeners) tell(volume);
}
export const toggleMute = () => setVolume(volume > 0 ? 0 : before);
/** Calls back now, and whenever the volume changes. */
export function onVolume(tell: (v: number) => void): void { listeners.push(tell); tell(volume); }

export function createSound(): Sound {
  let ctx: AudioContext | null = null;
  let out: GainNode, master: GainNode, drone: GainNode, water: GainNode, noise: AudioBuffer;
  let scene: Scene | null = null, ducked = false, deaf = false;
  // Each track fades through a gain of its own and not through the element's volume,
  // which iPhones do not let a page change.
  // One player for each recording, so that a piece used in two places goes on without a break.
  const players = new Map<string, { a: HTMLAudioElement; gain: GainNode; level: number }>();
  const at: Record<Scene, number> = { carmel: 0, prayer: 0, ruins: 0, combat: 0, night: 0, dawn: 0 };
  let rest = 0;
  const current = (s: Scene) => MUSIC[s].tracks[at[s]];
  const player = (s: Scene) => {
    const { file } = current(s);
    let p = players.get(file);
    if (!p) {
      const a = new Audio(`${import.meta.env.BASE_URL}audio/${file}.mp3`);
      a.preload = 'auto';
      const gain = ctx!.createGain();
      gain.gain.value = 0;
      ctx!.createMediaElementSource(a).connect(gain).connect(out);
      p = { a, gain, level: 0 };
      players.set(file, p);
    }
    p.a.loop = MUSIC[s].mode === 'loop';
    return p.a;
  };

  const tone = (freq: number, dur: number, gain: number, type: OscillatorType = 'sine', slideTo?: number) => {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur);
  };
  const hiss = (dur: number, gain: number, freq: number) => {
    if (!ctx) return;
    const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t); src.stop(t + dur);
  };

  return {
    start(film) {
      if (ctx) return;
      ctx = new AudioContext();
      // Everything that sounds goes through here, so the volume has one place to act.
      out = ctx.createGain(); out.connect(ctx.destination);
      onVolume(() => out.gain.setTargetAtTime(loudness(), ctx!.currentTime, 0.05));
      out.gain.value = loudness();
      ctx.createMediaElementSource(film).connect(out);
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(out);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      // Go silent when the page is hidden (another app, another tab, a locked phone).
      const quiet = () => {
        if (document.hidden) { for (const { a } of players.values()) a.pause(); void ctx?.suspend(); }
        else { void ctx?.resume(); if (scene && rest <= 0 && !player(scene).ended) player(scene).play().catch(() => {}); }
      };
      document.addEventListener('visibilitychange', quiet);
      window.addEventListener('pagehide', () => { for (const { a } of players.values()) a.pause(); void ctx?.suspend(); });
      // Falling water: the same noise, looped and softened. Silent until a fountain is near.
      water = ctx.createGain(); water.gain.value = 0; water.connect(master);
      const fall = ctx.createBufferSource(), soft = ctx.createBiquadFilter();
      fall.buffer = noise; fall.loop = true; soft.type = 'bandpass'; soft.frequency.value = 1100; soft.Q.value = 0.5;
      fall.connect(soft).connect(water); fall.start();
      // A low, steady drone under everything.
      drone = ctx.createGain(); drone.gain.value = 0.05; drone.connect(master);
      for (const f of [55, 82.5, 110.4]) {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        o.connect(drone); o.start();
      }
    },
    setScene(next) {
      if (!ctx || next === scene) return;
      scene = next;
      rest = 0;
      const a = player(next);
      if (MUSIC[next].mode === 'once') a.currentTime = 0;
      a.play().catch(() => {});
    },
    duck(on) { ducked = on; if (ctx) drone.gain.linearRampToValueAtTime(on ? 0 : 0.05, ctx.currentTime + 2); },
    // Slow fades: chant has no beat to cut on.
    update(dt) {
      const unheard = deaf && (scene === 'ruins' || scene === 'combat' || scene === 'dawn');
      const playing = scene && !ducked && !unheard ? current(scene) : null;
      for (const [file, p] of players) {
        const goal = playing?.file === file ? playing.volume : 0;
        const full = goal || 0.5;
        const rate = scene === 'combat' && goal > 0 ? 1.5 : 0.4;
        p.level = Math.min(1, Math.max(0, p.level + Math.sign(goal - p.level) * Math.min(Math.abs(goal - p.level), rate * full * dt)));
        p.gain.gain.value = p.level;
        if (document.hidden) continue;
        if (goal === 0 && p.level === 0 && !p.a.paused) p.a.pause();
        // A piece that has played to its end stays ended; only an interrupted one is picked up again.
        else if (goal > 0 && p.a.paused && !p.a.ended && rest <= 0) p.a.play().catch(() => {});
      }
      // In a round, a silence and then the next piece, from its beginning.
      if (scene && playing && MUSIC[scene].mode === 'round' && !document.hidden) {
        if (rest > 0) {
          rest -= dt;
          if (rest <= 0) {
            at[scene] = nextTrack(scene, at[scene]);
            const a = player(scene);
            a.currentTime = 0;
            a.play().catch(() => {});
          }
        } else if (player(scene).ended) rest = REST;
      }
    },
    swing: (heavy = false) => heavy ? hiss(0.3, 0.35, 500) : hiss(0.18, 0.25, 900),
    step: () => hiss(0.12, 0.12, 1600),
    name: () => { tone(392, 1.4, 0.16, 'sine', 392); tone(587, 1.6, 0.1); tone(196, 1.2, 0.12, 'triangle', 196); },
    tell: () => tone(1250, 0.1, 0.05, 'triangle', 1500),
    slam: () => { tone(70, 0.35, 0.4, 'sine', 35); hiss(0.2, 0.2, 300); },
    help: () => { tone(523, 3, 0.1); tone(784, 3, 0.07); tone(1047, 3.4, 0.05); },
    hit: () => { tone(140, 0.12, 0.3, 'triangle', 60); hiss(0.08, 0.2, 2000); },
    hurt: () => tone(90, 0.25, 0.35, 'sawtooth', 45),
    word: () => { tone(520, 0.5, 0.18, 'sine', 780); tone(780, 0.6, 0.08); },
    bell(soft = false) {
      const g = soft ? 0.08 : 0.2;
      tone(660, 2.4, g); tone(1320, 1.6, g * 0.4); tone(1985, 1.0, g * 0.2);
    },
    setDeaf(on) { deaf = on; },
    beasts: () => { tone(74, 2.2, 0.07, 'sawtooth', 48); tone(111, 1.6, 0.03, 'sawtooth', 70); hiss(1.8, 0.03, 160); },
    setWater(level) { if (ctx) water.gain.setTargetAtTime(level * 0.16, ctx.currentTime, 0.3); },
    cannon: () => { tone(52, 1.6, 0.34, 'sine', 26); hiss(1.1, 0.1, 130); },
    setNight(on) {
      if (ctx) drone.gain.linearRampToValueAtTime(on ? 0.012 : 0.05, ctx.currentTime + 3);
    },
  };
}
