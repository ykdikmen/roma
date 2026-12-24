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
index.html          HTML shell, all CSS (inline, single <style>), the <script> load order
a/                   baked assets: packed binary models (*.b.json), webp textures, mp3 audio, json manifests
lib/                 vendored third-party libs: three.min.js, rapier.js (WASM physics), mqtt.min.js
film.js              core shader system: film()/uber() material factory, packed-model (BK) loader, Person-less skinning glue
assets.js            texture/material loader for the OTHER packed-model format (AS registry, amesh/ainst)
core.js              colour & procedural-texture helpers, the Bld geometry builder, instancing (Inst) + culling (CULL)
src/environment/road.js   NEW: the route spline (RP/PS/at/sNear/hw/narrow), the heightfield terrain (makeTerrain/gy), ribbon()
src/render/sky.js         NEW: hour-of-day sky dome shader, HOUR keyframe table, distance-fog ShaderChunk patch
world.js             monuments, houses, street rows, trees/plants, buildWorld() generator that assembles the whole city
detail.js            road paint/decals, street furniture, signs, gates, a second batch of monuments, detailGeos()
people.js            Person class: skinned, bone-animated characters (riders, pedestrians), helmet()
actors.js            cars (makeCar/binst/instM), near-camera instancing upgrade, DYN set + lodMesh for all moving meshes
net.js               the standalone (outside claude.ai) multiplayer transport: public MQTT relays, same API as the in-Claude room
game.js              the orchestrator: renderer/scene setup, driving physics, UI/DOM wiring, input, scoring, cinematics,
                     multiplayer glue, audio mixing, screenshot/video capture, boot() sequencing — the biggest file by far
src/physics/bodies.js      Rapier rigid-body wrapper: ragdoll falls, tipping scooter, pushable street props
src/environment/street.js  interactive street dressing: pigeons, cafe tables/crates/cones that go flying, car alarms
src/render/shade.js        two-layer shadow renderer (static scenery baked once, movers redrawn every frame) + LOD ticking
src/effects/particles.js   pooled GPU point-sprite particles (dust, smoke, sparks, feathers)
src/effects/glow.js        screen-space bloom post-process (bright-pass + blur + screen blend)
src/audio/melody.js        the horn fanfare sequencer
```

`src/` is the (partial) product of an ongoing modularization. Physics,
two environment pieces (road/terrain and interactive street props), and two
render pieces (shadows and sky) are out. **`world.js`, `detail.js` and the
material system in `core.js`/`film.js` are not** — see "What's still a
monolith, and why" below before attempting to split them.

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
frames — see `part()`/`lists()`), cached, and only *copied* every frame; only
moving objects (`DYN`, populated by `lodMesh`/`bmesh`/`Person`) are redrawn
into the shadow map each frame on top of that cached copy. `SHADE.fix(list)`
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
are now real, independent files (see above). The other two are only
*partly* separated, on purpose — the remaining pieces are much larger and
far more tightly interwoven, so splitting them blind is a good way to
silently break the game. Do this as its own careful, tested pass:

- **Environment details.** `src/environment/street.js` (interactive
  pigeons/café furniture/cones/alarms) is already separate. The bulk —
  monument-by-monument city construction (`world.js`'s `colosseum()`,
  `constantine()`, `vittoriano()`, `fontanone()`, `house()`/`row()`, tree
  generation, and `detail.js`'s road decals, signs, gates, `hercules()`/
  `portunus()`/`marcellus()`/`trajan()`/`castel()` etc.) — still lives in
  those two files, driven by one big generator, `buildWorld()` in
  `world.js`, which both files' functions are called from in a fixed
  sequence (it `yield`s progress fractions between stages so `boot()` can
  show a loading bar — see the `for (const k of buildWorld(scene))` loop
  in `game.js`). Splitting this safely means preserving: the yield points
  (and their progress fractions, cosmetic but user-visible), the
  `B.r = '...'` region-tagging discipline (affects shadow/culling
  batching), and the fact that `detail.js`'s functions are *called from
  inside* `world.js`'s `buildWorld()`/`details()`, not after it — i.e. they
  are not two independent passes, they're interleaved by call order.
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
  hash. `game.js` only ever talks to the common shape (`rm`/`room` in the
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
