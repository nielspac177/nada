# Design: first playable milestone (working title "Nada")

Status: proposed, awaiting approval. Date: 2026-11-28.
Background and sources: `reports/Browser game graphics 2026.md`.

## Intent

A free, third-person, dark action-RPG that runs in a web page and teaches the
Carmelite path to union with God (St John of the Cross, St Teresa of Ávila) by
letting the player fall into a looter's habits and then taking them away.
It should also carry the values of the Monk Mindset app (to be supplied by the
owner; not yet known).

## Goals for this milestone

- About ten minutes of play, in a desktop browser, deployable to GitHub Pages.
- You see the friar: a robed Discalced Carmelite figure, third-person camera.
- One hub, one dwelling, one enemy family, a working loot loop, the first night.
- Something small enough to show a Carmelite friar or nun for correction.

## Non-goals (later milestones)

Dwellings II–VII, the second night, the ending, mobile tuning, saved progress,
music, multiplayer.

## Anti-goals (would make it a failure even if it runs)

- A bar that fills toward "Union", or any ending where union is won by skill.
- Prayer shown as a technique that produces results on demand (no breath or
  biofeedback mechanic that claims to cause grace).
- Visions or consolations as rewards worth seeking.
- A lone-warrior game with nobody to serve.
- Streaks, leaderboards, purchases.
- Copying any existing game's names, characters, art or levels.

## What the player does

1. **The Carmel (hub).** A small walled courtyard at dusk: your cell, an
   oratory in the middle, a common store, and one sick brother. You can tend
   him, pray in the oratory, and give gear to the common store. Nothing is
   owned privately.
2. **The First Dwelling.** Through the gate, a randomly generated ruin in fog.
   Reptile-like creatures swarm in from outside. You fight with a staff
   (melee) and with a spoken Word (ranged), after the Rule's "sword of the
   Spirit".
3. **Loot.** Creatures drop relics with random properties. Each property makes
   you stronger and adds a *cord*. Cords are shown plainly on the friar.
4. **Recollection.** Standing still and holding a key recollects the friar.
   Early on this restores him generously. It prepares; it never guarantees.
5. **The first night.** At the end of the dwelling, drops stop, damage numbers
   vanish, recollection gives nothing back. Pushing harder does not help.
   Staying, and going back to the sick brother, does. The demo ends there.

## Rules that carry the teaching

- One retained cord blocks the way on, however much else was given up (John's
  bird held by a thread).
- Enemies grow from the player's own habits: hoarding strengthens one kind,
  repeating the most rewarding action strengthens another.
- The only lasting record of progress is how the brother was treated.
- Light is never produced by the player. It is constant; the player only
  stops blocking it.

## Guides (owner's request)

A guide appears from time to time when the player is going the wrong way
(hoarding cords, forcing recollection in the night, neglecting the brother)
and points toward the right one.

- The three guides: St John of the Cross, St Teresa of Ávila, and an unnamed
  English monk for *The Cloud of Unknowing* (its author is anonymous; a
  Carthusian is a common guess, not a known fact, so he is never named).
- They speak only in their own written words, quoted with book and chapter.
  No invented dialogue is put in a saint's mouth.
- If the advice is ignored several times, the guide falls silent and stops
  appearing (owner's request).
- Claude's proposal, for the owner to accept or reject: the silence is not
  final. If the player turns back on their own, the guide returns. Permanent
  abandonment would teach something the tradition does not say.
- This milestone: John only, in the First Dwelling and the night. Teresa and
  the Cloud monk come with later dwellings.

## Hidden moments (owner's request)

Rare scenes drawn from the saints' own accounts, such as Teresa's vision of
the angel with the fiery dart (Life, ch. 29) and the crucified Christ seen
from above that John drew in ink.

- They come unbidden, cannot be triggered or collected, and give no power,
  item or progress. This keeps them clear of the anti-goal above.
- Claude's proposal: a player who goes hunting for them stops finding them.
- This milestone: one such moment, to prove the idea.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **three.js, code only, everything generated in code** (chosen) | No asset licences, tiny download, a robed figure needs no leg animation. Looks stylised, not realistic. |
| three.js with downloaded CC0 characters and animations | Better-looking characters sooner, but a third-person animated character is the hardest part for a first build, and there is no CC0 Carmelite friar. |
| Babylon.js 9 with built-in physics and navigation | Fewer parts to assemble, but smaller community and no comparable horde game found. |

Chosen by Claude because the owner asked Claude to make the technical calls.

## How it gets built (Claude's calls)

- three.js pinned to one exact version, newer graphics API with automatic
  fallback to the older one; TypeScript; Vite for bundling.
- Game rules (combat, loot, cords, level generation, the night) kept separate
  from drawing, so they can be tested without a browser.
- Look: near-black, fog, one warm light, glow on candles and eyes; brown habit
  and white mantle on the friar. Sound synthesised in the browser.
- Enemies drawn as many copies of one shape for speed.

## Left to the builder

Exact numbers (health, damage, drop rates), dungeon layout algorithm, camera
feel, key bindings.

## Monk Mindset principles in the game

Taken from public descriptions of the app (seven principles), not from the
app itself, which was not connected.

| Principle | Where it lives in the game |
|---|---|
| Meditation and prayer | The oratory; recollection |
| Community and family life | The sick brother and his bell |
| Personal wellness | Rest in the cell restores the friar |
| Work and study | Drawing water at the well and watering the garden |
| Love as the purpose of life | The ending and the only record kept |
| Detachment | Cords, the common store, the narrow gate |
| Deciding well | Each relic is a choice to take up or leave |

## Open, for the owner

- All on-screen quotations must be checked against the modern ICS editions
  before release; the research used older public-domain translations.
