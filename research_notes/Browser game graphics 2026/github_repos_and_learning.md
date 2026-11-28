# GitHub repositories and free learning resources for a beginner making a 3D browser game (WebGL/WebGPU) deployed on GitHub Pages

Method and conventions (apply to every table below):
- All repo numbers were read on 2026-11-28 from the GitHub REST API via `gh api repos/<owner>/<repo>` (fields `stargazers_count`, `pushed_at`, `license.spdx_id`, `archived`). Nothing was cloned or executed.
- "Last push" is GitHub's `pushed_at` (most recent push to any branch). It is a proxy for last commit, not the date of the last commit on the default branch.
- License: `NOASSERTION` means GitHub found a license file but could not classify it (custom or multi-license); `none` means GitHub detected no license file (legally "all rights reserved" by default, so read-only learning use is fine but copying code is not clearly permitted).
- STALE = no push since before 2024-11-28 (more than 2 years). ARCHIVED = repo is read-only on GitHub.
- Every repo row is its own citation: the URL in the row is the source of the numbers.

## Which are the canonical engine/framework repos and their current activity?

### Takeaway
three.js (about 120k stars), Babylon.js (26.5k) and PlayCanvas engine (17.4k) are the three canonical 3D web engines and all three were pushed within 48 hours of the check; all are permissively licensed (MIT or Apache-2.0). Phaser, PixiJS and Excalibur are 2D-first, and Godot and Bevy are native engines with web export rather than JavaScript libraries.

### Cited Findings

3D web engines / renderers (JavaScript/TypeScript, run directly in a browser):

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [mrdoob/three.js](https://github.com/mrdoob/three.js) | 119,640 | 2026-11-28 | MIT | The default rendering library. The `examples/` folder is itself a tutorial corpus; it contains `games_fps.html`, `misc_controls_pointerlock.html`, `physics_rapier_character_controller.html` and `webgl_animation_skinning_blending.html` (file names confirmed in the repo). |
| [BabylonJS/Babylon.js](https://github.com/BabylonJS/Babylon.js) | 26,509 | 2026-11-27 | Apache-2.0 | Full game engine (scene, physics plugin, GUI, audio, inspector) in one package, written in TypeScript. Repo description: "powerful, beautiful, simple, and open game and rendering engine". |
| [playcanvas/engine](https://github.com/playcanvas/engine) | 17,392 | 2026-11-28 | MIT | Repo description: "Open-source web graphics engine built on WebGPU and WebGL2". Usable code-only without the hosted editor. |
| [playcanvas/editor](https://github.com/playcanvas/editor) | 1,382 | 2026-11-25 | MIT | The browser-based visual editor front end is now open source ("Browser-based visual editor for building WebGL, WebGPU, WebXR apps"). |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | 33,998 | 2026-10-21 | MIT | React renderer for three.js; only worth it if the learner already knows or wants React. |
| [pmndrs/drei](https://github.com/pmndrs/drei) | 10,215 | 2026-11-17 | MIT | Helper components for react-three-fiber (controls, loaders, environment, text). |
| [threlte/threlte](https://github.com/threlte/threlte) | 3,367 | 2026-11-28 | MIT | three.js for Svelte. |
| [Tresjs/tres](https://github.com/Tresjs/tres) | 3,796 | 2026-11-27 | MIT | three.js for Vue. |
| [aframevr/aframe](https://github.com/aframevr/aframe) | 17,723 | 2026-07-13 | MIT | HTML-tag based 3D/VR framework on three.js; the gentlest on-ramp but VR-oriented. |
| [galacean/engine](https://github.com/galacean/engine) | 5,927 | 2026-11-28 | MIT | TypeScript 2D/3D engine with editor ecosystem; smaller English community. |
| [cocos/cocos-engine](https://github.com/cocos/cocos-engine) | 9,952 | 2026-11-25 | NOASSERTION | Cocos Creator runtime; editor-driven, custom license. |
| [melonjs/melonJS](https://github.com/melonjs/melonJS) | 6,532 | 2026-11-26 | MIT | HTML5 engine, described as 2D and 3D with WebGL/WebGPU. |
| [enable3d/enable3d](https://github.com/enable3d/enable3d) | 1,181 | 2026-08-31 | LGPL-3.0 | three.js + ammo.js physics wrapper, also a 3D extension for Phaser. Note LGPL. |
| [lo-th/phy](https://github.com/lo-th/phy) | 752 | 2026-07-30 | MIT | "Physics for three. Game engine": one API over several physics engines. |
| [dylanebert/shallot](https://github.com/dylanebert/shallot) | 524 | 2026-11-26 | MIT | Small WebGPU-native game engine; useful as a readable WebGPU-first codebase rather than a production choice. |

2D-first web frameworks (asked about, but not 3D):

| Repo | Stars | Last push | License | Note |
|---|---|---|---|---|
| [phaserjs/phaser](https://github.com/phaserjs/phaser) | 40,803 | 2026-08-21 | MIT | Repo description says "2D game framework". The canonical choice for 2D, not for 3D. |
| [pixijs/pixijs](https://github.com/pixijs/pixijs) | 48,936 | 2026-11-27 | MIT | 2D renderer, not a game framework. |
| [excaliburjs/Excalibur](https://github.com/excaliburjs/Excalibur) | 2,389 | 2026-11-25 | BSD-2-Clause | "Friendly TypeScript 2D game engine". |
| [kaplayjs/kaplay](https://github.com/kaplayjs/kaplay) | 1,852 | 2026-11-26 | MIT | Beginner-friendly 2D library (Kaboom successor). |
| [KilledByAPixel/LittleJS](https://github.com/KilledByAPixel/LittleJS) | 4,424 | 2026-11-23 | MIT | Tiny dependency-free engine; description says 2D/3D. |

Native engines with web export (not JavaScript libraries):

| Repo | Stars | Last push | License | Note |
|---|---|---|---|---|
| [godotengine/godot](https://github.com/godotengine/godot) | 121,008 | 2026-11-26 | MIT | Full editor-driven engine; exports to web as WebAssembly. Slightly more stars than three.js. |
| [bevyengine/bevy](https://github.com/bevyengine/bevy) | 50,068 | 2026-11-27 | Apache-2.0 | Rust ECS engine with WASM target; steep for a complete beginner. |
| [defold/defold](https://github.com/defold/defold) | 6,498 | 2026-11-28 | NOASSERTION | Lua-scripted engine with HTML5 export. |

### Inferences
- For a complete beginner whose explicit target is "3D in the browser on GitHub Pages", the realistic shortlist is three.js (largest ecosystem and tutorial base), Babylon.js (most batteries included) and PlayCanvas (engine + now-open editor). Phaser/Excalibur/Pixi answer a different (2D) question.
- All three leaders are pushed daily, so "is it maintained?" is not a differentiator among them; ecosystem size and learning material are.
- react-three-fiber's last push (2026-10-21) is five weeks old, which is normal for a mature library, not a sign of abandonment.

### Gaps
- I did not verify release version numbers, WebGPU-renderer maturity or bundle sizes for any engine; star counts and push dates say nothing about WebGPU readiness. Another researcher should cover that.
- Godot/Bevy web export quality and WebGPU-in-browser support for them was not checked.

## Which "awesome" lists and curated collections exist for web game dev / three.js / game dev generally?

### Takeaway
There is one solid three.js list (AxiomeCG/awesome-threejs, 1.0k stars), one Babylon.js list, and several large general game-dev lists (magictools 17.9k, awesome-learn-gamedev 3.6k). Two famous lists are now archived: leereilly/games and Kavex/GameDev-Resources.

### Cited Findings

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [AxiomeCG/awesome-threejs](https://github.com/AxiomeCG/awesome-threejs) | 1,036 | 2026-07-28 | CC0-1.0 | The main curated three.js resource list (libraries, tutorials, tools). |
| [Symbitic/awesome-babylonjs](https://github.com/Symbitic/awesome-babylonjs) | 359 | 2026-10-08 | CC0-1.0 | The only sizeable Babylon.js list found. |
| [mikbry/awesome-webgpu](https://github.com/mikbry/awesome-webgpu) | 2,024 | 2026-09-10 | CC0-1.0 | WebGPU ecosystem list (engines, samples, articles). |
| [sjfricke/awesome-webgl](https://github.com/sjfricke/awesome-webgl) | 1,548 | 2026-11-15 | CC0-1.0 | WebGL libraries and learning resources. |
| [ellisonleao/magictools](https://github.com/ellisonleao/magictools) | 17,891 | 2026-11-28 | MIT | Largest general game-dev resource list (art, audio, engines, tools). |
| [dawdle-deer/awesome-learn-gamedev](https://github.com/dawdle-deer/awesome-learn-gamedev) | 3,624 | 2026-06-01 | CC0-1.0 | Learning-focused list (courses, talks, articles), engine-agnostic. Formerly under `notpresident35`; the API redirected. |
| [Calinou/awesome-gamedev](https://github.com/Calinou/awesome-gamedev) | 3,239 | 2026-08-25 | CC-BY-SA-4.0 | Free/libre tools and free-culture assets for games. |
| [killop/anything_about_game](https://github.com/killop/anything_about_game) | 4,224 | 2026-11-25 | Apache-2.0 | Very large, loosely organised list; partly Chinese-language. |
| [stevinz/awesome-game-engine-dev](https://github.com/stevinz/awesome-game-engine-dev) | 1,457 | 2026-08-17 | CC0-1.0 | For understanding how engines work internally; not needed on day one. |
| [0xFA11/MultiplayerNetworkingResources](https://github.com/0xFA11/MultiplayerNetworkingResources) | 8,800 | 2026-08-27 | none | Netcode reading list, for later if multiplayer is wanted. |
| [bobeff/open-source-games](https://github.com/bobeff/open-source-games) | 18,742 | 2026-02-25 | CC0-1.0 | Large list of open-source games by genre (mostly native, some browser). |
| [michelpereira/awesome-open-source-games](https://github.com/michelpereira/awesome-open-source-games) | 3,453 | 2026-11-16 | CC0-1.0 | Games with source on GitHub, actively updated. |
| [proyecto26/awesome-jsgames](https://github.com/proyecto26/awesome-jsgames) | 997 | 2026-10-25 | CC0-1.0 | JavaScript games specifically. |
| [js13kGames/resources](https://github.com/js13kGames/resources) | 256 | 2026-11-17 | none | Tools and tutorials for tiny web games from the js13k competition. |
| [Calinou/awesome-godot](https://github.com/Calinou/awesome-godot) | 11,042 | 2026-11-09 | CC-BY-4.0 | Godot add-ons list (only if Godot is chosen). |
| [leereilly/games](https://github.com/leereilly/games) | 25,020 | 2025-09-13 | none | ARCHIVED. The classic "games on GitHub" list; still browsable but frozen. |
| [Kavex/GameDev-Resources](https://github.com/Kavex/GameDev-Resources) | 7,227 | 2026-04-10 | none | ARCHIVED. |
| [miloyip/game-programmer](https://github.com/miloyip/game-programmer) | 18,761 | 2024-03-28 | none | STALE. A book-based study path for game programmers; book lists age slowly. |
| [utilForever/game-developer-roadmap](https://github.com/utilForever/game-developer-roadmap) | 5,795 | 2025-01-31 | MIT | Visual roadmap; self-described as "in 2022". |
| [munificent/game-programming-patterns](https://github.com/munificent/game-programming-patterns) | 4,584 | 2024-07-21 | NOASSERTION | STALE by date but it is the source of a finished book (free to read at gameprogrammingpatterns.com), so staleness is not a concern. |

### Inferences
- Lists I expected but that do not exist under the guessed names (404 from the API): `AxioDL/awesome-threejs`, `0xAxiom/awesome-threejs`, `sitepoint-editors/awesome-webgl`, `servercharlie/awesome-web-gamedev`, `pmndrs/awesome-webxr`. They should not be cited.
- GitHub topic searches for three.js in late 2026 are heavily polluted by AI-generated single-file games and "awesome <model name> demos" lists with very high star counts; star count alone is no longer a reliable quality filter in this niche, so the curated lists above are a better entry point than raw search.

### Gaps
- No dedicated, well-starred "awesome PlayCanvas" list was found.
- I did not open the lists to check link rot or how current their contents are; only repo metadata was verified.

## Which open-source, playable 3D browser games are good codebases to learn from (FPS/TPS, action-RPG, dungeon crawlers, roguelikes, looters; character controller, enemy AI, procedural dungeons, loot)?

### Takeaway
Good teaching codebases exist for first/third-person controllers and shooter AI in three.js (the official `games_fps` example, Mugen87/dive, three-fps, enari-engine, q1k3), but I found no well-established (hundreds of stars, maintained) open-source 3D roguelike, dungeon crawler or looter built on three.js, Babylon.js or PlayCanvas. Dungeon generation and loot are best learned from engine-agnostic 2D sources (rot.js, BSP/graph dungeon generators) and then applied in 3D.

### Cited Findings

First-person / third-person controllers and shooters:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [mrdoob/three.js `examples/games_fps.html`](https://github.com/mrdoob/three.js/blob/dev/examples/games_fps.html) (live: [threejs.org/examples/games_fps.html](https://threejs.org/examples/games_fps.html)) | (three.js) | 2026-11-28 | MIT | The smallest official FPS: capsule-vs-octree collision, gravity, jumping, throwing balls. Start here. File presence and live page (HTTP 200) confirmed. |
| [mrdoob/three.js `examples/physics_rapier_character_controller.html`](https://github.com/mrdoob/three.js/blob/dev/examples/physics_rapier_character_controller.html) | (three.js) | 2026-11-28 | MIT | Official example of a Rapier kinematic character controller in three.js. |
| [gkjohnson/three-mesh-bvh `example/characterMovement.js`](https://github.com/gkjohnson/three-mesh-bvh/blob/master/example/characterMovement.js) | 3,601 | 2026-11-28 | MIT | Third-person character moving over arbitrary level geometry using BVH collision, no physics engine. |
| [Mugen87/dive](https://github.com/Mugen87/dive) | 97 | 2023-04-29 | MIT | STALE. "Shooter AI showcase with Yuka": bots with goal-driven behaviour, navmesh pathfinding, perception and weapons, by the Yuka author. Best single reference for enemy AI in a three.js FPS. |
| [mohsenheydari/three-fps](https://github.com/mohsenheydari/three-fps) | 231 | 2022-05-22 | MIT | STALE. Three.js FPS example game with ammo.js physics, navmesh AI and an entity-component structure. |
| [iErcann/enari-engine](https://github.com/iErcann/enari-engine) | 285 | 2025-07-09 | MIT | "ThreeJS First Person Shooter Playground" in TypeScript; live demo at enari-engine.vercel.app. |
| [phoboslab/q1k3](https://github.com/phoboslab/q1k3) | 1,975 | 2024-08-30 | MIT | STALE (finished project). A complete Quake-like FPS in 13 KB of raw WebGL: enemies, weapons, levels. Shows the whole game loop with no framework. |
| [phoboslab/underrun](https://github.com/phoboslab/underrun) | 1,113 | 2022-01-26 | MIT | STALE (finished). Twin-stick shooter in 13 KB of JavaScript/WebGL; short enough to read end to end. |
| [mrdoob/three-descent](https://github.com/mrdoob/three-descent) | 97 | 2026-08-16 | MIT | Port of Descent to three.js by three.js's author; hosted on GitHub Pages (mrdoob.github.io/three-descent). |
| [mrdoob/three-doom](https://github.com/mrdoob/three-doom) | 25 | 2026-08-14 | none | Port of Doom to three.js, also on GitHub Pages. No license file. |
| [swift502/Sketchbook](https://github.com/swift502/Sketchbook) | 1,754 | 2024-10-10 | MIT | ARCHIVED. Third-person character, vehicles and camera on three.js + cannon.js. Widely referenced character-controller state machine, but frozen on old dependencies. |
| [tamani-coding/threejs-character-controls-example](https://github.com/tamani-coding/threejs-character-controls-example) | 133 | 2024-08-05 | MIT | STALE. Minimal third-person WASD controller with animation blending. |
| [simondevyoutube/ThreeJS_Tutorial_ThirdPersonCamera](https://github.com/simondevyoutube/ThreeJS_Tutorial_ThirdPersonCamera) | 67 | 2020-11-16 | MIT | STALE. Code for SimonDev's third-person camera video. |
| [simondevyoutube/ThreeJS_Tutorial_CharacterController](https://github.com/simondevyoutube/ThreeJS_Tutorial_CharacterController) | 99 | 2020-10-22 | MIT | STALE. Character controller with a finite state machine for animations. |
| [simondevyoutube/ThreeJS_Tutorial_FirstPersonCamera](https://github.com/simondevyoutube/ThreeJS_Tutorial_FirstPersonCamera) | 79 | 2022-03-18 | MIT | STALE. First-person camera from scratch. |
| [pmndrs/ecctrl](https://github.com/pmndrs/ecctrl) | 823 | 2026-09-06 | MIT | Ready-made physics-driven character controller for react-three-fiber + Rapier. |
| [TiagoSilvaPereira/simple-3d-fps](https://github.com/TiagoSilvaPereira/simple-3d-fps) | 61 | 2019-06-11 | none | STALE. Simple Babylon.js FPS written for readability. No license. |
| [UstymUkhman/YetAnotherZombieHorror](https://github.com/UstymUkhman/YetAnotherZombieHorror) | 32 | 2025-04-05 | MIT | ARCHIVED. First/third-person zombie survival shooter in three.js + TypeScript. |

Action-RPG / RPG / MMO-style:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [simondevyoutube/Quick_3D_RPG](https://github.com/simondevyoutube/Quick_3D_RPG) | 300 | 2023-01-15 | MIT | STALE. Small three.js action-RPG from a YouTube video: entity-component architecture, inventory, health, simple enemy AI, quest. Closest thing to a readable "mini ARPG". |
| [simondevyoutube/Quick_3D_MMORPG](https://github.com/simondevyoutube/Quick_3D_MMORPG) | 490 | 2022-12-22 | MIT | STALE. Extends the RPG with a Node server; the author's own description says "Absolutely 100% unsupported, and full of infuriating bugs". |
| [orion3dgames/t5c](https://github.com/orion3dgames/t5c) | 183 | 2026-04-01 | MIT | Open-source multiplayer 3D RPG on Babylon.js + Colyseus. The most substantial Babylon.js RPG codebase found; needs a server, so it is not a pure GitHub Pages project. |
| [BabylonJS/SummerFestival](https://github.com/BabylonJS/SummerFestival) | 137 | 2026-03-25 | none | Source for the official Babylon.js "create a game" tutorial series (third-person character, state machine, GUI). |
| [jelster/space-truckers](https://github.com/jelster/space-truckers) | 60 | 2023-08-27 | BSD-3-Clause | STALE. Complete Babylon.js game that accompanies a published book on Babylon.js game development. |
| [BabylonJS/SpacePirates](https://github.com/BabylonJS/SpacePirates) | 158 | 2022-05-10 | NOASSERTION | ARCHIVED. Official demo game for the Babylon.js 5.0 release. |
| [d07RiV/diabloweb](https://github.com/d07RiV/diabloweb) | 2,896 | 2022-05-17 | none | STALE. Diablo 1 running in the browser (a WebAssembly port of a C++ engine, not three.js). Proof that a looter runs in a tab, but not a beginner-readable codebase. |
| [Kaetram/Kaetram-Open](https://github.com/Kaetram/Kaetram-Open) | 760 | 2026-10-13 | MPL-2.0 | 2D HTML5 MMORPG (extended BrowserQuest). Useful for item, inventory and drop-table data design even though it is 2D. |
| [mozilla/BrowserQuest](https://github.com/mozilla/BrowserQuest) | 9,366 | 2023-07-14 | NOASSERTION | ARCHIVED, marked deprecated. Historical reference only. |

Other complete 3D browser games worth reading:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [pmndrs/racing-game](https://github.com/pmndrs/racing-game) | 2,228 | 2023-02-23 | MIT | STALE. Community racing game in react-three-fiber; shows state management and physics in R3F. |
| [brunosimon/folio-2025](https://github.com/brunosimon/folio-2025) | 2,072 | 2026-11-04 | MIT | Bruno Simon's game-like portfolio (drivable vehicle, world, physics); polished modern three.js structure. |
| [brunosimon/folio-2019](https://github.com/brunosimon/folio-2019) | 4,741 | 2024-05-25 | MIT | STALE. The earlier version, simpler to follow. |
| [BKcore/HexGL](https://github.com/BKcore/HexGL) | 1,757 | 2024-06-29 | MIT | STALE. Classic three.js futuristic racer; old three.js version. |
| [vyse12138/minecraft-threejs](https://github.com/vyse12138/minecraft-threejs) | 582 | 2026-10-30 | MIT | Minecraft-style voxel world in three.js + TypeScript: procedural terrain, first-person controls, block interaction. |
| [voxelize/voxelize](https://github.com/voxelize/voxelize) | 699 | 2026-11-28 | MIT | Full-stack voxel engine (TS + Rust); too big for a first read but active. |
| [brianrisk/SYNTHBLAST-threejs-game](https://github.com/brianrisk/SYNTHBLAST-threejs-game) | 142 | 2026-07-21 | Apache-2.0 | Complete retro tank game in plain JavaScript + three.js, no build step. |
| [EvanBacon/Expo-Crossy-Road](https://github.com/EvanBacon/Expo-Crossy-Road) | 1,166 | 2026-03-26 | MIT | Crossy Road clone with three.js; small, complete arcade game. |
| [SuboptimalEng/three-js-games](https://github.com/SuboptimalEng/three-js-games) | 278 | 2023-06-16 | NOASSERTION | STALE. Several small three.js games from a YouTube series. |
| [isaac-mason/sketches](https://github.com/isaac-mason/sketches) | 344 | 2026-05-06 | MIT | Many small sketches on physics, game AI and navigation by the recast-navigation-js author. |
| [verekia/r3f-gamedev](https://github.com/verekia/r3f-gamedev) | 31 | 2026-11-19 | MIT | "React Three Fiber Game Dev Recipes"; small but current. |

Procedural dungeon generation, roguelike and loot building blocks (engine-agnostic; output is a 2D grid you then render in 3D):

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [ondras/rot.js](https://github.com/ondras/rot.js) | 2,735 | 2024-11-13 | BSD-3-Clause | STALE by two weeks. Roguelike toolkit in JavaScript: map generators (dungeon, cellular, maze), field of view, pathfinding, seeded RNG, turn scheduler. |
| [halftheopposite/bsp-dungeon-generator](https://github.com/halftheopposite/bsp-dungeon-generator) | 127 | 2025-10-07 | MIT | Dungeon generator using binary space partitioning with hand-made room templates, in TypeScript. |
| [halftheopposite/graph-dungeon-generator](https://github.com/halftheopposite/graph-dungeon-generator) | 82 | 2025-10-07 | MIT | Graph-based dungeon generator; has a GitHub Pages demo and a `deploy.yml` workflow. |
| [munificent/rooms-and-mazes](https://github.com/munificent/rooms-and-mazes) | 147 | 2025-10-13 | NOASSERTION | Animated demo code for the well-known "Rooms and Mazes" dungeon algorithm article (Dart). |
| [munificent/hauberk](https://github.com/munificent/hauberk) | 2,175 | 2026-09-18 | NOASSERTION | Complete web roguelike by the Game Programming Patterns author (Dart): items, affixes, drops, monsters, dungeon generation. A 2D reference for loot-system design. |
| [mxgmn/WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse) | 25,562 | 2026-10-15 | NOASSERTION | Reference implementation (C#) of the wave function collapse tile generator; conceptual reference. |
| [Mugen87/yuka](https://github.com/Mugen87/yuka) | 1,466 | 2026-10-20 | MIT | Game AI library; `examples/` has folders `fsm`, `fuzzy`, `goal`, `graph`, `navigation`, `perception`, `steering`, `playground` (confirmed). |

Low-star, recent three.js games that match the requested genres (found by topic search; unvetted, single-author, several appear AI-generated, so treat as curiosities and not as models of good structure):

| Repo | Stars | Last push | License | Self-description |
|---|---|---|---|---|
| [marginsystems/the-lost-storm](https://github.com/marginsystems/the-lost-storm) | 8 | 2026-11-28 | MIT | Isometric action RPG in the browser (three.js + TypeScript). |
| [Humpalumps/Cadle](https://github.com/Humpalumps/Cadle) | 23 | 2026-08-29 | MIT | Browser FPS-RPG. |
| [ThunderbearStudios/angband3d](https://github.com/ThunderbearStudios/angband3d) | 6 | 2026-11-26 | GPL-2.0 | Zero-build three.js dungeon crawler based on Angband. |
| [gvastethecreator/dungeon-escape](https://github.com/gvastethecreator/dungeon-escape) | 1 | 2026-09-05 | MIT | First-person generated dungeon with seeded campaigns. |
| [StarKnightt/operation-ironhold](https://github.com/StarKnightt/operation-ironhold) | 129 | 2026-11-03 | MIT | FPS in a single 290 KB HTML file, no build. |

### Inferences
- The strongest, most-cited teaching codebases for controllers and shooters (Sketchbook, three-fps, dive, the SimonDev repos) are all stale or archived. They still teach the concepts (state machines, capsule collision, navmesh AI) but will not run against current three.js without changes; the three.js `examples/` folder is the only controller reference guaranteed to match the current library version.
- For a looter/dungeon-crawler specifically, a beginner will have to compose: a controller from the official examples, AI from Yuka, map generation from rot.js or a BSP generator, and item/affix design from a 2D roguelike such as hauberk. There is no single canonical open-source 3D reference.
- Many 2026 search hits are single-file, AI-generated games with a handful of stars. They prove feasibility but are generally poor examples of code organisation.

### Gaps
- No maintained, well-starred open-source 3D roguelike, dungeon crawler or Diablo-style looter on three.js/Babylon.js/PlayCanvas was found. Text and topic searches (`threejs roguelike`, `threejs dungeon`, `threejs rpg`, `babylonjs rpg`) returned only repos with fewer than 100 stars.
- No notable open-source PlayCanvas game was found: the top `playcanvas` + `game` result is [ertugrulcetin/enion](https://github.com/ertugrulcetin/enion) (74 stars, last push 2023-07-23, no license, ClojureScript). PlayCanvas projects usually live on playcanvas.com rather than GitHub.
- I did not run or play any of these games, and did not read their source in depth; descriptions come from repo metadata and file listings. Whether the stale ones still build was not tested.
- No dedicated open-source "loot system" library for JavaScript was found or verified.

## Which starter templates exist for three.js/Babylon + Vite + TypeScript with GitHub Pages deployment (GitHub Actions workflow)?

### Takeaway
Only a few templates actually ship a deploy workflow: pachoclo/vite-threejs-ts-template (three.js, has `deploy.yml`) and RaananW/babylonjs-webpack-es6 (Babylon.js, has `deploy-pages.yml`, but webpack not Vite). No popular Babylon.js + Vite + GitHub Pages template exists; the practical route is `npm create vite` plus the official Vite GitHub Pages workflow.

### Cited Findings

| Repo | Stars | Last push | License | Workflow files found in `.github/workflows` | What a beginner takes from it |
|---|---|---|---|---|---|
| [pachoclo/vite-threejs-ts-template](https://github.com/pachoclo/vite-threejs-ts-template) | 170 | 2026-04-20 | none | `build.yml`, `deploy.yml` | Vite + three.js + TypeScript starter "with some of the essentials", with a deploy workflow. No license file, so check before reusing. |
| [RaananW/babylonjs-webpack-es6](https://github.com/RaananW/babylonjs-webpack-es6) | 205 | 2026-11-28 | Apache-2.0 | `ci.yml`, `deploy-pages.yml`, `update-snapshots.yml` | Babylon.js + TypeScript + ES modules starter maintained by a Babylon.js core team member; has a Pages deploy workflow. Webpack, not Vite. |
| [sitek94/vite-deploy-demo](https://github.com/sitek94/vite-deploy-demo) | 382 | 2026-03-19 | none | `deploy.yml` | Not 3D: a minimal worked example of deploying any Vite app to GitHub Pages with Actions. The clearest thing to copy the workflow idea from. |
| [doinel1a/vite-three-js](https://github.com/doinel1a/vite-three-js) | 97 | 2026-10-05 | MIT | none found | Vite + three.js boilerplate with linting and tooling; no workflow directory. |
| [Sean-Bradley/Three.js-TypeScript-Boilerplate](https://github.com/Sean-Bradley/Three.js-TypeScript-Boilerplate) | 594 | 2026-07-22 | MIT | none found | Boilerplate for the sbcode.net three.js TypeScript course; many branches with examples. |
| [remarkablegames/babylon-template](https://github.com/remarkablegames/babylon-template) | 0 | 2026-11-27 | MIT | `build.yml`, `release-please.yml` | "Babylon.js template for making 3D web games"; homepage is a hosted demo. Zero stars, so unproven. |
| [marcofugaro/threejs-modern-app](https://github.com/marcofugaro/threejs-modern-app) | 382 | 2023-11-21 | MIT | not checked | STALE. Fullscreen three.js app boilerplate; demo hosted on GitHub Pages. |
| [brunosimon/threejs-template-simple](https://github.com/brunosimon/threejs-template-simple) | 219 | 2022-09-01 | none | not checked | STALE. Three.js Journey author's simple template. |
| [brunosimon/threejs-template-complex](https://github.com/brunosimon/threejs-template-complex) | 294 | 2022-12-12 | none | not checked | STALE. Class-based structure (Experience, World, Resources) many tutorials copy. |
| [mayacoda/simple-threejs-typescript-starter](https://github.com/mayacoda/simple-threejs-typescript-starter) | 81 | 2023-10-07 | MIT | none found | STALE. |
| [wass08/r3f-vite-starter](https://github.com/wass08/r3f-vite-starter) | 286 | 2025-05-23 | CC0-1.0 | none found | Wawa Sensei's react-three-fiber + Vite starter. |
| [pmndrs/react-three-next](https://github.com/pmndrs/react-three-next) | 2,890 | 2024-06-21 | MIT | not checked | STALE. R3F + Next.js starter; Next.js is unnecessary for a static Pages game. |
| [phaserjs/template-vite-ts](https://github.com/phaserjs/template-vite-ts) | 198 | 2026-04-21 | MIT | none found | Official Phaser + Vite + TypeScript template (2D). |

Deployment building blocks:

| Repo / page | Stars | Last push | License | Note |
|---|---|---|---|---|
| [Vite "Deploying a Static Site" guide](https://vite.dev/guide/static-deploy) | n/a | n/a | n/a | Official Vite documentation page for static deploys including GitHub Pages (page reachable, HTTP 200). |
| [vitejs/vite](https://github.com/vitejs/vite) | 84,183 | 2026-11-27 | MIT | The build tool itself. |
| [actions/deploy-pages](https://github.com/actions/deploy-pages) | 973 | 2026-09-07 | MIT | GitHub's official action that publishes an artifact to Pages. |
| [actions/upload-pages-artifact](https://github.com/actions/upload-pages-artifact) | 531 | 2026-10-19 | MIT | Official companion action that packages the build folder. |
| [peaceiris/actions-gh-pages](https://github.com/peaceiris/actions-gh-pages) | 5,376 | 2026-11-28 | MIT | Popular third-party action that pushes the build to a `gh-pages` branch. |
| [JamesIves/github-pages-deploy-action](https://github.com/JamesIves/github-pages-deploy-action) | 4,612 | 2026-11-24 | MIT | Another popular branch-based deploy action. |
| [GitHub Docs: configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) | n/a | n/a | n/a | Official Pages documentation (reachable). |

### Inferences
- Because no single template is both popular and complete, the lowest-risk beginner path is the generic one: scaffold with Vite's own `vanilla-ts` template, add `three` or `@babylonjs/core`, and add a Pages workflow built on `actions/upload-pages-artifact` + `actions/deploy-pages` as described in the Vite guide. The templates above are then references, not dependencies.
- "none found" means the repo has no `.github/workflows` directory on its default branch; deployment instructions may still exist in its README (not read).

### Gaps
- I did not read the contents of any workflow file, so I cannot confirm that `deploy.yml` in pachoclo's template or `deploy-pages.yml` in RaananW's actually targets GitHub Pages with the current official actions, only that files with those names exist.
- I did not read the Vite guide's text in this session (only confirmed the page loads), so the exact workflow it recommends and the `base` path setting it requires for project pages should be confirmed by whoever writes the deployment section.
- No popular (more than about 10 stars) Babylon.js + Vite + TypeScript template was found; guessed names such as `RaananW/babylonjs-vite-boilerplate` do not exist.
- No official PlayCanvas engine-only + Vite template was verified.

## Which supporting libraries are standard?

### Takeaway
All libraries named in the brief exist and most are active; the notable status changes are that `dimforge/rapier.js` is archived (JavaScript bindings moved into the main `dimforge/rapier` repo), cannon-es has had no push since 2024-01-06, and bitECS lives at `NateTheGreatt/bitECS` (two t's) under MPL-2.0.

### Cited Findings

Physics:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [dimforge/rapier](https://github.com/dimforge/rapier) | 6,138 | 2026-11-01 | Apache-2.0 | Rust physics engine with WASM builds; includes a kinematic character controller. Docs at [rapier.rs/docs](https://rapier.rs/docs/). |
| [dimforge/rapier.js](https://github.com/dimforge/rapier.js) | 700 | 2026-07-12 | Apache-2.0 | ARCHIVED. Its description says the JavaScript bindings were migrated (to the dimforge organisation's main repo); the npm packages are a separate matter, not checked. |
| [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) | 1,799 | 2026-10-12 | MIT | Rapier bindings for react-three-fiber. |
| [pmndrs/cannon-es](https://github.com/pmndrs/cannon-es) | 2,095 | 2024-01-06 | MIT | STALE (almost 3 years). Pure-JavaScript physics, easy to read and used in countless tutorials, but effectively unmaintained. |
| [schteppe/cannon.js](https://github.com/schteppe/cannon.js) | 5,012 | 2023-08-04 | MIT | STALE. The original that cannon-es forked; do not start new projects on it. |
| [kripken/ammo.js](https://github.com/kripken/ammo.js) | 4,616 | 2026-09-22 | NOASSERTION | Bullet physics compiled to JS/WASM; powerful, awkward API. |
| [jrouwe/JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js) | 591 | 2026-11-21 | MIT | Jolt Physics for the browser; newer alternative with active upkeep. |
| [BabylonJS/havok](https://github.com/BabylonJS/havok) | 38 | 2026-07-27 | none | Runtime files for the Havok physics plugin used by Babylon.js. No license file in repo. |

Collision, navigation, AI:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [gkjohnson/three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | 3,601 | 2026-11-28 | MIT | Fast raycasts and spatial queries against meshes; enables character collision without a physics engine. |
| [Mugen87/yuka](https://github.com/Mugen87/yuka) | 1,466 | 2026-10-20 | MIT | Game AI: steering, state machines, goal-driven agents, navmesh, perception. |
| [isaac-mason/recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js) | 443 | 2026-10-30 | MIT | WebAssembly port of Recast/Detour: build navmeshes from level geometry at runtime, pathfinding, crowds. |
| [recastnavigation/recastnavigation](https://github.com/recastnavigation/recastnavigation) | 8,262 | 2026-02-27 | Zlib | The upstream C++ library, for background. |
| [donmccurdy/three-pathfinding](https://github.com/donmccurdy/three-pathfinding) | 1,380 | 2026-10-06 | MIT | Simpler navmesh pathfinding for three.js when the navmesh is authored in Blender. |

ECS / state:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [NateTheGreatt/bitECS](https://github.com/NateTheGreatt/bitECS) | 1,546 | 2026-08-24 | MPL-2.0 | Data-oriented ECS for TypeScript. Note the MPL-2.0 license and the owner spelling (`NateTheGreat/bitECS` is a 404). |
| [hmans/miniplex](https://github.com/hmans/miniplex) | 1,069 | 2026-04-05 | MIT | Object-based ECS that is easier for beginners than bitECS. |
| [pmndrs/koota](https://github.com/pmndrs/koota) | 775 | 2026-11-28 | ISC | Newer pmndrs ECS-style state library for TypeScript and React; pushed on the day of the check. |
| [ecsyjs/ecsy](https://github.com/ecsyjs/ecsy) | 1,151 | 2025-04-13 | MIT | ARCHIVED. Appears in older tutorials; avoid. |
| [pmndrs/zustand](https://github.com/pmndrs/zustand) | 59,055 | 2026-11-23 | MIT | Small state store, commonly used for game UI/state in R3F projects. |

Rendering extras, cameras, UI:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) | 3,004 | 2026-11-22 | Zlib | Post-processing effects (bloom, depth of field, etc.) for three.js. |
| [yomotsu/camera-controls](https://github.com/yomotsu/camera-controls) | 2,459 | 2026-10-21 | MIT | Smooth orbit/third-person camera with collision support. |
| [pmndrs/uikit](https://github.com/pmndrs/uikit) | 3,271 | 2026-11-27 | NOASSERTION | In-scene UI for react-three-fiber. |
| [pmndrs/detect-gpu](https://github.com/pmndrs/detect-gpu) | 1,225 | 2026-11-22 | MIT | Classifies the player's GPU so quality settings can be chosen automatically. |
| [pmndrs/three-stdlib](https://github.com/pmndrs/three-stdlib) | 863 | 2026-06-26 | MIT | Packaged version of three.js example add-ons. |

Audio, animation, debug GUI:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [goldfire/howler.js](https://github.com/goldfire/howler.js) | 25,469 | 2025-11-23 | MIT | Standard web audio library (sprites, spatial audio). Last push one year ago. |
| [tweenjs/tween.js](https://github.com/tweenjs/tween.js) | 10,165 | 2026-11-27 | NOASSERTION | Small tweening engine. |
| [greensock/GSAP](https://github.com/greensock/GSAP) | 31,418 | 2026-11-04 | none | Animation library; uses its own license, not an OSI license. |
| [cocopon/tweakpane](https://github.com/cocopon/tweakpane) | 4,793 | 2026-03-15 | MIT | Debug panel for tuning values live. |
| [georgealways/lil-gui](https://github.com/georgealways/lil-gui) | 1,661 | 2025-10-12 | MIT | Drop-in dat.gui replacement used across three.js examples. |
| [pmndrs/leva](https://github.com/pmndrs/leva) | 6,281 | 2025-11-09 | MIT | React-first debug GUI. |
| [mrdoob/stats.js](https://github.com/mrdoob/stats.js) | 9,160 | 2024-10-11 | MIT | STALE (feature-complete). FPS/ms monitor. |

Assets and multiplayer:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [donmccurdy/glTF-Transform](https://github.com/donmccurdy/glTF-Transform) | 2,106 | 2026-10-20 | MIT | CLI/SDK to optimise and compress glTF models. |
| [zeux/meshoptimizer](https://github.com/zeux/meshoptimizer) | 8,968 | 2026-11-25 | MIT | Mesh compression used by glTF tooling. |
| [pmndrs/gltfjsx](https://github.com/pmndrs/gltfjsx) | 5,905 | 2024-11-04 | MIT | STALE (by three weeks). Turns glTF files into R3F components. |
| [donmccurdy/three-gltf-viewer](https://github.com/donmccurdy/three-gltf-viewer) | 2,491 | 2026-11-02 | MIT | Drag-and-drop model previewer. |
| [KhronosGroup/glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) | 1,183 | 2026-11-27 | none | Official sample models for testing (per-model licenses). |
| [colyseus/colyseus](https://github.com/colyseus/colyseus) | 7,595 | 2026-11-28 | MIT | Node.js multiplayer framework; needs a server, so beyond GitHub Pages alone. |
| [rameshvarun/netplayjs](https://github.com/rameshvarun/netplayjs) | 578 | 2024-10-10 | ISC | STALE. Peer-to-peer rollback netcode with no server hosting. |

### Inferences
- A sensible current default stack for a three.js beginner, judged by activity: Rapier (physics) or three-mesh-bvh (collision only), Yuka (AI), recast-navigation-js (navmesh), pmndrs/postprocessing, howler.js, lil-gui or tweakpane, and miniplex or no ECS at all for a first game.
- cannon-es remains the easiest physics engine to read, but nearly three years without a push makes Rapier or Jolt the safer choice for new work.
- Because `rapier.js` is archived, any tutorial linking to that repo is pointing at a frozen location; the code now lives with the main Rapier project.

### Gaps
- npm package versions, download counts, and compatibility of each library with the current three.js release and with three.js's WebGPU renderer were not checked. In particular, whether pmndrs/postprocessing works with the WebGPU renderer is unverified.
- The exact new location of the Rapier JavaScript bindings (the archived repo's description is truncated in my output after "MIGRATED TO https://github.c...") was not confirmed.
- Asset sources such as [kenney.nl/assets](https://kenney.nl/assets) and [quaternius.com](https://quaternius.com/) were only confirmed reachable; their licenses were not read in this session. poly.pizza returned HTTP 403 to an automated request and is unverified.

## Which free courses/books/tutorial series are best for beginners?

### Takeaway
The free core is: the three.js manual, Discover three.js, MDN's game development section, the Babylon.js docs with its guided "create a game" series and Playground, Game Programming Patterns (free web edition), and SimonDev's YouTube videos with matching MIT-licensed repos. Three.js Journey is the best-known structured course but it is paid.

### Cited Findings

Websites (reachability checked on 2026-11-28 with an HTTP request; content was not read in this session unless stated):

| Resource | Cost | Status | What a beginner takes from it |
|---|---|---|---|
| [three.js manual](https://threejs.org/manual/) | Free | HTTP 200 | Official guide from fundamentals through loading models, shadows, and a "making a game" article; shipped with the library. |
| [three.js examples](https://threejs.org/examples/games_fps.html) | Free | HTTP 200 | Hundreds of runnable examples with source, including the FPS example. |
| [Discover three.js](https://discoverthreejs.com/) | Free online | HTTP 200 | Book-style introduction that builds a structured app step by step. Source repo: [looeee/discoverthreejs-site](https://github.com/looeee/discoverthreejs-site) (843 stars, last push 2024-04-06, no license, STALE). |
| [Three.js Journey](https://threejs-journey.com/) | PAID | HTTP 200 | Bruno Simon's video course; the most recommended structured course, but not free. Price not checked. |
| [MDN: Game development](https://developer.mozilla.org/en-US/docs/Games) | Free | HTTP 200 | Web game fundamentals, techniques and tutorials. Source: [mdn/content](https://github.com/mdn/content) (11,174 stars, pushed 2026-11-28). |
| [Babylon.js documentation](https://doc.babylonjs.com/) | Free | HTTP 200 | Official docs; source at [BabylonJS/Documentation](https://github.com/BabylonJS/Documentation) (91 stars, pushed 2026-11-26, Apache-2.0). |
| [Babylon.js "Create a Game" guided learning](https://doc.babylonjs.com/guidedLearning/createAGame) | Free | HTTP 200 | Step-by-step series building a complete third-person game; code in [BabylonJS/SummerFestival](https://github.com/BabylonJS/SummerFestival). |
| [Babylon.js Playground](https://playground.babylonjs.com/) | Free | HTTP 200 | In-browser editor to try engine code with zero setup. |
| [PlayCanvas tutorials](https://developer.playcanvas.com/tutorials/) | Free | HTTP 200 | Official tutorials and sample projects. |
| [Game Programming Patterns](https://gameprogrammingpatterns.com/contents.html) | Free online | HTTP 200 | Robert Nystrom's book: game loop, update method, state, component, object pool, spatial partition. Engine-agnostic. Source: [munificent/game-programming-patterns](https://github.com/munificent/game-programming-patterns) (4,584 stars). |
| [SimonDev YouTube channel](https://www.youtube.com/@simondev758) | Free | HTTP 200 | Video series building three.js games; matching code under [github.com/simondevyoutube](https://github.com/simondevyoutube) (repos listed in the playable-games section, all MIT, all STALE). |
| [WebGPU Fundamentals](https://webgpufundamentals.org/) | Free | HTTP 200 | Low-level WebGPU lessons. Source: [webgpu/webgpufundamentals](https://github.com/webgpu/webgpufundamentals) (1,067 stars, pushed 2026-11-19, BSD-3-Clause). |
| [WebGL Fundamentals](https://webglfundamentals.org/) | Free | HTTP 200 | Low-level WebGL lessons. Source: [gfxfundamentals/webgl-fundamentals](https://github.com/gfxfundamentals/webgl-fundamentals) (5,037 stars, pushed 2025-02-26). |
| [The Book of Shaders](https://thebookofshaders.com/) | Free | HTTP 200 | Gentle introduction to fragment shaders. Source: [patriciogonzalezvivo/thebookofshaders](https://github.com/patriciogonzalezvivo/thebookofshaders) (7,089 stars, pushed 2026-02-28). |
| [Red Blob Games](https://www.redblobgames.com/) | Free | HTTP 200 | Interactive articles on pathfinding, grids, procedural map generation. |
| [Gaffer On Games](https://gafferongames.com/) | Free | HTTP 200 | Classic articles on fixed timesteps and game networking. |
| [react-three-fiber docs](https://r3f.docs.pmnd.rs/getting-started/introduction) | Free | HTTP 200 | Official R3F introduction. |
| [Wawa Sensei](https://wawasensei.dev/) | Mixed, not checked | HTTP 200 | React Three Fiber tutorials and course; starter repo [wass08/r3f-vite-starter](https://github.com/wass08/r3f-vite-starter). |
| [javascript.info](https://javascript.info/) | Free | HTTP 200 | The JavaScript language itself, for learners with no programming background. Source: [javascript-tutorial/en.javascript.info](https://github.com/javascript-tutorial/en.javascript.info) (25,542 stars). |
| [sbcode.net three.js course](https://sbcode.net/threejs/) | Free to read (not confirmed) | HTTP 403 to automated request | Sean Bradley's three.js + TypeScript tutorials; boilerplate repo [Sean-Bradley/Three.js-TypeScript-Boilerplate](https://github.com/Sean-Bradley/Three.js-TypeScript-Boilerplate) (594 stars, pushed 2026-07-22, MIT). |
| [RogueBasin articles](https://www.roguebasin.com/index.php/Articles) | Free | HTTP 403 to automated request | Community wiki on roguelike development (dungeon generation, FOV, items). Could not be loaded here. |

Learning repositories:

| Repo | Stars | Last push | License | What a beginner takes from it |
|---|---|---|---|---|
| [microsoft/Web-Dev-For-Beginners](https://github.com/microsoft/Web-Dev-For-Beginners) | 97,184 | 2026-11-18 | MIT | 24-lesson web curriculum for people starting from zero. |
| [getify/You-Dont-Know-JS](https://github.com/getify/You-Dont-Know-JS) | 184,843 | 2026-10-31 | NOASSERTION | Deep JavaScript book series; second step after the basics. |
| [webgpu/webgpu-samples](https://github.com/webgpu/webgpu-samples) | 2,199 | 2026-10-02 | BSD-3-Clause | Official minimal WebGPU samples. |
| [gfxfundamentals/threejsfundamentals](https://github.com/gfxfundamentals/threejsfundamentals) | 1,089 | 2022-07-23 | BSD-3-Clause | STALE. The older stand-alone lessons site; superseded for readers by the manual on threejs.org. |
| [lettier/3d-game-shaders-for-beginners](https://github.com/lettier/3d-game-shaders-for-beginners) | 20,155 | 2023-06-25 | none | STALE. Step-by-step shader techniques (SSAO, depth of field, normal mapping); uses Panda3D/GLSL, concepts transfer. |
| [JoeyDeVries/LearnOpenGL](https://github.com/JoeyDeVries/LearnOpenGL) | 12,707 | 2024-08-06 | NOASSERTION | STALE. Code for learnopengl.com; graphics theory in C++, optional background. |
| [ssloy/tinyrenderer](https://github.com/ssloy/tinyrenderer) | 24,592 | 2026-07-29 | NOASSERTION | Short course on how a renderer works from scratch; optional theory. |
| [Domenicobrz/R3F-in-practice](https://github.com/Domenicobrz/R3F-in-practice) | 245 | 2023-01-05 | none | STALE. Small R3F projects from a YouTube series. |
| [NikLever/Learn-WebXR](https://github.com/NikLever/Learn-WebXR) | 125 | 2026-09-03 | none | Resources for a (paid, Udemy) course by Nik Lever. |

### Inferences
- A reasonable free sequence for a complete beginner: javascript.info (language) then MDN game development basics, then the three.js manual or Discover three.js, then Game Programming Patterns alongside a first small game, with SimonDev videos and the three.js examples as worked references. Babylon.js learners can substitute the Babylon docs, Playground and the "Create a Game" series.
- The low-level resources (WebGL/WebGPU Fundamentals, LearnOpenGL, tinyrenderer) are optional for someone using an engine; they matter only when writing custom shaders or debugging rendering.
- SimonDev's code repos are four to six years old, so the videos teach concepts well but the code will need updating for current three.js.

### Gaps
- I did not read the content of any website in this session, only confirmed that each URL responds; claims about what each resource covers come from repo descriptions and my prior knowledge, not from a fresh read. Treat the content descriptions as lower confidence than the repo statistics.
- Pricing for Three.js Journey and which Wawa Sensei material is free versus paid were not checked.
- sbcode.net, roguebasin.com and poly.pizza blocked automated requests (HTTP 403), so their current availability is unconfirmed.
- A Microsoft Learn Babylon.js path I tried (`learn.microsoft.com/en-us/training/paths/babylonjs-webxr/`) returned HTTP 404 and should not be cited.
- No YouTube view counts, course completion data or independent quality rankings were gathered; "best" here reflects reputation and repo evidence, not measured outcomes.
