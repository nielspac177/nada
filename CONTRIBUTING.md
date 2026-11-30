# Contributing

Thank you for looking. This is a small personal project, so please open an
issue before a large change.

## Before you send a change

```bash
npm ci
```

```bash
npm test
```

```bash
npm run build
```

Both must pass. The same two commands run on GitHub before the site is published.

## Rules of the house

1. **Read [docs/design.md](docs/design.md) first.** It lists what the game must never become: no bar toward union, no ending won by skill, no scores, streaks or purchases.
2. **The saints say only what they wrote.** A line given to St Teresa, St John of the Cross or the *Cloud* must come from a named edition, with book and chapter, checked against the text. Do not write one from memory.
3. **Invented text is marked as invented**, in a comment next to it, and is never put in a saint's mouth.
4. **Rules and drawing stay apart.** `src/sim/` holds the rules and must not import three.js. A change to the rules comes with a test in `tests/sim.test.ts`.
5. **Every line on screen exists in Spanish too** (`src/i18n.ts`, `src/sim/*.es.ts`). A test fails if one is missing.
6. **Every asset has a source and a licence** in [CREDITS.md](CREDITS.md) before it is added.

## Licence of contributions

By sending a change you agree that code is under the MIT licence and that
text and art are under CC BY 4.0, as [LICENSE](LICENSE) and
[LICENSE-CONTENT.md](LICENSE-CONTENT.md) say.
