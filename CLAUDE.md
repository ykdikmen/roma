# Roma by Vespa — project guide

A single-page 3D web game (Three.js, no build step) where you ride a Vespa
through a stylized, compressed model of Rome — a guided tour or a race against
rivals and friends, alone or together (same screen or over the network).
Live at https://ykdikmen.github.io/roma/, deployed straight from this repo via
GitHub Pages.

Read this file before making structural changes. It explains why the code
looks the way it does, which files may be edited safely on their own, and
which global-scope rules you must not break.

## The one rule that governs everything else

**There is no bundler, no module system, and no build step.** `index.html`
loads every `.js` file as a plain classic `<script>`, in a fixed order. Every
file shares one global scope (`window`). A later script freely uses a
`const`/`function`/class that an earlier script defined; nothing is imported
or exported. This is why files can be "modular" in the sense of living in
their own path under `src/`, while still being, technically, one program.

Consequences for any edit:

- **Script order in `index.html` is load-bearing.** A file may only use a
  global that a file *before it* in the `<script>` list already defined. When
  you add a new file, insert its `<script>` tag at the point in the list
  where its dependencies are already satisfied and its own globals are needed
  by what follows.
- Defining a `const`/class at the top level of a file runs **immediately** at
  parse time (e.g. `src/environment/road.js` builds the whole route spline
  and `src/render/sky.js` builds the sky shader source as soon as they load).
  Calling a *function* does not — most cross-file calls happen later, inside
  `boot()` in `game.js`, so forward references inside function bodies are
  fine even if the definition lives in a file loaded afterwards. Top-level
  executable statements are not fine; they need their dependencies already
  loaded.
- Every `<script src="...">` tag carries a shared `?v=<unix timestamp>`
  cache-busting query string. **Bump it on every deploy-affecting change**
  (all of them, in the current convention — see the bottom of `index.html`),
  otherwise GitHub Pages / browsers may serve a stale mix of old and new
  files.
- There is no `npm`, no `package.json`, no transpilation. Browsers run the
  files exactly as committed. Anything you write must already be valid,
  final JavaScript.

## Running and testing it

There's no dev server script; any static file server works:

```bash
python3 -m http.server 8765
```

Then open `http://localhost:8765/index.html`. Because it's plain static
files, you can also just open `index.html` directly in most cases, but a
local server avoids CORS/`fetch` issues with the asset manifests in `a/`.

To verify a change didn't break the game without a human watching, drive a
headless Chromium with Playwright (pre-installed in this environment at
`/opt/pw-browsers/chromium`) and check two things: zero console/page errors,
and a screenshot that isn't a blank canvas. `window.__g` (installed at the
bottom of `game.js`) exposes test hooks: `__g.go(leg, s)` jumps straight into
a ride, `__g.info()` reports renderer stats, `__g.sc()` reports the current
screen. See the pattern used while writing this file: load the title screen,
screenshot it, call `__g.go(3, 50)` to start the race, wait, screenshot again.
Both screenshots should show the rendered city (buildings, road, rider), not
a black or frozen canvas.

There is no automated test suite beyond that. Treat any non-trivial change
as needing a manual/Playwright pass through: title screen loads → guided
tour starts → a race starts → a fall/kick/gelato pickup fires → no console
errors anywhere in that path.

## Directory layout

```
index.html          HTML shell, all CSS (inline, single <style>), the <script> load order, the <script type="importmap"> for the one lazy ES-module dependency
a/                   baked assets: packed binary models (*.b.json), webp textures, mp3 audio, json manifests
tools/gpu/programs.js counts drawing programs as an iPhone does (see "Few programs")
tools/pvs/bake.js    works out what can be seen from where along the route -> a/pvs.json (see "Fluid ride")
lib/                 vendored third-party libs: three.min.js (classic global build, loaded always), rapier.js (WASM physics), mqtt.min.js,
                     three.module.js + GLTFLoader.js (ES-module build of the same three.js, loaded lazily — see AssetLoader below)
src/render/lean.js   what phones hold on the graphics chip: smaller pictures, packed normals (loads before film.js)
film.js              core shader system: film()/uber() material factory, packed-model (BK) loader, Person-less skinning glue
assets.js            texture/material loader for the OTHER packed-model format (AS registry, amesh/ainst)
core.js              colour & procedural-texture helpers, the Bld geometry builder, instancing (Inst) + culling (CULL)
src/core/AssetLoader.js   NEW: lazy .glb loader for future public/models/ drop-ins (ASSET.glb(url)), see below
src/environment/road.js   the route spline (RP/PS/at/sNear/hw/narrow), the heightfield terrain (makeTerrain/gy), ribbon()
src/environment/real.js   baked data only: real building outlines, trees and walls (OpenStreetMap via Overture, ODbL) — see "Real streets" below
src/environment/RealCity.js  realTown(B): builds the city from that data, plus the landmarks of the real stretch
src/render/sky.js         hour-of-day sky dome shader, HOUR keyframe table, distance-fog ShaderChunk patch
src/render/light.js       light of the streets worked out beforehand (tools/light/bake.js), read by every film() material
world.js             monuments, houses, street rows, trees/plants, buildWorld() generator that assembles the whole city
src/environment/EnvironmentSpawner.js  NEW: the small-object population pass of buildWorld() — far-city filler, tree
                     scatter, street lamps, parked vehicles, crowd NPCs, the Colosseum-square terrace dressing
src/environment/Roma.js   what makes it Rome: wall writing, tabacchi signs, spritz posters, CAPVT MVNDI, scarf stalls, bins, rental scooters, pink trees, Piazza Venezia, waiters and rose sellers
detail.js            road paint/decals, street furniture, signs, gates, a second batch of monuments, detailGeos()
people.js            Person class: skinned, bone-animated characters (riders, pedestrians), getting on, helmet()
actors.js            cars (makeCar/binst/instM), near-camera instancing upgrade, DYN set + lodMesh for all moving meshes
src/entities/BikePhysics.js  springs you see: lean, brake dive and road bumps of every Vespa, rocking of cars — see below
src/entities/Scarf.js        the riders' scarves: real cloth (see "Scarves" below)
src/entities/Us.js           the two hidden riders (names "Kerem" and "Ipo"): files a/us/, clothes, hats, glasses, hair — see "Since v51300"
src/entities/Own.js          what only those two have: black Roma Vespa, pink Vespa, their helmets, lettering, plates (see "Since v51400")
tools/us/                   the workshop in which those two were made; runs in the browser console, writes a/us/
src/entities/Traffic.js     Carabinieri patrols (livery shader, lamps, siren, chase), the city bus and the Ape (public/models/*.glb) — see below
src/multiplayer/Social.js   drawing for playing together: live standings, name tags, map dots, reactions, gelato-on-screen, podium, souvenir — see below
src/ui/Powers.js            the power icons, the coin on the road and the slots on the screen (only draws) — see "Riding screen..." below
net.js               the standalone (outside claude.ai) multiplayer transport: public MQTT relays, same API as the in-Claude room
game.js              the orchestrator: renderer/scene setup, driving physics, UI/DOM wiring, input, scoring, cinematics,
                     multiplayer glue, audio mixing, screenshot/video capture, boot() sequencing — the biggest file by far
src/physics/bodies.js      Rapier rigid-body wrapper: ragdoll falls, tipping scooter, pushable street props
src/environment/street.js  interactive street dressing: pigeons, cafe tables/crates/cones that go flying, car alarms
src/render/warm.js         draws everything once behind the loading screen, so nothing is compiled or uploaded during a ride — see "Fluid ride" below
src/render/mirror.js       the mirrors on your own handlebar: a small picture looking back, every third frame, only through your own eyes
src/render/shade.js        two-layer shadow renderer (static scenery baked once, movers redrawn every frame) + LOD ticking
src/effects/particles.js   pooled GPU point-sprite particles (dust, smoke, sparks, feathers)
src/effects/contact.js     dark patch under everything that stands on the road (parked ones once, moving ones per frame; two draws in all)
src/effects/glow.js        screen-space bloom post-process (bright-pass + blur + screen blend)
src/effects/PostProcessing.js  NEW: ACES Filmic tone mapping (set in game.js's initR()) + the #vig vignette overlay, see below
src/audio/melody.js        the horn fanfare sequencer
src/audio/Cries.js          what waiters, sellers and tourists call after you (`CRY.add(s,o,words,f)`)
src/audio/Voice.js          the spoken shouts of riders and drivers (a/vox.mp3 + a/vox.json)
tools/tex/                  relief.py (depth of road and wall pictures), leaves.py (leaf cards), words.js (street signs and the finish banner),
                            shrine.js (painting of the street shrines, into words.webp: run it after words.js), sky.py (clouds from sky photographs)
tools/helm/fit.py            fits the owner's helmet tighter to the head -> a/helm.b.json
tools/sound/                real.py cuts the real recordings, bake.py makes a few short sounds, voices.py packs the recorded shouts
src/audio/Engine.js         the player's own engine, wind and tyres, from two scooter recordings
```

`src/` is the (partial) product of an ongoing modularization. Physics, three
environment pieces (road/terrain, interactive street props, the small-object
spawn pass), two render/effects pieces (shadows, sky, post-processing), one
entity piece (the bike-physics visual add-on) and the asset loader are out.
**`world.js`'s own monument construction, `detail.js` and the material
system in `core.js`/`film.js` are not** — see "What's still a monolith, and
why" below before attempting to split them.

## The big shared systems (read this before touching rendering/world code)

**`film()` / `uber()` (film.js)** — every material in the game is built by
calling `film(threeJsOptions, featureFlags)`. It returns a patched
`MeshLambertMaterial` whose shader has been spliced with wrap-lighting,
optional rim light, optional gloss/chrome reflections (via `envA()`, an
analytic sky-based "reflection" with no actual environment map), optional
leaf/wind vertex displacement, etc., selected by the `featureFlags` object
(`{rim, wrap, gloss, chrome, leaf, wind, sss, ...}`). `uber()` is `film()`
with the `UBER` flag on, used for the packed multi-part models (Vespas,
cars, the helmet) where one mesh/material covers many logical parts, told
apart per-vertex by a packed `ms` attribute (material marks). **Don't invent
a second material system** — if something needs a new visual behaviour, add
a flag to `film()`'s `onBeforeCompile` splice, the same way `RIM`/`GLOSS`/
`CHROME`/`LEAF` etc. already work.

**`Bld` (core.js)** — a tiny immediate-mode geometry builder used by
`world.js`/`detail.js` to construct the entire static city. Call `B.bx()`,
`B.cy()`, `B.sp()`, `B.la()` (lathe), `B.tube()`, `B.aw()` (arched wall) etc.
to append shapes; they're merged per `(region, material)` pair into one
`BufferGeometry` by `B.group()`. `B.loc(x,y,z,ry,fn)` pushes a local
transform, runs `fn`, then pops it — it's how nested local coordinate spaces
are built (e.g. "everything inside this `loc` is relative to this column").
`B.r` is the current *region* tag, used for shadow/culling grouping and for
per-region instancing buckets in `FARM` (distance at which small decoration
in that region stops being drawn). When you add new city geometry, follow
this pattern instead of creating raw `THREE.Mesh`es — raw meshes bypass the
shadow optimisation and the LOD/culling system (see below).

**Instancing & culling (`core.js`'s `Inst`/`cullAdd`/`CULL`, `actors.js`'s
`NEAR`/`nearTick`, `src/render/shade.js`'s `lodTick`)** — repeated small
objects (lamps, benches, bollards, trees) go through an `Inst` (or, for
packed multi-part models, `binst`/`instM`), which buckets them by map cell
and builds one `InstancedMesh` per cell/material. Anything with a `far`
distance registered via `cullAdd` gets toggled invisible beyond that range
by `cullTick()`/`lodTick()`, called every frame from `draw()` in `game.js`.
A handful of instances nearest the camera are additionally promoted to a
small shared non-instanced mesh (`NEAR`/`nearTick` in `actors.js`) so they
get full per-object detail up close. If you add new repeated scenery, use
`Inst`, not a loop of individual meshes.

**Shadows (`src/render/shade.js`)** — the whole city is static once built, so
its shadow map is rendered once (in `SL=4` slices, amortised over a few
frames — see `part()`/`lists()`) and reused; moving objects (`DYN`, populated by
`lodMesh`/`bmesh`/`Person`) are drawn every frame into a second, small map
(1024, 36 m around a point ahead of the rider). `mvSh()` in `film.js` looks into
that one through `FU.mvT`/`FU.mvM` (the way from one map to the other), so every
material must come from `film()` to receive them. Never copy the big map per
frame: that was the old way and the likely reason why iPhones stood still. `SHADE.fix(list)`
marks a batch of newly-added objects as permanently static (`matrixAutoUpdate
= false`) — **anything you add to the scene that will never move again must
be passed through `SHADE.fix()`** (see how `boot()` in `game.js` calls it
right after `buildWorld()` and right after `placeModels()`), or it will be
treated as "mover" and redrawn every frame for nothing, or worse, excluded
from the static shadow bake.

**Route & terrain (`src/environment/road.js`)** — the whole world is built
around one 1-D parameter, **`s`** = metres travelled along the closed route
loop (`PL` = its total length), and **`o`** = metres to the right of the
route's centreline. `at(s, o)` is the single function nearly everything else
calls to go from `(s, o)` to a world `{x,y,z,tx,tz,ry,g}` (position, tangent,
heading, slope). `hw(s)` is the road half-width at `s` (narrower in the
"cobblestone" old-town stretch, flagged by `narrow(s)`); `gy(x,z)` samples
the terrain height field built by `makeTerrain()`. `sNear(x,z)` finds the `s`
of the route point nearest a given world position — used to convert
hand-picked monument coordinates into route-relative story/landmark
triggers. If you add a new stretch of road-relative content (decals,
furniture, landmarks), build it in terms of `s`/`o` via `at()`, not raw
world coordinates, so it keeps following the route's curves and slopes.

**Physics (`src/physics/bodies.js`)** — real rigid bodies (Rapier,
WASM, loaded lazily via dynamic `import()` from `lib/rapier.js`) are used
only for things that need to *tumble realistically*: a rider's ragdoll fall
(`BODY.doll()`), the scooter tipping over (`BODY.scooter()`), and street
props getting knocked flying (`BODY.prop()`, driven from
`src/environment/street.js`). Everything else — the actual Vespa driving,
steering, drifting, ramps — is hand-rolled arcade physics in `drive()` in
`game.js` and does **not** go through Rapier. `BODY.load()` can fail (WASM
blocked, old browser); `BODY.ok` reflects that, and callers must keep working
without it (falls still happen, just with the simpler pre-physics motion
code path in `game.js`'s `tumble()`/`pose()`/`fallOff()` guarded by
`BODY.ok`). Don't assume Rapier is present.

**Loading an ES-module library without a bundler (`src/physics/bodies.js`,
`src/core/AssetLoader.js`)** — this is the project's standard trick when a
third-party piece is only published as an ES module (Rapier's WASM
bindings, three.js's `GLTFLoader`): don't convert the whole game to
modules, just `import()` the one file, lazily, from inside a function body
(dynamic `import()` is legal in a plain classic `<script>`; it's only a
*static* `import` statement that would need `type="module"`). `bodies.js`
does `await import(new URL('lib/rapier.js', document.baseURI).href)` the
first time physics is actually needed. `AssetLoader.js` does the same for
`lib/GLTFLoader.js`. The one piece of global setup this needs is the
`<script type="importmap">` in `index.html`'s `<head>`, which points
`GLTFLoader.js`'s bare `import ... from 'three'` at `lib/three.module.js`
— a second, ES-module build of the *same* three.js version as
`lib/three.min.js` (see `LICENSES.txt`; it's one dependency, one licence
line, two build artifacts). Both extra files are vendored, never fetched
from a CDN, and both are large (three.module.js is ~1.2 MB, GLTFLoader.js
~100 KB) but **lazy** — nothing imports them until `ASSET.glb(url)` is
actually called, so they cost nothing until the game actually uses a
dropped-in `.glb`. To add a model: put the file under `public/models/`,
then call `ASSET.glb('public/models/yourfile.glb')` from inside a function
body (never at top level); it resolves to the loaded `THREE.Group`, or
`null` if the load failed — check for `null` the same way callers check
`BODY.ok`, don't assume it always succeeds.

`ASSET.fit(obj, meters)` and `ASSET.ground(obj)` are the "auto-align to the
road" half of dropping a model in. A downloaded `.glb` (Sketchfab, a CAD
export, whatever) almost never matches the game's metres/Y-up/base-at-origin
conventions — `fit()` reads the object's *actual* current bounding box
(after any rotation you've already applied) and uniformly scales it so its
longest horizontal span becomes `meters`, instead of hand-guessing a cm→m
constant per file; `ground()` then shifts it so that box's floor sits at
local `y=0`. Call both once, right after rotation and before translating
into the scene; after that a caller places it exactly like any other
roadside object — `obj.position.set(x, gy(x,z)+obj.position.y, z)` and
`obj.rotation.y = <road heading>` (`at(s,o).ry`). **`src/entities/Traffic.js`** is the worked
example (`model()`): it loads one baked mesh per vehicle, not awaited and
only after the city is playable, and hands it to `lodMesh()` like any other
mover.

**Downloaded `.glb` files are baked before they go in, never dropped in raw.**
Raw Sketchfab packs are 4-230 MB, in arbitrary units and with parts missing
(the vehicle pack keeps its wheels in separate `Graphic_*` nodes: a body
cloned by name has none). `ape.glb` and `bus.glb` were extracted offline to a
single mesh with one small JPEG atlas, in metres, wheels at y=0, nose to +z
(~0.3 MB each), and are drawn with `film({map})`, so light, fog and shadows
match the rest. Check `asset.extras.license` first: this is a real tour
company's site, so **CC BY-NC models may not be used** (`rome_house`,
`rome_city_scene`, `city_scene_old_rome` are NC), and CC BY ones need a line
in `LICENSES.txt` and in `album()`.

**Game-feel add-ons that stay separate from `drive()`
(`src/entities/BikePhysics.js`, `src/effects/PostProcessing.js`)** — FOV
widening with speed, the camera's lean into corners, the Vespa model's own
lean, exhaust smoke, and the `#spl` speed-line overlay all already existed
in `game.js`/`src/effects/particles.js` before these two files; don't
re-invent them. `BikePhysics.js`'s `BIKE.tick(v, p, d)` works out what `setV()`
shows: roll (weight against centrifugal force from `kapAt()`, on a spring), pitch
(brake dive, front and rear wheel over the same uneven road), height, and how far
the rider is pushed forward; knocks and jumps come in as `x`/`y`, so nothing ever
jumps from one picture to the next. `BIKE.car()` does the same for traffic, whose
speed is eased too (`o.va`). State is keyed per Vespa `Group` via a `WeakMap`.
Through the rider's eyes the horizon tips at most .15 (more made it hard to look at).
`PostProcessing.js`'s `POST.tick(vel, turbo, on)` is called from `hud()`
and drives `#vig`, a DOM vignette overlay — the same technique the game
already uses for `#fla`/`#fade`/`#spl` — rather than a WebGL post pass,
because a real `EffectComposer` is built from ES-module addons and this
project deliberately has no bundler to resolve their imports (ACES Filmic
tone mapping itself, also added in this pass, is a native
`renderer.toneMapping` setting and needs no composer at all). Both files
are additive hooks, not replacements: the real arcade physics and the real
bloom (`GLOW` in `src/effects/glow.js`) are untouched.

**Terse style is intentional, not accidental.** This is a shipped,
from-scratch (no bundler/minifier) web game; the author hand-writes already
near-minified code to keep payload size down and because the whole codebase
is meant to be held in one person's head. Match it: short names for anything
local/throwaway, no semicolon-per-statement ceremony, comments only for a
genuinely non-obvious *why* (see the existing `/* ... */` block comments at
the top of sections) — never a comment restating what the next line does.
Don't "clean up" existing dense one-liners as a side effect of an unrelated
change; a diff should be reviewable against what it actually changes.

## What's still a monolith, and why (roadmap for further modularization)

The user-facing goal is four domains: **physics**, **road generation**,
**environment details**, **shader/lighting**. Physics and road generation
are real, independent files. Environment details and shader/lighting are
only *partly* separated, on purpose — the remaining pieces are much larger
and far more tightly interwoven, so splitting them blind is a good way to
silently break the game. Do this as its own careful, tested pass:

- **Environment details.** `src/environment/street.js` (interactive
  pigeons/café furniture/cones/alarms) and, as of this pass,
  `src/environment/EnvironmentSpawner.js` (the small-object *population*
  of the city — far-city filler, tree scatter, lamps, parked vehicles,
  crowd NPCs, the Colosseum-square terrace dressing) are separate. The
  monument-by-monument *construction* — `world.js`'s `colosseum()`,
  `constantine()`, `vittoriano()`, `fontanone()`, `house()`/`row()`, tree
  *geometry* (`treeGeos()`), and `detail.js`'s road decals, signs, gates,
  `hercules()`/`portunus()`/`marcellus()`/`trajan()`/`castel()` etc. —
  still lives in those two files, driven by one big generator,
  `buildWorld()` in `world.js`, which both files' functions are called
  from in a fixed sequence (it `yield`s progress fractions between stages
  so `boot()` can show a loading bar). `EnvironmentSpawner.js`'s
  `spawnStreetLife(B, sc)` is itself a generator, delegated into with
  `yield* spawnStreetLife(B, sc)` at the exact point its code used to sit,
  so it keeps the same two yield points (`.92`, `.95`) at the same
  progress fractions — follow that pattern (a `yield*`-delegated generator,
  not a plain function) for any further slice of `buildWorld()`, since the
  loading-bar fractions are cosmetic but user-visible. The remaining
  construction functions are not split further because `detail.js`'s
  functions are *called from inside* `world.js`'s `buildWorld()`/
  `details()`, not after it — i.e. they are not independent passes, they're
  interleaved by call order, and their local closures (`cafe()`, `row()`,
  `house()` etc.) read `world.js`'s own module-level state (`WALL`, `I`,
  `PLACE`, `PL_`).
- **`drive()` and the UI/DOM wiring in `game.js` stay where they are, on
  purpose.** `drive()` is the real arcade vehicle physics (speed, grip,
  drift, ramps, falls) and the UI code (`hud()`, `pop()`, `score()`,
  `lab()`/`labs()`, the menu/panel DOM) is the HUD/menu wiring — both were
  candidates for `BikePhysics.js`/`UIManager.js` in this pass, and both were
  left alone after reading them in full: every line reaches into shared
  mutable state (`cars`, `OIL`, scoring, sound, `netK`/`netZ` multiplayer
  sync, `pts`, `BUB` speech bubbles, `LQ` label queues...) with no clean
  boundary the way `road.js`'s or `sky.js`'s code had one. Extracting them
  would mean threading a dozen-plus globals through as parameters/callbacks
  — a real refactor, not a move, and one wrong wire breaks collisions,
  scoring or multiplayer silently. If this is tackled, do it as its own
  pass: first list every global `drive()`/the UI functions read or write
  (`grep -n` each), decide which become parameters vs. stay shared module
  state, then move and test — don't do it opportunistically alongside other
  changes.
- **Shader/lighting.** `src/render/shade.js` (shadow rendering) and the new
  `src/render/sky.js` (sky dome + fog) are out. The core material system —
  `film()`/`uber()` in `film.js`, and `makeMaterials()`/`tx()`/`ptx()`/
  `cnv()` (procedural canvas textures) in `core.js` — is not, because
  `film.js` is itself a shared dependency of nearly every other file
  (`core.js`, `world.js`, `detail.js`, `people.js`, `actors.js`) and must
  load first; "extracting" it would just mean renaming it, not changing its
  role. If asked to split it further, the natural seam is: keep `film()`'s
  shader-splicing engine in `film.js` (true shader/lighting infrastructure,
  loads first, everyone depends on it), and move the *catalogue of concrete
  materials* `makeMaterials()` builds (asphalt, cobble, marble, water,
  foliage, shop windows, ...) out of `core.js` into something like
  `src/render/materials.js` — check first whether anything between `core.js`
  and that call site (`makeMaterials()` is invoked from `game.js`'s
  `boot()`) relies on load-time side effects the way `road.js`/`sky.js`
  did, the same way this file's own two extractions were checked (see the
  grep-for-backward-references approach used to verify `road.js` and
  `sky.js` were safe before moving them).

Whichever piece you tackle, use the same procedure that produced
`src/environment/road.js` and `src/render/sky.js`: find a contiguous block
whose only inbound dependencies are things defined *before* it in the
current file and whose only outbound dependencies are symbols it defines
that are used *after* it (`grep -n` for the symbol names across every file,
confirm no use before the proposed cut line), move it verbatim, add one
`<script>` tag at the right point in `index.html`, bump the cache-busting
query string, then do the Playwright load+screenshot+ride pass described
above before considering it done.

## Other things worth knowing

- **Street life (`game.js`'s `cars`/`peds`, `detail.js`'s washing lines).**
  Traffic (`cars`, spawned/recycled in `ride()`) drives both ways. Each
  vehicle mesh carries `L` (half length) and optionally `W` (half width);
  the collision and close-pass code in `drive()` needs `L` to be a number -
  it was `undefined` for every car for a long time, which silently switched
  off all car collisions. Lane-changing: each car carries a `lcT` countdown
  and, on expiry, a 45% chance of a new lateral target (`lt`) within its own
  side of the road, eased into in the loop that advances `o.s`.
  Vehicle variety (hatchback/taxi/sedan/**van**) was already there via
  `makeCar()`. Ambient walking pedestrians (`pedPool`/`peds`, ticked by
  `pedsTick()`, called from `ride()`): a small pool (capped by `Q`,
  the quality tier) of ordinary `c1`-`c6` `Person` rigs spawned ahead of
  the player on the sidewalk and recycled behind it, exactly like `cars`/
  `pool` - they reuse `goAnim()`, the same walk-cycle call the player's own
  on-foot mode already drives, so no new animation code was needed. They
  don't collide with anything (decorative, like the pre-existing static
  crowd in `NPC`/`placeModels()` - just in motion instead of frozen).
  Pigeons already scattered when the Vespa got close (`src/environment/
  street.js`) before this pass - nothing changed there. Clotheslines
  (`detail.js`, inside `details()`, right after the street-name marble
  plaques) are genuinely new geometry: a sagging `B.tube()` rope strung
  facade-to-facade across the Trastevere narrow stretch (`TR0`-`TR1`),
  with a few tinted `B.bx()` panels hung along it for shirts/sheets -
  static, no cloth sim, matching the project's low-poly/flat-shaded style.
  Balconies with flower pots and café umbrellas were already dense
  throughout (`I.balc`/`I.flower`/`I.umb0`/`I.umb1` in `world.js`); this
  pass didn't touch their tuned spawn probabilities.
- **Engine sound (`src/audio/Engine.js`), cobblestone feel, and the Near Miss
  mechanic (`game.js`).** `ENGINE` blends the recordings `s_idle` and `s_drive`
  by revs. A Vespa is automatic: no gear steps, narrow low band, quiet. An
  oscillator version was loud and buzzy and the owner disliked it. Other
  riders' engines are `engines()`'s positional `ENG[]` pool. **Cobblestone (sampietrini) regions and a camera/vehicle
  vibration on them already existed before this pass** - don't rebuild them:
  `narrow(s)` (`src/environment/road.js`) already flags the old-town/
  cobblestone stretch, `cobb` (`drive()`) already softens grip there, `setV()`
  already jitters the Vespa model's own position (`j=...*cobb*...`), and
  `camera(d)`'s ride branch already shakes the camera itself on it (`mg=
  (narrow(S)>.5?.008:.003)*...`, doubled on cobblestone vs. smooth road). If
  asked to make this more pronounced, tune those existing constants rather
  than adding a second, parallel vibration system. **Near Miss** is the
  game's original close-pass reward (the `else` branch of the car loop in
  `drive()`, awarded once the car is behind you) extended by `nearMiss()`: a
  multiplier `nmMult` that grows with passes in a row (reset by a crash or
  after `nmT` seconds) and a short free turbo via `Me.bst`. Keep it one
  mechanic. Passing a patrol this way starts a chase.
- **Carabinieri (`src/entities/Traffic.js`).** `TRAF.patrol()` is the
  hatchback with its livery painted in the shader by object-space position.
  `TRAF.tick()` (from `ride()`) runs the chase: other cars pull over, the
  patrol holds ~9 m behind you, and it ends by outrunning it, time, the
  narrow lanes (`lost`) or by stopping (`stop`). The siren is synthesised.
- **Road surface.** The carriageway uses `M.asf` (asphalt) and `M.sam`
  (sampietrini, baked from a CC BY scan of a real street in Rome, rows across
  the road; `M.cobble` shares it), built by `road()` in `core.js`; wheel tracks and gutter dirt
  come from the ribbon's metric uv, so only use them with `ribbon()`.
- **Late scenery (`lateScenery()` in `EnvironmentSpawner.js`).** `bench.glb`
  swaps shape and material of the `I.bench` meshes in place, `weeds.glb` (three
  clumps) goes along kerbs and wall feet; both load after the city is playable
  and may be missing. `px.glb` (scanned PX 125, number plate painted out) gives
  parked Vespas in four colours by a shader line that recolours only the red,
  `fence.glb` is the railing along Via di San Gregorio, `pigeon.glb` replaces
  the bird of `street.js` through `STREET.bird()` (its last 16 points are the
  wings). `pine.glb` + `a/pine.webp` replace shape and needles of all `I.pine`
  meshes in place (near, far and trunk; the painted pine stays if it fails to
  load), `gate.glb` is one iron gate leaf, 1 m wide, hinge at x=0. `a/crk.webp` replaces cells 2 and 3 of the decal sheet
  (broken asphalt). Baked meshes have no vertex colours: `vertexColors:false`.
  `fiat.glb` holds three old Fiat 500s (one a pick-up); every third parking bay
  leaves its place in `FIAT` for them (empty bay if the file fails). Pictures
  loaded there too: `a/leaf.webp` (laurel; replaces the map of `M.leaf` and,
  with a new shape, all `hedge` meshes), `a/grass.webp`, `a/rose.webp` (four
  cells: three roses, one garden flower; crossed cards in the Roseto between
  Circo Massimo and the Aventine, and in the orange garden), `a/segn.webp`
  (four signs, kept off the bridges) and `a/menu.webp` (`STREET.board()`).
  `street.glb` (CC0, Poly Haven; one 1024x512 picture for all): `lamp`, `glow`, `wall` and `pot`
  take the place of all `lampP`, `lampB`, `wl` and `pot` meshes, `cover` is a car under its cover in
  every sixth of the bays of `FIAT`. The Mint plugin's free library (where they came from) has no
  taxi, police car, van or scooter.
  `cafe.glb` (table with checked cloth, chair) replaces shape and material of all
  `tab`/`cha` meshes and, through `STREET.dress()`, of the ones that fly.
  `a/cross.webp` is the lit cross hung beside every `I.shop5` (farmacia).
  `M.rub` is the rubble core seen at the broken ends of Ponte Rotto.
- **People (`people.js`, `public/models/people.glb`).** Everybody is one of twelve figures of the
  Microsoft Rocketbox library (MIT; its text stands in `LICENSES.txt`): `n0`-`n9`, `na`, `nb`, one mesh
  each on the game's 22 bones, one shared picture with see-through hair cards (`alphaTest`). `userData.k`
  = sizes of the near, far and shadow shapes. `pglb()` gives the old names (`p1`-`p5` riders, `gd` guide,
  `c1`-`c6`, `cam` waiter, `rose`, `tif`, `vig` officer) to them, some with `dye()`d clothes. What a helmet
  covers comes last in every shape and is left out under it (`index.a`). Only if the file fails are the
  drawn `a/p*.b.json`/`c*` loaded. `P.wear(n)` puts another body on the same bones.
  Movements in `a/anim.b.json` come from the same library (15 pictures a second, `a/people.json` `an`).
  **The crowd moves (`live()` in `game.js`).** The people of `NPC`/`SITS` stand frozen in shared shapes
  (`ppl`); up to eight near the camera are swapped for real figures (`LVR`) that go on from the same pose.
  The rest of a `ppl` mesh is rewritten to those ahead and near enough, so its `count` changes.
  `plate()` is the Vespa's number plate, `dash()` its instruments (drawn, with a needle
  that shows the real speed; `setV()` turns it). The eyes camera looks down just far
  enough to keep them above the phone's buttons; further back it sees the rider's own
  body. It is tied to the Vespa (heading and lean, which is 60% there), so bars and
  instruments stay straight; `straight()` undoes the turned bars of the source model.
- **Cars.** Six cars by one author share `a/cars.webp`; their packs carry `u` (uv), `rl`/`wc` (which points
  belong to a wheel, where its axle is). `film`'s `wh` flag turns those points in the shader by the metres
  ridden (`roll(o,m)`, `o.wD`), so a car stays one draw. `rolls(at,ix)` finds the wheels of any one-piece
  shape by itself (round and standing on the ground): Fiats, Ape, bus, rivals' Vespas. `carM()` is their
  material, `makeCar()`/`CAR`/`CARP` the kinds and paints; taxi sign and police livery are ours.
  A shape grown together with its wheels names them (`ax` of `rolls()`, see `lady.glb`: only the front one turns).
- **Falling and getting on (`tumble()` in `game.js`, `P.mount(k)` in `people.js`).** `FD` seconds in all: the
  Vespa tips over and slides on its side (worked out by hand: as a loose body it somersaulted), the rider is
  a loose body whose muscles pull the arms before the face and the knees in (`MUS` in `bodies.js`), stands
  up (`DN`), runs back (`UP`), lifts the Vespa (`AT`) and gets on. At the start everybody gets on while the
  count runs. Never set a bone's place from a remembered value: the rider's head once stayed in the air
  during a fall because of that.
- **Helmet.** `a/helm.b.json`, from an open-face helmet the owner sent, narrowed and set closer to the head by
  `tools/helm/fit.py`; `helmet(col,stripe)` paints it. The owner likes its colours and shape. The
  other one they sent carries a Harley-Davidson badge and may not be used.
- **Scarves (`Scarf.js`, `romaHold()` in `Roma.js`).** A rider's scarf is a ring round the neck and two ends of
  cloth (points that keep their distances, held off the back by an oval); `SCARF.tick()` costs a few hundred sums and
  runs only for scarves in sight. The shape is one for all and never changes: only 36 points go to the shader as uniforms. The supporters' ones are still shapes with folds. No flat ribbons again.
- **One finish.** `gate()` in `detail.js` stands once, 13 m before the end at the Colosseum. The arches at start,
  Aventino and Gianicolo and the second CAPVT MVNDI banner were taken for further finishes: don't bring them back.
  All signs and the banner are pictures drawn with real fonts (`tools/tex/words.js`), not canvas text.
- **Nothing may spring up (`SPAN`, `DEND()`, `FADE`).** The owner saw the world "being written" while riding. Rules:
  how far a thing is drawn at all follows `DEND()` (nearly the full way on phones), only the change to its light shape
  follows `DET`. Things grow in over the last third of their range; materials with `alphaTest` or `fade:1` dissolve
  dot by dot between near and light shape (two distances in unused cells of the instance matrix, read in `film()`;
  other code must read places through `SPAN.off()` or the last column only). All shapes of one group are written
  together (`q.f`), or a thing blinks. Shadows fade towards the edge of their map. Cars and walkers appear far out and
  grow. To check: draw the state of the next step from the old camera place and count the dots that differ.
- **Hand over little per picture.** v48000 stopped the owner's iPhone 445 times in 203 s where v47300 had stopped once:
  shaders, pictures and passes were the same, but the scarves handed new shapes to the graphics chip for every picture,
  far passers-by new bones, and groups that grow in were rewritten many at once (14 buffer writes a picture instead of 6),
  and trunks were drawn to 470 m. So: no geometry that changes per frame (use uniforms and a `vb` splice), `g.sl` marks
  people whose bones may wait a picture or two (`draw()`), `SPAN.tick` writes at most about six lists a picture, colours only
  when the list changed, `DEND(far)` never lengthens anything beyond 230 m. Before a release count `bufferSubData` and
  `texSubImage2D` per picture, triangles and calls over the whole loop **against the published version**, not on their own.
  **That was not the cause, or not all of it:** v48100 had every one of these numbers back at the level of v47300 and still stopped
  370 times. Halving the pictures (`HF`) did not help either and is gone. Look at how it stops: 17 ms pictures, then suddenly one of
  100-170 ms with the game's own thread awake; per version it is nearly never or hundreds of times; more sharpness makes it worse.
- **Few programs (`film()`, `tools/gpu/programs.js`).** What stopped iPhones, found in the source of their browser (WebKit's ANGLE,
  `mtl_pipeline_cache.h`): it keeps one drawing program per shader + layout of the shape + blending + kind of target, and when the 96th
  comes it throws away all but the 64 used last. We had 255 after loading and some 116 on the way, and `WARM.keep()`, meant as a cure,
  touched them all every five seconds: by that rule 2700 were built again in one ride (270 without it). That fits everything seen: nearly
  none or hundreds of stops, 170 ms each with the game's own thread awake, more through the eyes (the mirrors' picture needed a second set). Now
  73, up to 77 with the tour, and none is built again. The owner's phone confirmed it: with v50000 only a few stops were left, all
  at the ramps (see "In the air").
  Rules: **a strength is a number, not text in a shader** (`uM` wrap/rim/gloss/wind, `f.n` -> `uN` for a material's own snippets); no
  new target to draw scenery into (the mirrors are drawn in a corner of the screen and copied); shadows know only plain and cut-out things
  (`renderBufferDirect` in `shade.js`); a new `fc`/`vb`, attribute format or `side` costs a program. Before a release run
  `node tools/gpu/programs.js` for both cameras: `ever` well below 96, `again` 0.
- **In the air (`ahead()`, `PVS`).** Every sudden jump of the load in a whole race came from flying off a ramp: above 0.9 m the hidden city was
  switched back on, for half a second three times the triangles and calls. `bake.js` now also looks from 5.6 m up behind each of `RAMP`, so `PVS`
  stays on. `m` in `a/pvs.json` is what the cameras of title, garage, room and finish can see (`PVS.tick(2)`). A short swerve does not switch it off either (`ahT`), nor the finish (`stop`). To measure: turbo and jumps on, note
  every picture in which `PVS.tick` is called with 0. (`window.__nd` in a test page switches drawing off: don't use that name for anything else.)
- **What lies on the graphics chip (`src/render/lean.js`).** Pictures and shapes took 355 MB for a screen of 488x844. `LEAN.go()` runs before
  `WARM.all()` on phones: halves pictures that hold far more than such a screen shows (road, writing and sky stay), packs normals into four
  bytes; `LEAN.done()` lets the large copies go. Now 236 MB. It did not end the stops (v49000 had 373), but is right anyway. A new picture
  beyond 1024 needs a reason, and never call `needsUpdate` on a picture after loading (its copy may be gone). Solid things do not dissolve on
  phones (`fade:1`), a shader with `discard` keeps the chip from skipping hidden dots.
- **A calm screen.** `pop()` shows one word at a time and drops small news within 1.7 s of another; only one stranger's
  bubble at once; ice creams come in fours with long gaps, each worth more turbo.
- **Hands on the grips (`people.js`).** Bodies have no finger bones: while riding
  `handless()` leaves their hands out of the near shape and `grip.glb` (our own closed
  hand, tinted with `SKIN`) holds the grip; `hold(c)` switches (bits: 1 left, 2 right),
  so a hand that waves or slaps is the open one again.
- Ready Player Me avatars (`Wolf3D_*` materials) are non-commercial whatever the download page says: don't
  use. `lady.glb` (mesh `far` is its light version) is one Vespa rider in the traffic.
- **Names and playing together (`src/multiplayer/Social.js` + `game.js`).**
  `SOC` only draws; `game.js` owns the state. Names go through `setNick()`
  (any `<input data-nm="1|2|3">`), `nameOf(p)` works for you, local players,
  rivals and online friends. `order()` is the live race order, `podList()`
  the finishing order. Reactions are a fixed list (`SOC.EMO`) sent as an index
  into `WORDS_`: append to that array, never reorder it, and keep it a fixed
  list - the open room is full of strangers, so no free-text chat.
- **Rooms and the start line (`game.js` from `inr`, `party()`; `net.js`).** The owner's rule: easy to meet, everybody on the line
  side by side, the count starts when all have said they are ready. `inr` = in a room; outside one `send()` is silent and
  `friends` is empty, so the main menu and a ride alone never touch strangers. `roomCard()`: open a room (four letters), type a code
  or paste a link, or the open room. `lobCard()` is built once, `lob_()` refreshes it. A link with `#code` leads straight in
  (`link_()`), `room.go(code)` changes the room without loading the page, `leave()` (from `title()`) says `bye` so one is gone at once.
  Presence carries `ok` (ready) and `md` ([counter, 3 race / 0 tour], newest choice counts for all). When all are ready the lowest id
  starts through `ep` as before (`lobT()`); only those who are ready go along. After 8 s one may start without waiting; who is left
  behind gets "catch up" (`joinLate()`). `rowIds()`/`LO(i,n)` give everybody the same places in the lobby (at `LL`, the real start line
  under the arch) and in `grid()`, rivals and players on one screen too: nobody starts from behind. `vary()` keeps colours apart.
- **Riding screen and controls (`src/ui/Powers.js` + `game.js`).** The game is
  mostly played on **iPhones in Safari**: check every change at 393x659 and
  375x553 (Safari's bars take the rest), in landscape, and with notch insets.
  The screen is deliberately almost empty, after the racing game Blur: place
  top left (`#rac`, only the riders next to you in `#pts`), powers (`#pw`),
  speed. Don't add permanent buttons; rare things go into the `···` drawer
  (`more_`, built by `ctl()`), the photo button only shows up near a landmark.
  `opt.full` brings back map and full list (`body.slim` is its absence).
  **Powers:** each human holds up to three in `p.pw` (letters `o g e c`: oil,
  gelato, espresso, Carabinieri), `pw[0]` is in hand. `use(p,i)` fires it. A power
  must **always** work when pressed (the owner was stuck last with three gelati):
  gelato flies to whoever is next ahead at any distance, else to the one behind,
  else you eat it; Carabinieri become a whistling officer where no car fits
  (`vigile()`); a press while fallen waits (`later()`). On phones the boot is its
  own button beside the power when `beside(p)`; the key kicks instead (`i==-1`).
  `swap(p)` turns to the next. Coins stand on
  `TIN`, `pkOf(i)` says which kind (only espresso when nobody else rides).
  Rivals (`p.ai`) have only `p.oil`; always go through `has()`/`spend()`.
  **Speed and camera:** the owner found the old speed (41 m/s) too fast and the
  camera too far away; they want to feel inside Rome. Top is 24 m/s on wide roads,
  16 in the lanes, +9/+6 with turbo, and traffic, patrols, slipstream, near miss,
  engine and speed lines are tuned to that. **Two cameras** (`opt.cam`, remembered;
  tap the speed, `C`, or `···`): 0 sits 3.9-4.3 m behind and 2.4-2.55 m high, so
  the road is free to see from a few metres ahead of the front wheel (a lower one
  hid everything behind the rider: the owner fell over cars they could not see);
  1 is the rider's eyes with their own hands and handlebar (`me.P.B[5]`, the head,
  is shrunk). `camera()` moves with the Vespa and eases only its place around it.
  **Fair races:** the owner's rule is that it must stay close. Turbo needs `TMIN`
  in the tank to light, fills through `fill()` (never add to `fuel` directly),
  slower for the leader and faster for whoever is behind (`p.fk`), and those far
  behind get more top speed (`p.cu`), both set in `company()`; rivals ahead for
  long slow down (`q.ah`), hit ones are dazed (`q.dz`). Rivals ride
  towards a place around you that changes every few seconds (`q.wg` in `think()`)
  and sprint freely at the end. Pickups are per rider, so the leader does not
  empty the road; what a coin holds depends on your place (`pkOf()`, `TINK`).
  Target in a simulated race: turbo on for a fifth of the time, ten or more
  changes of the lead.
  **Falls:** only head-on, into the back of a car at turbo speed, two kicks within
  four seconds, or a hard push by a rider; `fallOff(p,why)` always says which.
  No falls from walls, crests or landings, no hit stop (it read as a freeze). A
  rival shouts before it kicks (`q.wn`). A car holds you for half a second at most
  and riders with `inv` pass through. `EDGE(s,side)` is how far out one may ride:
  `edges()` measures parked cars, tables, lamps and people in the finished scene.
  **Steering:** `steer()`. On phones the gas is automatic and a finger moves
  `K.gl`, the wanted place across the road in metres; the Vespa goes there and
  stays (no lanes). `opt.str` = 1 gives ◀ ▶ buttons, `opt.ag` automatic gas on
  a computer. Keys: Space use, Q next power, Shift turbo (shared keyboard:
  M/N, E/R, O/P). Tests can set `__g.K.gl`, `__g.Me.pw` and call `__g.use()`.
- **Fluid ride.** Shaders, pictures and shapes used on the way for the first time
  froze phones for a moment in every street. `boot()` fetches the late models
  first, waits for them (9 s at most), then `WARM.all()` draws everything once;
  anything added to the scene later goes through `WARM.add()`. Then a few real
  pictures along the route are drawn with every mover visible (shadow shaders),
  with three rivals, coins and oil made, and the physics loaded: after the loading
  screen no shader may be built any more. `scene.matrixAutoUpdate` stays false and
  hidden things skip their matrices (`draw()`): with it on, three.js works out the
  whole city every frame. Text and styles that change per frame go through `set()`
  (core.js), which writes only what changed. No `mix-blend-mode` or `filter` over
  the canvas, no glow on phones (`glo`). `BODY.go()` sleeps while nothing is near.
  **What is drawn (`PVS`, `DET`).** The owner plays in Chrome on an iPhone 14 and
  the game's own code was never what froze it (1-2 ms a step in WebKit): the picture
  was too heavy, up to 1.3 million triangles, mostly city hidden behind houses.
  `a/pvs.json` says for every ten metres of the route which standing pieces can be
  seen; `PVS.tick()` hides the rest while `ahead()` holds (riding, looking ahead).
  **After changing buildings, scenery, the route or the cameras run
  `node tools/pvs/bake.js 2`** (about 8 minutes; without Node: `perl tools/pvs/page.pl`, an ordinary browser does the work) and bump `?u=` in `PVS.load()`:
  a moved piece keeps its key only if name and rounded centre stay. `k` is the view
  ahead, `b` the one in the mirrors (`PVS.back()`; `ONLY=b` bakes it alone). Unknown pieces
  are always drawn, `window.__nopvs=1` switches it off. `DET` (.62 on phones) scales
  the distances of `Inst`/`instM` things; `tune()` lowers it before the sharpness.
  **`SPAN` (core.js)** goes further inside a group of repeated things: during a ride each `Inst` mesh
  keeps only its things that are ahead and near enough, and shares them out one by one between the full
  and the light shape (`lite()` in `EnvironmentSpawner.js` adds a light one afterwards). So `o.count` and
  the matrices of an `Inst` mesh change while riding: call `SPAN.off()` before reading them. `ptx()` gives
  all materials with the same picture one copy on the graphics chip.
  `thin(geo,cell)` makes a light far version of any mesh. `farShapes()` (`shade.js`) gives every large standing
  piece two such versions for beyond 90 and 260 m (`o.F`): masses of triangles smaller than a dot were what still
  stopped the owner's phone at Piazza Venezia. `pineFar()` is the far crown, `lite()` takes a material and a limit.
  `b.E` is your own Vespa without what lies behind your eyes. The standing shadows are
  drawn in 12 small bites on phones, and never all at once during a ride. Bones are
  uploaded before the picture begins (`draw()`). Settings show `frText()` after a
  ride: frames per second and the worst stutters (ms @metre, own ms, what happened:
  g shadows, k quality, s new shader, y warm-up; triangles/calls). Ask the owner for
  a screenshot of it instead of guessing.
  `frame()` evens out
  the step length, `tune()` drops the glow before the sharpness and never sharpens
  during a ride. Use `VW`/`VH`, not `innerWidth`/`innerHeight`, in anything that
  runs per frame (reading those made up half of the game's step).
  In the report `m` after a stutter means the game's own thread stood still too;
  without it the graphics chip was busy. Settings also hold a **smoothness test**
  (`tsGo()`, `TS`): since v51510 the same street with and without one thing (new light, shadows, half sharpness), turn and turn
  about, then what one picture costs the graphics chip (`tsMs()`: as it is / no light / no shadows / half sharpness). `tune()` rests meanwhile.
  The older form (four streets, each twice) showed what the freezes were: the same street stopped the phone twelve times on
  the first pass and never again on the next nine: see "Few programs" for why. `WARM.all()` draws indexed shapes
  whole. `+n` in the report is how many pieces had just come into sight. The
  last line of the report says where the quality changed (`FR.k`); during a ride `DET`
  may rise again, `Q` only fall. Ask for a screenshot of it before the next guess. "Net" (`hi`) on phones
  still lets `tune()` draw less, down to `QL[1]`; `stt` counts recent stutters.
  **The first seconds.** The owner's test still stopped 24 times in the first street and never after it.
  So `rehearse()` rides the whole loop in a hurry behind the loading screen (browsers speed up code only
  after they have seen it run), `snds()` unpacks all sounds there instead of at the first touch, and
  `setRV()` keeps the rivals it made (`RVK`). Sound values go through `glide()`: Safari never forgets a
  `setTargetAtTime`, sixty a second made it slower the longer one played. The report now also counts the
  countdown, stops longer than three seconds, and ends with the version (`VER`); a test result of an
  older version is not shown. Stops of the game's own thread or of the first seconds no longer lower the
  sharpness (`rv_q3`; the old key had left the owner's phone at the lowest one).
  **The picture setting on iPhones (`QL`, `rate()`, `badQ()`, `QB`).** The owner's phone rode 176 s without one
  stop at the lowest setting (1.25) and 197 s with 359 stops after a release had made it forget that and start at
  1.9; the work per picture, memory, page and sounds were the same in both versions (measured). So an iPhone starts
  at 1.25 and earns more: two clean rides in a row give one step, a step that stops it is taken back at once and
  never tried again (`rv_qb`). `tune()` changes nothing in menus there, menus run at half the pictures (heat), and
  `size()` leaves the canvas alone when the size is the same. **Never rename the `rv_q4`/`rv_d4`/`rv_qb` keys**
  without a reason: that makes every phone start over. Second line of the report: stops per quarter of the ride,
  share of late pictures, setting at the start and now, `b` the setting that failed.
- **iPhone specifics.** Chrome there runs on Safari's engine too. No Fullscreen API: `manifest.webmanifest` and the
  `apple-*` metas make "Add to Home Screen" open full screen. Sound may only
  restart on `touchend`. `touchstart` is cancelled on the canvas while riding
  (edge swipe back). `Q0` is 1 on iOS, `tune()` steps down when needed.
- **Real streets (`road.js`, `src/environment/real.js`, `RealCity.js`).** The
  owner wants the real route with real details, one stretch at a time. Done:
  start to Bocca della Verità (Colosseum, Via di San Gregorio, Porta Capena,
  Via del Circo Massimo). There, streets keep their real shape and width and
  only the middle of long straights is cut out (the owner agreed to that). Also
  done, one to one and uncut: Trastevere, from Via della Lungaretta (`TR0`) over
  Piazza di Santa Maria (`SM0`-`SM1`) to Piazza Sant'Egidio (`TR1`), then up like
  Via Garibaldi. Game metres there = metres from the Colosseum + (933, 255). Its
  houses are kinds `t`/`C` in `REAL.b`, with `REAL.v` telling which walls the ride
  can see (only those get windows); `trastevere(B)` adds the basilica, fountain
  and paving, `wall_(s,q)` finds the real house wall for anything hung on it. The
  ride's line stands twice: `RP` in `road.js` and `TL` in `bake.py`, keep them
  equal and bake again after a change.  **River:** `bank(z)` gives the two banks, `rd(x,z)` is 27.5 at the wall, more on
  land; use these, not `rx(z)`. The banks are 55 m apart in the compressed part and
  open to the real 130 m at Ponte Palatino (`BANK`, knots on whole tens). There
  `tiberIsland(B,sc)` builds the bridge, Ponte Rotto and Tiber Island with its two
  old bridges. The island keeps its real outline (`REAL.i`, houses of kind `I`) but
  is turned 25 degrees and 112 m of the long hospital are cut out (`im()` in
  `bake.py`, which also prints the points used by hand). The
  rest of the loop has the real order of places but a compressed layout: up to
  the garden gate (`SA`), down to Piazza Bocca della Verità, Ponte Palatino
  (`PSU`), Lungotevere (`LU0/LU1`), Trastevere, the climb, the square of the
  Fontanone (`FQ`, `fontanoneSq()`), Gianicolo, St Peter's (`SP`,
  `sanPietro()`), Via della Conciliazione (`VAT`), Ponte Vittorio (`PVE`) and
  Corso Vittorio (`CV`). That square and Piazza
  Pietro d'Illiria (`santaSabina()`: mask fountain on the outside of the garden
  wall, portico, basilica; in garden metres `gp(a,b)`, and `WK.garden.in` lets
  you walk there) were modelled from frames of the owner's tour videos, which
  show guests: reference only, never commit them. The Colosseum is at `CO` (centre, half
  axes at real size), not at 0,0: use `E_(x,z)` for a station given in metres
  from it. `SG0/SG1` and `VM0/VM1` are the ends of San Gregorio and Circo
  Massimo; `vc(x,z)`/`vp(t,o)` convert to and from metres along and right of
  Via del Circo Massimo; `realK` says where that stretch is park. `realTown(B)`
  draws each outline as house (`facade()`), church, ruin or the FAO block and
  adds them to `KEEP`/`HOLE` so nothing is planted inside. `real.js` is
  generated by `tools/osm/` (`fetch.py`, then `bake.py`; decimetres in game
  coordinates): don't hand-edit it. Google Street
  View images may not be used; OpenStreetMap data needs its credit in
  `LICENSES.txt` and `album()`.
- **Attacks.** Kick, oil, `lob()` (gelato, can be dodged), `tip()`
  (Carabinieri on the leader; `o.tg` on the patrol car is the rider
  it is after), horn (`startle()`). Oil, gelato and Carabinieri cost a power, not points. Online each is a counter in the sender's
  presence (`a:[n,kind,peer,o]`); the *target's* machine decides whether it
  hit and answers with `ak:[n,peer,kind]`, which pays the attacker.
  `company()` holds the slipstream, side-by-side and high-five rewards.
- **`o.st` means "standing scenery"** (set by `SHADE.fix()`): matrices, shadows and `PVS` rely on it. The
  state of a rider hangs on its Vespa as `v.rd`. Both were called `st` once: online friends then stood
  still at the start for everybody else and no Vespa had a sun shadow. Test online play in *pictures*,
  not only in messages.
- **Testing multiplayer offline.** The relays are not reachable from a sandbox:
  serve a fake `lib/mqtt.min.js` with Playwright's `route()` whose `connect()`
  uses a `BroadcastChannel`, open two pages in one context and override
  `document.hidden`, or the page in the back stops stepping. The fake needs `end()`, and must drop messages
  of topics it has not subscribed to.
- **Surfaces.** `a/p_*.webp` are baked from CC0 scans; `ptx()` loads them with
  a `?u=` query, so bump that number when a texture file changes. `wx(k,q)` in
  `makeMaterials()` adds rain streaks and stains from the wall's own texture.
  `M.block` is the
  limestone of river walls, piers and Ponte Rotto; `M.door` is one double door,
  tinted, so give it uv 0..1.
  Shop fronts are `M.shop0`-`M.shop5` (bar, gelateria, trattoria, ...), one
  `Inst` each. `M.marbleW` is the clean marble of the Fontanone.
  **Depth.** `p(f,m,o,q,n)` in `makeMaterials()`: `n` is how deep the surface is; its relief `a/n_*.webp`
  comes from `tools/tex/relief.py` (from the picture itself, or from a scan). `M.ao` is a soft dark picture
  (one draw per region, no light): `aoS()` strips on walls (foot, eaves, string course), `aoF()` on the ground
  before a wall (the route lies .22 above `gy()`), `I.wao` the rim around every window; `facade()` places them.
  `room()` paints what is seen behind a window (`M.glass`, `M.litW`), `W4` the fronts of the distant houses.
  `a/oak.webp`/`a/ash.webp` are leaf cards from photographs (`tools/tex/leaves.py`). More pictures: the
  MatSynth collection on Hugging Face can be read one material at a time; use only its CC0 entries.
- **The tour's red open Fiat 500** is `TRAF.jolly()`: the packed `BK.c500` cut
  open above the belt line plus seats, rope and basket. It stands at the
  tour's stops. The owner's tour photos show guests' faces: use them only as
  reference, never commit them.
- **Place facts, tips, difficulty (`game.js`).** `FACT[i]` belongs to `NOW[i]`
  (same order) and shows in the pause panel. While riding only the place name is
  on screen, small, under the progress line: the owner found the big banner in
  the middle blocked the view, don't bring it back; check a fact before
  changing it. `tips()` shows each first-race tip once ever (`rv_tip` bitmask).
  `lv` (`rv_lv`, -3..4) makes solo rivals a little faster after a win and
  slower after a last place. `kapAt(s)` (road.js) is the bend sharpness and
  also places the chevron boards in `details()`.
- **`game.js` is wrapped in one `{ }` block**, so its consts are not global: a
  helper that `world.js`/`detail.js` need has to live in an earlier file.
- **No pizzas.** The boxes on the Vespas were removed at the owner's request;
  the route is the owner's real tour route - don't change it. The order, in the
  owner's own words: Colosseum, Circus Maximus, Aventine, Temple of Hercules,
  the bridge, Trastevere, past the Fontanone to the Gianicolo, back by the
  Vatican, Piazza Venezia, Colosseum.
- **The golden-hour arc is already the design, not a bug to "fix".** The
  game already sweeps through a full day-into-sunset arc on every ride:
  `frame()`'s main loop calls
  `hour(S<SA?S/SA*.95:S<SB?lerp(.95,2,...):lerp(2,2.92,...))` every frame
  while `sc=='ride'`, mapping route position `S` (not wall-clock time) to a
  position in `HOUR`'s 4-keyframe table (dawn → midday-warm → dusk → deep
  dusk, see `src/render/sky.js`), so the ride always ends in a warm,
  low-sun light over Rome, whatever leg or how fast you ride. The title
  screen starts near-dawn (`hour(.15)`); the guided tour's flyover and
  cutscenes explicitly push toward dusk (`hour(2.9*...)`). The house/wall
  palette (`WALL` in `world.js`) is already warm terracotta/ochre tones.
  The dusk keyframes were once strongly violet and were toned to a natural
  sunset for realism. **Don't "correct" the lighting or palette toward neutral/midday colours**
  — warm and golden is the intended look, reinforced in this pass by ACES
  Filmic tone mapping and the `#vig` vignette (`src/effects/PostProcessing.js`),
  not introduced by it.
- **The sky.** `a/clouds.webp` holds only what the clouds of two real skies do (red how bright, green how thick; day above, evening below), the
  shader paints the colours of the hour. The old drawn clouds looked like eggs. Don't draw clouds again: take another photograph through `sky.py`.
- **Blind walls.** `side_()` in `world.js` gives the end walls of rows and side walls seen from the road a few small windows. It must not use the
  dice (`rr`, `pick`): one more throw and the whole city behind it changes. The same goes for anything else added in the middle of `buildWorld()`.
  `church()` is a baroque church with a proper front; the one opposite Ponte Vittorio faces the bridge. Madonnelle (`MADO` in `Roma.js`) hang on free walls in Trastevere.
- **Lettering.** Oleo Script has no Turkish letters: headings use `var(--hd)`, which is Lobster for `lang=tr`. Only the title keeps Oleo Script.
- **The grade.** `film.js` adds a contrast curve, slightly less colour, calmer greens
  and cool shade / warm light after ACES, inside the tone mapping chunk, so it costs a
  few sums and no extra picture. The sun is strong and the ambient low (`HOUR`): shade
  has to look like shade. The owner wants it as close to a real, professional game as
  a phone can draw: judge every change in screenshots, avoid candy colours.
- **Sounds.** The owner found the made-up ones bad, so engine, streets (Pantheon square,
  St Peter's, Via Flaminia, Piazza di Spagna's fountain), bells, swifts, knocks, kicks,
  tyres and steps are real recordings (Freesound, CC0 or CC BY; `tools/sound/real.py` says
  which one and cuts them). Only landings, the rush of air and the rewards (a plucked
  mandolin) come from `bake.py`. Bump `?u=` in `wake()` after a change. `VAR_` lists sounds with several versions. `ech` is the echo of
  the house walls, open only in the lanes. Two compressors sit before the exit, the second is
  a ceiling. `snd`-type checks: record the output while riding and measure loudness and peak.
- **Shouts and swearing.** `shout()` shows the bubble and `voice()` speaks it, if the word is
  in `a/vox.json`. The owner asked for Roman swear words (`RUDE`, `GRUR`), picked by moment
  through `rude(kind,tameWord)`; Settings switches them off (`opt.par`), and then a swear word
  coming in online is shown as a tame one. They sit at the end of `WORDS_`: append only. **Never a made (text to
  speech) voice**: the owner heard at once that it was a robot. Only recordings of real people in
  `tools/sound/own/<speaker>/` (`m_`/`f_`: for whom), packed by `voices.py`; a word without one is a bubble only.
  `m_cv`/`f_cv` are volunteers of Mozilla Common Voice (CC0). `FALLS`, `BUMPS`, `HORNS`, `KICKS`
  hold mostly words that exist as a recording; `rude()` prefers those in the speaker's own voice
  (`fem(p)`). Still missing: daje, ahó, vattene, figlio di puttana, ma sti cazzi.
- **What makes it Rome (`Roma.js`).** The owner's list: bins (a hoop with a clear bag, rows with
  coloured lids), tabacchi T, spritz posters, CAPVT MVNDI, yellow and red scarves and shirts, writing
  on walls, green rental scooters, Judas trees on the Aventine, Piazza Venezia. The game advertises a
  business: **no real brand, no club badge**, everything is drawn by us in `a/roma.webp`. The words sit
  on walls without a door or window (`BLIND`, `facade_()`), on closed shutters and on hoardings
  (`ROMAW`), never on churches or ruins. `spot_()` finds free ground beside the road, `ROMAP` are the
  people who hold something (`romaHold()`) and call. `VT` is the Vittoriano: it is turned to the bend
  of Corso Vittorio and nothing may stand between it and s 3640-3760; `CO_(a,k)` is Via del Corso.
- **Nothing may lie on the road.** The gravel round of Piazzale Garibaldi did for months: after adding ground
  (`gravel`, paving, strips) check from above that the carriageway stays free over the whole loop.
- **Clear screen.** `labs()` keeps names and bubbles off the standings (`HY`) and the
  pop-ups (`PB`); through the eyes the waiting powers sit above the mirror. On phones the
  finish shows names on the podium only (`.pod`).
- **Playing it yourself.** The owner wants the testing done here: ride the whole loop
  with a script in steps (finger, turbo, powers), take a picture every two seconds, look
  at all of them. The mirrors are drawn every third frame, so draw three before a picture.
- **Localization.** Everything user-facing is bilingual (English/Turkish).
  The `T(en, tr)` helper (returns a thunk) and `L(en, tr)` (returns the
  current-language string immediately) are used everywhere strings appear;
  `lang` is the current language, `txt()` re-renders all live UI text when
  it changes. Add new strings as `T(...)`/`L(...)` pairs, not bare literals.
- **Multiplayer.** Two transports share one API shape (`onPeers`,
  `presence`, `connected`): inside claude.ai, `window.claude.use('room')`
  (a hosted presence channel); standalone (e.g. the GitHub Pages deploy),
  `net.js`'s `webRoom()`, which fakes the same shape over public MQTT relays
  (`broker.emqx.io`/`broker.hivemq.com`) keyed by a room name from the URL
  hash (plus `go(code)` and `name`, which the claude.ai room does not have: check `room.web`). `game.js` only ever talks to the common shape (`rm`/`room` in the
  `online()`/`send()`/`netUp()` functions) and doesn't care which transport
  is underneath.
- **Assets.** `a/` holds baked, already-optimized assets: packed binary 3D
  models in two home-grown formats (`*.b.json`, decoded by `film.js`'s
  `bload()`/`BK`, and the older one decoded by `assets.js`'s `aload()`/`AS`),
  `.webp` textures, `.mp3` audio, and small `.json` manifests (`index.json`,
  `people.json`, `photos.json`). There's no tool in this repo to regenerate
  them from source art — treat `a/` as pre-built data, not something to hand
  edit.
- **Credits/licensing** live in `LICENSES.txt` and are also shown in-game
  (`album()` in `game.js`). Don't remove attributions when touching nearby
  code.

## Since v51100 (friends, bones, garage, files kept)

- **Clocks (`net.js` `clock()`).** Every message carries `t` (the sender's `performance.now()`) and `e` (the last time it had
  from each friend, and how long it held it). From the quickest ways there and back comes `off`, the difference of the two
  clocks; presence `T` is the moment of the place in it, so `f.at` in `peers_()` is when the friend was really there.
  `netUp()` lets a friend ride on by himself (`f.S+=v*d`) and puts right only the rest. With 80-300 ms of delay a friend was
  4.7-6.3 m behind and is now within 0.4 m (95 %). Old versions send neither: then the old way is used.
  `g` carries the moment of the start as a third number, so everybody's count ends together.
- **A friend who stands still** is no wall: `bumps()` lets you through after half a second.
- **Bones (`BONES` in `people.js`).** One texture for everybody, a row per skeleton; `boneTextureSize` is the row, and
  `skinning_pars_vertex` is replaced to read it. One upload per picture (was up to 19). `BONES.hold` keeps the mirrors from
  working them out again. 64 rows; who has not been seen the longest gives up the row.
- **Garage (`src/entities/Looks.js`).** `z=[seat, extras (bits), helmet, scarf]`, kept in `rv_look`, sent as presence `z2`
  (validated by `LOOKS.clean`). Extras use `M.paint`/`M.solid`/`M.leather`, the seat a uniform: no new drawing programs
  (still 74 ever, again 0, both cameras). Players 2 and 3 on one screen have paint and rider only. The top case (64, in the paint's colour) and the tall
  windshield (128, `M.shield`, made when first worn) are those of the real tour Vespas; `VS` names extras that want the same place.
- **`sw.js`** keeps the files on the phone. The page always comes from the network; `?v=`/`?u=` files are never asked for
  again; files without a number are asked for once more with every new `?v=`. **So a file that changes still needs its number
  bumped.** `SW=0` in `index.html` removes it everywhere. It does not run on localhost unless the address has `?sw`.
- **`vs`** (how fast the screen is) is corrected during the ride when pictures come quicker than first measured; bans of a
  sharpness from before v50000 are forgotten once (`rv_qv`).

## Since v51200 (streets after the owner's own videos)

The owner filmed the whole real tour in December 2026. The videos show guests' faces: reference only, never in the game or here.
- **No rows of parked cars.** The videos show them everywhere, but the owner does not want them: "only more crowded and ugly".
- **Plane trees (`treeGeos()`)**: pale patched trunk (vertex colours above 1, the bark picture is dark), low fork, long arms,
  a thin green and gold crown without a hull near by. Lighter than before. A row of them stands along the Lungotevere (end of `trastevere()`).
- **`muro(B,L,h,[c1,c2])`** draws a long blind garden wall along a line of points, following the slope, with weather stains in
  its vertex colours and tiles on top. The ochre one stands on the left where the lane becomes Via Garibaldi (`TR1+10` to `TR1+64`).
- **Kerbs that went missing** (3850 m, also in v51100). `farShapes` gives big pieces light shapes for the distance, and the bake asked with the
  ones chosen at 100 m, in which kerbs hardly exist. `bake.js` now puts the full shapes back first. Any new kind of shape swap has to be undone there too.

## Since v51300 (two hidden riders)

The owner and İpek ride in the game, but only when a player is called **Kerem** or **Ipo** (any capitals, `İ`/`ı` too). It is a secret:
nothing in the game mentions it, and they are not in `RID`. Their photographs were only looked at: **no photograph, and nothing cut
from one, belongs in this repository**. Everything is modelled and painted by `tools/us/`.
- **`US.of(name)`** gives `ker`, `ipo` or `''`. `who` stays the ordinary rider chosen before, so another name brings that one back.
- **Nobody else pays for them.** One outfit is fetched (0.4 to 0.9 MB) when the name is typed, or when a friend with that name comes in.
  Until then, and when it does not come, an ordinary rider stands in (`usGet`, five more tries).
- **`US.Rider`** is a `Person`. What is worn are groups of triangles in one file (`groups()`): hats and loose hair go under the helmet,
  half of the coat's fur is left out while riding, hair is gone in one's own eyes. Two unused toe bones carry the coat tail and long hair (`blow()`).
  All outfits share one drawing program: 75 ever, again 0, both cameras, with four of them in a room.
- **Choices** (`rv_us` on the phone, `uz` to friends) come from `US.ui()` in the garage; older versions see an ordinary rider.
- **To change one:** in the console of the running game load `tools/us/` kit, wear, view, ker, ipo, bake, then `USB.bake(USK.ipo(0),'ipo0')`,
  on a computer-wide window (a phone lets the large pictures go). Raise `V` in `Us.js` afterwards.

## Since v51400 (finer Kerem and İpek, their own Vespas, garage camera)

- **Finer figures.** `ker0`, `ker4` (Roma shirt), `ipo0` and `ipo4` (pink dress) are built on the full Rocketbox shapes, drawn at 4096, kept at 3072 wide
  and have a relief of their own (`<name>n.webp`, listed in `NRM` in `Us.js`). The other six outfits are still the old, plainer ones: `ker.js` fit 1 has
  not been brought to the new kit (`k.tile`), the rest not been looked at. Phones shrink the pictures while loading. The originals of the
  bodies (`tools/us/kit.js` reads them from `/__rb/`) are not in the repository.
- **`Own.js`**: the paints `roma` and `rosa` can be looked up in `VCOL` through its prototype but are in no list, so nobody else is offered them; another
  name takes them away again (`secret()`, `LOOKS.plain()`). Stripes and hearts are worked out in one shader for both Vespas and both helmets (78 programs
  ever, again 0). **No club crest, no brand**, although the owner asked for the real ones: the files are public and the game advertises a business.
  Each number plate carries the name of the other one.
- **Garage camera (`look_()`, `GF`, `foc()` in `game.js`).** It goes to what is being chosen and centres it in the space the card leaves free (measured every
  12 pictures). Pinch or wheel comes closer. In the garage, and only there, the picture is as sharp as the screen, twice at most (`gsz`, `size()`).
- **One's own eyes**: `shapes()` leaves out neck and collar, and asks only for groups an outfit has (Kerem has no fur: v51300 stopped with an error there).

## Since v51500 (light worked out beforehand, a real sunset)

- **The light of the place (`src/render/light.js`, `tools/light/bake.js`, `a/light.webp` + `a/light.json`).** The flat light in the shade
  (one hemisphere for the whole city) is gone. For points along the road (every 1.5 m, six heights, 46 m to each side) the bake traces 48 rays:
  how much sky is open and on which side, what sunlit walls send back, what street lamps, lanterns, shop windows and lit rooms give.
  Every `film()` material reads it (`lA`, `lB` in `film.js`), so houses, Vespas and people stand in the same light. It costs two texture reads;
  a first version with more sums made the picture 4-8 % slower, so keep those lines short.
- **Only 288 m around the camera are on the graphics chip** (12 x 12 tiles that wrap round, 1.2 MB). `LIGHT.tick()` swaps the tiles at the far rim,
  two a picture; the light fades to "open sky" (`LIGHT.D`) from 92 to 125 m. Flying over the city switches it off.
- **Run the bake again** after changing buildings, trees, lamps, the route, or the height of the sun in `HOUR`; how to is at the top of the file (about four minutes,
  in an ordinary browser, no Node). Then bump `V` in `light.js`. Brightness and colour (`lgK`, `lgM`) need no new bake.
  Points must lie above the road: in Trastevere the road is 22 cm higher than the terrain, and points below it made dark patches.
- **Golden hour and sunset (`HOUR` in `sky.js`).** From the Aventine on the sun is gold and strong, the shade stays shade (that contrast is what makes it glow).
  The disc touches the hills on the Via dei Fori Imperiali (`hour()` bends the last step, so the gold lasts and the sun then goes quickly); the finish lies in the afterglow with the lamps on. The owner asked for exactly this.
- **First report from the owner's iPhone (v51500, one ride): 121 stops of 0.1-0.24 s, 4 of them in the first half, 117 in the second**, 17 ms pictures in
  between, the game's own thread awake. Ruled out on the computer: programs (77 as Kerem, none built again), the tiles of the light (the eight
  worst stops lie nowhere near where tiles are loaded), triangles, calls and buffer writes (as in v51000 and v51400), time per picture (the same in
  all three). Not known: whether v51100-v51400 stopped too (no report), and what the light costs on that chip. The new smoothness test is there to tell.

## Since v51600 (the owner's second report: a phone at its limit)

- **What the comparison test said (v51510, iPhone 14, 488x996):** 14.8 ms a picture as it is, 14.3 without the new light, 14.5 without new shadows,
  8.5 at half sharpness; 16.7 is all there is. So the light is not it, the dots are; a warm phone slips over the edge (82 pictures of 41-69 ms in 266 s).
- **Shadows are read only where the sun could reach** (`lights_fragment_begin` in `film.js`: surfaces turned away skip 13 readings, same picture), and leaves
  read once instead of 13 times (`LEAF`). On the computer 2-10 % per picture at the size of a phone.
- **The scenes of the guided tour (`CIN`, `t` in `a/pvs.json`, `PVS.tour`, `tools/pvs/tour.js`).** While the camera looked at a monument the whole city was
  drawn, up to a million triangles for as long as one stood there. Now only what that camera can see. After `bake.js` or a change to `CIN` run `tour.js` too.
- `QL` has a fifth step on iPhones, 1.1, for a phone that keeps halting at 1.25; two clean rides give 1.25 back.
- Not explained: now and then one picture with about 500 calls more (the standing shadows drawn all at once, by the numbers); never seen on the computer.
