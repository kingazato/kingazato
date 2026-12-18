# KIT_NOTES: 1923 Cleveland crossing kit (three.js r128, Ricks-Clips cartoon look)

Frozen with shot v6 (`shot_crash_1923_5s_v6.html`). One self-contained HTML file; three.js r128 comes from cdnjs. Output is a vertical 9:16 page. Time is deterministic: `window.__t = seconds`.

## 1. How the HTML file is organised (top to bottom, search for the `// ----` banners)

| Section (banner) | What it is | Touch it? |
|---|---|---|
| helpers | `cv(w,h)` canvas, `tex(c)` CanvasTexture, `rr`, `pick`, `rnd`, seeded RNG | no |
| renderer / scene / light | one low warm sun (`SUN`), cool hemisphere light, haze | no |
| ground, facades, buildings, awnings, lamps, wires, signs, trees, props | the street: `building()`, `facade()`, `lamp()`, `wire()`, `sign()`, `tree()`, `hydrant()` ... | no (kit) |
| **characters: front rig + side rig** | `spec(kind)`, `drawHead`, `drawBody`, `common`, `buildPerson`, `buildSide`, smooth limbs | no (kit) |
| **vehicle kit** | `modelT()`, `carriage()` + `horse()`, `driverSpec()`, `seatDriver()` | no (kit) |
| traffic | random traffic (OFF in this shot; the shot places its own vehicles) | no |
| **SHOT** (`// ===== SHOT:`) | everything that is specific to one shot: cast, timing, camera | **yes, only this part** |
| clouds, depth-of-field/grade pass, loop | post effect (blur, bloom, grade), `window.__draw(t,q)` for frame export | no |

Units: metres. Axes: x = along the cross street (car drives +x), y = up, z = sideways (camera side is +z, i.e. toward the sidewalk). Corner sidewalk is x < -7 and z > -21; cross-street roadway is z in [-33, -21]. Do not put the camera at x < -9.5 (inside the corner building; building outline lines then cut through the frame).

## 2. Functions you will use

**Characters (front rig = a flat painted card that always faces the camera; the camera only ever sees the painted side)**
- `spec(kind)`: random spec for `'man' | 'woman' | 'elder' | 'kid'`. Override fields with `Object.assign(spec('man'), {...})`. Fields: `skin, coat, tie, shirt, hat ('bowler'|'fedora'|'flat'|'boater'|'cloche'|'none'), hair, h (height m), type ('suit'|'coat'|'work'|'dress'), expr, turn (-3..3 head turn), look, stache, glasses`.
- Faces: `EXPR` table in rig (`calm calmBlink worried think shock yell yelp bored grin smirk ...`). Eyes are solid ovals with a catch-light; `turn` slides the features sideways.
- `buildPerson(o)` returns `{root, ...}` (front rig). `buildSide(o)` returns the walking/seated side rig with `pose(cycle)`.
- Smooth limbs (no joint discs): `limbMesh(parent, 'sleeve'|'trouser'|'knick', '#coat', z)` is one painted ribbon; `.userData.set(S,E,H,w0,w1,w2,cap)` bends it through shoulder, elbow, hand. `mittenMesh(parent, skin, scale, z)` is the mitten hand with a thumb. Trousers/knickers are built automatically in `buildPerson` / `buildSide`.
- `sunify(root)` (SHOT section) patches every material of a character with the shared sun: lit side warm, shadow side cool, thin warm rim. Call it on anything you add.

**Vehicles**
- `modelT({color, driver})`, `carriage({driver})` (wagon with `.horse`), each returns `{g, ext:[back,front], driver, fdrv, view(cam), upd(...)}`.
  - `car.upd(distance, t, w, lean)`; `wag.upd(distance, t, w, lean, rear)` (`rear` 0..1 = horse rears).
  - `v.view(camera)` must be called every frame (switches card faces).
  - `car.driver.hand = [x,y]` is the steering hand target (metres in car space); change it per frame to move the driver's hands (see shot: hands up at 1.9 s).
- `driverSpec()`: a seated-driver spec.

**Shot section (the part you edit for a new shot)**
- Camera params at the top of the cast block: `B0` yaw, `F0` vertical FOV, `PIT` pitch (negative = up), `CAM0`, `SHIFT0` (lens shift: moves content down without tilting, so building verticals stay parallel; eased to 0 during the final push-in).
- `atF(xf, d)` world point at frame fraction `xf` (0 left .. 1 right) and horizontal depth `d` m. Use it to place people: `HEROP, KIDP, GAPP`.
- `actor(spec, x, z, faceSwaps, t0, armKeys, opts)` adds a person. Face swaps `[{t, o:{expr, turn}}]`; arm keys `[{t, r:ARM.hang, l:ARM.hang}]`; poses in `ARM` (`hang hold throw up chin`); `chinPose(o)` is the thinking pose; `shock(t0)` is "jump back with arms up". Options `life:true` (breathing, sway), `hopH`, `dx`, `dz`.
- `walker(kind, P, v, phase)` = side-rig walker; stops with `walkS`.
- `shotAt(t)` is the per-frame function: vehicles, shouting faces, people, camera, newspaper, depth-of-field focus. Everything is a pure function of `t`.
- Debug overrides without editing: `window.__P = {B0, F0, PIT, cx, cy, cz, H:[xf,d], K:[xf,d], G:[xf,d], sh, cl, wl}` before load; `window.__cam = {p:[x,y,z], l:[x,y,z], f}` free camera; `window.__K` exposes `drawHead, driverSpec, spec, buildPerson, buildSide, modelT, carriage, limbMesh, mittenMesh`.

## 3. How to make a new shot (recipe)
1. Copy the HTML. Keep everything outside the `SHOT` section unchanged.
2. Set `SHOT_LEN` and the camera block (`B0, F0, PIT, CAM0, SHIFT0`, `dolly()`/`camAt()` for the move). Keep the camera at x >= -9.4.
3. Place people with `atF(xf, depth)`: close actors 3.5-4.5 m (feet land near the bottom 8-10% with `PIT -3`, `SHIFT0 .3`), crossing action 8-9 m, bystanders 20-30 m.
4. Create actors with `actor(...)`, vehicles with `modelT/carriage`, drive them from `shotAt(t)`. Never use random calls after the vehicles are created (it changes who stands where).
5. Test stills: open the file with `?`-less URL and set `window.__t = 2.4` in the console, or screenshot with a headless browser; export frames with `window.__draw(t, quality)` (returns a JPEG data URL) at 30 fps, then `ffmpeg -framerate 30 -i f%04d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p out.mp4`.
6. Rules that must hold: one HTML file, three.js r128 from cdnjs, characters never spin (billboards), the camera only sees painted sides, no random traffic.

## 4. Known compromises (frozen on purpose)
- Crossing is at about 8.8 m (not 6 m): at 6 m the car alone would fill ~70% of the width and hide the driver behind the hero; 8.8 m keeps hero, car + driver, rearing horse and boy all visible.
- The bakery wagon is partly behind the boy; the horse and the front of the wagon stay visible.
- Faces have no pupils; head turn is a feature slide, not a 3D turn.
- The wooden crate in the lower-right corner is a camera-glued foreground blur on purpose.
- Camera height starts at 1.25 m and rises to about 1.55 m in the final push-in.
