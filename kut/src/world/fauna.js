import * as THREE from 'three';
import { heightAt, PLACES, WORLD } from './Terrain.js';
import { CharacterModel } from '../entities/CharacterModel.js';
import { beastSkin } from './beastSkin.js';
import { MODELS } from '../data/classes.js';

/**
 * Bozkırın canlıları (çevre):
 *  - Gündüz gökte V düzeninde uçan kuş sürüleri ve oyuncunun üstünde süzülen bir kartal (ara sıra çığlık atar).
 *    Hepsi tek InstancedMesh, kanat çırpması köşe gölgelendiricisinde (işlemciye yük yok).
 *  - Gece çayırda yanıp sönen ateş böcekleri (tek Points çizimi).
 *  - Çayırlarda otlayan, yaklaşınca kaçan Umay'ın kutsal ak geyikleri (iskeletli model, uzakta durur).
 */
const FLOCKS = 3, PER = 7, BIRDS = FLOCKS * PER;
const FLIES = 90;

function birdGeometry() {
  // gövde + iki kanat (kanat uçları |x| ile çırpılır)
  const p = [
    0, 0, 0.35, 0.06, 0, -0.25, -0.06, 0, -0.25, // gövde
    0.05, 0, 0.12, 0.75, 0.05, -0.05, 0.05, 0, -0.14, // sağ kanat
    -0.05, 0, 0.12, -0.05, 0, -0.14, -0.75, 0.05, -0.05, // sol kanat
    0.04, 0, -0.2, 0, 0, -0.45, -0.04, 0, -0.2, // kuyruk
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

export class Fauna {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.uTime = { value: 0 };
    this.buildBirds();
    this.buildFlies();
    this.buildDeer();
    this.cryT = 20;
  }

  // ------------------------------------------------------------ kuşlar
  buildBirds() {
    const mat = new THREE.MeshBasicMaterial({ color: 0x2b2420, side: THREE.DoubleSide, fog: true });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = this.uTime;
      s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = float(gl_InstanceID) * 1.7;
        float sp = gl_InstanceID == ${BIRDS} ? 2.2 : 11.0; // kartal ağır ağır çırpar
        float fl = sin(uTime * sp + ph);
        if (gl_InstanceID == ${BIRDS}) fl = fl * smoothstep(0.55, 1.0, sin(uTime * 0.35)); // kartal çoğunlukla süzülür
        transformed.y += abs(transformed.x) * fl * 0.9;`);
    };
    mat.customProgramCacheKey = () => 'kut-bird';
    this.birds = new THREE.InstancedMesh(birdGeometry(), mat, BIRDS + 1);
    this.birds.frustumCulled = false;
    this.birds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.game.scene.add(this.birds);
    this.flocks = Array.from({ length: FLOCKS }, (_, i) => this.newFlock(i, true));
    this.dummy = new THREE.Object3D();
  }

  newFlock(i, initial) {
    const P = this.game.player.pos, a = Math.random() * Math.PI * 2;
    const dir = a + Math.PI + (Math.random() - 0.5) * 1.2; // oyuncunun yakınından geçecek yön
    const start = initial ? 40 + Math.random() * 120 : 170;
    return {
      x: P.x + Math.cos(a) * start, z: P.z + Math.sin(a) * start,
      dx: Math.cos(dir), dz: Math.sin(dir),
      h: 32 + Math.random() * 22, speed: 9 + Math.random() * 4, life: 0, i,
    };
  }

  updateBirds(dt, show) {
    const P = this.game.player.pos, d = this.dummy, B = this.birds;
    B.visible = show > 0.01;
    if (!B.visible) return;
    for (const f of this.flocks) {
      f.x += f.dx * f.speed * dt; f.z += f.dz * f.speed * dt; f.life += dt;
      if (f.life > 12 && Math.hypot(f.x - P.x, f.z - P.z) > 190) Object.assign(f, this.newFlock(f.i, false));
      const yaw = Math.atan2(f.dx, f.dz);
      for (let k = 0; k < PER; k++) {
        const row = Math.ceil(k / 2), side = k === 0 ? 0 : k % 2 ? 1 : -1;
        const ox = side * row * 1.6, oz = -row * 1.3;
        const wob = Math.sin(this.t * 1.3 + k * 2.1 + f.i) * 0.25;
        d.position.set(f.x + Math.cos(yaw) * ox + Math.sin(yaw) * oz, f.h + wob + Math.sin(this.t * 0.4 + f.i) * 2, f.z - Math.sin(yaw) * ox + Math.cos(yaw) * oz);
        d.rotation.set(0, yaw, 0);
        d.scale.setScalar(show);
        d.updateMatrix();
        B.setMatrixAt(f.i * PER + k, d.matrix);
      }
    }
    // Kartal: oyuncunun üstünde geniş daireler çizer, dönüşe yatar
    const ea = this.t * 0.16, R = 26;
    d.position.set(P.x + Math.cos(ea) * R, heightAt(P.x, P.z) + 30 + Math.sin(this.t * 0.2) * 4, P.z + Math.sin(ea) * R);
    d.rotation.set(0, Math.atan2(-Math.sin(ea), Math.cos(ea)), 0.35);
    d.scale.setScalar(2.6 * show);
    d.updateMatrix();
    B.setMatrixAt(BIRDS, d.matrix);
    B.instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------------------ ateş böcekleri
  buildFlies() {
    const pos = new Float32Array(FLIES * 3), ph = new Float32Array(FLIES);
    this.flyBase = new Float32Array(FLIES * 3);
    for (let i = 0; i < FLIES; i++) {
      this.flyBase[i * 3] = Math.random() * 40; this.flyBase[i * 3 + 1] = Math.random(); this.flyBase[i * 3 + 2] = Math.random() * 40;
      ph[i] = Math.random() * 6.28;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
    this.flyMat = new THREE.ShaderMaterial({
      uniforms: { uTime: this.uTime, uShow: { value: 0 }, uScale: { value: 300 } },
      vertexShader: `attribute float phase; uniform float uTime; uniform float uScale; varying float vA;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          vA = pow(max(0.0, sin(uTime * 1.6 + phase * 3.0)), 3.0); gl_PointSize = clamp(uScale * (0.10 + 0.2 * vA) / -mv.z, 2.0, 22.0); }`,
      fragmentShader: `uniform float uShow; varying float vA;
        void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = (a * a * .55 + a * a * a * a) * (0.12 + 1.1 * vA) * uShow;
          gl_FragColor = vec4(mix(vec3(.5, .95, .06), vec3(.95, 1.2, .3), vA * smoothstep(.28, .0, d)) * (.5 + .9 * vA), a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.flies = new THREE.Points(g, this.flyMat);
    this.flies.frustumCulled = false;
    this.game.scene.add(this.flies);
  }

  updateFlies(show) {
    this.flies.visible = show > 0.01;
    this.flyMat.uniforms.uShow.value = show;
    if (!this.flies.visible) return;
    this.flyMat.uniforms.uScale.value = this.game.renderer.r.domElement.height * 0.9;
    const P = this.game.player.pos, b = this.flyBase, p = this.flies.geometry.attributes.position, t = this.t;
    for (let i = 0; i < FLIES; i++) {
      const bx = b[i * 3] + Math.sin(t * 0.4 + i) * 1.2, bz = b[i * 3 + 2] + Math.cos(t * 0.33 + i * 1.7) * 1.2;
      const x = P.x + ((((bx - P.x) % 40) + 60) % 40) - 20, z = P.z + ((((bz - P.z) % 40) + 60) % 40) - 20;
      p.setXYZ(i, x, heightAt(x, z) + 0.4 + b[i * 3 + 1] * 1.8 + Math.sin(t * 0.9 + i) * 0.25, z);
    }
    p.needsUpdate = true;
  }

  // ------------------------------------------------------------ geyikler
  buildDeer() {
    const w = this.game.world;
    const spots = [[PLACES.hills.x - 14, PLACES.hills.z + 22], [PLACES.lake.x - 34, PLACES.lake.z - 22], [-60, 80], [52, 64], [-40, -60]];
    this.deer = [];
    for (const [x0, z0] of spots) {
      let x = x0, z = z0;
      for (let k = 0; k < 20 && !(w.canWalk(x, z) && w.isClear(x, z, 1.5) && heightAt(x, z) > WORLD.water + 0.5); k++) { x = x0 + (Math.random() - 0.5) * 20; z = z0 + (Math.random() - 0.5) * 20; }
      const root = new THREE.Group();
      root.position.set(x, heightAt(x, z), z);
      root.visible = false;
      this.game.scene.add(root);
      const D = { root, pos: root.position, home: new THREE.Vector3(x, 0, z), facing: Math.random() * 6.28, state: 'graze', t: Math.random() * 5, cm: null, spd: 0 };
      this.deer.push(D);
    }
    this.deerLoaded = false;
  }

  loadDeer() {
    this.deerLoaded = true;
    const def = { model: { ...MODELS.deer, scale: 0.734 } };
    for (const D of this.deer) {
      CharacterModel.create(def, undefined, 1).then((cm) => {
        // Umay'ın kutsal ak geyikleri: serbest dolaşırlar, eyersiz ve koşumsuz
        beastSkin(cm, 'deer'); cm.model.traverse((o) => { if (/^Kut(Kosum|Ortu)$/.test(o.material?.name)) o.visible = false; });
        D.cm = cm; D.root.add(cm.root); cm.play('idle', 0);
      }).catch((err) => console.warn('Geyik modeli yüklenemedi:', err));
    }
  }

  updateDeer(dt) {
    const g = this.game, P = g.player, w = g.world;
    for (const D of this.deer) {
      const d2 = (D.pos.x - P.pos.x) ** 2 + (D.pos.z - P.pos.z) ** 2;
      if (!this.deerLoaded && d2 < 90 * 90) this.loadDeer();
      D.root.visible = d2 < 85 * 85 && !!D.cm;
      if (!D.root.visible) continue;
      D.t -= dt;
      const near = d2 < 14 * 14 && !P.stealthed && !P.dead;
      if (near && D.state !== 'flee') { D.state = 'flee'; D.t = 4 + Math.random() * 2; }
      let speed = 0, role = 'idle';
      if (D.state === 'flee') {
        const away = Math.atan2(D.pos.x - P.pos.x, D.pos.z - P.pos.z);
        D.facing += Math.atan2(Math.sin(away - D.facing), Math.cos(away - D.facing)) * Math.min(1, dt * 5);
        speed = 9; role = 'sprint';
        if (D.t <= 0 && !near) { D.state = 'graze'; D.t = 3; }
      } else if (D.state === 'walk') {
        speed = 1.3; role = 'walk';
        if (D.t <= 0) { D.state = 'graze'; D.t = 4 + Math.random() * 6; }
      } else if (D.t <= 0) { // otlarken arada bir birkaç adım gezinir, yuvasından uzaklaşmaz
        const back = Math.hypot(D.pos.x - D.home.x, D.pos.z - D.home.z) > 18;
        D.facing = back ? Math.atan2(D.home.x - D.pos.x, D.home.z - D.pos.z) : D.facing + (Math.random() - 0.5) * 2;
        D.state = 'walk'; D.t = 2 + Math.random() * 3;
      }
      if (speed) {
        const ox = D.pos.x, oz = D.pos.z;
        w.move(D.pos, Math.sin(D.facing) * speed * dt, Math.cos(D.facing) * speed * dt, 0.7);
        if (Math.hypot(D.pos.x - ox, D.pos.z - oz) < speed * dt * 0.3) D.facing += 1.2; // takılınca yön değiştir
      }
      D.pos.y = heightAt(D.pos.x, D.pos.z);
      D.root.rotation.y = D.facing;
      D.cm.play(role, 0.25);
      if (d2 < 60 * 60 || (D.skip = (D.skip || 0) + 1) % 4 === 0) D.cm.update(d2 < 60 * 60 ? dt : dt * 4);
    }
  }

  update(dt) {
    const g = this.game, W = g.world;
    this.t += dt;
    this.uTime.value = this.t;
    const day = W.daylight ?? 1, rain = W.storm > 0.32;
    this.dayShow = THREE.MathUtils.damp(this.dayShow ?? 1, day > 0.35 && !rain ? 1 : 0, 0.8, dt);
    this.nightShow = THREE.MathUtils.damp(this.nightShow ?? 0, day < 0.3 && !rain ? 1 : 0, 0.8, dt);
    this.updateBirds(dt, this.dayShow);
    this.updateFlies(this.nightShow);
    this.updateDeer(dt);
    // Kartal çığlığı: gündüz arada bir, uzaktan
    this.cryT -= dt;
    if (this.cryT <= 0) { this.cryT = 25 + Math.random() * 35; if (this.dayShow > 0.8) g.music?.eagle?.(); }
  }
}
