# Changelog

What changed for someone playing the game. Dates are year-month-day.
The live site follows the `main` branch; there are no numbered releases yet.

## Unreleased

### Fixed
- Creatures turn pale before a blow, as the first screen says. They swelled, reared back and made a sound, but the change of colour was never drawn.
- Reloading during the first night no longer skips the rest of the watch. The friar is at the narrow gate, where the night began, with as much of the watch left as before. After the watch he still wakes at home.
- On the last morning, reloading no longer forgets whether the friar has already worked or prayed.
- If the page is reloaded during the first night, the third dwelling keeps its side-room finds and its candle stands. Candles already lit come back unlit.
- In a glimpse, the crystal that was under the pitch shows its cut faces. Before, it showed its light but stayed flat.
- Two edge calculations in the crystal could look wrong on devices without WebGPU. Since tried with WebGL2 on a computer, not on such a device.
- If the second dwelling's gate is waiting for the friar to pray, going out again always leads to that same dwelling. After a visit to the first dwelling, or a fall there, the first one's map appeared instead; after a reload, a new map did.
- A glimpse ends when the first night falls or the friar goes home. Before, if the first night fell during a glimpse, no creature attacked all night. A quiet now also ends when he goes home.
- The volume control now sets how loud the films are through the same mixer as the music, because iPhones ignore a volume set on the film itself. Not yet tried on an iPhone.
- At the dawn after the first night, the Carmel shows the trace of the third dwelling at once. Before, it showed the second's until the friar went out or the page was reloaded.
- In Spanish, four reading titles and the bench on the map were still in English.
- A film can be skipped after one second, however long it is. Before, E did nothing for the first 13 seconds of the longest Spanish film, and the hint was small and late. The film's sound now stops when it is skipped.
- Some ruins had no side rooms, and so nothing in them to find. Every dwelling now has at least three.
- A first night resumed after a reload takes place in the third dwelling's plan.
- After the narrow gate, the line "You pass through the narrow gate…" stays on screen. Before, the place name "The Carmel." replaced it at once, so a player could not tell that anything had been passed.
- At home, the objective now says which dwelling is behind you and which one the gate opens on.

### Changed
- The creatures that can be fought are drawn in ink lines, after Schongauer's engravings, and two of them have spines. The pale ones are painted in ash that comes apart into black, after Goya. Nothing about how they fight has changed.
- The fire film at the end of the second night can be skipped, like the others, after its first second.
- The fifth dwelling is no longer a white haze. Its sky has gold, rose and blue in it, the air is warmer and the light softer, so the crystal, the palace and the silk can be told apart.
- The game opens with a sharp picture, so that the paint and the cut of the crystal can be seen. Before, it opened in retro mode: a small picture, 420 points on its shorter side, with large hard pixels. `P` still turns that on. There is a limit to how fine the picture is, lower on phones. If the game runs slowly it draws a smaller picture by itself, and goes back if that does not help.
- The moon is a crescent and no longer an egg, and stars, eddies and brush strokes keep their shape all over the sky: they are now measured on the dome and not on the flat canvas.
- The pitch of the first two dwellings is still black, but wet. It catches a little of the sky, so the arches under it can be made out.
- The King's palace is cut crystal, with the sky showing through it.
- The seventh dwelling's sky has gold, rose and blue in it.
- From behind, the lit doorway home has a faint veil of light in it. Before, it looked empty. The friar can still be seen through it.
- Thoughts no longer cover one another or the other text, as long as there is room. Place names and messages have a dark backing.
- The first dwelling no longer looks like the others. Its walls are crystal covered in pitch, with a little light showing where the pitch has not reached, and there is earth in the friar's eyes: both from St Teresa's *Moradas* I.2.

- The first dwelling has no chant in it, only the sounds of the fight: the souls there "son como mudos, que no oyen" (*Moradas* II.1). In the second dwelling the chant is heard again, with far artillery, and more of the crystal is bare.
- Going back. At the Carmel's gate, X chooses a dwelling already passed. It is the same place each time, with half the vipers and no lesson, dusk, old creature or relics.
- A walled-up arch in each of the first five dwellings. When the friar comes back it is open, and behind it there is something new to read.
- In some dwellings, once and unasked, he sees the castle as it is for a few seconds: the pitch hides nothing and the crystal fills with light. Whether it comes is settled on the first visit, so going back brings no more of them.
- Calmer music takes turns with the chant: lute pieces from books of 1533 and 1536 with the *Salve Regina* at home; in the ruins, lute, cello and, now and then, the *Dies irae*, with a silence between pieces. While the friar prays there is only chant. The battle music is softer.
- Skip and Next buttons over the films. At the lectern, Next (or X) goes on to the next reading.
- A volume control: a slider on the first screen, `-` and `=` to make it softer or louder while playing, `N` to turn the sound off and back on, and a Sound button on phones. It is remembered, and it covers everything, films included. The sound starts somewhat softer than before.
- The Carmel has a starry night over it, painted after Van Gogh in a composition of its own, with painted hills round the house. After each dark night, and on the last morning, the same wind turns to sunrise. While it is dark in the Carmel the sky is black and dull red, without a star, and closes in over the court.
- The seventh dwelling. After the second night the friar finds himself in one clear room with no door, where light from two windows becomes one (*Moradas* VII.2). He can only walk. Then the bell rings and he is at home. Light rain falls on the well that morning.
- The game now ends with one piece of work and one time of prayer, in either order: "Marta y María han de andar juntas" (VII.4). Before, one piece of work was enough.
- The ruins are crystal throughout, cut like a stone, with the painted sky in its facets. In the first two dwellings pitch lies over it in ragged black coats. The crystal is clearer in each dwelling, until one sees through the walls almost as through water.
- The sixth dwelling has a plan of its own, wide under high walls, with sparks that go out and flashes that make no sound (*Moradas* VI.2).
- Once in the game, in the sixth dwelling, the friar may be caught up for a short time. It cannot be brought on, nothing answers the player while it lasts, and it gives nothing. Where the system asks for less motion, the view hardly moves.
- In the second night a log lies by the gate. It sheds its water, turns black, kindles from outside and becomes fire (*Dark Night* II.10.1). The gate's light is out that night.
- The fifth dwelling is one road that winds inward to a small room inside a cocoon of silk (*Moradas* V.2). Nothing the player does spins it. It takes about 35 seconds to walk, about twice as long as before.
- The King's palace stands on the skyline of every dwelling, the same palace, nearer in each. It is not seen in the nights, and nothing says how far off it is.
- The dwellings are laid out differently. I and II: small rooms and crooked ways, with breaches in the walls of II. III: square and even, the same on its left as on its right. IV: few rooms, and wide.
- The Carmel shows one plain trace of the last dwelling you came through, and the next takes its place. The hour at home also moves on with each dwelling.
- Every dwelling in the ruins has a painted sky of its own, made stroke by stroke when you enter: smoke and umber, turning blues, dry gold, lily greens and violets, pearl, and a torn storm. In the nights the sky all but goes out.
- The fourth dwelling has its two fountains (*Moradas* IV.2): one fed from far off by an aqueduct, which can be heard, and one built at the spring, always full, which runs over without a sound. While the quiet lasts there is smoke with no fire to be seen.
- The objective has a dark backing, so it can be read against a bright sky.
- The third dwelling is in good order and dry: walls of one height, no column broken, nothing on the floor, pale dusty stone (*Moradas* III.1).
- The first night is nightfall and not midnight: a grey in which things fade a few paces off, and the crystal's light can hardly be seen (St John of the Cross, *Ascent* I.2.5, *Dark Night* I.8.3). The black night is kept for the second.
- The ruins are properly lit. They were shown darker than their own nights. Now the shadows keep their detail, the fog is thinner so the next room can be seen, and a soft light goes with the friar so he and the creatures round him can always be made out.

### Added
- A mirror in a wall of each dwelling, and two in the third (*Life* 40.5). It reflects the room. In the first two dwellings a black mist lies over it. After that it is clear, with a light at its centre, and the friar is not in it until the seventh (*Moradas* VII.2). E shows the passage. Nothing is gained by looking.
- `?webgl=1` in the address draws with WebGL2, for testing.
- `?mute=1` in the address opens the game with no sound.
- A licence: MIT for the code, CC BY 4.0 for the game's own writing and art.
- README, contributing notes and a citation file.

## 2026-11-29

### Added
- Things to find off the road: inscriptions, emblems, notebook leaves and letters, kept at the lectern.
- Dusk watches in the first three dwellings.
- The first night as dryness and the second as abandonment, with thoughts that strike.
- A small flame that leads home after the first night's watch.
- A dark that returns for a minute from the third dwelling onward.
- A sunrise at the end of each night.

### Changed
- The first night's watch lasts three minutes and the second night's struggle five. The second night ends by being still, not by fighting.
- Falling in the ruins at night sends the friar back to the narrow gate.

## 2026-11-28

### Added
- First public version: the Carmel, six dwellings, two nights, the drawn films, English and Spanish.
