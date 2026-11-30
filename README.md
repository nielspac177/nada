# Nada

A third-person action game that runs in a web browser. You are a Carmelite
friar who crosses six ruined dwellings and two nights, after the writings of
St Teresa of Ávila, St John of the Cross and *The Cloud of Unknowing*.

**Play it:** https://nielspac177.github.io/nada/ (English and Spanish; add `?lang=es` for Spanish)

It needs a recent desktop or mobile browser. Nothing is installed.

## Run it on your computer

Requires Node.js 22 or later. Check with:

```bash
node --version
```

Then:

```bash
git clone https://github.com/nielspac177/nada.git
```

```bash
cd nada
```

```bash
npm ci
```

```bash
npm run dev
```

Vite prints a local address. Open it. You should see the title screen, with
the word NADA and a Begin button.

## Controls

| Key | What it does |
|---|---|
| W A S D | walk |
| mouse or arrow keys | look; the wheel zooms |
| click or J | the staff, three blows in a run |
| right-click or K | the Word, from a distance |
| Q | call on the Name, all round you |
| Shift, F | side-step and sweep, once the friar has learned them |
| E | act (open, read, tend); skip a film |
| R | be still |
| X | lay a relic down; next reading, while one plays at the lectern; at the gate at home, go back to another dwelling |
| M | map |
| N | sound on or off |
| P | retro picture, with large pixels, on or off |
| - and = | softer, louder |

On a phone the left thumb walks, a drag looks, and buttons do the rest.

## What is in it

- A Carmel to come home to: a brother to tend, a garden, an oratory, a lectern.
- Six dwellings in ruins, made afresh from a seed, each with its own lesson at the narrow gate.
- Things off the road: inscriptions with the teachers' own words and their source, and invented leaves from a friar and a nun who went this way first.
- Two nights, of dryness and of abandonment, and a dark that returns.
- English and Spanish throughout.

## What it does not do

The design sets these limits on purpose (see [docs/design.md](docs/design.md)):
there is no bar toward union, no ending won by skill, no streaks, scores,
leaderboards or purchases. Prayer is not a technique that pays out.

The saints speak only words that were checked against a named source. The
text the game invents is marked as invented in the code.

## Tests

```bash
npm test
```

This runs the rules of the game without a browser. `npm run build`
type-checks and builds the site into `dist/`.

The rules live in `src/sim/` and know nothing about drawing. `src/render/`
draws them with three.js. That split is what lets the rules be tested alone.

## Data and safety

- No account, no tracking, no analytics. The game makes no network calls of its own beyond loading its files.
- Your progress and language are kept in your own browser (`localStorage`). "Copy save code" gives it to you as text to move to another device.
- The book of names at the end is kept in your browser only.

## Limits

- The long nights have been tested by the automated rules, and little by hand. Their difficulty is a guess.
- The picture of the dwellings and the nights has not been reviewed by a Carmelite.
- Performance on old phones has not been measured.

## Status, contributing, licence

This is a personal project in active change; see [CHANGELOG.md](CHANGELOG.md)
and the plan in [docs/plan-moradas-pintadas.md](docs/plan-moradas-pintadas.md).
To help, read [CONTRIBUTING.md](CONTRIBUTING.md).

Code: [MIT](LICENSE). The game's own writing and art:
[CC BY 4.0](LICENSE-CONTENT.md). Music, textures and the saints' words keep
their own terms; see [CREDITS.md](CREDITS.md).
