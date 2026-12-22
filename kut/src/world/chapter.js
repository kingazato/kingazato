import * as THREE from 'three';
import { heightAt, PLACES } from './Terrain.js';
import { Forge } from './forge.js';
import { Enemy } from '../entities/Enemy.js';
import { QUESTS } from '../systems/Quests.js';
const { sin, cos, PI } = Math;

/**
 * V23 · Tepegöz ininin arkasındaki altın damgalı geçit. q3 "ready" olunca açılır;
 * oyuncu kapıdan geçince Bölüm II başlar ve oyuncu Üç Damga yakınına ışınlanır.
 */
export class Passage {
  constructor(e) {
    this.g = e;
    let t = PLACES.lair,
      n = Math.atan2(-t.x, -t.z);
    ((this.dx = sin(n)), (this.dz = cos(n)));
    let r = t.x - 16 * this.dx,
      i = t.z - 16 * this.dz;
    this.goal = { x: r, z: i, r: 2.1 };
    let a = (this.group = new THREE.Group());
    (a.position.set(r, heightAt(r, i), i), (a.rotation.y = n), e.scene.add(a));
    let o = new Forge();
    for (let e = 0; e < 5; e++) {
      let t = 1.18 - e * 1.18;
      o.patch(
        3878443,
        24,
        2,
        (n, r) => [(2.29 + 0.1 * cos(n * 38)) * cos(n * PI), 3.74 * sin(n * PI) + 0.74, t - r * 1.25, 0.81 - 0.11 * e],
        !1,
      );
      for (let e of [-1, 1])
        o.tube(
          5586732,
          [
            [e * 2.08, -0.3, t],
            [e * 2.08, 2.2, t],
            [e * 1.6, 3.2, t],
            [e * 0.86, 4, t],
            [0, 4.14, t],
          ],
          0.148,
          7,
          12,
        );
    }
    o.mesh(a);
    let s = new Forge();
    s.m = 1;
    for (let e = -1; e <= 1; e++)
      s.tube(
        0xffb241,
        [
          [e * 0.5, 5.94, 2.79],
          [e * 0.46, 5.53, 2.79],
          [0, 5.23, 2.79],
          [0, 4.76, 2.79],
        ],
        0.062,
        7,
        8,
      );
    for (let e of [-1, 1]) {
      for (let t = 0; t < 6; t++) s.gem(0xffab34, e * 1.5, 0.48 + 0.44 * t, 1.84, 0.078, 0.167, 0.076);
      for (let t = 0; t < 7; t++)
        s.tube(
          0xffb348,
          [
            [e * 0.77, 0.116, 9 - t * 1.33],
            [e * 0.37, 0.129, 8.71 - t * 1.33],
            [0, 0.124, 8.47 - t * 1.33],
          ],
          0.038,
          5,
          4,
        );
    }
    ((this.light = s.mesh(a)), (this.light.castShadow = !1));
    let c = (this.portal = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 5.8),
      new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 } },
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float time;void main(){vec2 p=(v-.5)*2.;if(length(p)>1.02)discard;float r=length(p);float a=atan(p.y,p.x);float f=.5+.5*cos(19.*r-2.*time+sin(5.*a+time));gl_FragColor=vec4(mix(vec3(.028,.034,.07),vec3(.99,.53,.15),clamp((1.-r)*.64+f*.21,0.,1.)*(1.-smoothstep(.39,1.,r))),1.);}`,
      }),
    ));
    (c.position.set(0, 1.9, -2.3),
      a.add(c),
      (this.wall = new THREE.Mesh(
        new THREE.CircleGeometry(2.36, 24),
        new THREE.MeshStandardMaterial({ color: 1512219 }),
      )),
      this.wall.position.set(0, 1.95, 1.12),
      (this.wall.scale.y = 1.36),
      a.add(this.wall),
      (this.boss = e.enemies.find((e) => e.type === `tepegoz`)),
      (this.fade = document.createElement(`div`)),
      (this.fade.className = `passageFade`),
      (this.fade.textContent = `II  ·  Kül Kapısı`),
      document.body.append(this.fade),
      this.update(0));
  }
  sync() {
    let e = this.g.quests.state.q3;
    if (e.slain || e.status === `ready` || e.status === `done`) {
      let e = this.boss;
      ((e.dead = !0),
        (e.respawnT = 1 / 0),
        (e.mesh.visible = !1),
        (e.stateT = 5),
        (e.state = `dead`),
        e.ring && (e.ring.visible = !1));
    }
    this.update(0);
  }
  update(e) {
    let t = this.g,
      n = t.player,
      r = t.quests.state,
      i = r.q3.status === `ready`,
      a = n.pos.x - this.goal.x,
      o = n.pos.z - this.goal.z;
    if (
      ((this.group.visible = a * a + o * o < 11025),
      (this.portal.visible = this.light.visible = i),
      (this.wall.visible = !i),
      (t.world.caveLock.r = i ? -1 : 2.38),
      !i || !this.group.visible)
    )
      return;
    ((this.portal.material.uniforms.time.value = t.time), (this.light.position.y = 0.06 + 0.045 * sin(t.time * 2.7)));
    let s = a * this.dz - o * this.dx,
      c = a * this.dx + o * this.dz;
    if (
      (c > -0.86 && c < 6 && Math.abs(s) < 2.3 && (this.entering = !0),
      (c > 7 || Math.abs(s) > 2.6) && (this.entering = !1),
      t.state !== `play` ||
        n.dead ||
        t.ui.dialogOpen ||
        Math.abs(s) > 1.38 ||
        c > -0.85 ||
        c < -2.6 ||
        (!this.entering && c < -1.55))
    )
      return;
    ((r.q3.status = `done`),
      (r.q4.status = `active`),
      (r.q4.progress = 0),
      (this.entering = !1),
      this.fade.classList.add(`on`),
      (t.lockTarget = null),
      n.gainXp(QUESTS[2].xp),
      (n.action = null),
      t.chapter.sync());
    let l = t.chapter.stones[0],
      u = t.chapter.clearPoint(-48, 70, 1.8);
    (n.pos.set(u.x, heightAt(u.x, u.z), u.z),
      (t.cam.yaw = n.facing = Math.atan2(l.x - u.x, l.z - u.z)),
      n.mesh.position.copy(n.pos),
      t.cam.target.copy(n.pos),
      t.raven.guide(l),
      t.sfx.quest(),
      t.save(),
      setTimeout(() => {
        (this.fade.classList.remove(`on`),
          t.ui.banner(`Bölüm II · Kül Kapısı`, `Üç Damganın Sesi`),
          t.ui.toast(`Altın damgaya yaklaş. Maviye dönünce sıradakini izle.`, `quest`, 7));
      }, 1150));
  }
}
/**
 * V23 · Bölüm II: Üç Damga taşları, Kül Kapısı, Sis Mezarlığı ve Zümrüt Avlu yapıları
 * (tek InstancedMesh, 390 kutu) ve görevlere göre düşman dalgaları.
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
  build() {
    let e = this.g,
      t = PLACES.gate,
      n = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ roughness: 0.88 }), 390),
      r = new THREE.Object3D(),
      i = 0,
      a = (e, t, a, o, s, c, l, u = 0) => {
        (r.position.set(e, t, a),
          r.scale.set(o, s, c),
          (r.rotation.z = u),
          r.updateMatrix(),
          n.setMatrixAt(i, r.matrix),
          n.setColorAt(i++, new THREE.Color(l)));
      };
    for (let [t, n] of [
      [-55, 78],
      [-79, 84],
      [-64, 99],
    ]) {
      let r = this.clearPoint(t, n, 1.7),
        i = heightAt(r.x, r.z);
      for (let e = 0; e < 4; e++)
        a(r.x, i + 0.2 + e * 0.4, r.z, 2.4 - e * 0.36, 0.4, 2.4 - e * 0.36, e % 2 ? `#907456` : `#463938`);
      a(r.x, i + 2.4, r.z, 1.06, 2, 0.9, `#392d36`);
      let o = new THREE.Group(),
        s = new THREE.MeshBasicMaterial({ color: 0xffaa43 });
      for (let e = -1; e <= 1; e++) {
        let t = new THREE.Mesh(new THREE.BoxGeometry(0.095, e ? 0.73 : 1.65, 0.1), s);
        (t.position.set(e * 0.24, e ? 0.17 : 0, 0), (t.rotation.z = -e * 0.81), o.add(t));
      }
      (o.position.set(r.x, i + 4.45, r.z),
        e.scene.add(o),
        e.world.addCollider(r.x, r.z, 0.78),
        this.stones.push({ ...r, rune: o, mat: s }));
    }
    let { x: o, z: s } = t,
      c = heightAt(o, s);
    for (let t of [-1, 1]) {
      for (let e = 0; e < 8; e++)
        a(o + t * 6, c + 0.66 + e * 1.32, s, 3.6 - e * 0.13, 1.3, 3.3 - e * 0.12, e % 2 ? `#443a46` : `#332e37`);
      e.world.addCollider(o + t * 6, s, 1.85);
      for (let e = 0; e < 8; e++) {
        let n = e * 0.31 + 0.25;
        a(o + t * 17 * Math.sin(n), c + 1.3, s + 17 * Math.cos(n), 1.9, 2.8 + (e % 3), 2, `#49383a`, t * 0.12);
      }
    }
    (a(o, c + 11, s, 17, 1.3, 3, `#2a2330`),
      a(o, c + 11.8, s, 18, 0.32, 3.4, `#a77644`),
      a(o, c + 10.9, s, 3.2, 3.2, 3.6, `#94613b`, Math.PI / 4));
    for (let t of [-1, 1]) {
      let n = o + t * 6;
      for (let e = 0; e < 8; e++) {
        let t = c + e * 1.32;
        a(n, t + 0.06, s, 3.72 - e * 0.13, 0.13, 3.45 - e * 0.12, `#c28e53`);
        for (let r of [-1, 1]) a(n, t + 0.66, s + r * (1.66 - e * 0.06), 0.52, 0.52, 0.12, `#ba8644`, Math.PI / 4);
      }
      for (let e = 0; e < 7; e++) {
        let n = o + t * (2.2 + e * 0.93);
        for (let e of [-1, 1]) a(n, c + 11, s + 1.54 * e, 0.48, 0.48, 0.15, `#be8b4d`, Math.PI / 4);
      }
      for (let e = 0; e < 5; e++)
        a(n, c + 12.12 + e * 0.41, s, 3.6 - 0.68 * e, 0.43, 3.6 - 0.68 * e, e % 2 ? `#d09752` : `#483b44`);
      for (let n = 0; n < 8; n++) {
        let r = n * 0.31 + 0.25,
          i = o + t * 17 * Math.sin(r),
          l = s + 17 * Math.cos(r);
        (a(i, c + 1.33 + (2.8 + (n % 3)) / 2, l, 2.1, 0.23, 2.2, `#a77b48`, t * 0.12), e.world.addCollider(i, l, 1.04));
      }
    }
    for (let e of [-1, 1]) {
      a(o, c + 10.9, s + 1.82 * e, 2.7, 2.7, 0.18, `#241c30`, Math.PI / 4);
      for (let t of [-1, 0, 1])
        a(o + t * 0.39, c + 10.9 + (t ? 0.26 : 0), s + 1.96 * e, 0.14, t ? 1.12 : 2.45, 0.12, `#ffca72`, -t * 0.81);
    }
    for (let t of [PLACES.tomb, PLACES.court]) {
      let n = t === PLACES.court;
      for (let r = 0; r < 14; r++) {
        let i = ((r + 0.5) * Math.PI) / 7,
          o = t.x + Math.sin(i) * 17,
          s = t.z + Math.cos(i) * 17,
          c = n ? 5 + 1.8 * Math.cos(i * 4) : 2.2 + Math.cos(i * 3),
          l = n ? `#136356` : `#494359`,
          u = n ? `#cfab61` : `#82778b`;
        (a(o, t.h + 0.21, s, 2.3, 0.43, 2.3, u),
          a(o, t.h + c / 2, s, 1.35, c, 1.42, l, n ? 0 : 0.17 * Math.sin(r)),
          a(o, t.h + c, s, 1.66, 0.37, 1.68, u),
          a(o, t.h + c + 0.65, s, 0.88, 0.88, 0.91, n ? `#30cdaa` : `#968baa`, Math.PI / 4),
          n && a(o, t.h + c * 0.4, s, 1.47, 0.21, 1.55, u),
          e.world.addCollider(o, s, 1.01));
      }
    }
    ((n.count = i), (n.receiveShadow = !0), e.scene.add(n), (this.block = n));
    let l = (this.arch = new THREE.Group());
    l.position.set(o, c + 5, s);
    for (let e = 0; e < 3; e++) {
      let t = new THREE.Mesh(
        new THREE.TorusGeometry(4.8 - e * 0.41, e ? 0.056 : 0.16, 5, 48),
        new THREE.MeshBasicMaterial({ color: e === 1 ? 0xffd68c : 0xff5325 }),
      );
      ((t.rotation.y = e * 0.22), l.add(t));
    }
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
    ((this.veil = u), l.add(u), e.scene.add(l));
  }
  goal(e) {
    return e.target === `seal` ? this.stones[this.g.quests.state.q4.progress] : this.g.finale?.goal(e) || null;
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
          let t = this.clearPoint(n, r, 1.25),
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
    ((this.block.visible = i), (this.arch.visible = i && r.q4.status === `done`));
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
