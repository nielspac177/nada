# Openly licensed dark ambient / drone / choral music and SFX for a ruined-monastery action-RPG (state as of 28 Nov 2026)

Method note for the report writer: every item below was read on its own page (or, for Kevin MacLeod, in incompetech's own catalogue file `pieces.json` plus the site FAQ) on 2026-11-28. No audio was downloaded or auditioned, so mood fit is judged from the authors' own descriptions and tags, not by ear. "Not stated" means the page did not give the value. OpenGameArt pages returned HTTP 403 to the fetch tool, so NO OpenGameArt item is verified (see Gaps).

## Which libraries offer CC0 or CC BY music fit for this mood, what are their exact terms, and which are NOT Creative Commons (and what do those restrict)?

### Takeaway
Safe for a public GitHub repo: Kevin MacLeod / incompetech (CC BY 4.0), Scott Buckley (CC BY 4.0), Kenney (CC0), individually CC0 or CC BY Freesound sounds, and itch.io packs that state CC0 / CC BY 4.0. Not safe to commit as raw files: Pixabay (Pixabay Content License bans standalone distribution) and Sonniss GDC bundles (licence bans supplying the sounds to anyone else, including inside templates/SDKs); both are non-CC licences.

### Cited Findings
- incompetech (Kevin MacLeod): music is "Licensed under Creative Commons: By Attribution 4.0" (link to creativecommons.org/licenses/by/4.0/). Games: credits normally go on a Credits screen; he asks to be emailed if the game will be streamed so he can try to whitelist the title. — [incompetech FAQ](https://incompetech.com/music/royalty-free/faq.html)
- incompetech offers two options: a paid "Standard License" (no attribution) and "Creative Commons — Free: No charge. Requires that you credit the music." — [incompetech licenses](https://incompetech.com/music/royalty-free/licenses/)
- Scott Buckley: "All music is licensed under Creative Commons Attribution 4.0, which means it's free to use, as long as you credit me." — [Scott Buckley library](https://www.scottbuckley.com.au/library/)
- Scott Buckley licensing page: software/games are a permitted CC-BY usage type; if you cannot credit him "the CC BY license does not apply" (paid licence needed). Page also states: "This music cannot be resold in isolation" and "Music cannot be redistributed through music distribution services (e.g. DistroKid, Artist.io, CDBaby)" or submitted to streaming services/online stores. AI training and NFTs are not addressed on that page. — [Scott Buckley licensing](https://www.scottbuckley.com.au/library/licensing/)
- Kenney: "all game assets on the asset pages are public domain licensed (CC0)"; "Attribution is not required"; optional mention of "Kenney". — [Kenney support](https://kenney.nl/support)
- Freesound: three licences are used per sound (CC0, Attribution, Attribution NonCommercial); licence is set per sound, so each sound page must be checked. The FAQ does not specifically address bundling in a game/open-source repo. — [Freesound FAQ](https://freesound.org/help/faq/)
- Pixabay (NOT Creative Commons; own "Content License"): allowed = use for free, no attribution, modify/adapt. Prohibited: "You cannot sell or distribute Content (either in digital or physical form) on a Standalone basis", where standalone means "no creative effort has been applied to the Content and it remains in substantially the same form". Also no trademark use, no misleading/illegal use. The summary says "only the full Content License is legally binding". — [Pixabay license summary](https://pixabay.com/service/license-summary/)
- Sonniss GDC bundle (NOT Creative Commons): unlimited projects, commercial use, no attribution. But licensee "may not distribute, publish, sub-license or otherwise supply the sound effects as sound effects to any other person", "whether they are supplied on their own or as part of a sound effects library, sample pack, asset pack", and the restriction was reported to extend to a "project template, software development kit or anything similar". Finished projects "may be shared, published and sold in the normal way". AI training use is "expressly prohibited". The page as fetched identified itself as Version 2.0, effective 27 August 2026, with earlier versions archived and governing earlier downloads. — [Sonniss GDC bundle licence](https://sonniss.com/gdc-bundle-license/)
- itch.io has no site-wide licence; each pack states its own. Verified examples: "Sounds of The Underground by Simon Peter Curran is marked CC0 1.0 Universal" — [itch.io pack](https://simonpeterwav.itch.io/sounds-from-the-underground-free-drone-atmosphere-pack); "License: CC BY 4.0" — [Resident of hell pack](https://resident-of-hell.itch.io/darkambientpack); "free for commercial use under the Creative Commons Attribution 4.0 license" — [LonePeakMusic pack](https://lonepeakmusic.itch.io/no-copyright-dark-ambient-music-pack)
- Counter-example on itch.io (custom, NOT CC): Darkeyes Ambient by Rob Cawley — "Use in unlimited commercial projects, forever. Edit, loop and cut to fit."; "You may not resell the audio files themselves or register them with Content ID."; "Credit isn't required but is appreciated." No explicit grant to redistribute raw files. — [Darkeyes Ambient](https://robcaw.itch.io/darkeyes-ambient)
- Free Music Archive: Kevin MacLeod's artist page lists 161 tracks but gives no per-track licence on the artist page and defers to incompetech's licence page. — [FMA Kevin MacLeod](https://freemusicarchive.org/music/Kevin_MacLeod/)

### Inferences
- CC0 and CC BY 4.0 both permit verbatim redistribution, so those files can sit in a public GitHub repo (CC BY needs a credits file with title, author, licence, link, and "modified" notes).
- Pixabay audio in a public repo is raw, unmodified, individually downloadable content, which is hard to distinguish from "standalone" distribution; treat Pixabay as unusable for a repo-hosted game unless files are only shipped inside a built/packed binary. Same reasoning, more strongly, for Sonniss (a public repo "supplies the sound effects" to anyone, and resembles a project template).
- Scott Buckley's extra sentence about "music distribution services" targets DistroKid/Spotify-type re-release; a game repo is not such a service, and CC BY 4.0 itself permits sharing. Low risk, but it is an author-added statement sitting next to a CC licence, worth a one-line note in the repo.
- Darkeyes Ambient is free and high quality by its description (7 long drones, OGG+WAV) but its licence is silent on redistribution; ask the author before committing files.
- FMA is best used only as a mirror; verify licence at the artist's own site. Many FMA tracks are NC/ND, which were not researched here.

### Gaps
- OpenGameArt: every opengameart.org content page returned HTTP 403 to the fetch tool, and a shell fetch was blocked by the sandbox. No OGA page licence was read. Search-engine snippets (unverified, do NOT treat as confirmed) suggested these as CC0: "Dark Cavern Ambient", "Cathedral in the forest (ambient loop)", "Loopable Dungeon Ambience", "Insistent: background loop", "Ambient horror" (techiew, choir-tagged), "Monster Sound Pack, Volume 1" and "Monster Sound Effects Pack" (Ogrebane), "Monster snarls" and "Big scary troll sounds" (Darsycho); and "Dark Ambient Loop 13" as CC-BY 3.0 / OGA-BY 3.0. A human should open each page in a browser. Leads: https://opengameart.org/content/dark-cavern-ambient , https://opengameart.org/content/cathedral-in-the-forest-ambient-loop , https://opengameart.org/content/loopable-dungeon-ambience , https://opengameart.org/content/monster-snarls
- Pixabay full Content License / Terms text was not read, only the official summary. No specific Pixabay tracks were researched because the licence fails the repo-redistribution constraint.
- Sonniss: the "Version 2.0, effective 27 August 2026" detail comes from a single automated read of the page; confirm wording by hand if Sonniss is ever considered.
- Free Music Archive dark-ambient catalogue (other artists) was not surveyed.
- Scott Buckley's FAQ / "Using this music" pages were not read (the guessed /library/usage/ URL was a 404).

## Name at least 15 specific tracks or packs with verified licences that match the moods

### Takeaway
29 music items verified: 20 Kevin MacLeod pieces (CC BY 4.0), 6 Scott Buckley pieces (CC BY 4.0, MP3), and 3 itch.io packs (one CC0, two CC BY 4.0). Almost none is described as a seamless loop; plan on crossfade looping in-engine.

### Cited Findings

Kevin MacLeod (incompetech.com). Licence for all: CC BY 4.0 per the [FAQ](https://incompetech.com/music/royalty-free/faq.html). Title, length, instruments, feel tags and ISRC below are from the site's own catalogue — [pieces.json](https://incompetech.com/music/royalty-free/pieces.json). Download format is not given in the catalogue (see Gaps). Loop: not stated unless noted.

| # | Title | Length | Instruments | Feel tags (site) | ISRC | Suggested moment |
|---|---|---|---|---|---|---|
| 1 | Virtutes Vocis | 4:19 | Voice | Calming, Mystical, Somber, Uplifting | USUAN1100800 | Calm hub at dusk; also dawn. Wordless sacred-style singing |
| 2 | Virtutes Instrumenti | 4:22 | Viol, Drone | Calming, Mystical, Somber, Uplifting | USUAN1100801 | Calm hub at dusk. Drone piece derived from 11th-century sacred music |
| 3 | Gregorian Chant | 3:14 | Synth, Choir | Mystical, Somber | USUAN1600052 | Hub / chapel. Chant-style, no real words, not a historical recreation |
| 4 | Heart of Nowhere | 2:52 | Choir, Cellos, Basses | Calming, Mystical, Somber | USUAN1400045 | Hub at dusk |
| 5 | Angevin | 4:41 | Flute, Lute, Choir, Percussion | Calming, Dark, Mystical, Somber | USUAN1200110 | Hub (slow Renaissance-style) |
| 6 | Ossuary 1 - A Beginning | 3:08 | Synths | Dark, Relaxed, Calming, Eerie | USUAN1500043 | Exploring ruins. Slow edgy drone with ethereal melody |
| 7 | Ossuary 5 - Rest | 3:56 | Synths | Calming, Dark, Eerie, Relaxed | USUAN1500047 | Exploring ruins (quiet rooms) |
| 8 | Ossuary 6 - Air | 4:10 | Synths | Dark, Eerie, Mysterious, Unnerving | USUAN1500048 | Dark night / approach to demons. "Slow drone of impending doom" (paraphrase) |
| 9 | Lightless Dawn | 6:20 | Synths, Percussion, Strings, Bells | Dark, Eerie, Mysterious, Mystical, Somber, Unnerving | USUAN1100655 | Exploring ruins |
| 10 | Echoes of Time v2 | 4:45 | Synths | Dark, Mysterious, Unnerving | USUAN1300030 | Exploring ruins. Deep soundscape (v1, USUAN1300029, adds semi-tonal bells) |
| 11 | Inner Sanctum | 4:10 | Synth | Dark, Unnerving, Eerie, Mystical | USUAN1100196 | Exploring ruins / crypt |
| 12 | Land of the Dead | 4:21 | Choirs, Synth | Dark, Mysterious, Unnerving | USUAN1100179 | Ruins with demonic presence. Choir pad |
| 13 | Long Note Two | 7:42 | Basses, Violins, Piano | Dark, Eerie, Mysterious, Suspenseful, Unnerving | USUAN1100420 | Dark night |
| 14 | Long Note Four | 10:00 | Piano, Choir, Violins, Basses, Percussion, Synths | Dark, Eerie, Mystical, Somber | USUAN1100467 | Dark night (long static section after an intense start) |
| 15 | Very Low Note | 1:23 | Synth | Dark, Eerie, Mysterious, Unnerving | USUAN1100378 | Near-silent dark night. Single low drone note as a bed |
| 16 | Deep Noise | 2:32 | Synths | Dark, Eerie, Mysterious, Unnerving | USUAN1100381 | Near-silent dark night. Drone "could be breathing or wind" (paraphrase) |
| 17 | Spacial Harvest | 10:54 | Synths | Dark, Eerie, Mysterious, Mystical, Unnerving | USUAN1100653 | Dark night. Deep bass drone, no repeated themes |
| 18 | Corruption | 7:03 | Basses, Cellos, War Horn, Brass, Percussion, Choir | Aggressive, Driving, Dark | USUAN1600004 | Combat with demons. Catalogue describes it as a long dark battle loop with choir (loop per description) |
| 19 | Clash Defiant | 6:16 | Basses, Cellos, War Horn, Brass, Percussion, Choir | Aggressive, Driving, Dark, Suspenseful | USUAN1600003 | Combat (second battle theme, room for dialogue) |
| 20 | At Rest | 3:27 | Piano, Voice, Strings, Choir | Relaxed, Somber | USUAN1100748 | Quiet dawn ending. "Sadness with closure and peace" (paraphrase) |

Other verified MacLeod candidates from the same catalogue (same licence): Agnus Dei X 1:31, Choir + Pipe Organ, USUAN1100679 (boss intro sting); Private Reflection 1:31, Choir + Harp, USUAN1100587; Rites 2:07, Voice + Pipe Organ, USUAN1100722; Darkness is Coming 2:51, Synths/Percussion/Choir, USUAN1100584 (combat build-up); Burnt Spirit 1:55 and Unholy Knight 2:34 (choir action, USUAN1700053 / USUAN1700052); Dark Times 3:04, Strings, USUAN1100747; Ancient Rite 1:53, Choir/Percussion/Bass, USUAN1900048; Ever Mindful 26:39, strings + choir, Relaxed/Calming, USUAN1700033 (long hub bed); Controlled Chaos - no percussion 5:51, USUAN1200060 (dark drone); The Parting 3:04, USUAN1100638 and Promises to Keep 5:04 solo piano, USUAN1200004 (dawn). — [pieces.json](https://incompetech.com/music/royalty-free/pieces.json)

Scott Buckley (scottbuckley.com.au). Each page states "This work is licensed under a Creative Commons Attribution 4.0 International License". Format offered on each page: MP3 (Full Mix); no WAV listed. Length: not stated on the pages. Loop: not stated (through-composed concert-style pieces).

| # | Title | Page | Description (from page) | Suggested moment |
|---|---|---|---|---|
| 21 | Katabasis I (The Weight of Air) | [page](https://www.scottbuckley.com.au/library/katabasis-i/) | Slow, languid, dark, textural string orchestra; posted 25 Sep 2026 | Exploring ruins / descent |
| 22 | Anabasis I (The Weight of Air) | [page](https://www.scottbuckley.com.au/library/anabasis-i/) | Slow atmospheric strings, tense and eerie, dissonant, never fully resolves; 25 Sep 2026 | Exploring ruins, pre-combat dread |
| 23 | Memories Of Stone | [page](https://www.scottbuckley.com.au/library/memories-of-stone/) | Calm, bittersweet; strings, brass, Hardanger fiddle; "exploring ruins of a lost civilisation" feel; 11 Feb 2026 | Hub at dusk or ruins |
| 24 | Penumbra | [page](https://www.scottbuckley.com.au/library/penumbra/) | "An emotional, bittersweet work for string orchestra, atmospheric synth and field-recorded sounds"; slow icy meditation; 7 Jul 2025 | Hub at dusk / dark night aftermath |
| 25 | Eyes In The Void | [page](https://www.scottbuckley.com.au/library/eyes-in-the-void/) | Dark, chaotic, high-suspense orchestral turning into a "gothic orchestral march"; 12 Jun 2025 | Combat with demons / boss |
| 26 | In This Moment | [page](https://www.scottbuckley.com.au/library/in-this-moment/) | "A bittersweet meditation for intimate solo piano"; 12 Aug 2026 | Quiet dawn ending |

Also verified, same licence: Unraveling (ambient, introspective strings + synth, "small amount of hope"; 26 May 2026) — [page](https://www.scottbuckley.com.au/library/unraveling/) — alternate for dawn.

itch.io packs

| # | Title / author | Licence (verbatim) | Format, size, length | Loops | Suggested moment |
|---|---|---|---|---|---|
| 27 | Sounds From The Underground - FREE Drone + Atmosphere Sample Pack, SimonPeter.wav (Simon Peter Curran) — [page](https://simonpeterwav.itch.io/sounds-from-the-underground-free-drone-atmosphere-pack) | "Sounds of The Underground by Simon Peter Curran is marked CC0 1.0 Universal" | One 120 MB zip; file count, format and lengths not stated; "No generative AI was used" | Not stated | Ruins beds, dark-night drones ("evolving textures, ambient beds, and dark tonal drones") |
| 28 | Dark ambient pack, Resident of hell — [page](https://resident-of-hell.itch.io/darkambientpack) | "License: CC BY 4.0"; "please leave a note of authorship" | 4 files: Laboratory.wav (35 MB), Pitch black.mp3 (3.7 MB), The Scarlet Forest.mp3 (4.4 MB), Wasteland.mp3 (2.2 MB); lengths not stated; "No generative AI was used" | Not stated | Exploring ruins ("Pitch black" candidate for dark night) |
| 29 | No Copyright Dark Ambient Music Pack – 3 Hours of Ethereal Soundscapes, LonePeakMusic — [page](https://lonepeakmusic.itch.io/no-copyright-dark-ambient-music-pack) | "free for commercial use under the Creative Commons Attribution 4.0 license" | 6 WAV tracks, 457 MB each, about 3 hours total; licence text file included; page says "No AI music" | Not stated | Long hub / exploration beds |

### Inferences
- Coverage by moment: hub at dusk = items 1–5, 23, 24; exploring ruins = 6, 7, 9–12, 21, 22, 27–29; combat = 18, 19, 25 (+ Darkness is Coming, Burnt Spirit, Unholy Knight); dark night = 8, 13–17 (thinnest: 15 and 16), plus wind/room-tone SFX only; dawn = 20, 26, Unraveling, Promises to Keep, The Parting.
- Only "Corruption" is described by its author as a loop. Everything else should be assumed to have a start and an end; drones (15, 16, 17, 13) will crossfade-loop easily, melodic pieces less so.
- LonePeakMusic's WAVs (about 457 MB each, roughly 2.7 GB total) exceed GitHub's 100 MB per-file limit and would need transcoding to OGG and trimming; CC BY 4.0 permits that if changes are indicated.
- Scott Buckley only offers MP3 on these pages, so those tracks will be re-encoded lossy-to-lossy if converted to OGG.

### Gaps
- Kevin MacLeod per-track web pages are rendered by JavaScript and were not opened individually; the data comes from the site's own catalogue file. Exact per-track page URLs and the download format (believed MP3) were not confirmed. The ISRC identifies each piece on the site's search.
- Scott Buckley track lengths are not printed on the track pages.
- File count, format and durations inside "Sounds From The Underground" and durations for the Resident of hell pack are not stated on their pages; they can only be learned by downloading (not done).
- No verified true Gregorian/plainchant recording of real monks under CC0/CC BY was found; MacLeod's "Gregorian Chant" is synth + choir and explicitly not a historical recreation.
- No Kenney music matching this mood was identified (Kenney's audio packs checked were SFX).

## Which specific Freesound sounds or packs (church bells, monastery ambience, stone footsteps) are CC0? Plus SFX sources for bells, footsteps on stone, cloth, staff impacts, demon growls, wind and candles

### Takeaway
Fourteen individual Freesound sounds were confirmed CC0 on their own pages, covering every requested category; one good cathedral ambience is CC BY 4.0. Kenney's RPG Audio and Impact Sounds packs (CC0) fill footsteps/impacts. Freesound pack pages do not show a licence, so licences must be checked sound by sound.

### Cited Findings

Freesound, confirmed "Creative Commons 0" (licence link creativecommons.org/publicdomain/zero/1.0/):

| Category | Sound, author | Format, length | Notes | Page |
|---|---|---|---|---|
| Bells (monastery) | "church bells.wav", Robin Whittaker | WAV, 2:29, 44.1 kHz mono | "High quality mono recording of Swiss Catholic monastery bells at Einsiedeln"; mics in the two towers | [link](https://freesound.org/people/Robin%20Whittaker/sounds/36628/) |
| Bells (single toll) | "Church bell.wav", Audeption | WAV, 0:31.6, 44.1 kHz | "Bell of a church." | [link](https://freesound.org/people/Audeption/sounds/425172/) |
| Bells (gothic toll) | "Gothic church bells.mp3", Aeonemi | MP3, 0:48, 44.1 kHz | Gothic church bell tolling, Germany, summer 2012 | [link](https://freesound.org/people/Aeonemi/sounds/180330/) |
| Bells (ringing practice) | "Church Bells.wav", sarson | WAV, 5:01, 44.1 kHz | Local bell-ringing practice; mechanism creaks at start; Zoom H1 | [link](https://freesound.org/people/sarson/sounds/150364/) |
| Monastery ambience | "Quiet Ambience in a Small Church Sanctuary", leonelmail | MP3, 1:57, 32 kHz | "Quiet ambience in a small church sanctuary with no one around." Good room tone for hub / dark night | [link](https://freesound.org/people/leonelmail/sounds/427862/) |
| Footsteps on stone (reverberant) | "Footstep echoes in church", LordFluffeh | M4A, 0:16, 48 kHz | "Echoing footsteps in church" | [link](https://freesound.org/people/LordFluffeh/sounds/478545/) |
| Footsteps on stone (dry foley) | "Footsteps - Stone, Rock, Concrete, Cement", SecureSubset | WAV, 0:06.7, 48 kHz | Foley pit, Sennheiser MKH416, concrete slab | [link](https://freesound.org/people/SecureSubset/sounds/813622/) |
| Cloth | "heavy cloth rustle.wav", jacobzeier | WAV, 0:01.7, 44.1 kHz | Author says it is a modified version of someone else's CC0 effect (coat taken off and thrown down) | [link](https://freesound.org/people/jacobzeier/sounds/163164/) |
| Staff impact (generic wood) | "wood_hit.wav", j1987 | WAV, 0:05.4, 44.1 kHz | "Hitting a piece of wood" | [link](https://freesound.org/people/j1987/sounds/79391/) |
| Demon growl | "Monster growl.mp3", cylon8472 | MP3, 0:08, 44.1 kHz | "A simple growl to be used for large creatures" | [link](https://freesound.org/people/cylon8472/sounds/366671/) |
| Demon snarl (short attack) | "Goblin Growl", qubodup | WAV, 0:00.78, 44.1 kHz | Monster attack snarl; remix of a CC0 sound by strongbot | [link](https://freesound.org/people/qubodup/sounds/442817/) |
| Wind | "Howling Wind Ambience", DBlover | MP3, 1:25, 48 kHz | "Cold howling arctic wind ambience"; loop not stated | [link](https://freesound.org/people/DBlover/sounds/405601/) |
| Candle | "Wooden Wick Candle Crackle 1", deadrobotmusic | WAV, 1:38, 44.1 kHz | Title tagged "//cc0" | [link](https://freesound.org/people/deadrobotmusic/sounds/622854/) |
| Torch / flame (loop) | "torch ambience loop", LordStirling | WAV, 13:36, 48 kHz | "loop of flickering flames to simulate a wall torch"; derived from FractalStudios' CC0 "Fire Crackle and Flame 002"; loops: yes | [link](https://freesound.org/people/LordStirling/sounds/483692/) |

Freesound, NOT CC0 (useful but needs credit):
- "cathedral ambience 03.flac" by klankbeeld — Attribution 4.0 (CC BY 4.0), FLAC, 39:37, 48 kHz; calm ambience of St. Jan's cathedral, 's-Hertogenbosch; uploader asks to credit klankbeeld and Freesound. — [Freesound](https://freesound.org/people/klankbeeld/sounds/170718/)

Freesound packs:
- "church sounds pack 1" by klankbeeld (bells, chapel prayer, cathedral recordings): the pack page shows no licence; per-sound licences vary (the one sound checked from this author was CC BY 4.0). — [pack page](https://freesound.org/people/klankbeeld/packs/7321/)
- "Monster Sounds" pack by cylon8472 (Orc Growl, Monster Growl with Reverb, Beast Roar, Reaper voice effect, Deep sea monster, short growls, etc.): pack page shows no licence; only "Monster growl.mp3" from it was individually confirmed CC0. — [pack page](https://freesound.org/people/cylon8472/packs/15382/)

Kenney (CC0, attribution not required):
- "RPG Audio" — licence "Creative Commons CC0", 50 files, tags: foley, rpg, footstep, weapon. Format not stated on the page. — [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio)
- "Impact Sounds" — licence "Creative Commons CC0", 130 files, tags: impact, foley. Format and surface list not stated on the page. — [Kenney Impact Sounds](https://kenney.nl/assets/impact-sounds)

### Inferences
- A complete CC0 SFX set for the brief can be assembled from the 14 CC0 Freesound sounds plus the two Kenney packs with zero attribution obligations (crediting anyway is good practice and protects against later licence disputes).
- No dedicated "wooden staff / quarterstaff strike" recording was found under CC0; j1987's wood hit plus Kenney Impact Sounds (wood impacts, by its tags) layered with a whoosh is the practical route.
- Short single-shot sounds (0.8 s goblin snarl, 1.7 s cloth, 6.7 s footsteps) will need to be sliced into variations; CC0 allows this freely.
- Three sources are lossy (MP3/M4A); the Einsiedeln bells, sarson bells and torch loop are WAV and better for pitch-shifting.
- jacobzeier's cloth sound and qubodup's snarl are derivatives of other users' CC0 sounds; CC0 upstream means the chain is clean.

### Gaps
- Freesound licences can be changed by uploaders for future downloads; record the licence and date (2026-11-28) and keep a screenshot/URL at download time.
- Other sounds in the cylon8472 and klankbeeld packs were not opened individually.
- Search-snippet-only leads not opened (unverified): "Wood impact 1.wav" (https://freesound.org/s/325267/), "Wooden Thud (Mono)" by Breviceps (https://freesound.org/people/Breviceps/sounds/449955/), "Church bells tolling noon" by shinyobjects (https://freesound.org/people/shinyobjects/sounds/560988/), "church bell.WAV" by DisasterServices (https://freesound.org/people/DisasterServices/sounds/252789/), "Retro-Styled Footsteps - Stone" (https://freesound.org/people/MalikArsYasakani/sounds/845027/).
- Kenney pack file formats and exact contents (e.g. which footstep surfaces) are not stated on the asset pages.
- No Sonniss or Pixabay SFX were itemised because their licences fail the public-repo constraint.

## What attribution text does each CC BY source require?

### Takeaway
Kevin MacLeod and LonePeakMusic prescribe exact wording; Scott Buckley supplies a copyable line per track; Freesound gives a template; Resident of hell only asks for "a note of authorship". CC0 sources (Kenney, CC0 Freesound sounds, Sounds From The Underground) require nothing.

### Cited Findings
- Kevin MacLeod, required format (replace "Title"): `Title Kevin MacLeod (incompetech.com)` / `Licensed under Creative Commons: By Attribution 4.0` / `https://creativecommons.org/licenses/by/4.0/` — [incompetech FAQ](https://incompetech.com/music/royalty-free/faq.html)
- Scott Buckley, per-track copyable line, e.g. `'Katabasis I' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au` — [Katabasis I](https://www.scottbuckley.com.au/library/katabasis-i/); same pattern on [Penumbra](https://www.scottbuckley.com.au/library/penumbra/), [Eyes In The Void](https://www.scottbuckley.com.au/library/eyes-in-the-void/), [Memories Of Stone](https://www.scottbuckley.com.au/library/memories-of-stone/), [In This Moment](https://www.scottbuckley.com.au/library/in-this-moment/), [Anabasis I](https://www.scottbuckley.com.au/library/anabasis-i/). The Unraveling page's line reads `'Unraveling-' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au` (stray hyphen on the page) — [Unraveling](https://www.scottbuckley.com.au/library/unraveling/)
- Scott Buckley: if no credit can be given, "the CC BY license does not apply" — [licensing](https://www.scottbuckley.com.au/library/licensing/)
- LonePeakMusic requested format: `Music: [Track Title] by LonePeakMusic — Licensed under CC BY 4.0.` plus a link to the page, and add "(edited)" if modified. — [LonePeakMusic pack](https://lonepeakmusic.itch.io/no-copyright-dark-ambient-music-pack)
- Resident of hell: "This music is FREE! However, please leave a note of authorship when using in your projects"; no wording prescribed. — [Dark ambient pack](https://resident-of-hell.itch.io/darkambientpack)
- Freesound template for attribution-licensed sounds: 'This [video/theatre piece/...] uses these sounds from freesound: "sound1" by user1', followed by each sound's page link and licence; long lists may go on a separate credits page. — [Freesound FAQ](https://freesound.org/help/faq/)
- klankbeeld (CC BY 4.0 cathedral ambience) asks users to credit klankbeeld and Freesound and to avoid indirect links. — [cathedral ambience 03](https://freesound.org/people/klankbeeld/sounds/170718/)
- Kenney: "Attribution is not required"; optional: mention "Kenney". — [Kenney support](https://kenney.nl/support)

### Inferences
- Suggested CREDITS.md lines (assembled from the cited formats, to be shown in an in-game Credits screen and in the repo):
  - `Lightless Dawn Kevin MacLeod (incompetech.com) — Licensed under Creative Commons: By Attribution 4.0 — https://creativecommons.org/licenses/by/4.0/` (one line per MacLeod title)
  - `'Eyes In The Void' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au`
  - `Music: [Track Title] by LonePeakMusic — Licensed under CC BY 4.0. https://lonepeakmusic.itch.io/no-copyright-dark-ambient-music-pack (edited)`
  - `"Pitch black" by Resident of hell — CC BY 4.0 — https://resident-of-hell.itch.io/darkambientpack`
  - `"cathedral ambience 03.flac" by klankbeeld — https://freesound.org/people/klankbeeld/sounds/170718/ — CC BY 4.0 (via Freesound)`
- CC BY 4.0 itself also requires indicating if changes were made (trimming, looping, transcoding to OGG); add "(edited: trimmed/looped, converted to OGG)" to each affected line.
- Keeping a per-file licence manifest (file name, title, author, source URL, licence, date retrieved, modifications) next to the audio in the repo satisfies CC BY and documents the CC0 items.

### Gaps
- Scott Buckley's general credit template was seen only via a search summary ("Music by Scott Buckley – released under CC-BY 4.0. scottbuckley.com.au"); the per-track lines above are the verified form.
- MacLeod's request to be emailed about streamed games (for whitelisting) has no stated address on the FAQ excerpt read.
