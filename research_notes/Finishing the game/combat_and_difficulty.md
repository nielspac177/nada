# Combat depth, player growth, enemy escalation, difficulty and unearned help in action games (state of knowledge, late 2026)

Scope reminder: target is a small third-person browser action game (one character, a staff and one ranged attack, about seven short levels, hordes of up to a few dozen enemies). Techniques were filtered for feasibility without new art beyond a few animations.

Verification legend used throughout:
- **[V]** = bibliographic record confirmed against Crossref (DOI resolves; title, authors, year, venue match) and the finding quoted comes from the abstract or full text I actually read.
- **[V-bib]** = bibliographic record confirmed, but I could not read the abstract or full text, so no finding is attributed to it.
- **[S]** = industry source read directly (primary article, slides or interview).
- **[S2]** = industry claim known only through secondary coverage or a search summary; treat as unverified until the primary is checked.

---

## 1. What makes a small move set feel deep?

### Takeaway
Depth in a small move set comes less from the number of moves than from (a) interruption rules (what can be cancelled by what, and when), (b) a defensive verb with a timing window, (c) enemies built as distinct "questions" that each favour a different answer, and (d) feedback polish (hit-stop, shake, telegraphs) applied in moderation. The one large empirical study on "juice" found that both none and too much hurt play time, experience and performance; medium to high is the target.

### Cited Findings

**Formal analyses of game feel and juice**
- Swink's definition of game feel: "real-time control of virtual objects in a simulated space, with interactions emphasised by polish"; his Gamasutra article frames it around input, response, context and polish, where polish is the impression of physicality from animation, sound and effects in harmony with input-driven motion. [S2 for exact wording; book not accessed] — [Wikipedia: Game feel](https://www.wikipedia.org/wiki/Game_feel); [Swink, "Game Feel: The Secret Ingredient", Gamasutra, Nov 2007](https://gamasutra.com/design/game-feel-the-secret-ingredient)
- Pichlmair and Johansen surveyed over 200 academic and practitioner sources and sort game-feel design into three domains, each with its own polishing practice: **physicality** (polished by *tuning*: cohesive, predictable movement), **amplification** (polished by *juicing*: empowerment and clear signalling of how important an event is), and **support** (polished by *streamlining*: the game acts on the player's intention, e.g. input buffering, aim help). [V] — [Pichlmair & Johansen 2022, IEEE Transactions on Games 14(2):138-152](https://doi.org/10.1109/TG.2021.3072241); open copy: [arXiv 2011.09201](https://arxiv.org/abs/2011.09201)
- Kao (N = 3018) compared four otherwise identical versions of an action RPG with None, Medium, High and Extreme juiciness. None and Extreme both produced significantly lower play time, player experience, intrinsic motivation and performance than Medium and High. [V] — [Kao 2020, Entertainment Computing 34:100359](https://doi.org/10.1016/j.entcom.2020.100359)
- Hicks et al. (study 1: 40 participants, two research games; study 2: 32 participants, Quake 3 Arena): visual embellishments improved the visual appeal of all games "but only affects aspects such as competence under specific circumstances". Juice is not a guaranteed gain in felt competence. [V] — [Hicks, Gerling, Dickinson & Vanden Abeele 2019, CHI PLAY '19, pp. 185-197](https://doi.org/10.1145/3311350.3347171)
- Juul and Begy (poster, first joint FDG/DiGRA conference, Dundee, 2016) built two mechanically identical versions of a game, minimal vs "juicy" feedback; players rated the juicy version higher on average but performed worse in it. No DOI found; page numbers unverified. [S, abstract only] — [Royal Danish Academy research portal record](https://adk.elsevierpure.com/en/publications/good-feedback-for-bad-players-a-preliminary-study-of-juicy-interf)
- Jonasson and Purho's "Juice it or lose it" (GDC Europe 2012) takes a plain block-breaker and layers particles, screenshake, sound and animation with no change to the mechanics. [S2] — [Game Developer: "Video: Is your game juicy enough?"](https://gamedeveloper.com/design/video-is-your-game-juicy-enough-)
- Sakurai's first design-specific video, "Stop for Big Moments!", argues that a brief freeze on impact (hit stop) is essential to convey force and that it applies in every genre; a later video lists eight ways to tune hit stop, including shaking the struck character and controlling pause length. [S2, press coverage of the videos] — [GoNintendo](https://www.gonintendo.com/contents/13581-sakurai-s-latest-game-dev-video-features-8-hit-stop-techniques); [Nintendo Wire](https://nintendowire.com/news/2022/12/12/this-week-in-sakurai-12-5-12-11-fine-tuning-hit-stop-and-cheating-the-system/)

**Cancel windows**
- Eric Williams (former God of War lead combat/systems designer) defines a cancel as "the ability to end one animation early by beginning another animation", and distinguishes *partial* cancels (only in a window, pre-hit or post-hit) from *complete* cancels (any time), and *buffered* inputs (stored and executed when the window opens) from *instant* ones. [S] — [Williams, "Combat Canceled: God of War & Action Game Design", Game Developer, 15 Feb 2008](https://www.gamedeveloper.com/game-platforms/combat-canceled-i-god-of-war-i-action-game-design)
- God of War's rule set after a basic attack press: guard, roll, jump, magic and throw can cancel **pre-hit**; walking and weapon swap only **post-hit**. Most basic attacks are cancellable anywhere, but the strong L1+button specials cannot be cancelled until after the hit. Williams presents this restriction as teaching risk versus reward without burdening basic combat. He contrasts Ninja Gaiden (no pre-hit cancels, "hardcore") and Devil May Cry (mostly post-hit). [S] — [same article](https://www.gamedeveloper.com/game-platforms/combat-canceled-i-god-of-war-i-action-game-design)

**Enemy readability and fairness rules for melee crowds**
- Bart Vossen's survey of melee combat games: every enemy attack needs a clear tell; stronger attacks get more obvious tells (colour-coded effects, sound cues); in most games studied an individual enemy attacks roughly every two to three seconds; a slot system or group AI should limit who attacks at once; split enemies into a small "near" group that may attack and a "far" group that idles or repositions; avoid attacks from off-screen; enemies stay in stagger after being hit and do not attack until it ends. [S] — [Vossen, "Enemy design and enemy AI for melee combat systems", Game Developer, 4 May 2015](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems)
- Vossen's four enemy roles: **Smashers** (easy, let the player feel powerful), **Emphasizers** (encourage a specific mechanic but can be beaten otherwise), **Enforcers** (can only be beaten with a specific mechanic; the game must make other attacks visibly ineffective), **Challengers** (test skill). He advises introducing Smashers first and Emphasizers/Enforcers as new mechanics appear. [S] — [same article](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems)
- God of War (2018), per Mihir Sheth's GDC 2019 talk: an aggression/token system decides which enemies are actively threatening, and off-screen indicators tell the player about threats outside the close camera. I could not read the talk itself; third-party notes disagree on whether token counts change dynamically or are fixed per difficulty. [S2] — [GDC Vault listing](https://gdcvault.com/play/1026423/Evolving-Combat-in-God-of)

**Risk-reward and resource loops**
- Doom (2016) "push forward combat" (Kurt Loudy and Jake Campbell, GDC 2018): no regenerating health, reload or cover; the player takes what they need from enemies. Glory kills make enemies drop health (bigger enemy, bigger reward); in Doom Eternal chainsaw gives ammo and flame belch gives armour. The designers say stopping to regenerate or disengaging to hunt resources "didn't jibe" with the fantasy. [S2 for talk content; listing and Q&A are primary] — [GDC Vault listing](https://gdcvault.com/play/1024940/Embracing-Push-Forward-Combat-in); [GDC speaker Q&A](https://gdconf.com/news/speaker-qa-kurt-loudy-jake-campbell-break-combat-philosophy-doom)
- A cautionary case for hard "Enforcer" enemies: Doom Eternal's Marauder, which is only vulnerable in a narrow telegraphed window, was widely criticised for forcing players to invert their tactics and for an unclear vulnerability tell; director Hugo Martin defended it as a skill-shot puzzle that crystallises weapon swapping. [S2] — [PC Gamer](https://www.pcgamer.com/doom-eternals-director-says-the-marauder-is-good-actually); [Vice](https://www.vice.com/en/article/why-the-doom-eternal-marauder-sucks-so-bad)

#### Verified references (BibTeX) for this section
```bibtex
@article{pichlmair2022gamefeel,
  author  = {Pichlmair, Martin and Johansen, Mads},
  title   = {Designing Game Feel: A Survey},
  journal = {IEEE Transactions on Games},
  volume  = {14}, number = {2}, pages = {138--152}, year = {2022},
  doi     = {10.1109/TG.2021.3072241}
}
@article{kao2020juiciness,
  author  = {Kao, Dominic},
  title   = {The effects of juiciness in an action {RPG}},
  journal = {Entertainment Computing},
  volume  = {34}, pages = {100359}, year = {2020},
  doi     = {10.1016/j.entcom.2020.100359}
}
@inproceedings{hicks2019juicy,
  author    = {Hicks, Kieran and Gerling, Kathrin and Dickinson, Patrick and Vanden Abeele, Vero},
  title     = {Juicy Game Design: Understanding the Impact of Visual Embellishments on Player Experience},
  booktitle = {Proceedings of the Annual Symposium on Computer-Human Interaction in Play (CHI PLAY '19)},
  pages     = {185--197}, year = {2019}, publisher = {ACM},
  doi       = {10.1145/3311350.3347171}
}
% No DOI found; pages NOT verified. Cite by URL.
@inproceedings{juul2016goodfeedback,
  author    = {Juul, Jesper and Begy, Jason S.},
  title     = {Good Feedback for Bad Players? A Preliminary Study of `Juicy' Interface Feedback},
  booktitle = {Proceedings of the First Joint FDG/DiGRA Conference},
  address   = {Dundee}, year = {2016},
  url       = {https://adk.elsevierpure.com/en/publications/good-feedback-for-bad-players-a-preliminary-study-of-juicy-interf}
}
```

### Inferences
- For one staff and one ranged attack, the cheapest route to depth is a **cancel table**, not more moves: e.g. light staff hits cancellable into dodge at any time; a heavy/charged staff move and the ranged attack committed until after the hit. That creates risk-reward tiers from existing animations (Williams).
- Add at most a few new verbs, each with a distinct job against crowds: a dodge with brief invulnerability, one crowd-control move (staff sweep or ground slam that staggers a ring of enemies), and one high-commitment finisher. Each needs only one animation.
- Cap simultaneous attackers (2 to 3 "tokens" for a horde of dozens), require a wind-up tell on every attack, forbid off-screen melee hits, and guarantee that staggered enemies cannot attack. These are code-only changes and are what make hordes feel fair rather than chaotic (Vossen).
- Juice budget: hit-stop of a few frames on staff impact, a small shake on heavy hits, a flash on the struck enemy; stop there. Kao's inverted-U result and the Juul-Begy performance drop both argue against piling on effects, especially with dozens of enemies on screen where clarity is already strained.
- A Doom-style "take what you need from enemies" loop (e.g. finishing a staggered enemy with the staff restores health; ranged kills restore ranged energy) makes two attacks interdependent and pulls the player toward the horde, with no art cost.
- Use Enforcer-type enemies (only one answer works) sparingly and with unmistakable feedback; the Marauder reception shows the cost when the tell is unclear.

### Gaps
- I did not access Swink's book (*Game Feel: A Game Designer's Guide to Virtual Sensation*, Morgan Kaufmann, 2008) or Schell's *The Art of Game Design*; nothing here is quoted from either beyond Swink's widely reproduced definition via secondary sources. ISBN/page citations for both must be added by someone with the books in hand.
- Jan Willem Nijman's "The Art of Screenshake" (2013) was only confirmed as existing via secondary mention; no content was verified.
- No PlatinumGames or Capcom developer statement on dodge offset, Witch Time or DMC cancels was found; descriptions of those systems online are fan-written.
- No controlled study was found that isolates hit-stop or telegraph length; the empirical juice papers manipulate feedback bundles, not single techniques.
- No source found with a tested number for attacker caps in hordes of 20 to 40; Vossen's "every two to three seconds" figure is an observation across games, not an experiment.

---

## 2. How do good games pace ability unlocks and player power across a short campaign? Power curves and enemy-scaling pitfalls

### Takeaway
The best-documented pattern for a short game is Nintendo's four-step structure: introduce one idea safely, develop it, twist it, then let the player show mastery, at the scale of a single level. The best-documented pitfall is enemy scaling that tracks player level exactly, which erases the feeling of growth; Bethesda publicly abandoned it after Oblivion in favour of a world where harder things appear while "the easier things stay around as well".

### Cited Findings
- Koichi Hayashida (director, Super Mario 3D Land) describes level design with kishōtenketsu, a four-panel comic structure: "introduce a concept, and then in the next panel you develop the idea a little bit more", then a twist that makes players use the mechanic in an unexpected way, then a conclusion where they demonstrate mastery. He says he only fully recognised the approach during 3D Land, and ties it to Miyamoto's habit of planning a level's surprise. [S] — [Christian Nutt, "The Structure of Fun: Learning from Super Mario 3D Land's Director", Gamasutra/Game Developer, 13 Apr 2012](https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director)
- Vossen recommends sequencing enemies with unlocks: easy "Smasher" enemies first, then Emphasizers and Enforcers as each new player mechanic is introduced, varying types so one tactic cannot carry the player. [S] — [Vossen 2015](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems)
- Williams notes that God of War kept basic attacks freely cancellable and placed restrictions only on the powerful specials, so that novices meet risk-reward gradually. [S] — [Williams 2008](https://www.gamedeveloper.com/game-platforms/combat-canceled-i-god-of-war-i-action-game-design)
- Hades' God Mode is an explicit, opt-in power curve keyed to failure: 20% damage resistance immediately, +2% after each death, capped at 80%. Creative director Greg Kasavin: the first 20% is meant to be "immediately palpable"; a standard easy mode was rejected because "If you could just blow through it, what's interesting about the game goes away"; the framing was "What if we just make you a little bit tougher?" Added in the December 2019 early-access update and, per the article, warmly received and little changed afterwards. [S] — [Inverse interview with Greg Kasavin](https://www.inverse.com/gaming/hades-god-mode-interview)
- Enemy scaling pitfall: Todd Howard said Oblivion's system, in which creatures levelled at the same rate as the player, was overhauled for Skyrim to be "a lot more like Fallout 3", where "as you level up you are going to see harder things, but the easier things stay around as well". [S2, search summary of the interview] — [PC Gamer: "Todd Howard on the lessons Skyrim has learned from Fallout 3"](https://pcgamer.com/todd-howard-on-the-lessons-skyrim-has-learned-from-fallout-3)
- Former Bethesda designer Bruce Nesmith later called Oblivion's world-scale levelling "a mistake". [S2] — [GamesRadar](https://www.gamesradar.com/games/the-elder-scrolls/as-oblivion-remastered-introduces-new-fans-to-bethesdas-iconic-2006-rpg-ex-elder-scrolls-dev-admits-the-level-scaling-system-was-a-mistake-eventually-fixed-in-skyrim)
- Lomas et al. ran two online experiments (about 10,000 and 70,000 players) on an educational game to test the "inverted-U" hypothesis that moderate challenge maximises engagement. "In almost all cases, subjects were more engaged and played longer when the game was easier." The most engaging conditions also produced the slowest learning. They suggest telling players in advance how hard a challenge will be (feedforward) to encourage challenge-seeking. [V] — [Lomas, Patel, Forlizzi & Koedinger 2013, CHI '13, pp. 89-98](https://doi.org/10.1145/2470654.2470668)
- Resident Evil 4 ties player power to a hidden rank: the rank rises with good play and falls on failure, changing enemy strength and aggression, and the chosen difficulty sets only the rank's bounds. Capcom did not disclose it; it became public through a later strategy guide. [S2] — [Engadget, 3 Jun 2015](https://www.engadget.com/2015-06-03-resident-evil-4-difficulty.html); analysis: [Game Maker's Toolkit, "What Capcom Didn't Tell You About Resident Evil 4" (transcript host)](https://amara.org/en-gb/videos/3wSkYr9aPpPY)

#### Verified reference (BibTeX)
```bibtex
@inproceedings{lomas2013challenge,
  author    = {Lomas, Derek and Patel, Kishan and Forlizzi, Jodi L. and Koedinger, Kenneth R.},
  title     = {Optimizing Challenge in an Educational Game Using Large-Scale Design Experiments},
  booktitle = {Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '13)},
  pages     = {89--98}, year = {2013}, publisher = {ACM},
  doi       = {10.1145/2470654.2470668}
}
```

### Inferences
- Seven short levels map naturally onto "one new thing per level": each level introduces either one player ability or one enemy type in a safe first encounter, develops it, twists it (usually by mixing it with something already known), and ends with a mastery beat. That gives roughly three to four new player verbs and three to four enemy types over the campaign, which matches the "few animations" budget.
- Make growth visible by **keeping early enemies in later levels**. If level-1 enemies still appear in level 6 and now fall in one hit or get swept aside in groups, the player feels stronger without any stat screen. If every enemy's health scales in step with player damage, the growth disappears (the Oblivion problem).
- Prefer growth in *options* (new move, wider sweep, a cancel that was previously locked, a second charge of the ranged attack) over growth in raw numbers. Number growth forces enemy number growth, which is the treadmill the designer wants to avoid.
- Lomas et al. is from an educational maths game, not an action game, so transfer is uncertain; but it is a warning that a casual browser audience is more likely to quit from excess difficulty than from excess ease. Err on the generous side in levels 1 to 3.

### Gaps
- No formal or empirical source was found on optimal unlock cadence for short action campaigns. Web articles on "power curves" located in search were general blog pieces and are not cited as evidence.
- Schell's interest-curve material was not accessed and is not cited.
- Hayashida's structure is documented for platformer levels; its application to combat encounters is my extrapolation.
- No source found that quantifies how much stronger the player should be at the end versus the start.

---

## 3. Dynamic difficulty adjustment, rubber-banding, mercy systems and assist modes: do they help, and when are they resented?

### Takeaway
Controlled studies mostly find that adjusting difficulty to the player improves or does not harm experience, that players often do not mind (or even notice) help, and that disclosed help was not harmful in the studies that tested it. The risks are specific: players lose sense of control when the system decides everything, become over-confident, feel patronised when they detect that "luck" was rigged, and take offence at wording or presentation that marks assisted play as lesser.

### Cited Findings

**Foundational**
- Hunicke 2005 states the starting assumption and its challenge: "Conventional wisdom suggests that while players enjoy unpredictability or novelty during gameplay experiences, they will feel 'cheated' if games are adjusted during or across play sessions"; the paper presents the Hamlet system (built on Half-Life) and "preliminary evaluation results which challenge common assumptions about player enjoyment and adjustment dynamics". [V, abstract only; I could not read the results section, so specifics such as whether players noticed the adjustment are NOT verified here] — [Hunicke 2005, ACE '05, pp. 429-433](https://doi.org/10.1145/1178477.1178573)
- Hunicke and Chapman describe Hamlet's design: *reactive* actions change things already "on stage" (accuracy or damage of attacking enemies, weapon strength, health) and risk "disrupting the player's sense of disbelief", making the game "appear schizophrenic"; *proactive* actions change things "in the wings" (spawns, item placement) and are less visible but less certain in effect. Their "Comfort Zone" policy keeps the player around 50% health by making enemies shoot less often and less accurately and making health readily available. [S, full text read; venue is the AAAI-04 Workshop on Challenges in Game AI per my recollection, not re-verified] — [Hunicke & Chapman 2004, author PDF](https://users.cs.northwestern.edu/~hunicke/pubs/Hamlet.pdf)
- Zohaib's review summarises DDA approaches and the aim "to keep the player engrossed till the end". [V] — [Zohaib 2018, Advances in Human-Computer Interaction, art. 5681652](https://doi.org/10.1155/2018/5681652)

**Empirical studies: does adjustment help?**
- Denisova and Cairns: 42 participants; a hidden timer sped up by a factor of 1.4 when the player did better than average and slowed when they did poorly; players were not told. The adaptive group was significantly more immersed, with significant differences in cognitive involvement and control. [V, full text read] — [Denisova & Cairns 2015, CHI PLAY '15, pp. 97-101](https://doi.org/10.1145/2793107.2793141); [author PDF](https://www-users.york.ac.uk/~pc530/pubs/Denisova_CHIPLAY15.pdf)
- Denisova and Cairns follow-up: players felt more immersed when *told* the game adapts to them, whether or not adaptation was actually present; the effect held in two games and in longer sessions. [S2: search summary of the paper; DOI not verified by me] — [White Rose repository record](https://eprints.whiterose.ac.uk/139704/)
- Ang and Mitchell compared no DDA, system-driven ramping DDA and player-driven DDA: "The presence of DDA was found to produce better overall game experiences", but system-driven DDA gave players "a lower sense of control" than player-driven DDA. [V, abstract] — [Ang & Mitchell 2017, CHI PLAY '17, pp. 317-327](https://doi.org/10.1145/3116595.3116623)
- Ang and Mitchell (84 participants): difficulty choices integrated into game mechanics gave better experience on some dimensions than direct menu control; offering the choice once or constantly was worse than offering it periodically. [V, abstract] — [Ang & Mitchell 2019, CHI PLAY '19](https://doi.org/10.1145/3311350.3347165)
- Smeddinck et al. (study 1: 40 participants; menu vs embedded vs automatic adjustment): adjustment type affected perceived autonomy; "most players express a preference for manual difficulty choices, but ... overall game experience was not notably impacted by automated difficulty adjustments". [V, full-text abstract read] — [Smeddinck, Mandryk, Birk, Gerling, Barsilowski & Malaka 2016, CHI '16, pp. 5595-5607](https://doi.org/10.1145/2858036.2858574)
- Constant and Levieux measured confidence with an in-game betting system across three games (logical, motor, sensory difficulty): "DDA systems can lead players to high level of overconfidence". They suggest this confidence boost may be part of why DDA feels good. [V, abstract] — [Constant & Levieux 2019, CHI '19](https://doi.org/10.1145/3290605.3300693)
- Xue et al. (Electronic Arts) frame DDA as maximising the number of transitions in a level/trial progression graph and report "up to 9% improvement in player engagement with a neutral impact on monetization" across multiple EA mobile games; they note a player who loses the first few attempts at a level is less frustrated than one who loses after tens of trials. [V, full text read] — [Xue, Wu, Kolen, Aghdaie & Zaman 2017, WWW '17 Companion, pp. 465-471](https://doi.org/10.1145/3041021.3054170); [open PDF](https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf)
- Lomas et al. (see section 2): easier was more engaging in almost all conditions. [V] — [Lomas et al. 2013](https://doi.org/10.1145/2470654.2470668)

**Empirical studies: is help resented when players know about it?**
- Depping et al. tested the conventional wisdom that skill assistance must be hidden: "We found -- surprisingly -- that disclosing assistance did not harm play experience; players were more influenced by the benefits of equalized performance resulting from assistance than by their knowledge of the assist." Their explanation is attribution bias: "people tend to take credit for their successes, but attribute failures externally". [V, abstract via OpenAlex] — [Depping, Mandryk, Li, Gutwin & Vicencio-Moreira 2016, CHI '16, pp. 3462-3472](https://doi.org/10.1145/2858036.2858156)
- Vicencio-Moreira et al.: in one-on-one FPS matches, "the techniques that were most effective at balancing were also rated as most enjoyable by both players -- even though these schemes were the most noticeable". [V, abstract] — [Vicencio-Moreira, Mandryk & Gutwin 2015, CHI '15](https://doi.org/10.1145/2702123.2702242)
- Gutwin et al. tested whether aim assistance stunts skill growth (14 sessions over five days): assistance improved performance and perceived competence while present, and "there were no significant differences in performance gains or experiential changes between the assisted and unassisted groups". [V, abstract] — [Gutwin, Vicencio-Moreira & Mandryk 2016, CHI PLAY '16, pp. 338-349](https://doi.org/10.1145/2967934.2968101)
- Baldwin et al. interviewed players about multiplayer DDA from both the helped and the un-helped perspective: "players value control, personal benefit and awareness of MDDA use", and the authors added an "Awareness" component to their framework. Their earlier work found participants divided on whether players should be told. [V, full text read] — [Baldwin, Johnson & Wyeth 2016, CHI PLAY '16, pp. 326-337](https://doi.org/10.1145/2967934.2968100); earlier: [Baldwin, Johnson & Wyeth 2014, CHI EA '14, pp. 1489-1494](https://doi.org/10.1145/2559206.2581285) [V-bib]

**Industry practice and documented resentment**
- Left 4 Dead's AI Director (Michael Booth, Valve) does not tune stats; it paces. It estimates each survivor's "emotional intensity" (raised by damage taken, incapacitation, and nearby infected dying; decays over time, but not while enemies are engaging). Phases: **Build Up** (full threat population until intensity crosses a peak threshold), **Sustain Peak** (3-5 more seconds), **Peak Fade** (minimal threats until intensity decays, so the current fight plays out), **Relax** (minimal threats for 30-45 seconds), then repeat. Stated rationale: "Constant, unchanging combat is fatiguing", "Long periods of inactivity are boring", and unpredictable peaks and valleys are compelling. Boss encounters are exempt from the pacing system. [S, slides read] — [Booth, "The AI Systems of Left 4 Dead", Valve, 2009 (PDF)](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf)
- Hidden mercy mechanics reported by developers in Jennifer Scheurle's 2017 thread (later a GDC 2018 talk): the last few health points count for more than the rest (Assassin's Creed, Doom); the last bullet does bonus damage (System Shock); an enemy's first shot deliberately misses (BioShock, Assassin's Creed, Luftrausers); Halo's shield lasts about one enemy magazine; Enter the Gungeon's enemy AI "warms up" the longer you play. [S, article read; individual developer attributions not listed in the article] — [Caleb Compton, "Behind the Curtain: Uncovering Secret Hidden Game Mechanics", Game Developer, 9 Jul 2019](https://www.gamedeveloper.com/design/behind-the-curtain-uncovering-secret-hidden-game-mechanics)
- Simon Parkin's reporting on engineered luck: Peggle nudges bounces by a few degrees in early levels to apply "extra 'luck'" to new players "to keep them from getting frustrated" (Jason Kapalka); Civilization guarantees a stated 1-in-3 chance by the third attempt (Sid Meier); pinball's "ball saver" stops an immediate drain for beginners. On resentment: a player who senses the help "will feel patronized", because "luck is only luck if it's truly unpredictable"; Kapalka adds that "players almost always perceive patterns of manipulation where there are none". [S] — [Parkin, "How Designers Engineer Luck Into Video Games", Nautilus, 9 Jan 2017](https://nautil.us/how-designers-engineer-luck-into-video-games-236363)
- Celeste's Assist Mode originally described the unassisted game as the "intended" experience. Players told the developers this was othering; Maddy Thorson agreed, adopted replacement text written by the critics, credited them, and said the aim was to offer the options "without judgement or implication that they aren't playing the game 'as intended'". Thorson described overall response to Assist Mode as "overwhelmingly positive". [S2, search summary of Vice article] — [Vice: Celeste Assist Mode change and accessibility](https://www.vice.com/en/article/celeste-assist-mode-change-and-accessibility)
- New Super Mario Bros. Wii's Super Guide (the game offers to play the level for you after repeated failures): Miyamoto on why, "since you've purchased it, it's surely better to be able to see the ending", and on timing, "I would feel intensely irritated if you were asked, 'Do you want to see the Super Guide?' right from the start." Iwata raised the risk "that by allowing that, the essence of playing an action game will somehow be lost". [S] — [Iwata Asks: New Super Mario Bros. Wii, Vol. 1 part 5](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-New-Super-Mario-Bros-Wii/Volume-1/5-Allowing-Novices-To-See-the-Ending-Too/5-Allowing-Novices-To-See-the-Ending-Too-210912.html). The trigger is commonly reported as eight deaths in a level, but one search result said three; not verified in a primary source. [S2] — [Engadget 2009](https://www.engadget.com/2009/10/16/new-super-mario-bros-wii-is-pretty-difficult/)
- Hades' God Mode (see section 2): opt-in, strengthens the player rather than weakening enemies, scales with deaths, capped. [S] — [Inverse](https://www.inverse.com/gaming/hades-god-mode-interview)

#### Verified references (BibTeX) for this section
```bibtex
@inproceedings{hunicke2005case,
  author    = {Hunicke, Robin},
  title     = {The Case for Dynamic Difficulty Adjustment in Games},
  booktitle = {Proceedings of the 2005 ACM SIGCHI International Conference on Advances in Computer Entertainment Technology (ACE '05)},
  pages     = {429--433}, year = {2005}, publisher = {ACM},
  doi       = {10.1145/1178477.1178573}
}
% Venue string from memory (AAAI-04 Workshop on Challenges in Game AI); URL verified, venue NOT re-verified.
@inproceedings{hunicke2004ai,
  author    = {Hunicke, Robin and Chapman, Vernell},
  title     = {{AI} for Dynamic Difficulty Adjustment in Games},
  booktitle = {Challenges in Game Artificial Intelligence: AAAI Workshop},
  year      = {2004},
  url       = {https://users.cs.northwestern.edu/~hunicke/pubs/Hamlet.pdf}
}
@article{zohaib2018dda,
  author  = {Zohaib, Mohammad},
  title   = {Dynamic Difficulty Adjustment ({DDA}) in Computer Games: A Review},
  journal = {Advances in Human-Computer Interaction},
  volume  = {2018}, pages = {1--12}, year = {2018},
  doi     = {10.1155/2018/5681652}
}
@inproceedings{denisova2015adaptation,
  author    = {Denisova, Alena and Cairns, Paul},
  title     = {Adaptation in Digital Games: The Effect of Challenge Adjustment on Player Performance and Experience},
  booktitle = {Proceedings of the 2015 Annual Symposium on Computer-Human Interaction in Play (CHI PLAY '15)},
  pages     = {97--101}, year = {2015}, publisher = {ACM},
  doi       = {10.1145/2793107.2793141}
}
@inproceedings{ang2017comparing,
  author    = {Ang, Dennis and Mitchell, Alex},
  title     = {Comparing Effects of Dynamic Difficulty Adjustment Systems on Video Game Experience},
  booktitle = {Proceedings of the Annual Symposium on Computer-Human Interaction in Play (CHI PLAY '17)},
  pages     = {317--327}, year = {2017}, publisher = {ACM},
  doi       = {10.1145/3116595.3116623}
}
% Pages not retrieved.
@inproceedings{ang2019representation,
  author    = {Ang, Dennis and Mitchell, Alex},
  title     = {Representation and Frequency of Player Choice in Player-Oriented Dynamic Difficulty Adjustment Systems},
  booktitle = {Proceedings of the Annual Symposium on Computer-Human Interaction in Play (CHI PLAY '19)},
  year      = {2019}, publisher = {ACM},
  doi       = {10.1145/3311350.3347165}
}
@inproceedings{smeddinck2016difficulty,
  author    = {Smeddinck, Jan D. and Mandryk, Regan L. and Birk, Max V. and Gerling, Kathrin M. and Barsilowski, Dietrich and Malaka, Rainer},
  title     = {How to Present Game Difficulty Choices? Exploring the Impact on Player Experience},
  booktitle = {Proceedings of the 2016 CHI Conference on Human Factors in Computing Systems (CHI '16)},
  pages     = {5595--5607}, year = {2016}, publisher = {ACM},
  doi       = {10.1145/2858036.2858574}
}
@inproceedings{constant2019confidence,
  author    = {Constant, Thomas and Levieux, Guillaume},
  title     = {Dynamic Difficulty Adjustment Impact on Players' Confidence},
  booktitle = {Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems (CHI '19)},
  pages     = {1--12}, year = {2019}, publisher = {ACM},
  doi       = {10.1145/3290605.3300693}
}
@inproceedings{xue2017dda,
  author    = {Xue, Su and Wu, Meng and Kolen, John and Aghdaie, Navid and Zaman, Kazi A.},
  title     = {Dynamic Difficulty Adjustment for Maximized Engagement in Digital Games},
  booktitle = {Proceedings of the 26th International Conference on World Wide Web Companion (WWW '17 Companion)},
  pages     = {465--471}, year = {2017},
  doi       = {10.1145/3041021.3054170}
}
@inproceedings{depping2016disclosing,
  author    = {Depping, Ansgar E. and Mandryk, Regan L. and Li, Chengzhao and Gutwin, Carl and Vicencio-Moreira, Rodrigo},
  title     = {How Disclosing Skill Assistance Affects Play Experience in a Multiplayer First-Person Shooter Game},
  booktitle = {Proceedings of the 2016 CHI Conference on Human Factors in Computing Systems (CHI '16)},
  pages     = {3462--3472}, year = {2016}, publisher = {ACM},
  doi       = {10.1145/2858036.2858156}
}
% Pages not retrieved.
@inproceedings{vicencio2015compete,
  author    = {Vicencio-Moreira, Rodrigo and Mandryk, Regan L. and Gutwin, Carl},
  title     = {Now You Can Compete With Anyone: Balancing Players of Different Skill Levels in a First-Person Shooter Game},
  booktitle = {Proceedings of the 33rd Annual ACM Conference on Human Factors in Computing Systems (CHI '15)},
  year      = {2015}, publisher = {ACM},
  doi       = {10.1145/2702123.2702242}
}
@inproceedings{gutwin2016helping,
  author    = {Gutwin, Carl and Vicencio-Moreira, Rodrigo and Mandryk, Regan L.},
  title     = {Does Helping Hurt? Aiming Assistance and Skill Development in a First-Person Shooter Game},
  booktitle = {Proceedings of the 2016 Annual Symposium on Computer-Human Interaction in Play (CHI PLAY '16)},
  pages     = {338--349}, year = {2016}, publisher = {ACM},
  doi       = {10.1145/2967934.2968101}
}
@inproceedings{baldwin2016crowdpleaser,
  author    = {Baldwin, Alexander and Johnson, Daniel and Wyeth, Peta},
  title     = {Crowd-Pleaser: Player Perspectives of Multiplayer Dynamic Difficulty Adjustment in Video Games},
  booktitle = {Proceedings of the 2016 Annual Symposium on Computer-Human Interaction in Play (CHI PLAY '16)},
  pages     = {326--337}, year = {2016}, publisher = {ACM},
  doi       = {10.1145/2967934.2968100}
}
@inproceedings{baldwin2014effect,
  author    = {Baldwin, Alexander and Johnson, Daniel and Wyeth, Peta A.},
  title     = {The Effect of Multiplayer Dynamic Difficulty Adjustment on the Player Experience of Video Games},
  booktitle = {CHI '14 Extended Abstracts on Human Factors in Computing Systems},
  pages     = {1489--1494}, year = {2014}, publisher = {ACM},
  doi       = {10.1145/2559206.2581285}
}
% Bibliographic record verified; abstract/full text NOT read; no finding attributed.
@article{alexander2013difficulty,
  author  = {Alexander, Justin T. and Sear, John and Oikonomou, Andreas},
  title   = {An Investigation of the Effects of Game Difficulty on Player Enjoyment},
  journal = {Entertainment Computing},
  volume  = {4}, number = {1}, pages = {53--62}, year = {2013},
  doi     = {10.1016/j.entcom.2012.09.001}
}
```

### Inferences
- The evidence supports adding help for struggling players in this game. The combined reading of Denisova-Cairns, Ang-Mitchell, Smeddinck et al. and Depping et al. is that adjustment tends to help or be neutral, and that knowing about help is not in itself damaging. Most of these studies are small lab studies (tens of participants) in simple or multiplayer games, so confidence is moderate, not high.
- What is resented, across the industry cases, is narrower: (1) help that makes the world behave inconsistently in plain sight (Hunicke and Chapman's "schizophrenic" reactive changes); (2) "luck" the player recognises as rigged (Parkin); (3) framing that marks the helped player as lesser (Celeste's "intended"); (4) help offered too early or too insistently (Miyamoto on Super Guide); (5) loss of control when the system decides everything (Ang and Mitchell).
- Design consequences for a small web game: prefer **proactive** levers (how many enemies spawn in the next wave, how many attack tokens are live, whether a health drop appears) over **reactive** ones (silently changing the damage of the enemy currently hitting you). Trigger on clear failure signals (deaths on the same level, long time at low health). Change the *player* upward rather than enemies downward, as Hades does, because it reads as growth rather than as the game going soft.
- Left 4 Dead's intensity model is directly implementable in a horde game with no art: keep a scalar that rises with damage taken and falls when no enemy is engaging; when it crosses a threshold, finish the current wave and insert a 20 to 40 second lull before resuming. This is pacing, not difficulty reduction, and the slides explicitly exempt bosses.
- Low-health mercy tricks (last sliver of health worth more; first hit of a new enemy group misses or is delayed) are a few lines of code and, per the developer reports, routinely pass unnoticed while producing "narrow escape" moments.
- Constant and Levieux's over-confidence finding is a caution for the final level or boss: if help has been carrying the player, a sudden un-helped spike will feel unfair. Either keep help consistent to the end or taper it.

### Gaps
- I could not read the results section of Hunicke 2005. The often-repeated claims about it (that players did not notice the adjustment, that adjusted players died less with no loss of enjoyment) are NOT verified here and should not be stated as fact without the paper in hand.
- No peer-reviewed empirical study of single-player **assist modes** as such (Celeste-style menus, Hades God Mode) was found; evidence there is developer testimony and press.
- No empirical study of **rubber-banding** in racing or of Mario Kart item distribution was retrieved in this session. Cechanowicz et al. (CHI PLAY 2014) on racing-game balancing exists to my knowledge but was not verified and is not cited.
- No completion-rate data for any DDA or mercy system in an action game was found. Xue et al.'s 9% figure is for engagement in EA mobile level-based games, not completion of an action campaign.
- Denisova and Cairns' 2019 follow-up was seen only as a search summary; its DOI and details need checking before formal citation.
- Jennifer Scheurle's own GDC 2018 talk and Polygon article were not read; the mechanics list comes from Compton's summary of her thread.

---

## 4. Introducing and escalating enemy types without relying only on bigger numbers

### Takeaway
A small roster of simple archetypes, defined by contrast (health, damage, range), produces many distinct fights when combined with each other and with terrain; each combination poses the player a different "who first, with what?" question. Escalation then comes from mixing, positioning, modifiers and pacing rather than from stat inflation.

### Cited Findings
- Mike Stout (designer on Ratchet & Clank and Skylanders) defines four archetypes as extreme points of the enemy design space: **Swarmer** (low health, low damage, close range), **Heavy** (high health, high damage, far range), **Far** (low health, high damage, far range), **Near** (high health, low damage, close range). A "setup" is a group of different archetypes on varied terrain that asks: "Who do you want to attack first and what weapon will you use to do it?" Example: two Nears on flat ground backed by two Fars on ledges forces the player to dodge high-damage shots while fighting the Nears, and the ledges make the obvious first target hard to reach. [S] — [Stout, "Trinity, Part 5 - Setups", Game Developer, 7 Jul 2015](https://www.gamedeveloper.com/design/trinity-part-5-setups)
- Per the Level Design Book's summary of Stout: melee-only enemies are "usually pretty boring" by themselves, and ranged enemies matter for level design. [S2] — [The Level Design Book: enemy design](https://book.leveldesignbook.com/process/combat/enemy)
- Vossen's role taxonomy (Smasher, Emphasizer, Enforcer, Challenger) gives an introduction order: fodder first, then enemies that encourage each new mechanic, then enemies that require it. [S] — [Vossen 2015](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems)
- Hayashida's introduce, develop, twist, conclude structure (section 2) is the documented form of "teach, test, twist". [S] — [Nutt 2012](https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director)
- Doom's designers describe enemies as chess pieces with distinct roles, and some as walking health and ammo packs, so that enemy choice is also a resource decision. [S2] — [GDC Q&A with Loudy and Campbell](https://gdconf.com/news/speaker-qa-kurt-loudy-jake-campbell-break-combat-philosophy-doom)
- Elite modifiers: Diablo's elites are ordinary monsters with added "affixes" that change how they defend, attack or spawn help; in Diablo III blue Champion packs of several enemies share a name and affixes. Blizzard's 2025 Diablo IV update states the goals as "Each monster should now have its own clear role and own identity when fighting", "20+ new monster affixes to learn and conquer", "reduced overlap in their designs" and "visual clarity improvements" to affixes, because "Monster behavior was previously too predictable". [S for Blizzard quotes; S2 for D3 pack details] — [Blizzard, "The 2.5.0 PTR: What You Need to Know"](https://news.blizzard.com/en-us/article/24242857); [Maxroll D3 elite affixes](https://maxroll.gg/d3/resources/elite-affixes)
- Pacing as escalation: Left 4 Dead varies threat *population* (wanderers, mobs, specials) by phase and keeps bosses outside the adaptive system because "Boss encounters are intended to change up the pacing anyhow". [S] — [Booth 2009](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf)
- Enemy behaviour that ramps within a session rather than by stats: Enter the Gungeon's AI improves the longer the player plays. [S] — [Compton 2019](https://www.gamedeveloper.com/design/behind-the-curtain-uncovering-secret-hidden-game-mechanics)

### Inferences
- With one enemy mesh and a few animations, archetypes can be differentiated by **scale, tint, speed and behaviour**: a small fast Swarmer, a slow large Near that soaks hits, a Far that keeps distance and fires a slow telegraphed projectile, and a Heavy reserved for late levels. This is the Stout grid implemented with parameters rather than art.
- The player's two attacks then acquire jobs: the staff sweep answers Swarmers, the ranged attack answers Fars, and Nears/Heavies demand dodge-and-punish. That is what makes a two-attack kit feel like a set of answers rather than two ways to do the same thing.
- Suggested seven-level arc (my synthesis, not from a source): L1 Swarmers only (teach staff); L2 add Fars (teach ranged and dodge); L3 mix Swarmers with Fars on raised or distant ground (first "who first?" setup); L4 introduce Nears (teach stagger/heavy); L5 first elite modifier on a known enemy (shielded from the front, or explodes on death, or speeds up nearby allies), shown by tint or glow; L6 mixed setups with two modifiers and Left 4 Dead style build-up and relax; L7 boss whose phases recombine earlier lessons, plus fodder that feeds the health loop.
- Modifiers (affixes) are the cheapest escalation: each is a behaviour flag plus a colour. Blizzard's notes imply the two things to protect are readability and distinct roles, so limit to one modifier per enemy and make each visually unmistakable.
- Bigger numbers still have a place, but as contrast: late hordes should be larger mainly in *Swarmer* count (which the grown player mows through) while the dangerous elements are behavioural.

### Gaps
- No Halo ("30 seconds of fun") or Hades elite/armour design source was retrieved; neither is cited.
- No developer source was found describing boss design for small action games specifically; the boss suggestion above is inference.
- Diablo III affix details come from community guides; the only primary Blizzard source read is the 2025 Diablo IV PTR note, which is about tuning rather than original design intent.
- The Level Design Book URL was seen through a proxy mirror in search results; the canonical address given above should be checked.

---

## 5. Unearned or random aid: summons, divine intervention, guardian mechanics, pity systems; gift versus cheat versus farmable reward

### Takeaway
Games that make unearned help feel like a gift tend to share four traits: the help has a place in the fiction, it is uncertain or occasional rather than guaranteed, it cannot be reliably triggered or farmed by the player, and it is presented without judgement. Help that is predictable enough to be counted on turns into an entitlement ("relief, perhaps tinged with sadness"), and help the player detects as rigged feels patronising.

### Cited Findings
- **Sekiro, "Unseen Aid"**: on death the player normally loses half their money and half their progress to the next skill point; Unseen Aid is a chance, 30% by default, that the loss is waived. It "cannot be activated manually" and the base chance cannot be raised above 30%. Repeated deaths spread Dragonrot among NPCs, which lowers the chance (sources disagree on the floor: 15% after the first Rot Essence then 2% less per further one; minimum variously given as 5%, 3% or 2%). Curing Dragonrot resets it to 30%. So the divine help is fictionally framed, random, not farmable, and *decreases* the more the player dies. [S2, community wiki and guides] — [Fextralife: Unseen Aid](https://sekiroshadowsdietwice.wiki.fextralife.com/Unseen+Aid); [Shacknews guide](https://www.shacknews.com/article/110717/dying-resurrection-hidden-aid-and-dragonrot-sekiro)
- **Elden Ring, Spirit Ashes and summons**: Miyazaki says the sense of accomplishment has been a design theme since Dark Souls, that the Spirit Ashes were "picked from enemies" on the basis of how they worked in gameplay, and that simply lowering difficulty to reach everyone "wasn't the right approach"; he says of his own play, "I absolutely suck at video games", and that he got through using "every scrap of aid that the game offers". Press coverage notes that some players look down on others for using summons. [S for Xbox Wire; S2 for the Guardian quotes via GamesRadar] — [Xbox Wire interview, 27 May 2022](https://news.xbox.com/en-us/2022/05/27/from-softwares-hidetaka-miyazaki-on-the-secrets-of-elden-rings-development/); [GamesRadar](https://gamesradar.com/games/action-rpg/hidetaka-miyazaki-says-i-absolutely-suck-at-video-games-but-still-got-through-elden-ring-by-using-every-scrap-of-aid-that-the-game-offers)
- **Hades, God Mode**: the boon applied is named "Deus Ex Machina" in the fiction; it is opt-in, grows by 2% per death from 20% to an 80% cap, strengthens the player and leaves enemies as they are. [S for design intent; S2 for the boon name] — [Inverse](https://www.inverse.com/gaming/hades-god-mode-interview)
- **Super Guide**: help is offered only after repeated failure, never at the start, and is optional; Miyamoto's reasoning is that a buyer should be able to see the ending. [S] — [Iwata Asks](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-New-Super-Mario-Bros-Wii/Volume-1/5-Allowing-Novices-To-See-the-Ending-Too/5-Allowing-Novices-To-See-the-Ending-Too-210912.html)
- **Pity systems and engineered luck**: World of Warcraft "pity timers" guarantee a rare drop after a run of bad luck; Hearthstone raises the chance of a valuable card with each pack lacking one, making a hit near-certain by about 40 packs. Riot designer Paul Sottosanti on the cost: the feeling on finally getting the reward is often relief rather than joy, and "Fatigue can set in" while waiting. The same article: a player who senses the help "will feel patronized", since "luck is only luck if it's truly unpredictable". [S] — [Parkin, Nautilus 2017](https://nautil.us/how-designers-engineer-luck-into-video-games-236363)
- **Invisible guardian mechanics**: last sliver of health worth more; enemy's first shot misses; last bullet does extra damage (see section 3). These are help the player never sees and so never judges. [S] — [Compton 2019](https://www.gamedeveloper.com/design/behind-the-curtain-uncovering-secret-hidden-game-mechanics)
- **Attribution**: players "tend to take credit for their successes, but attribute failures externally", which is why disclosed assistance did not spoil the experience in Depping et al. [V] — [Depping et al. 2016](https://doi.org/10.1145/2858036.2858156)
- **Told-but-absent help**: players reported more immersion when told a game adapts to them even when it did not. [S2] — [Denisova & Cairns follow-up, repository record](https://eprints.whiterose.ac.uk/139704/)
- **Wording**: Celeste's removal of "intended" from its Assist Mode text after players said it made them feel lesser. [S2] — [Vice](https://www.vice.com/en/article/celeste-assist-mode-change-and-accessibility)

### Inferences
- A workable recipe for "occasional unearned help when overwhelmed" in this game, assembled from the cases above:
  1. **Fictional agent.** Give the help a source in the world (a guardian, a voice, a light). Sekiro, Hades and Elden Ring all do this; it converts "the game went easy on me" into "something came for me".
  2. **Triggered by genuine distress, never by a player-controllable input.** Condition on a Left 4 Dead style intensity value (sustained damage, low health, many live attackers) plus a failure history (deaths on this level). The player must not be able to summon it by a button, and standing still to take damage should not be the efficient way to get it.
  3. **Probabilistic and rate-limited.** A chance, not a certainty, with a cooldown of at least a level or several minutes. Sekiro's fixed-chance, cannot-be-raised rule is the model; Parkin's sources explain why guaranteed timers turn gratitude into entitlement.
  4. **No reward attached.** The aid should save the player (a shockwave that staggers everything, a brief shield, a heal to a safe threshold), not grant loot, score or progress. That removes the farming incentive and keeps the kill credit, and so the sense of accomplishment, with the player. Per the attribution finding, players will tend to credit themselves for the win that follows.
  5. **Partial, not total.** Clear breathing room, not the room. Hades' rationale ("if you could just blow through it, what's interesting about the game goes away") applies.
  6. **Presented without comment on the player.** No "you seem to be struggling" text; no badge of shame. The Celeste wording episode shows how small phrasing choices land.
- Whether help should become more or less likely with repeated failure is a real design fork with precedents both ways: Hades increases help with each death (kind, legible, completion-oriented); Sekiro decreases it (keeps the gift rare and adds stakes, but was a punishing design). For a short casual browser game the Hades direction is the safer default; the Sekiro idea worth keeping is that the player cannot raise the odds on purpose.
- Stack invisible guardian tricks underneath the visible one: weighted last health sliver and a grace delay on the first attack of a new wave will prevent many deaths before any "miracle" is needed, which keeps the visible intervention rare enough to feel special.
- Implementation cost is low: one effect (a flash or ring using existing particle or shader tools), one sound, and at most one short character animation.

### Gaps
- No academic study was found on player perception of randomly granted, non-contingent aid in single-player action games. The "gift versus cheat" account above is assembled from developer interviews, one journalist's reporting and adjacent HCI studies on disclosed assistance; treat it as informed design reasoning, not an established result.
- Sekiro's numbers are from community wikis and guides that disagree on the minimum; FromSoftware has not, to my knowledge, published the values or the design rationale.
- No primary developer statement was found on the design reasoning behind Dark Souls or Elden Ring summoning beyond the general interviews cited; the Guardian interview was seen only through GamesRadar's report.
- Claims that mocking "easy mode" presentations cause resentment (for example Metal Gear Solid V's chicken hat or Ninja Gaiden's "Ninja Dog" mode) are widely repeated, but a targeted search returned no usable source in this session; they are deliberately not cited.
- Gacha pity systems (for example Genshin Impact's) were not researched; the pity material here is limited to the WoW and Hearthstone examples in Parkin's article.
