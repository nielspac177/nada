# Nada, First Milestone — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A ten-minute, third-person, browser-playable slice: the Carmel, one generated dwelling, relics with cords, the guide, the first night, one hidden moment.

**Architecture:** Game rules live in `src/sim/` with no graphics imports and advance on a fixed 1/60 s tick. `src/render/` draws the state with three.js. `src/main.ts` joins them and turns rule events into sound and on-screen text.

**Tech Stack:** three.js 0.187.0 (`three/webgpu`, automatic WebGL2 fallback, bloom from `three/addons/tsl/display/BloomNode.js`), TypeScript 7.0.2, Vite 8.4.0, Vitest 5.1.2. No art or audio files.

**Spec:** `docs/design.md`

## Global Constraints

- three.js pinned to exactly 0.187.0; import only from `three/webgpu`, `three/tsl`, `three/addons`. No `EffectComposer`.
- No server and no custom headers: output must run from static files with a relative base (`base: './'`).
- Saints speak only text held in `src/sim/quotes.ts`, each with its source.
- No bar or number that measures progress toward union; no reward from the hidden moment.
- Original names, art and levels only.

## Review Focus

- Carrying exactly one cord at the narrow gate: gate must stay shut. (Task 2 test)
- Striking shades in the night: count must rise, never yield a drop. (Task 2 test)
- Praying repeatedly to farm the hidden moment: it must never appear. (Task 2 test)
- Dying in the night: the night must persist and the friar wake in his cell. (Task 5, by hand)
- A browser without WebGPU: the game must still start on WebGL2. (Task 5, by hand)

---

### Task 1: Project scaffold
**Files:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`
- [x] Install pinned dependencies; scripts `dev`, `build`, `test`.

### Task 2: Rules
**Files:** `src/sim/{rng,dungeon,loot,quotes,guide,burden,game}.ts`, `tests/sim.test.ts`
**Produces:** `newGame(seed): Game`, `step(g, input, dt): void`, `stats(g)`, events on `g.events`.
- [x] Dwelling is a chain of rooms; test that the way back always reaches the narrow gate (40 seeds).
- [x] A relic ties one cord per property; nothing drops in the night.
- [x] Guide: silent after 3 ignored counsels, returns on `guideTurned`.
- [x] Night: recollection restores nothing; struck shades multiply; tending the brother ends it.
- [x] Hidden moment changes no stat and never appears to a player praying 4+ times in 120 s.
- [x] `npm test` → 16 passed.

### Task 3: Drawing
**Files:** `src/render/{stage,friar,world,actors}.ts`
**Consumes:** `Game`, `Level`.
- [x] Stage: renderer, fog, one directional light, four pooled candle lights, bloom, three moods.
- [x] Friar from primitives; world and creatures as instanced meshes.

### Task 4: Shell
**Files:** `src/{main,hud,audio,input}.ts`, `src/style.css`
- [x] Fixed-tick loop; third-person camera with wall pull-in; events to sound and text.

### Task 5: Verify in a browser
- [ ] `npm run build` passes type-check and bundles.
- [ ] Play: Carmel → dwelling → take and lay down a relic → narrow gate → night → brother → ending.

### Task 6: Deploy workflow
**Files:** `.github/workflows/deploy.yml`
- [x] Test, build, publish `dist` to Pages on push to `main`.
