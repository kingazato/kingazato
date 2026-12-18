import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildTerrain, heightAt, slopeAt, WORLD, PLACES } from './Terrain.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { fbm, mulberry32 } from '../util/noise.js';
import * as M from './models.js';
import { makeGroundTextures, makeHeightTexture } from './textures.js';
import { wind, addWind } from './wind.js';

const CELL = 16;

export class World {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.colliders = [];
    this.grid = new Map();
    this.rng = mulberry32(20261218);
    this.fires = [];
    // Öğleden sonra güneşi: güneybatıdan, alçak açı (uzun gölgeler)
    const el = THREE.MathUtils.degToRad(27), az = THREE.MathUtils.degToRad(-40);
    this.sunDir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));

    this.buildSky();
    this.buildLights();
    this.terrain = buildTerrain(makeGroundTextures(renderer ? renderer.capabilities.getMaxAnisotropy() : 4));
    scene.add(this.terrain);
    this.buildWater();
    this.buildCamp();
    this.buildLair();
    this.buildLandmarks();
    this.buildTrees();
    this.buildRocks();
    this.buildGrass();
    this.buildPollen();
  }

  // ---------------------------------------------------------------- çarpışma
  addCollider(x, z, r) {
    const c = { x, z, r };
    this.colliders.push(c);
    const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    if (!this.grid.has(k)) this.grid.set(k, []);
    this.grid.get(k).push(c);
  }
  *near(x, z) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const list = this.grid.get(`${cx + i},${cz + j}`);
      if (list) yield* list;
    }
  }
  isClear(x, z, r) {
    for (const c of this.near(x, z)) if (Math.hypot(x - c.x, z - c.z) < c.r + r) return false;
    return true;
  }
  canWalk(x, z) {
    return Math.hypot(x, z) < WORLD.radius && heightAt(x, z) > WORLD.water - 0.45;
  }
  resolve(pos, radius) {
    for (const c of this.near(pos.x, pos.z)) {
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const rr = c.r + radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-8) {
        const d = Math.sqrt(d2);
        pos.x += (dx / d) * (rr - d);
        pos.z += (dz / d) * (rr - d);
      }
    }
  }
  /** Engel ve su kontrolüyle hareket ettirir; kayarak ilerlemeye izin verir. */
  move(pos, dx, dz, radius) {
    const nx = pos.x + dx, nz = pos.z + dz;
    if (this.canWalk(nx, nz)) { pos.x = nx; pos.z = nz; }
    else if (this.canWalk(nx, pos.z)) pos.x = nx;
    else if (this.canWalk(pos.x, nz)) pos.z = nz;
    this.resolve(pos, radius);
    pos.y = heightAt(pos.x, pos.z);
  }
  place(obj, x, z, rotY = 0, sink = 0) {
    obj.position.set(x, heightAt(x, z) - sink, z);
    obj.rotation.y = rotY;
    this.scene.add(obj);
    return obj;
  }

  // ------------------------------------------------------------- gökyüzü
  buildSky() {
    const setup = (sky, clouds, scale) => {
      sky.scale.setScalar(950);
      // Gökyüzü parlaklığını ölçeklenebilir yap (aksi hâlde ekran beyaza patlar)
      sky.material.uniforms.uSkyScale = { value: scale };
      sky.material.fragmentShader = 'uniform float uSkyScale;\n' + sky.material.fragmentShader
        .replace('gl_FragColor = vec4( texColor, 1.0 );', 'gl_FragColor = vec4( texColor * uSkyScale, 1.0 );');
      const u = sky.material.uniforms;
      u.turbidity.value = 3.2;
      u.rayleigh.value = 1.25;
      u.mieCoefficient.value = 0.0045;
      u.mieDirectionalG.value = 0.8;
      u.sunPosition.value.copy(this.sunDir);
      if (u.cloudCoverage) {
        u.cloudCoverage.value = clouds ? 0.42 : 0;
        u.cloudDensity.value = 0.55;
        u.cloudScale.value = 0.00025;
        u.cloudSpeed.value = 0.00004;
      }
      return sky;
    };
    this.sky = setup(new Sky(), true, 0.32);
    this.scene.add(this.sky);

    // Gökyüzünden çevre ışığı (metal ve su yansımaları için)
    if (this.renderer) {
      const pm = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();
      envScene.add(setup(new Sky(), false, 0.32));
      this.scene.environment = pm.fromScene(envScene, 0.02, 1, 2000).texture;
      this.scene.environmentIntensity = 0.42;
      pm.dispose();
    }
    this.scene.fog = new THREE.Fog('#b8c8d4', 60, 360);
  }

  buildLights() {
    this.hemi = new THREE.HemisphereLight('#d6e6ff', '#8c7a52', 0.35);
    this.scene.add(this.hemi);
    const sun = new THREE.DirectionalLight('#ffe1b8', 3.8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 300;
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 3;
    this.sun = sun;
    this.scene.add(sun, sun.target);
  }

  buildWater() {
    const geo = new THREE.PlaneGeometry(WORLD.size, WORLD.size, 1, 1);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, roughness: 0.06, metalness: 0, envMapIntensity: 1.3 });
    const uni = { uTime: wind.uTime, uHeight: { value: makeHeightTexture() }, uSize: { value: WORLD.size }, uWater: { value: WORLD.water } };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
      );
      sh.fragmentShader = `uniform float uTime; uniform sampler2D uHeight; uniform float uSize; uniform float uWater; varying vec3 vWPos;\n` + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          float th = texture2D(uHeight, vWPos.xz / uSize + 0.5).r * 20.0 - 10.0;
          float depth = max(uWater - th, 0.0);
          vec3 shallow = vec3(0.16, 0.48, 0.47);
          vec3 deep = vec3(0.015, 0.09, 0.17);
          diffuseColor.rgb = mix(shallow, deep, smoothstep(0.0, 4.5, depth));
          float edge = 0.28 + 0.12 * sin(uTime * 1.6 + vWPos.x * 0.35 + vWPos.z * 0.2);
          float foam = 1.0 - smoothstep(0.0, edge, depth);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.95), foam * 0.85);
          diffuseColor.a = max(mix(0.6, 0.94, smoothstep(0.0, 2.0, depth)), foam);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec2 wp = vWPos.xz;
          float t = uTime;
          vec3 wn = normalize(vec3(
            sin(wp.x * 0.55 + t * 1.2) * 0.06 + sin(wp.x * 1.9 - wp.y * 1.3 + t * 2.2) * 0.04 + sin(wp.x * 4.1 + wp.y * 3.3 + t * 3.7) * 0.02,
            1.0,
            cos(wp.y * 0.65 + t * 1.05) * 0.06 + cos(wp.x * 2.4 + wp.y * 1.6 - t * 1.8) * 0.04 + cos(wp.y * 4.7 - t * 3.1) * 0.02));
          normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);`);
    };
    this.water = new THREE.Mesh(geo, m);
    this.water.position.y = WORLD.water;
    this.water.receiveShadow = true;
    this.scene.add(this.water);
  }

  // ----------------------------------------------------------------- oba
  buildCamp() {
    const angles = [0.45, 1.65, 2.75, 3.95, 5.15];
    for (const a of angles) {
      const x = Math.sin(a) * 17, z = Math.cos(a) * 17;
      this.place(M.makeYurt(), x, z, Math.atan2(-x, -z), 0.1);
      this.addCollider(x, z, 3.4);
    }
    const fire = M.makeCampfire();
    this.place(fire.group, 0, 0);
    this.fires.push(fire);
    this.addCollider(0, 0, 1.0);
    this.firePos = new THREE.Vector3(0, heightAt(0, 0), 0);

    for (let i = 0; i < 3; i++) { // ateş başındaki kütükler
      const a = i * 2.1 + 0.6;
      const log = M.at(M.cyl(0.25, 0.25, 1.8, M.mat('#5a3e28'), 7), 0, 0.25, 0, 0, 0, Math.PI / 2);
      const g = new THREE.Group();
      g.add(log);
      this.place(g, Math.sin(a) * 3.2, Math.cos(a) * 3.2, a + Math.PI / 2);
    }
    this.place(M.makeTug(), -4, -3.5);
    this.addCollider(-4, -3.5, 0.3);
    this.place(M.makeWishTree(), -9.5, 7.5, 0.4);
    this.addCollider(-9.5, 7.5, 0.8);

    const horses = [[25, 4, '#6b4226', -1.3], [26.5, 7.5, '#d8cbb0', -1.5], [25.5, 11, '#2a211b', -1.2]];
    for (const [x, z, col, r] of horses) {
      this.place(M.makeHorse(col), x, z, r);
      this.addCollider(x, z, 1.1);
    }
    const post = new THREE.Group(); // at bağlama direği
    post.add(M.at(M.cyl(0.08, 0.08, 1.4, M.mat('#5a3e28'), 5), 0, 0.7, -4));
    post.add(M.at(M.cyl(0.08, 0.08, 1.4, M.mat('#5a3e28'), 5), 0, 0.7, 4));
    post.add(M.at(M.cyl(0.06, 0.06, 8.2, M.mat('#5a3e28'), 5), 0, 1.3, 0, Math.PI / 2));
    this.place(post, 23, 7.5);
  }

  // ------------------------------------------------------------ Tepegöz ini
  buildLair() {
    const L = PLACES.lair;
    const toCamp = Math.atan2(PLACES.camp.x - L.x, PLACES.camp.z - L.z);
    const dark = [M.rockMat('#4d4842'), M.rockMat('#3e3a35'), M.rockMat('#5a544c')];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = toCamp + 0.55 + (i / (n - 1)) * (Math.PI * 2 - 1.1);
      const r = 23 + (this.rng() - 0.5) * 3;
      const x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r;
      const s = 2.6 + this.rng() * 2.4;
      const rock = M.ico(1, dark[i % 3]);
      rock.scale.set(s * (0.8 + this.rng() * 0.5), s * (1.1 + this.rng() * 0.8), s * (0.8 + this.rng() * 0.5));
      rock.rotation.set(this.rng(), this.rng() * 6, this.rng());
      this.place(rock, x, z, rock.rotation.y, 0.8);
      this.addCollider(x, z, s * 0.85);
    }
    // Mağara ağzı (obanın karşı tarafında)
    const back = toCamp + Math.PI;
    const cx = L.x + Math.sin(back) * 16, cz = L.z + Math.cos(back) * 16;
    const cave = new THREE.Group();
    const r1 = M.at(M.ico(1, dark[0]), -3.2, 3, 0); r1.scale.set(2, 4, 2.4);
    const r2 = M.at(M.ico(1, dark[1]), 3.2, 3, 0); r2.scale.set(2, 4.2, 2.4);
    const top = M.at(M.ico(1, dark[2]), 0, 6.6, 0); top.scale.set(5.2, 1.8, 2.6);
    const hole = M.at(new THREE.Mesh(new THREE.CircleGeometry(2.6, 10), M.glow('#070505')), 0, 2.4, 0.9);
    hole.scale.y = 1.25;
    cave.add(r1, r2, top, hole);
    this.place(cave, cx, cz, toCamp, 0.5);
    this.addCollider(cx + Math.sin(back) * 1.5, cz + Math.cos(back) * 1.5, 4.5);

    for (let i = 0; i < 22; i++) {
      const a = this.rng() * Math.PI * 2, r = 3 + this.rng() * 16;
      const o = i % 4 === 0 ? M.makeSkull() : M.makeBone();
      this.place(o, L.x + Math.sin(a) * r, L.z + Math.cos(a) * r, this.rng() * 6);
    }
    for (let i = 0; i < 5; i++) { // kuru ağaçlar
      const a = toCamp + 0.8 + i * 1.1, r = 28 + this.rng() * 6;
      const t = new THREE.Group();
      t.add(M.at(M.cyl(0.15, 0.32, 4.5, M.mat('#3a2e24'), 5), 0, 2.2, 0, 0.12, 0, 0.1));
      t.add(M.at(M.cyl(0.07, 0.12, 2.0, M.mat('#3a2e24'), 4), 0.6, 3.6, 0, 0, 0, -0.9));
      t.add(M.at(M.cyl(0.07, 0.12, 1.6, M.mat('#3a2e24'), 4), -0.5, 3.9, 0.2, 0, 0, 0.8));
      const x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r;
      this.place(t, x, z, this.rng() * 6);
      this.addCollider(x, z, 0.4);
    }
    const light = new THREE.PointLight('#ff5a2a', 70, 45, 1.3);
    light.position.set(L.x, heightAt(L.x, L.z) + 5, L.z);
    this.scene.add(light);
    this.lairLight = light;
  }

  // ------------------------------------------------------ simge yapılar
  buildLandmarks() {
    const B = PLACES.balbal;
    for (let i = 0; i < 9; i++) { // balbal dizisi, doğuya bakar
      const x = B.x - 4 + this.rng() * 0.6, z = B.z - 10 + i * 2.4;
      this.place(M.makeBalbal(this.rng), x, z, Math.PI / 2, 0.15);
      this.addCollider(x, z, 0.45);
    }
    const kurgan = new THREE.Mesh(new THREE.SphereGeometry(7, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.mat('#8f9a4c'));
    kurgan.scale.y = 0.38;
    kurgan.receiveShadow = true;
    kurgan.castShadow = true;
    this.place(kurgan, B.x - 14, B.z, 0, 0.5);
    this.addCollider(B.x - 14, B.z, 6.2);

    // Tepelerin doruklarına obalar (taş yığınları)
    const picks = [];
    for (let i = 0; i < 500; i++) {
      const x = (this.rng() * 2 - 1) * 170, z = (this.rng() * 2 - 1) * 170;
      if (Math.hypot(x, z) > 175 || Math.hypot(x, z) < 50) continue;
      picks.push({ x, z, h: heightAt(x, z) });
    }
    picks.sort((a, b) => b.h - a.h);
    this.ovoos = [];
    for (const p of picks) {
      if (this.ovoos.length >= 5) break;
      if (this.ovoos.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 70)) continue;
      if (slopeAt(p.x, p.z) > 0.6) continue;
      this.place(M.makeOvoo(), p.x, p.z, this.rng() * 6, 0.2);
      this.addCollider(p.x, p.z, 1.6);
      this.ovoos.push(p);
    }
  }

  avoid(x, z, margin = 0) {
    for (const p of [PLACES.camp, PLACES.lair]) if (Math.hypot(x - p.x, z - p.z) < p.r + 12 + margin) return true;
    return false;
  }

  // ----------------------------------------------------------- ağaçlar
  buildTrees() {
    const trunk = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6);
    trunk.translate(0, 1.1, 0);
    const c1 = new THREE.ConeGeometry(1.6, 2.6, 7); c1.translate(0, 2.9, 0);
    const c2 = new THREE.ConeGeometry(1.25, 2.2, 7); c2.translate(0, 4.0, 0);
    const c3 = new THREE.ConeGeometry(0.85, 1.7, 7); c3.translate(0, 5.0, 0);
    const pineCanopy = mergeGeometries([c1, c2, c3]);
    const bTrunk = new THREE.CylinderGeometry(0.12, 0.18, 3.4, 6);
    bTrunk.translate(0, 1.7, 0);
    const b1 = new THREE.IcosahedronGeometry(1.4, 1); b1.translate(0, 3.7, 0);
    const b2 = new THREE.IcosahedronGeometry(1.0, 1); b2.translate(0.7, 4.4, 0.2);
    const b3 = new THREE.IcosahedronGeometry(1.1, 1); b3.translate(-0.6, 4.1, -0.4);
    const birchCanopy = mergeGeometries([b1, b2, b3]);

    const pines = [], birches = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 6000 && pines.length + birches.length < 520; i++) {
      const x = (this.rng() * 2 - 1) * 215, z = (this.rng() * 2 - 1) * 215;
      const d = Math.hypot(x, z);
      if (d > 205 || this.avoid(x, z)) continue;
      const h = heightAt(x, z);
      if (h < WORLD.water + 1.2 || slopeAt(x, z) > 0.7) continue;
      const nearLake = Math.hypot(x - PLACES.lake.x, z - PLACES.lake.z) < 75;
      const dens = fbm(x * 0.012 + 7, z * 0.012 - 3, 3, 41);
      if (dens < (nearLake ? 0.45 : 0.54)) continue;
      if (!this.isClear(x, z, 1.6)) continue;
      const s = 0.8 + this.rng() * 0.8;
      dummy.position.set(x, h - 0.1, z);
      dummy.rotation.set(0, this.rng() * 6.28, 0);
      dummy.scale.set(s, s * (0.9 + this.rng() * 0.3), s);
      dummy.updateMatrix();
      (nearLake || this.rng() < 0.2 ? birches : pines).push(dummy.matrix.clone());
      this.addCollider(x, z, 0.4 * s);
    }
    const make = (geo, material, list, colors) => {
      const im = new THREE.InstancedMesh(geo, material, list.length);
      const c = new THREE.Color();
      list.forEach((m, i) => {
        im.setMatrixAt(i, m);
        if (colors) im.setColorAt(i, c.set(colors[Math.floor(this.rng() * colors.length)]));
      });
      im.castShadow = true;
      im.receiveShadow = true;
      this.scene.add(im);
    };
    make(trunk, M.mat('#4f3826'), pines);
    const pineMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.85 });
    addWind(pineMat, 0.12, 6);
    make(pineCanopy, pineMat, pines, ['#2e5a33', '#36653b', '#29502f', '#3e6f3d', '#447a40']);
    make(bTrunk, M.mat('#e8e4da'), birches);
    const birchMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.85 });
    addWind(birchMat, 0.18, 5);
    make(birchCanopy, birchMat, birches, ['#7fa649', '#8db352', '#9bbb55', '#c9b34a', '#a9c25a']);
  }

  buildRocks() {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const list = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 4000 && list.length < 230; i++) {
      const x = (this.rng() * 2 - 1) * 215, z = (this.rng() * 2 - 1) * 215;
      if (Math.hypot(x, z) > 210 || this.avoid(x, z, -4)) continue;
      const sl = slopeAt(x, z);
      if (this.rng() > 0.25 + sl * 0.8) continue;
      const s = 0.35 + Math.pow(this.rng(), 2) * 2.2;
      if (!this.isClear(x, z, s)) continue;
      dummy.position.set(x, heightAt(x, z) - s * 0.25, z);
      dummy.rotation.set(this.rng() * 3, this.rng() * 6, this.rng() * 3);
      dummy.scale.set(s * (0.8 + this.rng() * 0.6), s * (0.5 + this.rng() * 0.4), s * (0.8 + this.rng() * 0.5));
      dummy.updateMatrix();
      list.push(dummy.matrix.clone());
      if (s > 0.7) this.addCollider(x, z, s * 0.85);
    }
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.95 }), list.length);
    const c = new THREE.Color();
    const cols = ['#8b857a', '#7a746a', '#9a948a', '#6e695f'];
    list.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.set(cols[i % 4])); });
    im.castShadow = true;
    im.receiveShadow = true;
    this.scene.add(im);
  }

  buildGrass() {
    // Çim yaprağı: tabanı koyu, ucu açık; normaller yukarı (zemin gibi aydınlanır)
    const blade = new THREE.BufferGeometry();
    const w = 0.045;
    blade.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w * 0.65, 0.5, 0.04, w * 0.65, 0.5, 0.04, 0, 1, 0.14], 3));
    blade.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    blade.setAttribute('color', new THREE.Float32BufferAttribute([0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 0.95, 0.95, 0.95], 3));
    blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    const N = 75000;
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    addWind(gm, 0.14, 1);
    const grass = new THREE.InstancedMesh(blade, gm, N);
    grass.receiveShadow = true;
    const flower = new THREE.IcosahedronGeometry(0.09, 0);
    flower.translate(0, 0.42, 0);
    const FN = 2200;
    const flowers = new THREE.InstancedMesh(flower, new THREE.MeshStandardMaterial({ roughness: 0.7 }), FN);
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    const ga = new THREE.Color('#7f9a3c'), gb = new THREE.Color('#c2b85e'), gc = new THREE.Color('#5f8a34');
    const fcols = ['#d6332a', '#e8b923', '#e0561f', '#9b59b6', '#f3f0e6', '#d6332a'];
    let n = 0, fn = 0;
    for (let i = 0; i < 40000 && n < N; i++) {
      const cx = (this.rng() * 2 - 1) * 200, cz = (this.rng() * 2 - 1) * 200;
      if (Math.hypot(cx, cz) > 200) continue;
      const ch = heightAt(cx, cz);
      if (ch < WORLD.water + 0.6 || ch > 30 || slopeAt(cx, cz) > 0.6) continue;
      if (Math.hypot(cx, cz) < 8 || Math.hypot(cx - PLACES.lair.x, cz - PLACES.lair.z) < 26) continue;
      const dryness = fbm(cx * 0.012, cz * 0.012, 3, 33);
      const meadow = fbm(cx * 0.04, cz * 0.04, 2, 5);
      const clump = 4 + Math.floor(this.rng() * 8 * (1.2 - dryness));
      for (let k = 0; k < clump && n < N; k++) {
        const x = cx + (this.rng() - 0.5) * 1.4, z = cz + (this.rng() - 0.5) * 1.4;
        const h = heightAt(x, z);
        dummy.position.set(x, h - 0.03, z);
        dummy.rotation.set((this.rng() - 0.5) * 0.5, this.rng() * 6.28, (this.rng() - 0.5) * 0.5);
        const s = 0.32 + this.rng() * 0.42;
        dummy.scale.set(1 + this.rng() * 0.4, s, 1);
        dummy.updateMatrix();
        if (fn < FN && meadow > 0.56 && this.rng() < 0.09) {
          flowers.setMatrixAt(fn, dummy.matrix);
          flowers.setColorAt(fn, c.set(fcols[Math.floor(this.rng() * fcols.length)]));
          fn++;
        } else {
          grass.setMatrixAt(n, dummy.matrix);
          c.copy(gc).lerp(ga, this.rng()).lerp(gb, Math.min(1, dryness * 1.3 - 0.2 + this.rng() * 0.25));
          grass.setColorAt(n, c);
          n++;
        }
      }
    }
    grass.count = n;
    flowers.count = fn;
    this.grass = grass;
    this.grassTotal = n;
    this.scene.add(grass, flowers);
  }

  setGrassDensity(k) {
    this.grass.count = Math.floor(this.grassTotal * k);
  }

  /** Havada süzülen polen/toz zerreleri (oyuncunun çevresinde). */
  buildPollen() {
    const N = 320;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (this.rng() - 0.5) * 60;
      pos[i * 3 + 1] = this.rng() * 12;
      pos[i * 3 + 2] = (this.rng() - 0.5) * 60;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 32, 32);
    const m = new THREE.PointsMaterial({
      color: '#ffe7a6', size: 0.13, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.pollen = new THREE.Points(g, m);
    this.pollen.frustumCulled = false;
    this.pollenBase = pos.slice();
    this.scene.add(this.pollen);
  }

  update(dt, t, focus, camPos) {
    wind.uTime.value = t;
    this.sky.position.copy(camPos);
    if (this.sky.material.uniforms.time) this.sky.material.uniforms.time.value = t;
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 150);
    this.sun.target.position.copy(focus);
    this.sun.target.updateMatrixWorld();
    for (const f of this.fires) {
      f.light.intensity = 34 + Math.sin(t * 13) * 5 + Math.sin(t * 7.3) * 4;
      f.flames.forEach((fl, i) => {
        const k = 1 + Math.sin(t * (9 + i * 3) + i) * 0.15;
        fl.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k));
        fl.rotation.y = t * (1 + i);
      });
    }
    this.lairLight.intensity = 60 + Math.sin(t * 2.1) * 15;
    // Polen: oyuncunun etrafında sarılan, yavaş süzülen noktalar
    const p = this.pollen.geometry.attributes.position, b = this.pollenBase;
    for (let i = 0; i < p.count; i++) {
      const bx = b[i * 3] + Math.sin(t * 0.3 + i) * 1.5 + t * 0.6;
      const bz = b[i * 3 + 2] + Math.cos(t * 0.25 + i * 1.3) * 1.5;
      const x = focus.x + ((((bx - focus.x) % 60) + 90) % 60) - 30;
      const z = focus.z + ((((bz - focus.z) % 60) + 90) % 60) - 30;
      p.setXYZ(i, x, heightAt(x, z) + 0.3 + b[i * 3 + 1] * 0.5 + Math.sin(t * 0.8 + i) * 0.3, z);
    }
    p.needsUpdate = true;
  }
}
