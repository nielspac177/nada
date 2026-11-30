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

# The whole game (proposed 2026-11-28, awaiting approval)

Everything below is Claude's proposal. It follows Teresa's seven dwelling
places and John's two nights as read in the research notes. The match
between a dwelling and a game rule is a teaching sketch, not doctrine, and a
Carmelite should correct it.

## Shape

| Part | Source | What the player meets | Guide |
|---|---|---|---|
| Dwelling I (built) | Interior Castle I | Reptiles crowd in. Relics tie cords. The narrow gate wants empty hands. | John |
| Dwelling II | IC II: the soul begins to hear the call | The Carmel's bell reaches into the ruins. Creatures try to drown it. One trip is not enough: the friar must go home, pray, and come back. | Teresa |
| Dwelling III | IC III: the ordered life, the rich young man | Everything goes well and the game starts counting the friar's good deeds. A proud creature feeds on that count. It weakens only when he serves with no count shown. | Teresa |
| First night | Dark Night I | Moves here from the end of Dwelling I. Drops, numbers and recovery are withdrawn. | John |
| Dwelling IV | IC IV: the two fountains | A second strength fills by itself and no key triggers it. Few creatures remain. At home the well now rises without the rope. | The monk of the Cloud |
| Dwelling V | IC V: the silkworm; "the most certain sign" | Almost no fighting. The work is at home: a difficult brother to love. | Teresa |
| Dwelling VI and second night | IC VI; Dark Night II | Trials and misunderstanding. Unasked visions that advance nothing. Then control is taken from the player. | John |
| Dwelling VII | IC VII: Martha and Mary | No final enemy and no treasure. Control returns in the Carmel at dawn, for ordinary work. | Teresa |

## Rules that hold to the end

- Relics thin out from Dwelling IV and stop after V.
- Each dwelling asks less of the player's hands than the one before
  (Teresa's four waters, from the well to the rain).
- No bar fills toward union. Dwellings IV to VII open on a schedule the
  player cannot see or force.
- The only record kept is still the brother's candles.

## Also needed

- Progress saved in the browser.
- A Spanish version using the saints' original Spanish.
- Words for the monk of the Cloud from a public-domain edition, checked
  before use.

## Order of work

1. Dwellings II and III, Teresa as guide, saved progress, the night moved
   to follow III.
2. Dwellings IV and V, the monk of the Cloud.
3. Dwelling VI, the second night, Dwelling VII and the ending.
4. Spanish, phones, and a Carmelite's review.


# Independent review log (2026-11-28)

Builder: Claude. Inspector: Codex CLI 0.166.0 (model reported by the client:
gpt-6.1-sol), fresh read-only sessions, against this document, base commit
`fbf5d53`. The inspector read the code; it ran nothing.

- Round 1, commit `9a2c5de`: REVISE, 10 findings (save validation, unsaved
  phases, completion not saved, missed autosaves, fifth and sixth gates not on
  a hidden schedule, pride falling without service, farmable lights, brother
  timers running in the second night, mouse lost on touch laptops, render
  capacity below spawn count). All accepted and fixed in `ace77e7`.
- Round 2, commit `ace77e7`: REVISE, 5 findings (expired timer breaking saves,
  a kill counting as service, creatures in the fifth dwelling, no guide for a
  neglected brother, a citation without its chapter). All accepted and fixed
  in the commit after this log.
- The round-2 fixes have not been inspected by the other provider. The
  inspection budget of two rounds is used up.
- Round 3, commit `fe4fba5`: REVISE, 6 findings (brother's call and timers not
  saved, guide silence and the hidden moment not saved, the guide not
  returning after the newer counsels were heeded, key presses lost on fast
  screens, more relics on the ground than could be drawn, a guide event
  wiping the second night's words). All accepted and fixed in the commit
  after this line. Those fixes have not been inspected by the other provider.

# Save codes and the book of the Carmel (2026-11-28)

Asked for by the owner. A save can be copied as a text code and entered on
another device; it passes the same validation as a stored save. The owner
also asked for a winners' table. Because a ranked table is one of this
design's anti-goals, what was built is a book: the names of those who reached
the end and the date, with no score, time or order of merit. It is kept on
each device until a shared database is configured in `src/book.ts`.
- Round 4, commit `687f802` (films, skies, book): REVISE, 7 findings (the
  brother's timer running during a film, a film's length tied to the game
  clock and not to the picture, laying a relic down past the drawing limit,
  sky textures loaded again on every return home, the mouse captured on a
  finished game's ending, the book saying "Written" when nothing was saved,
  one-shot music restarting). All accepted and fixed in the commit after this
  line. Those fixes have not been inspected by the other provider.

## Fighting, after the research in `reports/Finishing the game.md`

What changed, and the rule each change has to keep.

- **Three blows in a run.** The third is wide, heavier, and throws creatures back. Given from the start.
- **The Name** (Q, or the Name button). He calls aloud and a ring of light drives back and dazes everything round him. It costs half his spirit, and spirit only comes back in stillness, so its strength is borrowed from prayer. In the night it does what every blow does there: it makes things worse.
- **The side-step** (Shift, L, or the Step button). A short dash during which no blow lands. Given after Dwelling I. The cords slow it, like walking.
- **The sweep** (F, or the Sweep button). A committed wind-up, then the staff goes all the way round and leaves creatures dazed. Given after Dwelling II.
- **Nothing new is given after that.** From the first night on, skill is not what carries him. There is no experience bar and no strength number that grows.
- **Fair creatures.** Every blow is warned: the creature swells and turns pale first. At most two strike at once; the rest keep off and circle, and from Dwelling II they go for his back. Vipers lose their blow when struck. The toad slams the ground and is left open. The glutton charges in a straight line and is left open. Deeper in they are a little tougher (12% health and 10% harm per dwelling) and a little quicker to strike, never much bigger.
- **Help that comes unasked.** When he is overwhelmed (six or more close, or three with his health under a third), help may come: the creatures are thrown back and dazed, and part of his health returns. Psalm 90:11 is shown. It kills nothing, so the fight stays his (*Dark Night* II.23.6). No key brings it, nothing on screen shows when it is due, it cannot come again for at least 90 seconds, and it does not come in the night. There is no meter and no currency for it (CCC 2005).

Not done from the report's list: an always-on hidden floor of help separate from the visible gift, late "enemies" that look like goods, and a title-screen line saying the game is short and will take things away.

## Spanish

The game can be played in Spanish. The rules keep their English text; `src/i18n.ts` translates each line as it reaches the screen, so saved games and tests are the same in both languages. The language follows the browser, and a link on the title screen switches it.

John of the Cross and Teresa of Ávila appear in their own Spanish, copied from an online text that names no edition (pages listed in `research_notes/Spanish quotes.json`). The Cloud of Unknowing and the Rule are translated here from the game's English and marked "trad. propia". The psalm is Torres Amat's version. All of these need checking against a critical edition.

The 25 films have Spanish versions in `public/vision/es/`, with the same pictures and music, a Spanish narration and Spanish captions. Their texts and where each quotation came from are in `research_notes/films/es/`. Teresa and John are in their original Spanish; Scripture is Torres Amat (Scío for the Canticle); the Cloud, the Rule, Thérèse, Brother Lawrence and Rūmī are translated here from the game's English.

## Off the road, dusk and the two nights (2026-11-29)

Asked for by the owner: a larger story, things to find, reasons to explore, a nun who went this way too, more fighting, longer nights, and the two nights shown as dryness and abandonment.

**Wider ruins.** Each dwelling has up to four side rooms off the road. Nothing obliges the friar to enter them.

**What is found.** Three kinds of words, kept apart in `src/sim/finds.ts`:
- *Inscriptions and emblems*: the teachers' own words, with book and chapter, taken only from passages already checked in `research_notes/`. Each dwelling carries lines from its own part of the books. The emblems are the books' images set up in stone: the bird on a thread, the water wheel, the window, the two basins, the cocoon.
- *Leaves*: INVENTED. An unnamed friar's notebook (brown ink) and the letters of an unnamed nun who answers him, one dwelling at a time (black ink). Neither is a saint. His last leaf shows he is the sick brother the player has been nursing. She cut her own name from the walls (the *marks*), and her last leaf is folded in the lectern's book after the second night.
- *Nothing*: the sixth dwelling's side rooms hold empty niches.

A find gives no strength and no total is shown (owner's choice). What was found can be read again at the lectern with X. It is saved.

**Candles.** Unlit stands in the rooms can be lit by day. In the night a thought cannot reach the friar beside one. It prepares; it does not end the night.

**An old creature** nests in the furthest side room of Dwellings I to IV: a hard fight for whoever goes looking.

**Dusk** (Dwellings I to III, owner's choice). Half way in, the light goes for a minute. Creatures come in waves and fighting is right. The gate cannot be found until the bell.

**The first night: dryness.** It now has two parts. For the first watch (50 seconds) the doorway home does not show. Creatures come all night and are fought as usual. Among them are the pale ones, which are the friar's own thoughts ("You pray to a wall", "You were never called"). Their touch takes spirit, the taste for prayer. A pale one that is struck still splits in two, so the lesson of the night is kept: the skill is to fight what has teeth and leave the thoughts alone. The sweep and the Name are dangerous here.

**The second night: abandonment.** Before control is taken, there are 50 seconds of struggle in which things are taken one at a time: the Word, then the staff (blows pass through), then the side-step, then his feet. The thoughts are harsher ("Unloved", "No one is coming"). He cannot die in it. Then the dark turns to fire as before.

The thoughts are invented and quote no one. *Dark Night* I.8 to 10 and II.5 to 7 describe both states; a Carmelite should check that the game's picture of them is fair.

Not built from the brainstorm: sealed doors, a room that exists only at night, a pilgrim to carry home.

### Harder nights, the small flame, darkness at home (2026-11-29, owner's request)

- **First night.** The watch is 75 seconds. Waves are larger, toads come with them, and up to twenty pale ones. Each touch of a pale one says its line, takes 12 spirit, hurts twice as much, and leaves him in *doubt* for three seconds: slower, with weaker blows, and the edges of the screen close in.
- **Falling is no way out.** To die in the ruins in either night no longer wakes him at home. He comes to where the night began. So that this cannot become an endless loop, each fall in the first night shortens the watch still ahead by 15 seconds, and after three falls in the second night he can no longer fall.
- **The small flame.** When the watch ends a small flame shows and goes toward home over the floor. It moves only while he is within seven paces, and it hides for six seconds if he strikes a thought. The doorway home opens only when the flame has reached it. **Corrected 2026-11-29 against the text.** Claude first read this flame as faith. John says otherwise of that line of the poem: "its love alone, which burns at this time, and makes its heart to long for the Beloved, is that which now moves and guides it" (Dark Night II.25.4, tr. Peers, checked on CCEL). So the small flame is love, burning in the heart, and it guides. Faith is the dark guide elsewhere in John (Ascent II.4.2, per `research_notes/Symbols/john.md`), and is not this flame.
- **Second night.** The struggle is 70 seconds, the thoughts come faster and hurt three times as much, and toads come with the vipers.
- **At home in the first night.** The thoughts follow him into the Carmel. Nothing with teeth gets in. They cannot reach him beside his brother.

### Longer nights, trust, the dark that returns, sunrise (2026-11-29, owner's request)

- **Lengths.** The first night's watch is 3 minutes before the flame shows. The second night's struggle is 5 minutes, with the powers taken at 1, 2 minutes 10, 3 minutes 20 and 4 minutes 30. A fall in the second night no longer restarts it; after three he cannot fall.
- **The only way out is trust.** At any moment of the second night's struggle he may hold R, stand still and not fight for five seconds. The struggle ends and he is carried. Fighting on to the end loses everything piece by piece and arrives at the same place. Nothing is promised for trusting except that the fighting stops; the night that follows is the same.
- **Reloading (2026-11-30, the owner's decision).** Reloading during the first night does not skip the watch. He is back where the night began, with the same time left. The second night is still not saved.
- **The fire film (2026-11-30, the owner's decision).** After its first second it can be left like any other film. Nothing else the player presses in that part of the second night does anything.
- **The last morning (2026-11-30, the owner's decision).** The dark may still return then.
- **The dark returns.** From the end of the first night until the end of the game, every three to four minutes the dark falls for 60 seconds, at home or in the ruins, with the thoughts in it (the harsher ones from the sixth dwelling on). Nothing with teeth comes with it. Striking a thought adds 8 seconds. It is not saved: a reload starts the wait again.
- **Sunrise.** Each night ends with the sky going from dawn to morning over 40 seconds, the light swelling and settling, and warm light rising over the screen.

## The symbols are the saints' own (2026-11-29, owner's rule)

The owner's words: the symbolism in the game "debe ser igual a los escritos místicos de Juan de la Cruz y de Teresa de Ávila, tener los mismos simbolismos".

What this means in practice:

1. **Every symbol the player sees has a passage behind it.** A colour, a creature, a material, a light, a sound that carries meaning must be traceable to a place in Teresa or John, by work, chapter and paragraph. The passages are kept in `research_notes/Symbols/`, each copied from a text that was opened, never from memory.
2. **A symbol means in the game what it means in the text.** If Teresa's reptiles are the things of the world that come in with the soul, they are not also something else here.
3. **Where the game needs something the saints did not give, it is plain, not symbolic,** and it is listed below as invented. An invented image must not look like one of theirs.
4. **A painter is a manner, not a meaning.** The dwellings may be painted after Zurbarán or Monet; what is in the picture still comes from the text.
5. **When the text and a nice idea disagree, the text wins.**

### The first dwelling (built 2026-11-29)

| What the player sees | Where it comes from |
|---|---|
| Walls black and shining, like tar | "quitar esta pez de este cristal"; "un paño muy negro" over a crystal in the sun (Moradas I.2) |
| A little amber crystal showing through, lit from inside | the sun at the centre "no pierde su resplandor"; "no llega casi nada la luz que sale del palacio donde está el Rey" (I.2) |
| Specks and half-closed lids over the screen, which nothing clears | "llevase tierra en los ojos, que casi no los pudiese abrir" (I.2) |
| Vipers | "culebras y víboras y cosas emponzoñosas" in the first rooms (I.2, per the ledger; this row not re-checked by Claude) |
| Dark earth floor; amber as the colour of the light | the game's own. Teresa names no colour for the light. |
| The light falls from the narrow gate | the game's own, in keeping with the light coming from the King's palace |

### The second dwelling (built 2026-11-29)

All passages checked by Claude against the 1910 Spanish text and the Stanbrook English.

| What the player sees or hears | Where it comes from |
|---|---|
| In the first dwelling no chant is heard; here it is | "los primeros son como mudos, que no oyen"; these "entienden los llamamientos que les hace el Señor" (Moradas II.1) |
| The Carmel's bell reaching into the ruins; go home, pray, come back (already in the game) | the calls come "con palabras que oyen á gente buena, ú sermones, ú con lo que leen en buenos libros… ú enfermedades, trabajos" (II.1). A bell is the game's stand-in for these ordinary calls. |
| Far cannon, and the ground shaking a little | "andan los golpes y la artillería de manera, que no lo puede el alma dejar de oir" (II.1) |
| More bare crystal than in the first dwelling | "como van entrando más cerca de donde está, su Majestad es muy buen vecino" (II.1). How much more is the game's guess. |
| The friar's staff ends in a cross (already in the game) | "no hay mejores armas que las de la cruz" (II.1) |
| The blue cast of the light | the game's own. Teresa names no colour here. |

The fighting effects are kept in the first dwelling although its souls "do not hear": the sound before a blow helps the player, and taking it away would punish him for a symbol.

### The third dwelling and the first night (built 2026-11-29)

| What the player sees | Where it comes from |
|---|---|
| Walls of one height, every column whole, no rubble | these souls are "well-ordered in their conversation and dress, and those who own a household govern it well" (Interior Castle III.1.8, Stanbrook; the Spanish «muy concertadas» is in the ledger but Claude could not find it in the scan) |
| Pale, dry, dusty stone; no tar | "las grandes sequedades en la oración" (Moradas III.1); the vermin are "de las primeras piezas" (III.1) |
| The count of good works and the creature that feeds on it (already in the game) | "no bastó á el mancebo, cuando le dijo el Señor, que si quería ser perfeto" (III.1): the rich young man who keeps something back |
| First night: grey, things fading a few paces off | "prima noche, que es cuando se acaba de carecer del objeto de las cosas" (Ascent I.2.5, from the ledger) |
| First night: the crystal's light almost gone | "God turns all this light of theirs into darkness, and shuts against them the door and the source of the sweet spiritual water" (Dark Night I.8.3, checked on CCEL) |
| Drops, numbers and recovery withdrawn in the night (already in the game) | the same passage: what they "were tasting in God whensoever and for as long as they desired" is taken away |
| Clean masonry over the crystal; how much crystal shows; the golden cast | the game's own |

**Open, for the owner.** Teresa says the vermin belong to the first rooms and are left behind here. The game still puts ten vipers in a room of the third dwelling. Changing what comes at the friar here is a change to the rules, not to the picture, so it was left alone.

### The fourth dwelling (built 2026-11-30)

Checked by Claude against the 1910 Spanish scan, except where it says otherwise.

| What the player sees or hears | Where it comes from |
|---|---|
| Two basins that fill in different ways | "estos dos pilones se hinchen de agua de diferentes maneras" (Moradas IV.2) |
| One fed by an aqueduct, heard from some way off | "viene de más lejos por muchos arcaduces y artificio"; "hace ruido" (IV.2) |
| One with no pipe, full and silent, with a stream running from it | "viene el agua de su mesmo nacimiento, que es Dios", with "grandísima paz y quietud"; "procede un gran arroyo" (IV.2); "fills quite noiselessly" (Stanbrook) |
| Smoke round the friar with no fire, only while the quiet lasts | "un brasero adonde se echasen olorosos perfumes; ni se ve la lumbre, ni donde está, mas el calor y humo oloroso penetra toda el alma" (IV.2) |
| More crystal bare, paler and finer stone | "nearer the King's dwelling they are very beautiful" (IV.1, Stanbrook only) |
| Few creatures (already in the game) | "pocas veces entran las cosas ponzoñosas" (IV.1) |
| The shape of the basins, the colour of the water, how much crystal shows | the game's own |

The silent basin is always full. It does not fill as the player goes on, because that would be a bar toward union. The smoke follows the quiet, which no key brings. Neither fountain does anything for the friar.

### The fifth dwelling (built 2026-11-30)

Checked by Claude against the 1910 Spanish scan.

| What the player sees | Where it comes from |
|---|---|
| Silk across the rooms, and a cocoon round the last one | "comienza á labrar la seda, y edificar la casa á donde ha de morir. Esta casa querría dar á entender aquí, que es Cristo" (Moradas V.2); "El es la morada" (V.2) |
| The narrow gate stands inside the cocoon | the game's own placing. The house where the worm dies is the way on. |
| The gate stays shut until the difficult brother has been served (already in the game) | the love of neighbour, "la más cierta señal" (V.3); weaving is "quitando nuestro amor propio y nuestra voluntad" (V.2) |
| No creature gets in (already in the game) | "they cannot enter the fifth mansion" (V.1, from the ledger, English only, not re-checked). The "lagartijillas" of V.1 are said of the prayer before this one, so there are none here. |
| No butterfly here. White butterflies are seen afterwards, in the Carmel | it "sale del mesmo capucho" (V.2): it comes out once the worm has died |
| A road that winds inward, the shape and whiteness of the cocoon, pale stone, how much crystal shows | the game's own |

**The cocoon stands for Christ, so it is not a thing to be worked.** It is whole from the first visit. No key, count or service adds a thread to it. Mulberry leaves and entering "without a door" are in the ledger in English, but Claude did not find them in the scan, and they are not used.

### The Carmel's sky (2026-11-30, owner's request)

The owner's words: "quiero que carmel tenga el cielo como starry night, excepto durante las noches oscuras, ahi podemos poner algo mas tenebroso".

- **Clear nights.** The Carmel's sky is after Van Gogh's *The Starry Night* (1889, public domain): his manner, in a composition of its own that goes all the way round the court. The painting is not copied or used as a picture, and nothing is taken from other games made from it. At home it is always a clear night, early, deep or late.
- **Sunrise** comes only after each dark night and on the last morning, in the same turning wind.
- **Dark nights.** In the first night, and whenever the dark returns while he is at home, the sky is black and dull red, after Goya's Black Paintings. It turns faster and closes in, with no star and no moon. There is no face or figure in it.
- **What it means: nothing.** The stars, the moon and the whirl are the owner's choice of painting, not symbols from Teresa or John. John's night is dark because the soul is blinded, not because the sky is angry, so nothing in the game may explain the whirl. The ruins still have no stars: there the light comes from the centre.

### Crystal throughout (2026-11-30, owner's request)

This replaces what the tables above say about bare blocks, masonry and how much crystal shows.

| What the player sees | Where it comes from |
|---|---|
| Walls, arches, columns, doorways and rubble are all crystal | "un castillo todo de diamante ú muy claro cristal" (Moradas I.1, checked in Spanish) |
| In I and II, pitch lies over it as a black coat with ragged edges; from III on there is none | "quitar esta pez de este cristal" (I.2, checked). How much lies where is the game's. |
| The pitch is wet and catches a little of the sky; in the nights almost none | the game's own, so that the shapes under it can be made out. It is still black. |
| Warm light inside, the same under the pitch | the sun "no pierde su resplandor" (I.2, checked). Its warmth is the game's. |
| In I and II the floor is earth; from III on it is crystal | the game's own |
| **The crystal is clearer in each dwelling, until it is almost like water** | **the owner's wish, not Teresa's.** She does not say how clear each dwelling is. It goes with the light reaching further the nearer one is, but she says that only of the first dwellings and, the other way round, of the seventh. |
| Diamond points, cut crowns, six-sided columns | the game's own. Diamond points are a way of dressing stone, used on some old Castilian fronts (from general knowledge, not looked up). No spires and no cold blue: it must not be a castle of ice. |

**It must not become a bar toward union.** How clear the crystal is depends on the dwelling alone and on nothing the player does, and the nights put its light out wherever they fall.

### The sixth dwelling, the rapture and the second night (built 2026-11-30)

| What the player sees | Where it comes from |
|---|---|
| The crystal brightens now and then, with no sound | "á manera de una cometa que pasa de presto, ó un trueno, anque no se oye ruido" (Moradas VI.2, checked in Spanish) |
| A spark that comes and goes out | "en este fuego del brasero encendido, que es mi Dios, saltaba alguna centella" (VI.2, checked). That it goes out is in the ledger in English only. |
| The rapture: nothing answers the player | "manda el Esposo cerrar las puertas de las Moradas, y an las del Castillo y cerca" (VI.4, checked) |
| The sight goes up and the body stays | "vuelo del espíritu le llamo yo", "un movimiento tan acelerado del alma" (VI.5, checked). That the view rises toward the palace is the game's. |
| "Your hands are cold." | "se enfrían las manos y el cuerpo" (VI.4, checked) |
| Chant (*Veni Sancte Spiritus*) while it lasts; eighteen seconds | the game's own |
| It comes between the two nights, and never after the second | John: raptures cease in those "purified by the second night of the spirit" (Dark Night II.1.2, checked on CCEL) |
| Second night: the log | fire "begins to dry it", causing it "to shed the water"; makes it "black, dark and unsightly"; "begins to kindle it externally"; "at last transforms it into itself" (Dark Night II.10.1, tr. Peers, checked on CCEL). He also says it gives off a bad smell. There is no smoke in that passage, so there is none here. |
| The gate's light is out in the second night | the soul feels God has "flung it into darkness" (Dark Night II.6.2, from the ledger) |
| Wide rooms under high walls, the cold cast, where the log lies | the game's own |

**The rapture is not a reward.** It comes at most once in the whole game, at a hidden time, and a player may finish without it. It waits while he is looking for lights, while the dark is down and while any creature is near. It gives no strength, no find and no mark, and is saved only so that it cannot come twice. It cannot be skipped. Where the system asks for less motion, the view hardly rises.

**The log answers to nothing he does.** It goes on with the night: it dries and blackens through the struggle, and kindles once the struggle is over, whether he fought to the end or trusted. Trusting ends the struggle sooner, so the log then blackens quickly.

**For a Carmelite:** whether the rapture may be shown this way, and whether the log and the friar may stand side by side, since in John the log is the soul.

### The seventh dwelling and the ending (built 2026-11-30)

Checked by Claude against the 1910 Spanish scan, except where it says otherwise.

| What the player sees or hears | Where it comes from |
|---|---|
| He finds himself inside. There is no door, in or out | nobody enters by effort: "no door is required to enter it" (Moradas VII.2.2, from the ledger, English only, not re-checked) |
| Two windows, two beams, one light on the floor | "como si en una pieza estuviesen dos ventanas por donde entrase gran luz; anque entra dividida, se hace todo una luz" (VII.2) |
| No music | "solo El y el alma se gozan con grandísimo silencio" (VII.3) |
| Beasts heard a long way off; nothing comes in | "fieras ponzoñosas, y se oye el ruido, naide entra" (VII.2, from the ledger, not re-checked) |
| The palace is no longer on the skyline | the game's own: this is inside it |
| After 45 seconds the bell rings and he is at home with work to do | "de esto sirve este matrimonio espiritual: de que nazcan siempre obras, obras" (VII.4). The bell and the time are the game's. |
| The game ends after one piece of work and one time of prayer, in either order | "Marta y María han de andar juntas" (VII.4) |
| Light rain on the well on the last morning | "como si cayendo agua del cielo en un río ú fuente, adonde queda hecho todo agua" (VII.2). The well stands in for the "fuente". |
| The size of the room, the gold of the light, walls almost like water, the sky after Turner | the game's own |

**There is no figure in the light,** of God or of the King. Nothing is said, given or counted in the room. He can only walk, slowly; no key does anything else. If the game is closed there, it opens again at home in the morning. The part of the ending already done that morning (work or prayer) is not saved, so closing the game then means doing it again.

**Prayer is not a technique here either.** Kneeling once is enough. How long he kneels makes no difference, and the order does not matter.

**Two things still at odds with the texts, for the owner.** The dark still returns in the Carmel on the last morning ("until the end of the game", the owner's earlier request), while John has peace after the second night. Teresa does say that the creatures gather again for a short while in those who have reached this dwelling (VII.4.1, from the ledger, not re-checked), so it may stand.

**For a Carmelite:** whether the spiritual marriage may be shown at all, even as an empty room and light.

### The mirrors (built 2026-11-30)

Catherine's idea: "maybe make the castle out of mist and fog and mirrors", "I think the mirrors are important". Both are in Teresa, in one passage. *Vida* 40.5 was read in two Spanish web texts (clerus.org, santaclaradeestella.es) that agree on the words used here, and in David Lewis's English (ccel.org; his 40.8-9). Neither Spanish page is a critical edition, and the two may share a source.

| What the player sees | Where it comes from |
|---|---|
| A clear mirror in the wall | the soul "como un espejo claro toda" (Vida 40.5) |
| A light at its centre, with no figure in it | "en el centro de ella se me representó Cristo nuestro Señor" (Vida 40.5). That it is only a light is the game's, as in the seventh dwelling. |
| In I and II a black mist covers it and the light cannot be seen | mortal sin is "cubrirse este espejo de gran niebla y quedar muy negro, y así no se puede representar ni ver este Señor" (Vida 40.5). Where the mist is, and how thick, follow the pitch and are the game's. |
| In a glimpse the mist clears and the light is there | "aunque esté siempre presente dándonos el ser" (Vida 40.5). Seeing it in a glimpse is the game's. |
| The friar is not in the mirrors of I-VI | "no nos vemos en este espejo que contemplamos, adonde nuestra imagen está esculpida" (Moradas VII.2, checked in Spanish and English). There the mirror is Christ, and we do not see ourselves in it through our own fault. Showing this as a missing reflection is the game's. |
| He is in the mirror of VII | the game's |
| Where the mirrors are, their rims, the pair in III | the game's own |

The mist depends on the dwelling and never on what the player does, or it would be a bar. Looking gives nothing, is saved nowhere and is counted nowhere.

**Left out on purpose.** Teresa's broken mirror, which is said of heretics. John's "cristalina fuente": in his commentary it is faith (*Canticle* XII, Lewis's English), so it is not one of these mirrors. The Godhead as "un muy claro diamante ... o espejo", in which all we do is seen (Vida 40.10), is a different mirror and is not used.

### How the creatures are drawn (2026-11-30)

A manner of drawing, with no meaning (rule 4). Those that can be fought are in ink, after Martin Schongauer's engravings, and the pale ones in ash, after Goya's Black Paintings. Nothing is copied. Only the glutton and pride have spines. The vipers have none: the demons make use of "estas culebras de las cosas del mundo" (Moradas II.1, checked in Spanish), and the snakes are not demons themselves. "Muchas legiones de demonios" is I.2 (checked in Spanish). The spines, wings and horns are the game's. The pale ones must stay pale, because the game tells the player not to strike "the pale ones". Every creature must turn pale before a blow.

### Going back, and the glimpses (built 2026-11-30)

| What the player meets | Where it comes from |
|---|---|
| He may go back to any dwelling already passed | "déjela andar por esta[s Moradas]"; "permit it to wander at will through the rooms of the castle" (Moradas I.2.8-9; Stanbrook checked, and the first words of the Spanish checked) |
| It is the same place | the game's own |
| A walled-up arch, open when he comes back | the game's own. Nothing in the texts walls up a room. |
| Five inscriptions behind the arches | Teresa: I.1, II.1, III.2, IV.2 and V.2. Each was checked on 2026-11-30 in the 1910 Spanish scan and the Stanbrook English, except the last words of the Spanish of I.1 ("entre Dios y el alma"), which come from the ledger. |
| Two more letters from the sister | **invented**, like the others |
| A glimpse: the pitch hides nothing, the crystal fills with light, and in the first dwelling the earth leaves his eyes | the sun "no pierde su resplandor", and "á todas partes de ella se comunica este sol" (I.2, both checked). That the friar sees it for nine seconds is the game's. |

**The owner's rule: one for each dwelling, never sought, and going back must not bring more.** I, II, III and V can each give one glimpse. The fourth has its quiet and the sixth its two lights, which are also unasked. An even chance settles it for good on the first visit, and the result is saved. If it is to come but could not yet, because something was upon him, it may come later, even on a return. Going back can give it another occasion but never another chance. It does not come while he strains for it (R), with creatures near, at dusk or in the dark, or ever again once he has gone hunting visions in the oratory. It gives nothing, says nothing and is counted nowhere. While it lasts no creature strikes.

**There is nothing to be had by going back to fight.** There are no relics, and no works are counted. There is no gate to pass, and time spent back there does not open the gate ahead.

### The painted skies (2026-11-30, owner's request)

The skies of the ruins are a manner of painting and mean nothing. They are painted by the game (`src/render/sky.ts`) after Goya (I), Van Gogh (II), Monet (III, IV, V), El Greco (VI) and Turner (VII). No painting is copied or loaded. They have no sun, moon or stars: in Teresa the light comes from the centre of the castle, and a sun overhead would say otherwise. In the nights they all but go out.

### The shape of the castle (built 2026-11-30, owner's decision)

| What the player sees | Where it comes from |
|---|---|
| One palace on the skyline of every dwelling, nearer in each; rings of towers, the inmost the highest | "poné los ojos en el centro, que es la pieza ú palacio, á donde está el rey, y considerad como un palmito" (Moradas I.2, checked in Spanish). Rooms "unas en lo alto, otras en bajo, otras á los lados; y en el centro y mitad de todas éstas tiene la más principal" (I.1, checked). |
| I: small rooms and crooked ways | "entran en las primeras piezas de las bajas" (I.1, checked). Crooked is the game's. |
| II: the same, with breaches in the walls | the game's own, for the sound that comes in (II.1) |
| III: square, even, the same on both sides | the well-ordered household (III.1; see that dwelling's table) |
| IV: few rooms, and wide | the game's, after the basin that grows as it fills (IV.3 in the ledger, English only, not checked by Claude) |
| That the palace can be seen from outside at all, its battlements, its colour | the game's own |
| The palace is cut crystal, and the sky shows through it | "todo de diamante ú muy claro cristal" (Moradas I.1) is said of the whole castle. How clear the palace looks from far off is the game's. |
| From behind, a faint veil of light in the doorway home | the game's own, so that the doorway does not look empty |

**It must not become a bar toward union.** The palace has no number, no name on the map and no distance on screen. It is hidden at dusk, in both nights and when the dark returns. It cannot be reached on foot. Being near is not being let in: "por diligencias que nosotros hagamos, no podemos entrar" (V.1, said of the cellar; checked in Spanish). It moves with the dwelling, never with anything the player does inside one. If players come to read it as a score, take it out.

### What changes in the Carmel (built 2026-11-30)

The house does not improve. Its plan and its work stay the same. After each dwelling there is one plain trace, and the next one takes its place, so they cannot be collected. None does anything. The hour at home also moves on by one with each dwelling.

| After | Trace | Where it comes from |
|---|---|---|
| I | a broom by his cell | the game's own |
| II | an open book on the bench | "lo que leen en buenos libros" (II.1, checked) |
| III | an open chest with nothing in it | the rich young man (III.1). The empty chest is the game's, and shows what he would not do. |
| IV | a bowl filled to the brim | the basin at the spring (IV.2). The bowl is the game's. |
| V | three white butterflies by the tree | "una mariposica blanca muy graciosa" (V.2, checked). She writes of one; three is the game's. |

### Invented so far, to be checked against the ledger

These came from Claude or from the owner's requests, not from a checked passage. Each is to be matched to a passage, changed, or kept and marked as the game's own:

- The small flame that leads home after the watch.
- The pale thoughts that strike and speak.
- The cords tied by relics (the bird on a thread is John's; the cords as a count are the game's).
- The narrow gate as a tall slit of light.
- The candle stands, the doorway home, the sunrise after each night.
- Fog that thins from dwelling to dwelling. **Checked 2026-11-29: not Teresa's.** The Spanish *Moradas* has no "niebla", "neblina" or "bruma". What darkens the crystal in her text is a very black cloth, pitch («pez»), very black water, and earth in the eyes of one who enters a sunlit room (I.2). Fog stays in the game as weather only and must not be made to mean anything. **Corrected 2026-11-30:** that holds for the *Moradas*, not for all she wrote. In *Vida* 40.5 mortal sin covers the mirror of the soul with "gran niebla" and leaves it "muy negro". So mist has her meaning on the mirrors, and only there. Fog in the air is still only weather.
- Light from the centre of the castle, and walls that let it through. **Checked: this is hers.** The sun at the centre "no pierde su resplandor"; in the first dwellings "no llega casi nada la luz que sale del palacio donde está el Rey" (I.2). Note that the Stanbrook English says the sun is "totally eclipsed"; the Spanish says it never loses its brightness. Never show the sun going out.
- Toads in the dwellings. They are in Teresa's *Life* (XIII, XXII per the ledger), not in the *Interior Castle*.
- A colour for each dwelling. Teresa names black, white and gold, and grades the light only for the first dwelling and the seventh. The dwellings differ by their images, not by a palette.
