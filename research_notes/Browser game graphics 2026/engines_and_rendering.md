# Engines and rendering technology for graphically impressive 3D browser games (state: late November 2026)

Researcher note on sourcing: facts under "Cited Findings" were read from the linked page during this session unless marked "(search snippet)", which means the claim came from a search-result summary of that page and was not opened in full. Anything from my own background knowledge with no page read is confined to "Inferences" or "Gaps" and labelled as such.

## 1. WebGPU vs WebGL2 browser support in 2026, and what WebGPU concretely enables

### Takeaway
WebGPU now ships by default in Chrome/Edge (desktop + Android), Safari 26+ (macOS/iOS/iPadOS/visionOS) and Firefox on Windows and Apple-Silicon macOS, reaching roughly 87-89% of global users; the remaining holes are Firefox on Linux/Android/Intel Mac and some Linux/Android GPU combinations in Chrome. Every mainstream engine therefore ships "WebGPU first, automatic WebGL2 fallback", and that is the correct target for a 2026 project.

### Cited Findings
- caniuse global WebGPU support: about 88.63% of users (86.83% full + 1.8% partial), read 2026-11-28. — [caniuse.com/webgpu](https://caniuse.com/webgpu)
- caniuse per-browser: Chrome and Edge full support from 113; iOS Safari full support 26.0+; desktop Safari 26.0-27.3 marked "partial" (page does not say what is missing); Chrome for Android and Samsung Internet (24+) supported; Firefox and Firefox for Android shown as "disabled by default". — [caniuse.com/webgpu](https://caniuse.com/webgpu)
- CONFLICT: the gpuweb implementation-status wiki says Firefox ships WebGPU by default on Windows since 141, on Apple Silicon Macs since 145 (macOS 26+) and on all macOS versions since 147; Intel Macs and Linux are Nightly-only, Android is behind a flag, with Mozilla "expecting" Linux/Android work in 2026. caniuse's single "disabled by default" flag for Firefox appears to be a simplification of this per-platform picture; the wiki is the more primary source. — [gpuweb wiki: Implementation Status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status); contradicted in part by [caniuse](https://caniuse.com/webgpu)
- Chromium: default on Mac, Windows x86/x64 and ChromeOS since 113; Android (ARM/Qualcomm/Intel GPUs, Android 12+) since 121; Imagination GPUs since 139 (Android 16+); Linux on Intel Gen12+ since 144 and NVIDIA under Wayland since 147; other Linux GPUs and Windows ARM64 still need a flag; Samsung Xclipse and other Android GPUs have no date. — [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- Safari: WebGPU "supported and enabled by default" in macOS, iOS/iPadOS and visionOS 26; nothing listed as in progress. — [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- web.dev announced "WebGPU is now supported in major browsers" on 2025-11-25 (OLDER, pre-2026; platform lists since extended as above). — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- What WebGPU enables, per web.dev: a compute pipeline for general-purpose GPU work (ML inference, video processing, physics simulation); "direct access to modern GPU features"; Render Bundles that record and replay draw commands to cut CPU overhead — Babylon.js's Snapshot Rendering built on them renders scenes "about 10 times faster". — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- Libraries web.dev lists as WebGPU-capable: Babylon.js, PlayCanvas, Three.js, Unity, TypeGPU, ONNX Runtime, Transformers.js, react-native-webgpu. — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- WebGPU is not automatically faster: a three.js forum test (2025-02, r173, OLDER) with ~20,000 non-instanced meshes ran ~60 fps on WebGLRenderer and ~15 fps on WebGPURenderer on an M1 Pro; maintainer Mugen87 attributed it to per-object uniform-buffer management, and donmccurdy recommended batching. — [three.js forum](https://discourse.threejs.org/t/why-webgpurenderer-performance-significantly-lower-than-webglrenderer/77629)
- A 2026-05-30 forum report on r183 still measured WebGPURenderer about 2x slower on CPU and 5-10x slower on the first frame than WebGLRenderer for many-mesh scenes (single user's benchmark, search snippet). — [three.js forum webgpu tag](https://discourse.threejs.org/tag/webgpu)
- A 2026 "what changed" guide states WebGPU is production-ready in 2026 "for most projects", advises testing on target devices including in-app browsers, and warns some scenes run slower on WebGPURenderer so profile before migrating for speed. — [utsubo.com](https://www.utsubo.com/blog/threejs-2026-what-changed)

### Inferences
- The practical WebGPU win for a game with many enemies is not "more draw calls for free" but GPU-side work: compute-shader particles/culling/animation and instanced drawing. Naive one-mesh-per-object scenes can be slower on three.js's WebGPU path than on WebGL2, so instancing/batching remains mandatory on either backend.
- With ~11-13% of users lacking WebGPU (mostly Firefox Linux/Android, older iOS < 26, older Android), a WebGL2 fallback is still needed in 2026; visual features that depend on compute must degrade gracefully.
- WebGL2 support was not re-measured in this session (background knowledge: effectively universal, roughly 95%+); treat that number as unsourced.

### Gaps
- No source found stating exactly what desktop Safari's "partial" flag on caniuse refers to.
- No authoritative, engine-neutral 2026 benchmark of WebGPU vs WebGL2 draw-call throughput was found; numbers above are single-user forum reports or vendor claims.
- Whether Firefox shipped WebGPU on Linux/Android before the end of 2026 was not confirmed (wiki still says "expecting 2026").

## 2. Engine/framework comparison (visual ceiling, learning curve, bundle size, code-only authoring, static hosting)

### Takeaway
For a solo beginner driving everything through an AI coding assistant and deploying static files, the code-only JavaScript libraries (three.js, Babylon.js, PlayCanvas engine-only) are the realistic choices; three.js r187 with WebGPURenderer/TSL has the largest ecosystem and a proven 1,000+-enemy ARPG example, while Babylon.js 9 is the most "batteries-included". Godot 4 web is limited to WebGL2, Unity Web and Bevy carry multi-megabyte payloads and editor/Rust overhead, and Phaser is a 2D framework.

### Cited Findings

**three.js (vanilla)**
- Latest releases on GitHub: r185 (1 Jul), r186 (24 Sep), r187 (30 Oct) — year 2026 implied by the r183 archive date of 2026-02-18. — [three.js releases](https://github.com/mrdoob/three.js/releases); [r183 mirror date](https://sourceforge.net/projects/three-js.mirror/files/r183) (search snippet)
- r185-r187 WebGPU work: surfacing of uncaptured GPU errors and WGSL diagnostics, storage textures in TSL, `compileComputeAsync()`, `DirectRenderPipeline`, WebXR fixes, parallel pipeline compilation in `compileAsync()`, `ProxyNodeMaterial`, disposal/pipeline-cache fixes. — [three.js releases](https://github.com/mrdoob/three.js/releases)
- `import { WebGPURenderer } from 'three/webgpu'` (entry points `three/webgpu` and `three/tsl` exist since r171, 2024-11-29); no bundler config or polyfills; `setAnimationLoop()` handles async init; automatic WebGL2 fallback when WebGPU is absent. — [utsubo.com](https://www.utsubo.com/blog/threejs-2026-what-changed)
- API churn that affects AI-generated code: r183 renamed `PostProcessing` to `RenderPipeline` and deprecated `Clock` in favour of `Timer`; r184 made TSL/node materials work on WebGLRenderer via a compatibility layer; r186 removed `rangeFog`/`viewportResolution` TSL exports, removed minified builds and deprecated the CommonJS build; r187 added automatic type promotion in TSL math. — [utsubo.com](https://www.utsubo.com/blog/threejs-2026-what-changed)
- three.js publishes llms.txt documentation for AI coding tools (added r183); the guide warns assistants trained on older code suggest deprecated APIs and recommends feeding them llms.txt and pinning versions. — [utsubo.com](https://www.utsubo.com/blog/threejs-2026-what-changed)
- r183 added a formal TSL specification document (TSL.md) (search snippet). — [cinevva news](https://app.cinevva.com/news/2026-03-18-threejs-r183-render-pipeline)
- Visual/perf ceiling evidence: "Cinderwake", a survivors-style ARPG posted 2026-10-30, is "built on three.js r186 with the WebGPU renderer (WebGL2 fallback)", TSL shaders, Blender assets; shows 1,050 enemies at a stable 144 fps and ~1,100 enemies at ~130 fps at 3440x1440; animations are baked into textures so each enemy type is a single draw call; no point lights — emissive materials plus bloom; explosions are fire sims rendered to flipbook sprite sheets (greyscale heat maps recoloured by a shader ramp). — [three.js forum: Cinderwake](https://discourse.threejs.org/t/cinderwake-a-survivors-style-arpg-in-the-browser-three-js-webgpu-tsl/96133)
- Other late-2026 WebGPU+TSL showcases on the forum: "High-Performance Grass Rendering in Three.js + WebGPU" (2026-11-24), "threejs cafe: a 90s arcade cafe (WebGPU + TSL)", "CyberPunk Inspired Game - Realistic Graphics". — [three.js forum webgpu tag](https://discourse.threejs.org/tag/webgpu)

**React Three Fiber (R3F)**
- R3F v10 is still alpha: 10.0.0-alpha.6 is titled "Going WebGPU First" — the default `@react-three/fiber` entry becomes WebGPU, WebGL moves to `/legacy`, `/webgpu` entry deprecated; WebGPU hooks (`useUniforms`, `useNodes`) moved to `@react-three/tsl`; scheduler split into its own repo in alpha.4 (search snippets). — [newreleases.io alpha.6](https://newreleases.io/project/npm/@react-three/fiber/release/10.0.0-alpha.6); [alpha.4](https://newreleases.io/project/github/pmndrs/react-three-fiber/release/v10.0.0-alpha.4)
- Latest stable was reported as v9.6.0 as of April 2026; a drei v11 alpha exists (search snippet, source page not opened). — [newreleases.io](https://newreleases.io/project/npm/@react-three/fiber/release/10.0.0-alpha.1)

**Babylon.js**
- Babylon.js 9.0 announced 2026-03-26: clustered lighting (screen-space tiles + depth slices), textured area lights, Frame Graph, OpenPBR (alpha), Gaussian-splat formats and shadows, SDF text, outline renderer, navigation-mesh improvements, Inspector v2, large-world/floating-origin rendering, physically based atmosphere addon (search snippet). — [Windows Developer Blog](https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0); [part 3](https://blogs.windows.com/windowsdeveloper/2026/04/02/part-3-babylon-js-9-0-openpbr-and-additional-engine-updates/)
- Later 9.x point releases (9.21-9.26) added splat LOD, WebXR features and an OpenUSD loader; the dates on the aggregator are inconsistent, so unverified (search snippet). — [gamedev.net](https://gamedev.net/news/babylonjs-9260-released-r5640/)
- Snapshot Rendering (WebGPU render bundles) "about 10 times faster" for static scenes. — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- Havok WebAssembly build is free under MIT and is the default physics plugin since Babylon.js 6 (search snippet). — [cinevva physics tutorial](https://app.cinevva.com/tutorials/game-physics-libraries)

**PlayCanvas**
- Engine is open source and usable standalone: `npm install playcanvas`; latest version seen on a CDN is 2.21.1, with 2.22.0 and 2.23.0 referenced in news (exact latest not confirmed). — [PlayCanvas README @2.21.1](https://unpkg.com/playcanvas@2.21.1/README.md); [radiancefields.com](https://radiancefields.com/platforms/playcanvas) (search snippet)
- Engine 2.19/2.20 (mid-2026) centred on the WebGPU renderer and GPU-side Gaussian-splat preparation (reported 5.7x speedup) with automatic WebGL2 fallback "with identical visual output"; 2.20.0 became the editor default on/after 2026-06-29 (search snippets). — [PlayCanvas forum v2.20.0](https://forum.playcanvas.com/t/engine-v2-20-0/42387); [v2.19.0](https://forum.playcanvas.com/t/engine-v2-19-0/42321)
- PlayCanvas docs note that among ammo.js alternatives only the Rapier and Jolt bindings are maintained by the physics-engine authors (search snippet). — [PlayCanvas docs](https://developer.playcanvas.com/user-manual/physics/ammo-alternatives/)

**Godot 4 web export**
- "Godot 4 can only target WebGL 2.0 (using the Compatibility rendering method)"; Forward+ and Mobile renderers are unsupported on web; WebGPU not supported yet. — [Godot docs: Exporting for the Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- Godot 4 C# projects cannot be exported to the web. — [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- Since 4.3, single-threaded export is the default and preferred option (no cross-origin isolation needed; less performant; cannot use threads). GDExtension on web requires cross-origin isolation. The docs recommend Chromium or Firefox over Safari because of Safari WebGL2 issues. — [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html); [4.3 web progress report](https://godotengine.org/article/progress-report-web-export-in-4-3/)
- The `.wasm` compresses to about a quarter with gzip; Brotli precompression and custom stripped export templates are recommended (no absolute size given). — [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)

**Unity Web**
- WebGPU became publicly available in experimental state in Unity 6.1 (6000.1). — [Unity Discussions](https://discussions.unity.com/t/public-access-to-webgpu-experimental-in-unity-6-1/1572462) (search snippet)
- Empty Unity 6 URP web build measured ~10.7 MB (3.7 MB data + 6.9 MB code) in October 2024 (OLDER); "disk size with LTO" setting brought an empty project to ~2.0 MB; Built-in renderer is smaller than URP for web (search snippets). — [aras-p gist](https://gist.github.com/aras-p/740c2d4f9977ce92b7de72b1394dd365); [Unity Discussions](https://discussions.unity.com/t/smallest-possible-webgl-build-size/917019/10)
- Managed C# threads are not supported on the web (no multithreaded GC in WebAssembly); native multithreading is an optional build setting. — [Unity manual: Web technical overview](https://docs.unity3d.com/6/Documentation/Manual/webgl-technical-overview.html) (search snippet)
- Unity recommends server-side gzip/Brotli; some static hosts do not serve Brotli correctly and a gzip or "decompression fallback" build is the workaround (GitHub Pages not named in sources). — [UnityWebGL-LoadingTest](https://www.github.com/JohannesDeml/UnityWebGL-LoadingTest) (search snippet)

**Bevy (Rust to wasm)**
- Versions: 0.18.0/0.18.1 published, 0.19.0-rc.2 exists. WebGL2 is still the default web backend; WebGPU is an explicit opt-in (`--api webgpu`). — [docs.rs bevy 0.19.0-rc.2](https://docs.rs/crate/bevy/0.19.0-rc.2/source/docs/cargo_features.md); [Bevy CLI web docs](https://thebevyflock.github.io/bevy_cli/cli/web.html) (search snippets)
- Size: unoptimised builds were reported at ~20 MB for trivial apps and 40-50 MB for complex games, ~12 MB or less with `opt-level="z"`, LTO and wasm-opt; one fix gave 13 MB raw / 3.9 MB compressed (2023 figures — OLDER). — [Bevy + WebGPU post](https://bevy.org/news/bevy-webgpu/); [Reddit thread mirror](https://axebps-redlib.hf.space/r/rust/comments/13lb0h8/bevy_webgpu/jkr35ga/?context=3) (search snippets)

### Inferences
Comparison matrix (the ratings are my synthesis of the findings above plus background knowledge; rows marked * rely partly on unsourced background knowledge):

| Option | Visual ceiling on web | Learning curve (beginner + AI assistant) | Payload | 100% code, no GUI editor | Static hosting / GitHub Pages |
|---|---|---|---|---|---|
| three.js r187 (WebGPURenderer + TSL) | High; WebGPU + compute; proven 1,000+ enemy ARPG | Moderate; you assemble the "engine" yourself; largest corpus of examples, but fast API churn trips AI assistants (pin version, feed llms.txt) | Smallest of the 3D options* (tree-shakeable library; exact figure not sourced) | Yes | Ideal: plain JS/ES modules, no special headers |
| R3F (v9 stable / v10 alpha) | Same as three.js | Adds React mental model; v10 WebGPU-first is still alpha, so stable+WebGPU is awkward in late 2026 | three.js + React* | Yes | Ideal (Vite static build) |
| Babylon.js 9 | High; clustered lighting, frame graph, area lights, PBR/OpenPBR, built-in Havok, inspector | Moderate; more built in (physics, GUI, nav-mesh, character tooling), fewer decisions; strong backward compatibility* | Larger than three.js* (not sourced) | Yes (editor optional) | Ideal; Havok wasm is single-threaded-capable* |
| PlayCanvas engine-only 2.2x | High; mature WebGPU renderer, best-in-class Gaussian splats | Engine-only use is less documented than the cloud editor workflow* | Small-to-moderate* | Yes via npm; the editor is a hosted GUI | Works (static build or exported project) |
| Godot 4.x web | Medium; WebGL2 Compatibility renderer only, no Forward+ features, no WebGPU | Friendly editor and GDScript, but GUI-centric (scenes are text files an assistant can edit, but workflow expects the editor)* | Multi-MB wasm (about 1/4 after gzip) | Not really | Works single-threaded since 4.3; threads need coi workaround; no C# |
| Unity 6 Web | High in principle, WebGPU still experimental | Heavy editor, C#; poorest fit for AI-assistant-only workflow* | Largest (2-10+ MB empty) | No | Works without threads; compression settings need care on Pages |
| Bevy 0.18 wasm | Medium-high; WebGL2 default, WebGPU opt-in | Steep (Rust, ECS, long compile times)* | Large (multi-MB to tens of MB wasm) | Yes | Works; single-threaded on web* |
| Phaser | 2D only* | Easy* | Small* | Yes | Ideal |

- For "graphically impressive" specifically, Godot's web target is the weakest of the 3D engines because it is locked to the WebGL2 Compatibility renderer, whereas three.js, Babylon.js and PlayCanvas all have shipping WebGPU renderers with WebGL2 fallback.
- An AI-assistant-driven workflow favours text-only projects (three.js, Babylon.js, PlayCanvas engine, Bevy) over editor-centric engines (Unity, Godot), because the assistant cannot operate a GUI editor reliably and binary/serialized scene assets are hard to diff.
- three.js's rapid renaming of APIs (PostProcessing to RenderPipeline, Clock to Timer, removed TSL exports) is the main beginner hazard in 2026; Babylon.js is the lower-churn alternative.

### Gaps
- Phaser: no source was retrieved this session. Background knowledge only: Phaser is a 2D framework (Phaser 4 is a 2D WebGL renderer rewrite) and is not a realistic choice for a 3D game; it would only be used for 2D/HUD work. Treat as unsourced.
- No measured 2026 bundle sizes (min+gzip) for three.js WebGPU build, Babylon.js 9 core, or PlayCanvas 2.2x were found; the "payload" column is qualitative.
- The official three.js manual page for WebGPURenderer returned 404 at three tried URLs, so official statements on its experimental/production status were not read; status claims come from a third-party guide and forum posts.
- No Godot roadmap statement on a WebGPU web backend was found beyond the docs saying it is not supported yet.
- Unity 6.x status of WebGPU beyond "experimental in 6.1" (e.g. 6.3/6.4) was not confirmed.
- A stable R3F v10 release date was not found.

## 3. GitHub Pages constraints

### Takeaway
GitHub Pages limits are generous enough for a web game (1 GB site, 100 GB/month soft bandwidth, 100 MiB per file) but it cannot send COOP/COEP headers, so anything needing SharedArrayBuffer/wasm threads (Godot threaded export and GDExtension, Unity native multithreading, threaded physics wasm builds) must either be built single-threaded or use a service-worker shim such as coi-serviceworker (or Godot's built-in PWA option).

### Cited Findings
- Published sites may be no larger than 1 GB; source repositories have a recommended limit of 1 GB; soft bandwidth limit of 100 GB per month; soft limit of 10 builds per hour (not applied when publishing with a custom GitHub Actions workflow); deployments time out after 10 minutes; rate limiting may return HTTP 429. — [GitHub Docs: Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Prohibited uses: Pages may not be used as free hosting for an online business, e-commerce site, or a site primarily directed at commercial transactions or commercial SaaS; no sensitive transactions (passwords, credit cards). — [GitHub Docs: Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Per-file limits in a repository: warning above 50 MiB, hard block above 100 MiB, 25 MiB limit for browser uploads; repositories ideally under 1 GB and strongly recommended under 5 GB. — [GitHub Docs: large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)
- Godot: multithreaded web export requires `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` plus a secure context; single-threaded export (default since 4.3) does not. — [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- Godot workaround: enabling "Progressive Web App > Enable" makes the export inject cross-origin isolation headers via its service worker even when the server does not send them, so threaded exports can run on any host. — [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- Godot 4.0-4.2 had no non-threaded build, so they did not work on GitHub Pages without a shim (OLDER context). — [Godot forum](https://forum.godotengine.org/t/godot-4-beta-web-build-requires-cross-origin-isolation-and-sharedarraybuffer/4895) (search snippet)
- coi-serviceworker: enables cross-origin isolation (COOP/COEP) through a service worker for hosts where you cannot set headers, explicitly citing GitHub Pages; usage is to place `coi-serviceworker.js` next to (or above) index.html and add a script tag. Limitations: reloads the page on first visit, cannot be bundled, must be served from your own origin (not a CDN), requires HTTPS or localhost, uses `COEP: credentialless` by default with optional degrade to `require-corp`. — [gzuidhof/coi-serviceworker](https://github.com/gzuidhof/coi-serviceworker)
- Unity: native multithreading is an optional build setting and managed threads are unsupported on web; Brotli-compressed builds need a host that sets Content-Encoding correctly, otherwise use gzip or the decompression fallback. — [Unity manual](https://docs.unity3d.com/6/Documentation/Manual/webgl-technical-overview.html); [UnityWebGL-LoadingTest](https://www.github.com/JohannesDeml/UnityWebGL-LoadingTest) (search snippets)

### Inferences
- three.js, Babylon.js and PlayCanvas need no cross-origin isolation for rendering; WebGPU itself only needs a secure context, which GitHub Pages provides via HTTPS. These engines are unaffected by the header limitation unless you opt into a threaded wasm physics build.
- Because cross-origin isolation with `require-corp` blocks cross-origin resources that lack CORP/CORS headers, adding coi-serviceworker can break CDN-loaded assets; a beginner should prefer single-threaded builds and avoid the shim unless a library demands it. (Reasoning from the COEP semantics described on the coi-serviceworker page; not stated verbatim there.)
- Budgeting: at a 100 GB/month soft cap, a 30 MB first-load game allows roughly 3,300 uncached plays per month; a 5 MB game allows roughly 20,000. Asset compression (KTX2/Basis textures, Draco/Meshopt geometry — background knowledge, not sourced here) directly extends reach.
- The "no commercial site" clause matters if the game is ever monetised; a free hobby game is fine.
- Brotli/gzip: GitHub Pages' own compression behaviour for .wasm/.glb was not verified this session; safest is to rely on formats that are already compressed (KTX2, Meshopt/Draco glTF) rather than precompressed .br files that need a Content-Encoding header.

### Gaps
- GitHub docs pages read do not state whether Git LFS objects are served by Pages (background knowledge says they are not served as file content; unsourced).
- No source found on coi-serviceworker behaviour on iOS Safari or in private browsing.
- No authoritative statement found on which MIME types GitHub Pages gzips automatically.
- Whether Rapier/Jolt threaded builds are needed in practice (versus their default single-threaded builds) was not sourced.

## 4. Physics and supporting libraries (post-processing, character controllers, ECS)

### Takeaway
Rapier (Rust to wasm) is the consensus default for three.js/R3F, Havok is the built-in default for Babylon.js, Jolt is the heavier-duty alternative, and cannon-es is the no-wasm beginner option that tops out at a few hundred bodies. For WebGPURenderer, post-processing means three.js's own TSL node stack (`RenderPipeline`), not `EffectComposer` or pmndrs/postprocessing; ECS choices are bitECS (fastest), miniplex (simplest) and pmndrs Koota (R3F-oriented).

### Cited Findings
- Rapier is described as the most performant option for web games in 2025-2026, wasm-based with SIMD support, actively maintained, covering 2D and 3D; claimed 2-5x faster than its 2024 version (SEO-style sources; treat numbers as rough; search snippets). — [cinevva physics tutorial](https://app.cinevva.com/tutorials/game-physics-libraries); [abratabia](https://www.abratabia.com/game-physics/best-web-physics-engine.php)
- cannon-es: pure JavaScript, no wasm or async init; around 500 bodies at 60 fps cited as its practical ceiling (unverified figure; search snippet). — [abratabia](https://www.abratabia.com/game-physics/best-web-physics-engine.php)
- Havok: free MIT-licensed WebAssembly build from Microsoft, default physics plugin for Babylon.js 6+ (search snippet). — [cinevva physics tutorial](https://app.cinevva.com/tutorials/game-physics-libraries)
- Jolt and Rapier are the two ammo.js alternatives whose web bindings are maintained by the engine authors, per PlayCanvas docs (search snippet). — [PlayCanvas docs](https://developer.playcanvas.com/user-manual/physics/ammo-alternatives/)
- three.js has an official manual page on physics (not opened). — [three.js manual: physics](https://threejs.org/manual/en/physics)
- A forum thread reports a RapierHelper debug-geometry bug under WebGPURenderer, i.e. Rapier is being used with the WebGPU renderer and addon helpers lag slightly (search snippet). — [three.js forum webgpu tag](https://discourse.threejs.org/tag/webgpu)
- Post-processing with WebGPURenderer: the official manual describes a built-in stack with MRT support and automatic pass combination via node materials; `PostProcessing` was renamed `RenderPipeline` in r183 (old name kept as deprecated wrapper); bloom is imported from `three/addons/tsl/display/BloomNode.js`; `EffectComposer` should not be used with WebGPURenderer (search snippets). — [three.js manual: WebGPU post-processing](https://threejs.org/manual/en/webgpu-postprocessing); [utsubo migration guide](https://www.utsubo.com/blog/webgpu-threejs-migration-guide)
- pmndrs/postprocessing documentation still describes a WebGLRenderer/EffectComposer setup; no statement of WebGPURenderer support was found (search snippet). — [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing)
- ECS: bitECS is a "flexible, minimal, data-oriented ECS library for Typescript" and fastest in third-party benchmarks (e.g. ~1.35 ns/entity vs miniplex 2.0.0 at ~12.15 ns in one competitor-authored benchmark — treat with caution); miniplex stores plain JS objects and is the developer-experience choice with a 2-4x iteration penalty; Koota (pmndrs) is "an ECS-based state management library optimized for real-time apps, games, and XR experiences" whose traits can hold three.js objects directly (search snippets). — [bytro/ecs-benchmark](https://github.com/bytro/ecs-benchmark); [dev.to archetype ECS post](https://dev.to/grzott/archetype-ecs-in-typescript-why-i-didnt-use-bitecs-or-miniplex-22cb); [@miniplex/core](https://www.npmjs.com/package/@miniplex/core); [koota docs index](https://docsearch.algolia.com/mcp/docs/repo/pmndrs/koota)
- Crowd rendering: three.js forum threads identify CPU-side bone updates as the bottleneck for 100-1,000 SkinnedMeshes and point to instanced skinned meshes or texture-baked animation with one InstancedMesh ("One Draw Call, Massive Crowd"); Cinderwake uses exactly this (animations baked into textures, one draw call per enemy type, 1,000+ enemies at 130-144 fps). — [forum: skinned mesh optimisation](https://discourse.threejs.org/t/optimization-of-large-amounts-100-1000-of-skinned-meshes-cpu-bottlenecks/58196); [forum: One Draw Call, Massive Crowd](https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928); [Cinderwake](https://discourse.threejs.org/t/cinderwake-a-survivors-style-arpg-in-the-browser-three-js-webgpu-tsl/96133)
- Babylon.js 9 ships navigation-mesh generation/pathfinding improvements and clustered lighting in core. — [Windows Developer Blog](https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0) (search snippet)

### Inferences
- Standard 2026 picks by stack: three.js -> Rapier (`@dimforge/rapier3d-compat`, background knowledge on package name) + TSL RenderPipeline post-processing + bitECS or miniplex; R3F -> `@react-three/rapier` + drei + Koota (package fit is background knowledge); Babylon.js -> Havok + built-in post-process pipeline, no extra libraries needed.
- For hundreds of enemies, full rigid-body physics per enemy is unnecessary: use the physics engine for the player (kinematic character controller) and static world, and cheap custom steering/separation (spatial hash) for the horde. This is reasoning from the cannon-es ~500-body ceiling and the Cinderwake approach, not a quoted recommendation.
- ECS is optional for a beginner; with ~1,000 entities even miniplex's slower iteration is negligible, so pick on ergonomics. bitECS's structure-of-arrays layout pairs naturally with writing instance buffers.
- An AI assistant will tend to emit `EffectComposer`/pmndrs postprocessing code from older training data; this is incompatible with WebGPURenderer and should be pre-empted in the project instructions.

### Gaps
- No source retrieved on current character-controller libraries (e.g. ecctrl for R3F, Rapier's built-in KinematicCharacterController, Babylon's PhysicsCharacterController); their existence is background knowledge only and their 2026 versions/WebGPU compatibility are unverified.
- No source confirmed whether a TSL GTAO/SSR/TRAA node set exists in r187 (background knowledge says three.js ships GTAO, SSR, SSGI, TRAA and DoF nodes among addons; unverified this session).
- No independent, methodologically sound 2026 benchmark comparing Rapier, Jolt and Havok in the browser was found; available comparisons are SEO-style articles with internally inconsistent claims.
- Current version numbers of Rapier, Jolt (JoltPhysics.js), cannon-es, bitECS, miniplex and Koota were not retrieved.

## 5. Most pragmatic stack for a first/third-person action-RPG with many enemies on screen

### Takeaway
The best-evidenced choice is vanilla three.js (pinned r186/r187) with WebGPURenderer + automatic WebGL2 fallback, TSL materials, texture-baked (vertex-animation-texture) instanced enemies, emissive-plus-bloom lighting, Rapier for player/world collision, built with Vite and deployed to GitHub Pages — it is precisely the stack behind a late-2026 browser ARPG running 1,000+ enemies at 130-144 fps. Babylon.js 9 with Havok is the lower-assembly alternative if the developer prefers built-in systems over ecosystem size.

### Cited Findings
- Cinderwake (2026-10-30): three.js r186, WebGPU renderer with WebGL2 fallback, TSL shaders, Blender asset pipeline, animations baked to textures with one draw call per enemy type, no point lights (emissive + bloom), flipbook VFX; 1,050 enemies at stable 144 fps and ~1,100 at ~130 fps at 3440x1440; free on desktop and mobile. — [three.js forum](https://discourse.threejs.org/t/cinderwake-a-survivors-style-arpg-in-the-browser-three-js-webgpu-tsl/96133)
- Non-instanced many-mesh scenes are the known weak spot of WebGPURenderer (4x slower than WebGL in an r173 test; ~2x CPU cost still reported on r183 in May 2026), so the instanced approach is required rather than optional. — [three.js forum](https://discourse.threejs.org/t/why-webgpurenderer-performance-significantly-lower-than-webglrenderer/77629)
- three.js needs no bundler configuration for `three/webgpu`, falls back to WebGL2 automatically, and provides llms.txt docs for AI assistants; version pinning is advised because WebGPU/TSL APIs still change between releases. — [utsubo.com](https://www.utsubo.com/blog/threejs-2026-what-changed)
- Babylon.js 9.0 provides clustered lighting (many lights), frame graph, nav-mesh pathfinding, built-in Havok physics and an inspector in one package. — [Windows Developer Blog](https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0) (search snippet)
- Godot 4 web cannot use Forward+ or WebGPU and Unity's WebGPU backend is experimental with multi-MB baseline payloads. — [Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html); [Unity Discussions](https://discussions.unity.com/t/public-access-to-webgpu-experimental-in-unity-6-1/1572462)
- GitHub Pages: 1 GB site, 100 GB/month soft bandwidth, 100 MiB per file, no custom headers. — [GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

### Inferences
- Recommended stack (synthesis):
  - Language/build: TypeScript + Vite, static `dist/` deployed by a GitHub Actions Pages workflow (avoids the 10 builds/hour soft limit); set Vite `base` to the repo path (background knowledge).
  - Renderer: three.js pinned to an exact release (r186 or r187), `WebGPURenderer` from `three/webgpu`, automatic WebGL2 fallback; materials in TSL so one shader source serves both backends.
  - Enemies: one `InstancedMesh` per enemy type with animation baked into textures (VAT) or an instanced-skinning approach; per-instance data (position, animation frame, tint) written from a typed-array/ECS store; no per-enemy scene-graph objects.
  - Lighting/look: one directional light with shadows + image-based lighting, emissive materials + bloom via `RenderPipeline`, flipbook/particle VFX; avoid many dynamic point lights on three.js (or choose Babylon.js 9 clustered lighting if many lights are central to the look).
  - Physics: Rapier single-threaded build for player controller, world colliders and raycasts; custom lightweight steering/separation for the horde.
  - State: plain arrays or bitECS/miniplex; ECS is optional at this scale.
  - Skip React/R3F for the game loop in late 2026: WebGPU-first R3F is still alpha, and per-frame game logic bypasses React anyway.
- Why not the others, for this user: Godot web = WebGL2-only visuals plus GUI-editor workflow; Unity = editor-centric, large payload, experimental WebGPU; Bevy = Rust learning curve and large wasm; PlayCanvas engine-only = viable but smaller code-only community than three.js; Phaser = 2D.
- Risk to manage: AI assistants default to pre-r171 three.js idioms (WebGLRenderer, ShaderMaterial GLSL, EffectComposer, Clock). Project instructions should state the pinned version, mandate `three/webgpu` + `three/tsl` imports and `RenderPipeline`, and point the assistant at the three.js llms.txt docs.
- Third-person vs first-person makes little difference to engine choice; first-person raises the visual bar on nearby surfaces (texture resolution, AO), third-person on character animation quality — both are asset-pipeline rather than engine questions.

### Gaps
- Cinderwake's post does not disclose its physics, ECS, hosting provider or full post-processing chain, so those parts of the recommended stack are inferred rather than copied from a proven example; it is also a top-down survivors-style game, not a first/third-person camera, so its enemy counts may not transfer directly to a perspective view with larger on-screen characters.
- No comparable, documented late-2026 Babylon.js or PlayCanvas action game with 1,000+ animated enemies was found, so the comparison of crowd performance across engines is not like-for-like.
- No evidence was gathered on mobile performance (iOS Safari 26 WebGPU) of such a stack beyond Cinderwake's claim of being playable on mobile.
