# Asset pipeline and performance practices for 3D browser games on static hosting (state: Nov 2026)

Source-quality note for the report writer: license facts below were read from each library's own license/FAQ page unless marked "secondary". Performance budgets are rules of thumb from engine docs and community guides; no official three.js benchmark exists. Pages that could not be fetched (Adobe helpx Mixamo FAQ, Tripo pricing, three.js manual page, Sketchfab CC license list) are listed under Gaps.

## 1. Standard formats and compression tools (glTF/GLB, KTX2/Basis, Draco vs meshopt, gltf-transform, audio) and typical size savings

### Takeaway
The standard pipeline is: glTF/GLB model -> `gltf-transform optimize` (or `gltfpack`) for geometry compression (Draco or meshopt) plus texture compression (WebP for smallest download, KTX2/Basis for lowest GPU memory). Geometry and texture compression stack; KTX2's main win is GPU memory (about 78-82% less in Khronos's examples), not download size, and UASTC can make files larger.

### Cited Findings
**gltf-transform (CLI)**
- One-step command from the official docs: `gltf-transform optimize input.glb output.glb --compress draco --texture-compress webp`; `gltf-transform inspect input.glb` reports what is in a file. The docs warn "Defaults in the `optimize` command may not be ideal for all scenes." — [glTF Transform CLI](https://gltf-transform.dev/cli)
- Individual commands and their official one-line descriptions: `draco` "Compress geometry with Draco"; `meshopt` "Compress geometry and animation with Meshopt"; `quantize` "Quantize geometry, reducing precision and memory"; `simplify` "Simplify mesh, reducing number of vertices"; `weld`; `dedup` "Deduplicate accessors and textures"; `prune`; `resample` "Resample animations, losslessly deduplicating keyframes"; `instance` "Create GPU instances from shared mesh references"; `palette` "Creates palette textures and merges materials"; `join` "Join meshes and reduce draw calls". Texture commands: `etc1s`, `uastc` (KTX + Basis), `webp`, `avif`, `resize`. Image processing uses Sharp. — [glTF Transform CLI](https://gltf-transform.dev/cli)
- The npm README states Draco compresses geometry only, while meshopt compresses geometry, morph targets and keyframe animation (secondary, via search summary of the README). — [@gltf-transform/cli on npm](https://www.npmjs.com/package/@gltf-transform/cli)

**gltfpack / meshopt**
- gltfpack optimizes meshes for vertex fetch/transform cache, quantizes geometry, merges meshes to reduce draw calls, quantizes and resamples animations, prunes the node tree, and can simplify meshes. — [meshoptimizer gltfpack](https://meshoptimizer.org/gltf/)
- Flags: `-cc` compressed output with meshopt codecs (the page recommends also serving with deflate/gzip because the output compresses further); `-tc` converts textures to KTX2/Basis (`KHR_texture_basisu`); `-tw` converts to WebP (`EXT_texture_webp`); `-si R` simplifies to ratio R (0-1); `-cz` / `-ce khr` use the newer `KHR_meshopt_compression`. — [meshoptimizer gltfpack](https://meshoptimizer.org/gltf/)
- `EXT_meshopt_compression` is supported in three.js r122+ (requires `GLTFLoader.setMeshoptDecoder`) and Babylon.js 5.0+. gltfpack does not support Draco. — [meshoptimizer gltfpack](https://meshoptimizer.org/gltf/)

**Measured size savings (single-asset data points, indicative only)**
- DamagedHelmet sample, 5.03 MB original: Draco -> 3.29 MB; meshopt -> about 3.4 MB; ETC1S KTX2 textures -> about 2.65 MB; UASTC KTX2 -> about 13.44 MB (larger than the original). Third-party sample repo, one model. — [klich3/threejs-gltf-with-compressions-sample](https://github.com/klich3/threejs-gltf-with-compressions-sample)
- Forum anecdote: meshopt + KTX took one model from about 1.6 MB to 290 KB. — [Babylon.js forum](https://forum.babylonjs.com/t/about-the-gltf-transform-tool/49116)
- Vendor claim (different toolchain, not gltf-transform): Draco reduces GLB size 70-90% vs uncompressed; KTX2 gives 70-90% texture size reduction vs PNG/JPEG. — [Unity Asset Transformer SDK export guidelines](https://docs.unity.com/en-us/asset-transformer-sdk/2026.4/manual/sdktips/export-guidelines)
- Older claim (undated page using deprecated three.js APIs; flag as old): Draco can reduce glTF geometry to "less than 10%" of the original in some cases. — [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)
- Slow Roads: converting images to WebP roughly halved bundle size. — [web.dev Slow Roads case study](https://web.dev/case-studies/slow-roads)

**KTX2 / Basis Universal (Khronos artist guide)**
- ETC1S gives greater compression, "works better with large areas of solid colors or mostly monochromatic values", "especially good with non-PBR textures" (toon, UI). UASTC "offers higher visual quality for high-contrast high-detail color textures" and suits normal maps and packed occlusion/roughness/metalness maps. — [Khronos KTX Artist Guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)
- GPU memory examples: StainedGlassLamp JPG/PNG about 13 MB on disk / 96 MB on GPU vs KTX 10 MB on disk / 21 MB on GPU (22% of the GPU size). Duck PNG 118 KB disk / 1.5 MB GPU vs KTX 116 KB disk / 277 KB GPU (about 82% less GPU memory, about 2% smaller file). — [Khronos KTX Artist Guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)
- KTX file sizes "are similar to JPEG but can be larger"; smaller files are "not guaranteed". — [Khronos KTX Artist Guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)
- Caveats: "Power-of-two dimensions are almost always required for glTF textures"; dimensions "must be multiples of 4 to work with KHR_texture_basisu"; start from uncompressed 8-bit PNG sources rather than JPEG because KTX "is going to amplify those errors". Simplest command: `gltf-transform etc1s duck.gltf duck.gltf --verbose`. — [Khronos KTX Artist Guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)
- JPG and PNG at the same pixel dimensions use the same GPU memory; JPG only saves download size (old page, but the principle is format-independent). — [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)

**Audio formats (MDN)**
- "Opus is a good all-around audio codec for use in your web applications"; recommended 96 kbps stereo; lowest latency (5-66.5 ms vs at least 100 ms for others). — [MDN audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- "AAC is likely your best choice if you can only support one audio format"; AAC in MP4 "is supported by all major browsers". MP3 is supported everywhere (Safari since 3.1); recommended 128 kbps. — [MDN audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- Vorbis: not supported in Safari per the MDN table. Opus in Safari is listed as CAF-container only (Safari 11). MDN's table may be dated; the fetch tool flagged this. — [MDN audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- FLAC is lossless with "up to 40-50% size reduction", supported in all major browsers (Safari 11+). — [MDN audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)

**Static hosting limits (GitHub Pages)**
- Published sites "may be no larger than 1 GB"; soft bandwidth limit 100 GB/month; source repo recommended limit 1 GB; deployments time out after 10 minutes; soft limit of 10 builds/hour (not applied to custom GitHub Actions workflows). — [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Pages may not be used for sites "primarily directed at either facilitating commercial transactions" or commercial SaaS. — [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

### Inferences
- For a beginner, `gltf-transform optimize` with WebP textures is the lowest-friction default: it needs only Node (Sharp is bundled), whereas KTX2 output adds an encoder dependency and a transcoder to ship. KTX2 becomes worth it mainly when GPU memory on mobile is the constraint, not download size.
- Meshopt is the better fit for animated characters (it also compresses animation and morph targets); Draco is geometry-only. Decoder size and decode-speed comparisons were not found in the sources read.
- ETC1S for colour/albedo, UASTC (or plain PNG/WebP) for normal maps is the safe split; applying UASTC everywhere can inflate downloads (13.44 MB vs 5.03 MB in the one sample found).
- MP3 or AAC/M4A is the safest single audio format for a static site that must work on iOS Safari; Opus is the best quality-per-byte where supported. At 100 GB/month soft bandwidth, a 20 MB game allows roughly 5,000 full uncached loads per month (arithmetic from the cited limit).

### Gaps
- No authoritative, recent head-to-head benchmark of Draco vs meshopt (file size, decoder WASM size, decode time) was found; the meshoptimizer page read gives no numbers.
- gltf-transform's CLI page does not say which external binary the `etc1s`/`uastc` commands need in the current version; verify before recommending.
- Current Safari support for Opus-in-WebM/Ogg and for AVIF/KTX2 transcoding targets was not verified against 2026 compatibility tables.
- Whether GitHub Pages serves `.glb`/`.ktx2`/`.wasm` with gzip/brotli compression was not checked.

## 2. Free, permissively licensed 3D assets, characters, animations, HDRIs, textures and sound (with precise licenses)

### Takeaway
A solo developer with no art skills can cover models, rigged characters, animations, HDRIs, PBR textures and sound entirely from CC0 sources (Poly Haven, ambientCG, Kenney, KayKit, most Quaternius packs), needing no attribution. The traps are Mixamo (free but raw files may not be redistributed, a problem for a public GitHub repo), Freesound (per-sound licence, some non-commercial) and Sketchfab (per-model licence).

### Cited Findings
| Source | What | Licence (as stated on the source's own page) |
|---|---|---|
| Poly Haven | HDRIs, PBR textures, 3D models | CC0 for all assets; "You do not need to give credit or attribution"; may be redistributed and included "in a product you sell". Site content other than assets (logos, renders, text) is not CC0. — [Poly Haven license](https://polyhaven.com/license) |
| ambientCG | PBR materials, HDRIs, models | "All ambientCG assets are provided under the Creative Commons CC0 1.0 Universal License"; raw files may be put directly into video games; credit optional. — [ambientCG license](https://docs.ambientcg.com/license/) |
| Kenney | Low-poly 3D kits, 2D, UI, audio | "all game assets on the asset pages are public domain licensed (CC0)"; "free to use them, even in commercial projects"; "Attribution is not required". Only restriction stated: do not use the Kenney logo on its own. — [Kenney support](https://kenney.nl/support) |
| Quaternius | Low-poly models, characters, animations | Each kit is either CC0 or the "QAL License" (stated per kit and in a .txt in the download); QAL "does not allow direct reselling"; commercial, educational and personal use allowed; credit not required. — [Quaternius FAQ](https://quaternius.com/faq.html) |
| Quaternius Universal Animation Library | 120+ humanoid animations on a universal rig | CC0; OBJ, FBX and glTF; free Standard version, paid Source (.blend) version. — [Quaternius UAL](https://quaternius.com/packs/universalanimationlibrary.html); [itch.io listing](https://quaternius.itch.io/universal-animation-library) |
| Quaternius Universal Animation Library 2 | 130+ further animations (released Jan 2026 per search summary) | CC0; glTF included; the free version is "60-70%" of the pack per the author. — [Quaternius UAL 2](https://quaternius.com/packs/universalanimationlibrary2.html) |
| KayKit (Kay Lousberg) Adventurers | Rigged, animated low-poly characters | "Creative Commons Zero v1.0 Universal"; "Free for personal and commercial use, no attribution required"; files are .FBX and .GLTF; free tier has 5 characters, paid tiers add 3 characters, alternate textures and .blend sources (75 animations in Source). — [KayKit Adventurers](https://kaylousberg.itch.io/kaykit-adventurers) |
| KayKit Character Animations | Animation pack | CC0; glTF added in update 1.2 (secondary). — [OpenGameArt listing](https://opengameart.org/content/kaykit-character-animations) |
| Freesound | Sound effects | Per-sound licence: CC0 (no attribution, commercial OK), CC BY (commercial OK, must credit creators), CC BY-NC ("you can't earn any money with the piece of work you create"), plus legacy Sampling+ on old sounds (non-commercial-like, being retired). — [Freesound FAQ](https://freesound.org/help/faq/) |
| Mixamo (Adobe) | Auto-rigging and animations | Community FAQ post by an Adobe community expert (Sep 2022, old): free "for unlimited commercial or non commercial use" with "no licensing or royalty fees"; "the only thing you can't do is distribute the raw character and animation files"; credit not required; may not be used for "training machine-learning models". — [Adobe Community Mixamo FAQ](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775) |
| Sketchfab | Mixed-quality models | The licence page read covers only Sketchfab Store licences: Standard (no sublicensing, no standalone distribution) and Editorial (no commercial use). — [Sketchfab licenses](https://sketchfab.com/licenses) |

- Adobe forum answers (secondary, not official terms) say Mixamo assets must be embedded in the game; making the bare models/animations downloadable "does violate the licence". — [Adobe Community thread](https://community.adobe.com/questions-696/mixamo-animations-licence-game-mods-589976)
- Environment lighting without any downloaded HDRI: three.js `RoomEnvironment` + `PMREMGenerator` gives metals something to reflect (otherwise they "render almost black without an environment map"). — [three.js forum, Oct 2026](https://discourse.threejs.org/t/7-small-3d-browser-games-with-zero-model-texture-or-audio-files-900-kb-each/95438)

### Inferences
- Mixamo is the riskiest "free" source for this exact use case: a GitHub Pages game normally lives in a public repo where the `.glb`/`.fbx` files are directly downloadable, which is arguably "distributing the raw files". Quaternius UAL 1/2 and KayKit animations (all CC0, glTF) avoid the problem entirely and are the safer default for humanoid animation.
- A consistent art style is easiest by sticking to one author's kits (Kenney, KayKit or Quaternius), which are designed to match and already ship as glTF, so no Blender step is needed.
- Keep a CREDITS file recording source URL and licence per asset even for CC0; it is mandatory for any CC BY items (Freesound CC BY, Sketchfab CC BY, free-tier AI outputs).

### Gaps
- The official Adobe helpx Mixamo FAQ returned HTTP 403; current (2026) Mixamo terms are unverified. The only text read is a 2022 community post describing a "preview period".
- Sketchfab's Creative Commons licence options for free downloadable models (CC BY, CC0, NC/ND variants) and any NoAI flag were not on the page fetched; unverified here.
- Quaternius FAQ does not define the full QAL licence text; which specific packs are QAL vs CC0 was not enumerated.
- Not checked: OpenGameArt, Pixabay/other music libraries, itch.io asset licences, Kenney's stance on AI training.

## 3. Viability of fully procedural content (geometry, shader materials, level generation, WebAudio sound) and notable examples

### Takeaway
Fully procedural content is a proven, shippable approach in 2026, not just a size-contest trick: recent three.js games ship with zero model, texture or audio files at around 210 KB gzipped, and Slow Roads (a web.dev case study) generates an endless world at runtime. The trade-off is stylised rather than realistic visuals and more code in place of asset wrangling.

### Cited Findings
- Oct 2026 showcase: seven three.js games with "no external assets at all" (no .glb, textures or audio). "Every character, prop and level is built from three.js primitives and merged geometry at runtime"; "every sound effect and music track is synthesized with the Web Audio API". Each is one JS bundle of "about 800-900 KB (around 210 KB gzipped), fonts included" and games "start in a couple of seconds even on phones". Stack: three.js r186, TypeScript, Vite, pmndrs/postprocessing for bloom and grading. No frame-rate measurements given. — [three.js forum](https://discourse.threejs.org/t/7-small-3d-browser-games-with-zero-model-texture-or-audio-files-900-kb-each/95438)
- Same author's lessons: merged geometry plus a small set of shared materials keeps draw calls low; procedural audio is "tiny and surprisingly expressive"; a fixed-timestep simulation separate from rendering allowed headless bot testing in Node. — [three.js forum](https://discourse.threejs.org/t/7-small-3d-browser-games-with-zero-model-texture-or-audio-files-900-kb-each/95438)
- Slow Roads: endless driving environment generated on the fly from geometry tiles at different LODs by camera distance; most geometry is simple and procedural with custom shaders combining textures; uses texgen.js for client-side textures and Web Audio API for sound generation. Environment generation takes 3.2 s on average; over 60% of users load within 3 s and over 97% in under 10 s. — [web.dev Slow Roads case study](https://web.dev/case-studies/slow-roads)
- Other fully procedural three.js projects posted in 2026: "ALIVE: a night farm, fully procedural, no assets" and "Keikoku Camp — a camping sim where every texture, mesh and sound is generated in code" (titles only; contents not read). — [ALIVE](https://discourse.threejs.org/t/alive-a-night-farm-fully-procedural-no-assets/94679); [Keikoku Camp](https://discourse.threejs.org/t/keikoku-camp-a-camping-sim-where-every-texture-mesh-and-sound-is-generated-in-code/93878)
- js13kGames precedent (whole game under 13 KB): Underrun (2018, old) is a 3D WebGL game whose music comes from a WebAudio generator derived from Sonant-X; Voidcall (2019) is a follow-up. — [phoboslab Underrun making-of](https://phoboslab.org/log/2018/09/underrun-making-of); [Voidcall making-of](https://phoboslab.org/log/2019/09/voidcall-making-of)

### Inferences
- Procedural-only removes the entire licence, download-size and compression problem and suits AI-assisted coding (everything is text), which makes it unusually attractive for a beginner with no art skills on static hosting. The realistic ceiling is a strong stylised look carried by lighting, post-processing (bloom, colour grading) and animation, not asset fidelity.
- A hybrid is likely the practical optimum: CC0 kit models for characters (hard to do procedurally, especially skeletal animation) plus procedural levels, shader materials and WebAudio sound effects.

### Gaps
- No quantified comparison (dev time, visual quality, performance) of procedural vs downloaded assets was found.
- ALIVE and Keikoku Camp threads were not read; techniques and performance are unverified.
- Did not research specific WebAudio synth libraries (ZzFX, Tone.js, jsfxr) or shader-material tooling (TSL/node materials); the writer should treat any such names as unsourced.

## 4. Realistic performance budgets for 60 fps (mid-range laptop, mobile) and techniques for hitting them

### Takeaway
There are no official numbers; the consistent community guidance is to hold draw calls to roughly 100-200 on low-end mobile and a few hundred on laptops, cap device pixel ratio at about 2, keep dynamic lights and shadow casters minimal, and avoid per-frame allocations. Draw calls and fill rate (pixels shaded), not raw triangle count, are the usual bottlenecks.

### Cited Findings
**Budgets (rules of thumb)**
- "100-200 draw calls is a rough target for low end mobile devices"; high-end desktops can process thousands per frame at 60 fps. — [PlayCanvas optimization guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/)
- A three.js-focused agency article recommends total draw calls under 500 per frame and ideally under 100 for broad mobile+desktop targets (low-authority source). — [MetaDesign Solutions](https://metadesignsolutions.com/blog/threejs-performance-optimization-best-practices)
- Community guide figures (low authority, unverified): under 100 draw calls on mobile and under 500 on desktop; about 200k triangles on low-end mobile vs about 1M on desktop. — [Three.js From Zero, article 09](https://masterallarts.pages.dev/learn/threejs-from-zero/09-performance-instancing-lod/)
- Frame budget at 60 Hz is 16.67 ms; one guide allots about 5 ms to rendering (low authority). — [performance-basics skill page](https://smithery.ai/skills/feliperyba/dev-performance-performance-basics)
- Fill rate can dominate: a forum poster's 2,000 draw calls ran at 60 fps only when the window was shrunk to 1/3 size. — [three.js forum](https://discourse.threejs.org/t/performance-issue-due-to-fill-rate/9019)
- Real-world reality check: in Slow Roads "only 52% of players achieve above 55 FPS"; results across settings range about 45-60 fps; some low results come from disabled hardware acceleration. — [web.dev Slow Roads case study](https://web.dev/case-studies/slow-roads)
- Anecdote: instancing and geometry merging cut draw calls from 387 to 42 and raised mobile frame rate from 10 to about 30 fps (member-only blog, via search summary). — [JavaScript in Plain English](https://javascript.plainenglish.io/how-we-optimized-our-three-js-application-to-run-on-mobile-devices-4a3bc9e572f4)

**Techniques**
- Draw calls: `InstancedMesh` for many copies of one geometry; `BatchedMesh` (three.js r159+) for different geometries sharing one material, and it "will help you to reduce the number of draw calls". The official example shows BatchedMesh with 10 geometries, 500k instances and 5 LODs each. — [three.js BatchedMesh docs](https://threejs.org/docs/pages/BatchedMesh.html); [three.js batch LOD BVH example](https://threejs.org/examples/webgl_batch_lod_bvh.html)
- Offline equivalents: gltf-transform `join` ("Join meshes and reduce draw calls"), `instance`, `palette` (merges materials via palette textures). — [glTF Transform CLI](https://gltf-transform.dev/cli)
- LOD reduces triangles, not draw calls; a forum thread reports LOD alone gave no gain for that reason. — [three.js forum](https://discourse.threejs.org/t/when-is-it-actually-beneficial-to-use-lod-in-three-js-for-performance/87697)
- Measure with `renderer.info.render.calls`. — [three.js performance skill page](https://tessl.io/registry/skills/github/CloudAI-X/threejs-skills/threejs-performance)
- Pixel ratio: mobile devices can report ratios "as high as 5"; cap at 2 or 3 (old page). PlayCanvas: enabling device pixel ratio can significantly lower frame rate; adjust at runtime. — [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/); [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/)
- Lights and shadows: keep dynamic lights to a minimum; omni/point-light shadows are worst because "the scene must be rendered 6 times into a shadow map"; do not add/remove lights at runtime (forces shader recompilation), toggle visibility or intensity instead; keep shadow frustum and map small; update static shadow maps only on change. — [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/); [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)
- Overdraw: minimise blended/transparent meshes (drawn back-to-front, fill pixels repeatedly); prefer `alphaTest`; post effects "can cost a lot in terms of pixel fill"; each post pass is a full-screen render, so combine passes. — [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/); [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)
- GC avoidance: preallocate vectors/matrices/quaternions and reuse them in the update loop; allocation triggers garbage collection that "can cause periodical freezes". Slow Roads pre-allocates loop memory in class fields and notes `Object.keys()` and `Array.map()` create hidden arrays in hot code. — [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/); [web.dev Slow Roads](https://web.dev/case-studies/slow-roads)
- Object pooling: Slow Roads recycles geometry and buffers from passed sections for upcoming ones; hide objects (`visible = false`) rather than removing and re-adding. — [web.dev Slow Roads](https://web.dev/case-studies/slow-roads); [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)
- Spreading work: Slow Roads schedules heavy generation across frames to avoid spikes, keeps high detail in a narrow corridor near the player, caches chunks, and uses a minimal custom physics engine. — [web.dev Slow Roads](https://web.dev/case-studies/slow-roads)
- Adaptive quality and loading: Slow Roads exposes view-distance/detail settings, detects low fps and prompts the user, and defers scene initialisation behind a click-to-start splash screen. — [web.dev Slow Roads](https://web.dev/case-studies/slow-roads)
- Shaders and materials: keep the number of distinct shaders low and share materials; skinned-mesh bounds are recomputed every frame even off screen; set `matrixAutoUpdate = false` on static objects. — [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/); [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)
- Texture memory: pack greyscale maps into channels of other textures to cut VRAM; use the smallest textures that work (a tiled 256x256 may suffice); compressed KTX2 used about 22% of the GPU memory of PNG/JPEG in Khronos's example. — [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/); [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/); [Khronos KTX Artist Guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md)
- Physics: use low-detail collision meshes and few dynamic rigid bodies, especially on mobile. — [PlayCanvas guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/)
- Diagnostic: set `scene.overrideMaterial` to a basic material; if fps rises the scene is GPU-bound, otherwise CPU-bound. — [Discover three.js tips](https://discoverthreejs.com/tips-and-tricks/)

### Inferences
- A defensible beginner budget synthesised from the above: mobile about 100-200 draw calls and roughly 100-200k visible triangles; mid-range laptop about 300-500 draw calls and up to about 1M triangles; pixel ratio capped at 2; one shadow-casting directional light; no point-light shadows. Treat these as starting points to profile against, since only the draw-call figure comes from an engine vendor.
- Low-poly CC0 kits and procedural geometry sit far below triangle limits, so for this kind of game the real risks are draw calls (many small unmerged kit pieces), post-processing/fill rate on high-DPI phones, and GC hitches.
- Total download: observed good practice is hundreds of KB (procedural) to a few MB; Slow Roads' 97% under 10 s load suggests keeping the initial payload small and deferring the rest behind a start button.

### Gaps
- No authoritative texture-memory budget (MB) for mobile browsers, and no official total-download-size budget for web games, was found.
- Baked lighting/lightmap workflows for three.js and occlusion culling were asked about but no source was read; three.js does frustum culling per object by default but that statement is not sourced here.
- No 2025-2026 material on WebGPU renderer performance vs WebGL in three.js/Babylon was collected (out of the calls made); another researcher may cover it.
- The three.js manual "optimize lots of objects" page returned 404 at the URL tried.
- Several 2026 "budget" figures come from low-authority blog/skill pages and may be machine-generated; they agree with PlayCanvas's vendor figure only at the order-of-magnitude level.

## 5. AI-generated 3D assets and textures (Meshy, Tripo, Hunyuan3D) and their licensing/quality caveats

### Takeaway
AI 3D generators are usable for props in 2026, but licensing is plan-dependent: Meshy's free plan output is CC BY 4.0 (attribution required, public), paid plans are private with full commercial use; Tripo's free-tier terms are contradictory across its own pages; Hunyuan3D is open-weight but its licence excludes the EU, UK and South Korea.

### Cited Findings
- Meshy (official docs): "The Free plan includes 100 credits per month"; "Models made on the Free plan are licensed under CC BY 4.0"; "All paid plans include commercial use" with a private licence; "You own the output". — [Meshy pricing docs](https://docs.meshy.ai/en/webapp/pricing)
- Conflicting third-party claims that Meshy Free is personal/academic only or cannot download models (competitor-authored blog; lower trust than Meshy's own docs). — [3D AI Studio blog](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/is-meshy-ai-free)
- Tripo: one Tripo blog post says the free tier is CC BY 4.0 (commercial use with attribution, paid tiers remove attribution); another Tripo-published guide says the free tier is strictly non-commercial. Unresolved conflict. — [Tripo blog: commercial use](https://www.tripo3d.ai/blog/commercial-use-ai-3d-models); contradicted by [Tripo licence guide](https://www.tripo3d.ai/game-development/3d-assets-license-game-development)
- Hunyuan3D 2.1 (primary licence text): "TENCENT HUNYUAN 3D 2.1 COMMUNITY LICENSE AGREEMENT"; it "DOES NOT APPLY IN THE EUROPEAN UNION, UNITED KINGDOM AND SOUTH KOREA" and use outside the Territory is "unlicensed and unauthorized"; a separate licence must be requested above 1 million monthly active users; "Tencent claims no rights in Outputs You generate"; outputs may not be used to improve other AI models; military use prohibited. — [Hunyuan3D-2.1 LICENSE](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1/blob/main/LICENSE)
- A dated timeline of 2026 AI 3D releases and a 1 Nov 2026 pricing comparison exist but were not read in detail. — [Cinevva AI 3D timeline 2026](https://app.cinevva.com/guides/ai-3d-model-generation-timeline-2026); [3D AI Studio pricing comparison](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared)

### Inferences
- For a free hobby game on GitHub Pages, Meshy Free's CC BY 4.0 is workable: add an attribution line in the credits. Do not rely on Tripo's free tier for anything public until its terms page is read directly.
- A developer located in the EU, UK or South Korea has no licence to run Hunyuan3D 2.1 under the community licence at all, regardless of project size; whether merely using outputs generated by a third-party host is affected is a legal question the licence text read does not settle.
- AI-generated meshes should be run through the same `gltf-transform optimize` (simplify, weld, texture resize/compress) pipeline before shipping; this is an inference, since no source on typical AI-mesh triangle counts or topology quality was read.

### Gaps
- Quality caveats (triangle counts, topology, UV/texture quality, rigging/animation support, style consistency) were not sourced; no hands-on 2026 comparison was read. Treat any quality claims as unverified.
- Tripo's official pricing/terms page returned HTTP 403; free-tier licence is unresolved.
- Meshy per-plan prices and credit costs per model were not on the docs page read.
- Not researched: Rodin/Hyper3D, TRELLIS, Stable Fast 3D, Sloyd, AI PBR-texture generators, and the copyrightability of AI outputs by jurisdiction.
