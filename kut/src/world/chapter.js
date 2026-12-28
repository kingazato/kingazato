import * as THREE from 'three';
import { heightAt, PLACES } from './Terrain.js';
import { sealStone, ashGate, mistTombs, emeraldCourt } from './monuments.js';
import { Enemy } from '../entities/Enemy.js';

/**
 * V23 · Bölüm II: Üç Damga taşları, Kül Kapısı, Sis Mezarlığı ve Zümrüt Avlu yapıları
 * (src/world/monuments.js) ve görevlere göre düşman dalgaları.
 */
export class Chapter {
  constructor(e) {
    ((this.g = e), (this.stones = []));
  }
  clearPoint(e, t, n) {
    for (let r = 0; r < 100; r++) {
      let i = r * 2.4,
        a = 0.54 * Math.sqrt(r),
        o = e + a * Math.cos(i),
        s = t + a * Math.sin(i);
      if (this.g.world.isClear(o, s, n) && this.g.world.canWalk(o, s)) return { x: o, z: s, r: 3 };
    }
    return { x: e, z: t, r: 3 };
  }
  /** Yapılar src/world/monuments.js'te; burada görev taşlarının ışıyan simgesi ve kapı perdesi kurulur. */
  build() { this.step(Infinity); }
  /** Kurulumu en çok `ms` kadar sürdürür; bitince true. (Tek seferde kurmak telefonda birkaç saniyelik donma olurdu.) */
  step(ms) {
    if (this.block) return true;
    const t0 = performance.now(), S = this.g.scene.children; this.work ??= this.parts();
    for (;;) {
      const n0 = S.length, r = this.work.next();
      for (const o of S.slice(n0)) this.g.descent?.realm.hideLate(o); // yeraltındayken kurulursa oraya sızmasın
      if (r.done) { this.work = null; return true; }
      if (performance.now() - t0 >= ms) return false;
    }
  }
  *parts() {
    const g = this.g, w = g.world, { x, z } = PLACES.gate, c = heightAt(x, z);
    this.sites = []; const from = w.colliders.length;
    for (const [n, [sx, sz]] of [[-55, 78], [-79, 84], [-64, 99]].entries()) {
      const r = this.clearPoint(sx, sz, 1.7), y = heightAt(r.x, r.z), rune = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xffaa43 });
      this.sites.push({ x: r.x, z: r.z, list: [yield* sealStone(g.scene, r.x, r.z, n)] });
      for (let e = -1; e <= 1; e++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.095, e ? 0.73 : 1.65, 0.1), mat); t.position.set(e * 0.24, e ? 0.17 : 0, 0); t.rotation.z = -e * 0.81; rune.add(t); }
      rune.position.set(r.x, y + 5.0, r.z); g.scene.add(rune); w.addCollider(r.x, r.z, 0.98);
      this.stones.push({ ...r, rune, mat });
    }
    const gate = yield* ashGate(w), tomb = yield* mistTombs(w), court = yield* emeraldCourt(w);
    this.mist = tomb.mist;
    this.sites.push({ ...PLACES.gate, list: [gate.G, gate.P] }, { ...PLACES.tomb, list: [tomb.G, tomb.P, tomb.mist] }, { ...PLACES.court, list: [court.G, court.P] });
    for (const t of [-1, 1]) {
      w.addCollider(x + t * 6, z, 1.95); w.addCamBox(x + t * 6 - 1.9, x + t * 6 + 1.9, c - 1, c + 11, z - 1.8, z + 1.8);
      for (let n = 0; n < 8; n++) { const r = n * 0.31 + 0.25; w.addCollider(x + t * 17 * Math.sin(r), z + 17 * Math.cos(r), 1.04); }
    }
    for (const t of [PLACES.tomb, PLACES.court]) for (let r = 0; r < 14; r++) { const i = ((r + 0.5) * Math.PI) / 7; w.addCollider(t.x + Math.sin(i) * 17, t.z + Math.cos(i) * 17, 1.01); }
    w.stampShade?.(w.colliders.slice(from)); // V56: anıtların dibi de koyulaşır
    const l = (this.arch = new THREE.Group()); l.position.set(x, c + 5, z);
    for (let e = 0; e < 3; e++) { const t = new THREE.Mesh(new THREE.TorusGeometry(4.68 - e * 0.36, e ? 0.05 : 0.11, 6, 56), new THREE.MeshBasicMaterial({ color: e === 1 ? 0xffd68c : 0xff5325 })); t.rotation.y = e * 0.22; l.add(t); }
    let u = new THREE.Mesh(
      new THREE.CircleGeometry(4.6, 48),
      new THREE.ShaderMaterial({
        transparent: !0,
        depthWrite: !1,
        side: 2,
        uniforms: { time: { value: 0 } },
        vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float time;
     void main(){float r=length(v);float a=atan(v.y,v.x);
       float wave=sin(17.*r-2.*time+3.*sin(4.*a+5.*r+time));
       float k=pow(r,4.)*(.65+.35*wave);
       gl_FragColor=vec4(mix(vec3(.085,.018,.1),vec3(1.,.31,.035),k),.94-.24*r);}
     `,
      }),
    );
    ((this.veil = u), l.add(u), g.scene.add(l));
    this.block = gate.G;
  }
  goal(e) {
    return e.target === `seal` ? this.stones[this.g.quests.state.q4.progress] : this.g.finale?.goal(e) || this.g.sons?.goal(e) || this.g.story?.goal(e) || null;
  }
  sync() {
    this.g.finale?.sync();
    let e = this.g,
      t = e.quests.state;
    if (t.q3.status === `done`) {
      (this.block || this.build(),
        this.stones.forEach((e, n) =>
          e.mat.color.setHex(n < t.q4.progress ? 5439470 : n === t.q4.progress ? 0xffbb45 : 7366263),
        ),
        (this.waves ??= new Set()));
      for (let [n, r, i] of [
        [`q6`, `golge`, PLACES.tomb],
        [`q7`, `gulyabani`, PLACES.tomb],
        [`q8`, `engerek`, PLACES.court],
        [`q9`, `sahmeran`, PLACES.court],
      ]) {
        if (t[n].status !== `active` || this.waves.has(n)) continue;
        this.waves.add(n);
        let a =
          n === `q7` || n === `q9`
            ? [[0, 0]]
            : [
                [-9, -5],
                [9, -4],
                [0, 10],
              ];
        for (let [o, s] of a.slice(t[n].progress)) {
          let t = this.clearPoint(i.x + o, i.z + s, 2);
          t = e.safeSpot(t.x, t.z, n === `q7` || n === `q9` ? 24 : 18, 2); // görev bölgede alındıysa yanı başında belirmesin
          e.enemies.push(new Enemy(e, r, t.x, t.z));
        }
      }
      if (t.q5.status === `active` && !this.spawned) {
        this.spawned = !0;
        for (let [n, r] of [
          [-96, 108],
          [-114, 112],
          [-105, 128],
        ].slice(t.q5.progress)) {
          let t = e.safeSpot(...Object.values(this.clearPoint(n, r, 1.25)).slice(0, 2), 18),
            i = new Enemy(e, n === -105 ? `kirici` : `kor`, t.x, t.z);
          e.enemies.push(i);
        }
      }
    }
  }
  update(e) {
    if (!this.block) return;
    let t = this.g,
      n = t.player,
      r = t.quests.state,
      i = Math.hypot(n.pos.x + 85, n.pos.z - 100) < 135;
    for (const s of this.sites) {
      const d = Math.hypot(n.pos.x - s.x, n.pos.z - s.z), on = d < 150;
      for (const o of s.list) { o.visible = on && (o !== this.mist || (d < 70 && t.quality !== 'low')); if (on && d < 90) { o.flames?.tick(t.time); o.tick?.(t.time); } }
    }
    this.arch.visible = i && r.q4.status === `done`;
    for (let t of this.stones) ((t.rune.visible = i), i && (t.rune.rotation.y += e * 1.6));
    if (
      i &&
      ((this.veil.material.uniforms.time.value = t.time),
      (this.veil.visible = r.q5.status !== `done`),
      (this.arch.children[1].rotation.y = Math.sin(t.time * 0.73) * 0.6),
      r.q4.status === `active` && !n.dead)
    ) {
      let e = this.stones[r.q4.progress];
      e &&
        Math.hypot(n.pos.x - e.x, n.pos.z - e.z) < 3.6 &&
        (t.particles.shockwave(n.pos.clone(), 5, `#6afcff`),
        t.quests.onKill(`seal`),
        this.sync(),
        t.save(),
        r.q4.progress < 3 && t.raven.guide(this.stones[r.q4.progress]));
    }
  }
}
