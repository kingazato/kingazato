import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Mason } from '../world/mason.js';
import { rockGeo } from '../world/rock.js';
import { smallFlame } from '../world/flame.js';
import { tug, tree } from '../world/skythemes.js';
import { buildMount } from '../world/mounts.js';
import { glow } from './Story.js';

/**
 * Göğün Katları (V57): altı kısa dövüş. Her birinin tek bir kuralı vardır ve kural söylenceden gelir.
 *  yigit tuğları dik · barbar ocağı besle · suikast ışığı kovala · saman yeri büyüt · ayca can kuşlarını koru · demir çekicin altına çek
 * Her dövüş: start (nesneler) · a1 (birinci perde, bitince G.act2()) · a2 (aynı kurallı önder) · stop. G: Gods.js, B: sürmekte olan dövüş.
 */
const TAU = Math.PI * 2, { sin, cos, hypot, atan2, max, min } = Math, V = new THREE.Vector3(), rand = Math.random;
const ease = (k) => k * k * (3 - 2 * k), col = (c) => new THREE.Color(c);

/** Zemin ışığı: bir ya da iki yuvarlak aydınlık; dışarısı koyulaşır (tek çizim). */
function pool(G, warm, cold, dark) {
  const u = { a: { value: new THREE.Vector3(0, 0, 0.01) }, b: { value: new THREE.Vector3(0, 0, 0.01) }, w: { value: col(warm) }, c: { value: col(cold) }, k: { value: dark }, t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(18.6, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 a, b, w, c; uniform float k, t;
      float g(vec3 q) { float d = distance(p, q.xy), e = d + .22 * sin(atan(p.y - q.y, p.x - q.x) * 9. + t * 1.7); return smoothstep(q.z + .35, q.z - .9, e); }
      float r(vec3 q) { float d = distance(p, q.xy) + .22 * sin(atan(p.y - q.y, p.x - q.x) * 9. + t * 1.7); return smoothstep(.4, .0, abs(d - q.z)) * step(.1, q.z); }
      void main() { float i = max(g(a), g(b)), e = max(r(a), r(b)); float o = (1. - i) * k * smoothstep(18.6, 16., length(p)); gl_FragColor = linearToOutputTexel(vec4(w * (i * .2 + e * .55) + c * o * .25, o)); }` }));
  m.position.set(G.C.x, G.C.y + 0.07, G.C.z); m.renderOrder = 1; G.B.root.add(m); m.userData.own = true; return u;
}
/** Göğe uzanan ışık direği. */
function shaft(G, r, color, h = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r, h, 32, 1, true).translate(0, h / 2, 0), new THREE.ShaderMaterial({ uniforms: { c: { value: col(color) }, k: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 u; varying float f; void main() { u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); f = abs(dot(normalize(normalMatrix * normal), normalize(q.xyz))); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying vec2 u; varying float f; uniform vec3 c; uniform float k; void main() { gl_FragColor = linearToOutputTexel(vec4(c * k * .2 * pow(1. - u.y, 1.8) * smoothstep(.02, .95, f), 1.)); }' }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.own = true; G.B.root.add(m); return m;
}
const orb = (G, color, r = 0.28) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), glow(color, 0.95)); o.userData.own = true; o.visible = false; G.B.root.add(o); return o; };
/** Küçük can kuşu: gövde, kuyruk ve çırpan kanatlar (tek ağ, tek malzeme). */
let birdG, birdM;
function bird(G) {
  if (!birdG) {
    const L = [new THREE.SphereGeometry(0.13, 10, 8).scale(0.8, 0.85, 1.5), new THREE.SphereGeometry(0.085, 10, 8).translate(0, 0.09, 0.19), new THREE.ConeGeometry(0.03, 0.09, 6).rotateX(Math.PI / 2).translate(0, 0.08, 0.3)];
    const tri = (p) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(p.length / 3 * 2, 2)); g.computeVertexNormals(); return g; };
    for (const s of [-1, 1]) L.push(tri([0.05 * s, 0.05, 0.13, 0.42 * s, 0.05, 0.03, 0.06 * s, 0.05, -0.12, 0.42 * s, 0.05, 0.03, 0.62 * s, 0.05, -0.13, 0.06 * s, 0.05, -0.12, 0.42 * s, 0.05, 0.03, 0.4 * s, 0.05, -0.17, 0.06 * s, 0.05, -0.12]));
    L.push(tri([0, 0.02, -0.13, 0.11, 0.02, -0.42, -0.11, 0.02, -0.42])); birdG = mergeGeometries(L.map((g) => (g.index ? g.toNonIndexed() : g)));
    birdM = new THREE.MeshBasicMaterial({ color: '#fff0fb', side: THREE.DoubleSide, fog: false }); birdM.onBeforeCompile = (sh) => { sh.uniforms.uT = birdM.userData.t = { value: 0 };
      sh.vertexShader = 'uniform float uT; varying float vB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float x = abs(position.x), w = smoothstep(.09, .6, x) * step(position.z, .14); transformed.y += w * .34 * sin(uT * 15. + modelMatrix[3].x * 3. + modelMatrix[3].z * 5.); vB = .5 + .5 * smoothstep(-.12, .15, position.y) - w * .2 * (.6 + .4 * sin(position.z * 60.)); }');
      sh.fragmentShader = 'varying float vB;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(.62, .42, .66), vec3(1., .95, .97), vB) * 1.02;'); };
  }
  const m = new THREE.Mesh(birdG, birdM); m.frustumCulled = false; m.scale.setScalar(0.78); G.B.root.add(m); return m;
}
/** Sudaki toprak parçası: altı kara toprak, üstü çayır. */
let clodG, clodM;
function clod(G) {
  if (!clodG) {
    clodG = rockGeo(913, { detail: 4, cuts: 7, sy: 0.72 }); const p = clodG.attributes.position, c = [], a = col('#4c321f'), b = col('#4f7230'), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = min(1, max(0, (y - 0.12 - 0.1 * sin(p.getX(i) * 9)) * 7)); if (y > 0.35) p.setY(i, 0.35 + (y - 0.35) * 0.3); q.copy(a).lerp(b, k).multiplyScalar(0.55 + 0.75 * ((i * 7919) % 13) / 13); c.push(q.r, q.g, q.b); }
    clodG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); clodG.computeVertexNormals(); clodM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  }
  const m = new THREE.Mesh(clodG, clodM); m.scale.setScalar(0.85); m.castShadow = true; m.visible = false; G.B.root.add(m); return m;
}
let hammerG;
function hammer(G) {
  if (!hammerG) {
    const K = new Mason(0, 0, 0, 12), k = { kind: 'metal' };
    K.at(0, 1.3, 0).block(4.6, 2.6, 2.6, '#6f8082', { ...k, b: 0.28 }); for (const s of [-1, 1]) K.at(s * 1.75, 1.3, 0).block(0.5, 2.85, 2.85, '#b8d0cc', { ...k, b: 0.12 }).at(s * 2.35, 1.3, 0).block(0.5, 2.3, 2.3, '#8fa4a4', { ...k, b: 0.3 });
    K.at(0, 0, 0).tube([[0, 2.3, 0], [0, 6, 0], [0, 10.5, 0]], 0.3, '#5a4a3a', { ...k, seg: 8, radial: 10 }); for (const y of [3, 5.4, 7.8, 10.3]) K.lathe([[0.3, y - 0.2], [0.43, y - 0.12], [0.43, y + 0.12], [0.3, y + 0.2]], '#c8a860', { ...k, seg: 14 });
    hammerG = mergeGeometries(K.parts.metal);
  }
  const m = new THREE.Mesh(hammerG, G.realm.metalMat); m.castShadow = true; m.visible = false; m.frustumCulled = false; G.B.root.add(m); return m;
}

export const FIGHTS = {
  // ================================================================== Kızagan: Tuğ Dik
  yigit: {
    start(G, B) {
      B.T = [0.85, 2.55, 4.6].map((a, i) => {
        const q = { x: G.C.x + sin(a) * 9.6, y: G.C.y, z: G.C.z + cos(a) * 9.6 }, o = tug(G.realm, '#b3201a'); o.position.set(q.x, q.y, q.z); o.rotation.order = 'YXZ'; o.rotation.y = a + 1.1; o.scale.setScalar(1.12); B.root.add(o);
        return { i, q, o, up: false, k: 0, ring: G.loop(q, 2.5, '#ffb060', 0.7) };
      });
      B.camel = buildMount('yigit', '', 3); B.camel.root.visible = false; B.root.add(B.camel.root);
    },
    /** Tuğların duruşu: kalkarken yaylanır, devrilirken yere çarpar. */
    poles(G, B, dt) {
      let n = 0;
      for (const t of B.T) {
        t.k = min(1, max(0, t.k + (t.up ? dt * 1.9 : -dt * 2.4))); const k = t.up ? ease(t.k) + 0.12 * sin(t.k * Math.PI) * (1 - t.k) : t.k * t.k; t.o.rotation.x = (1 - k) * 1.47; t.o.position.y = t.q.y + (1 - k) * 0.24; n += t.up ? 1 : 0;
        t.ring.material.opacity = t.up ? 0 : 0.45 + 0.3 * sin(G.game.time * 4);
        if (!t.up && G.hold('tug' + t.i, t.q, 2.5, 1.7, dt)) { t.up = true; G.sfx('gong'); G.sfx('drum'); G.blast(t.q, 8, 1.1, '#ff7a3a', 9); G.stun(t.q, 8, 1.6); G.heal(0.06); G.say(B, 'fis'); }
      }
      G.game.player.addBuff('tug', { t: 0.4, dmg: 0.13 * n }); return n;
    },
    a1(G, B, dt) {
      const n = this.poles(G, B, dt);
      if (n < 3 || !B.T.every((t) => t.k >= 1)) { G.press(B, ['suvari', 'boru', 'okcu'], 3, 3.4, dt); G.aim(G.nearest(B.T.filter((t) => !t.up).map((t) => t.q))); return `Dikilen tuğ ${n}/3`; }
      return this.charge(G, B, dt) ? G.act2() : 'Kızıl deve geliyor';
    },
    /** Kızıl deve meydanı bir kez dolanır, önüne çıkanı savurur. */
    charge(G, B, dt) {
      const c = B.camel.root, C = G.C; if (B.ca === undefined) { B.ca = 0; B.hit = new Set(); G.say(B, 'mid'); G.sfx('thunder'); G.game.cam.shake = 0.5; c.visible = true; c.scale.setScalar(1.35); }
      B.ca += dt * 1.45; const a = B.ca + Math.PI * 0.75, r = 9.2 + 5 * max(0, 1 - B.ca) + 9 * max(0, B.ca - TAU); c.position.set(C.x + sin(a) * r, C.y + 0.05, C.z + cos(a) * r); c.rotation.y = a + Math.PI / 2; B.camel.update(dt, 13);
      if ((B.dust = (B.dust || 0) - dt) <= 0) { B.dust = 0.12; G.burst(c.position, '#ff8a4a', 7, 0.3, 2.6); G.game.cam.shake = max(G.game.cam.shake, 0.12); }
      for (const e of G.mobs()) if (!B.hit.has(e) && hypot(e.pos.x - c.position.x, e.pos.z - c.position.z) < 2.9) { B.hit.add(e); e.takeDamage(Math.round(e.maxHp * 0.75), a + Math.PI / 2, 16, true, '#ff8a3a'); G.sfx('slam'); }
      if (B.ca > TAU + 0.55) { c.visible = false; G.burst(c.position, '#ffb060', 40, 1, 5); return true; } return false;
    },
    a2(G, B, dt) {
      const c = B.c, n = this.poles(G, B, dt), up = B.T.filter((t) => t.up); G.ward(c, n < 2, 0.3); G.press(B, ['okcu', 'boru'], 1, 8, dt);
      if (!B.cast && c.hp < c.maxHp * 0.97 && (B.next = (B.next ?? 9) - dt) <= 0 && up.length) { const t = G.nearest(up.map((x) => x.q)), z = up.find((x) => x.q === t); B.cast = { z, t: 0, hp: c.lastHitT, n: 0 }; z.warn ??= G.loop(z.q, 3.2, '#ff3a2a', 0.8); G.sfx('phase'); G.over(c, 'TUĞU DEVİRİYOR', '#ff7a5a'); }
      if (B.cast) {
        const K = B.cast; K.t += dt; K.z.warn.material.opacity = 0.4 + 0.5 * Math.abs(sin(K.t * 9)); if (c.lastHitT !== K.hp) { K.hp = c.lastHitT; if (G.game.time - (K.g || 0) > 0.12) { K.g = G.game.time; K.n++; } }
        if (K.n >= 3) { K.z.warn.material.opacity = 0; B.cast = null; B.next = 12; G.stop(c, 1.6); G.over(c, 'DURDU', '#ffe39a'); G.sfx('gong'); }
        else if (K.t > 3.4) { K.z.warn.material.opacity = 0; K.z.up = false; B.cast = null; B.next = 13; G.sfx('slam'); G.game.cam.shake = 0.4; G.burst(K.z.q, '#ff5a3a', 24, 0.4, 4); G.toast('Tuğ devrildi! Halkasında durup yeniden kaldır', 'warn'); }
      }
      if (B.cast) G.aim(c.pos, 'Vur, durdur!', 4.4); else G.aim(n < 2 ? G.nearest(B.T.filter((t) => !t.up).map((t) => t.q)) : null);
      return B.cast ? `Vur, durdur: ${B.cast.n}/3` : n < 2 ? `Dikilen tuğ ${n}/3 · en az iki gerek` : 'Tuğlar ayakta, vur!';
    },
    stop(G) { delete G.game.player.buffs.tug; },
  },

  // ================================================================== Alaz Han: Ocağı Besle
  barbar: {
    start(G, B) {
      B.dk = 0.72;
      const K = new Mason(G.C.x, G.C.y, G.C.z, 6); for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; K.at(sin(a) * 1.5, 0, cos(a) * 1.5, a).boulder(60 + (i % 4), 0.42, 0.36, 0.38, '#8a7a74', { p: [0, 0.1, 0], detail: 3 }); }
      for (let i = 0; i < 6; i++) { const a = i * 1.05; K.at(0, 0, 0).tube([[sin(a) * 1.15, 0.08, cos(a) * 1.15], [sin(a) * 0.45, 0.62, cos(a) * 0.45], [sin(a + 2.6) * 0.16, 1.1, cos(a + 2.6) * 0.16]], 0.13, '#5a3a26', { seg: 5, radial: 7, wear: 0.04 }); }
      B.root.add(K.build(G.realm.mats)); B.fl = [[0, 0, 1], [0.35, 0.2, 0.75], [-0.3, -0.25, 0.7]].map(([x, z, s]) => { const f = smallFlame(G.C.x + x, G.C.y + 0.35, G.C.z + z, 1); f.userData.s = s; f.frustumCulled = false; B.root.add(f); return f; });
      B.pool = pool(G, '#ff9a3c', '#1a3050', 0.62); B.heat = 38; B.fly = []; B.cold = 0;
    },
    fire(G, B, dt, decay) {
      const P = G.game.player, C = G.C, t = G.game.time; B.pool.t.value = t;
      if (B.out > 0) { if ((B.out -= dt) <= 0) { B.heat = 24; G.sfx('noise', 0.6, 500, 'lowpass', 0.4); G.toast('Külün altında bir köz kalmış. Ocak yeniden yandı', 'quest'); } } else B.heat = max(0, B.heat - decay * dt);
      if (B.heat <= 0 && !(B.out > 0)) { B.out = 3; G.hurt(0.15); G.sfx('dodge'); G.toast('Ocak söndü! Soğuk içine işledi', 'warn'); }
      B.rad = (B.rad ?? 5) + ((B.out > 0 ? 0.01 : 4.6 + B.heat * 0.083) - (B.rad ?? 5)) * min(1, dt * 4); B.pool.a.value.set(0, 0, B.rad);
      const h = B.out > 0 ? 0.03 : 0.36 + B.heat * 0.0115; for (const f of B.fl) f.scale.setScalar(h * f.userData.s * (1 + 0.05 * sin(t * 7 + f.userData.s * 9)));
      if (!(B.out > 0) && (B.sp = (B.sp || 0) - dt) <= 0) { B.sp = 0.16; G.burst(V.set(C.x, C.y + 1.2, C.z), '#ffb050', 1 + (B.heat > 60 ? 1 : 0), 0.5, 1.2, { up: 3.2, gravity: 1.2, size: 0.06, life: 1.6 }); }
      const inn = G.off(P.pos) < B.rad; // ışığın dışı soğuktur
      if (inn) B.cold = max(0, B.cold - dt * 2); else { P.addBuff('soguk', { t: 0.3, speed: -0.2 }); if ((B.cold += dt) > 1.6) { B.cold = 0.8; G.hurt(0.028, true); G.burst(P.pos, '#bfe6ff', 8, 0.5, 1.4); if (G.game.time - (B.cw || -9) > 7) { B.cw = G.game.time; G.toast('Soğuk! Ocağın ışığına dön', 'warn'); } } }
      for (const f of B.fly) { f.t += dt * 1.5; const k = min(1, f.t); f.o.position.lerpVectors(f.a, V.set(C.x, C.y + 0.9, C.z), ease(k)); f.o.position.y += 2 * sin(k * Math.PI); if (k >= 1) { f.done = true; f.o.visible = false; B.heat = min(100, B.heat + (B.act === 2 ? 13 : 15)); G.sfx('noise', 0.5, 700, 'lowpass', 0.45); G.burst(V.set(C.x, C.y + 1, C.z), '#ffa040', 18, 0.6, 3); } }
      B.fly = B.fly.filter((f) => !f.done);
    },
    kill(G, B, e) { if (G.off(e.pos) < B.rad + 0.6) { const o = (B.orbs ??= []).find((x) => !x.visible) || (B.orbs.push(orb(G, '#ffb45a')), B.orbs.at(-1)); o.visible = true; B.fly.push({ o, t: 0, a: e.pos.clone().setY(e.pos.y + 1.2) }); B.fed = (B.fed || 0) + 1; if (B.fed % 3 === 1) G.say(B, 'fis'); } else G.over(e, 'IŞIK DIŞINDA', '#9fd0ff'); },
    a1(G, B, dt) { this.fire(G, B, dt, 1.05); G.press(B, ['boru', 'golge', 'abasi', 'boru'], 3, 1.8, dt); G.aim(G.off(G.game.player.pos) > B.rad ? G.C : null, 'Ocağa dön'); if (B.heat >= 100) return G.act2(); return B.out > 0 ? 'Ocak söndü, dayan' : `Ocak %${Math.round(B.heat)}`; },
    a2(G, B, dt) {
      const c = B.c; if (!B.b2) { B.b2 = true; B.heat = 55; } this.fire(G, B, dt, 1.2); const inn = G.off(c.pos) < B.rad; if (inn && !(B.thaw > 0) && !(B.out > 0) && c.hp < (B.ch ?? c.hp)) B.heat = min(100, B.heat + ((B.ch - c.hp) / c.maxHp) * 170); B.ch = c.hp; G.ward(c, !inn && !(B.thaw > 0), 0.35); G.press(B, ['boru', 'golge', 'boru'], 2, 3.6, dt);
      if (B.thaw > 0) { B.thaw -= dt; if ((B.tk = (B.tk || 0) - dt) <= 0) { B.tk = 0.5; G.burst(c.pos, '#bfe6ff', 8, 0.8, 1.4); } }
      else if (B.heat >= 100) { B.thaw = 5; B.heat = 48; G.stop(c, 4.6); G.over(c, 'BUZU ÇÖZÜLDÜ', '#ffe39a'); G.sfx('gong'); G.sfx('thunder'); G.blast(G.C, 16, 1.4, '#ffa040', 5); G.game.cam.shake = 0.5; }
      G.aim(inn || B.thaw > 0 ? null : G.C, 'Onu ocağa çek'); return B.out > 0 ? 'Ocak söndü, dayan' : B.thaw > 0 ? 'Buzu çözüldü, vur!' : `Ocak %${Math.round(B.heat)} · ${inn ? 'ışıkta. Vur!' : 'onu ışığa çek'}`;
    },
    stop(G) { delete G.game.player.buffs.soguk; },
  },

  // ================================================================== Karaş Han: Işığı Kovala
  suikast: {
    start(G, B) { B.dk = 0.6; B.pool = pool(G, '#cdb8ff', '#07040f', 0.68); B.L = [0, 1].map((i) => ({ i, x: G.C.x, z: G.C.z, r: 0, ph: i * 2.4 + 1, s: shaft(G, 4.4, '#a88aff') })); B.L[1].s.visible = false; B.kills = 0; },
    light(G, B, dt, n, v) {
      const t = G.game.time; B.pool.t.value = t;
      B.L.forEach((l, i) => {
        if (i >= n) { l.s.visible = false; return; } l.ph += dt * v; const a = l.ph * 0.62 + i * Math.PI, d = 6.4 + 3.6 * sin(l.ph * 0.47 + i * 1.3); l.x = G.C.x + sin(a) * d; l.z = G.C.z + cos(a * 1.12 + 0.4) * d; l.r += (5.2 - l.r) * min(1, dt * 1.6);
        l.s.visible = true; l.s.position.set(l.x, G.C.y, l.z); l.s.scale.set(l.r / 4.4, 1, l.r / 4.4); { const Q = G.game.camera.position, k = hypot(Q.x - l.x, Q.z - l.z) / l.r; l.s.material.uniforms.k.value = (0.9 + 0.1 * sin(t * 2 + i)) * min(1, max(0, (k - 1) / 1.1)); } B.pool[i ? 'b' : 'a'].value.set(l.x - G.C.x, l.z - G.C.z, l.r);
        if ((l.m = (l.m || 0) - dt) <= 0) { l.m = 0.2; G.burst(V.set(l.x + (rand() - 0.5) * 6, G.C.y + 0.2, l.z + (rand() - 0.5) * 6), '#d8c8ff', 1, 0.2, 0.3, { up: 1.4, gravity: 0, size: 0.06, life: 2 }); }
      });
      const lit = (p) => B.L.some((l, i) => i < n && hypot(p.x - l.x, p.z - l.z) < l.r); B.tk = (B.tk || 0) - dt; const beat = B.tk <= 0; if (beat) B.tk = 0.6;
      for (const e of G.mobs(true)) { const on = lit(e.pos); if (on && !e.lit && t > (e.litT || 0)) { e.litT = t + 6; G.over(e, 'IŞIK ÇARPTI', '#e8dcff'); G.stop(e, e === B.c ? 1.1 : 1.5); } e.lit = on; G.ward(e, !on, 0.25); if (on && beat) { e.takeDamage(max(1, Math.round(e.maxHp * (e === B.c ? 0.005 : 0.04))), 0, 0, false, '#d8c8ff', true); G.burst(e.pos, '#d8c8ff', 4, 0.5, 1); } }
      const P = G.game.player; if (lit(P.pos)) P.kut = min(P.maxKut, P.kut + dt * 4); return lit;
    },
    kill(G, B) { B.kills++; if (B.kills % 3 === 1) G.say(B, 'fis'); },
    a1(G, B, dt) { this.light(G, B, dt, 1, 0.55); if (B.kills < 8) G.press(B, ['golge', 'golge', 'karakus'], min(3, 8 - B.kills), 1.8, dt); const l = B.L[0]; G.aim(hypot(l.x - G.game.player.pos.x, l.z - G.game.player.pos.z) > l.r ? l : null); if (B.kills >= 8) return G.act2(); return `Dağılan gölge ${min(8, B.kills)}/8`; },
    a2(G, B, dt) { const k = B.c.hp / B.c.maxHp; this.light(G, B, dt, 2, k < 0.5 ? 1.05 : 0.7); G.press(B, ['karakus', 'golge'], 1, 7, dt); G.aim(B.c.lit ? null : G.nearest(B.L), 'Onu ışığa çek'); return B.c.lit ? 'Işıkta. Vur!' : 'Onu ay ışığına çek'; },
    stop(G, B) { for (const l of B.L) l.s.visible = false; B.pool.k.value = 0.12; }, // ay geri geldi: sütunlar söner, meydan aydınlanır
  },

  // ================================================================== Ülgen: Yarat!
  saman: {
    start(G, B) { B.r = 7.2; G.size(B.r); B.K = [0, 1].map((i) => ({ i, a: 1.2 + i * 2.6, o: clod(G), t: 0 })); B.hand = clod(G); B.hand.scale.setScalar(0.42); B.n = 0; B.spot = G.loop(G.C, 2.5, '#ffd873', 0.6); B.glow = 0; },
    earth(G, B, dt) {
      const P = G.game.player, C = G.C, t = G.game.time; B.r += (B.want ?? B.r) > B.r ? min(dt * 1.5, B.want - B.r) : max(-dt * 2.4, (B.want ?? B.r) - B.r); B.glow = max(0, B.glow - dt * 0.8); G.size(B.r, B.glow);
      for (const k of B.K) {
        if (k.wait > 0) { k.wait -= dt; k.o.visible = false; continue; } k.a += dt * (k.i ? -0.07 : 0.09); k.t = min(1, k.t + dt * 1.2); const r = B.r + 0.75; k.q = { x: C.x + sin(k.a) * r, y: C.y, z: C.z + cos(k.a) * r };
        k.o.visible = true; k.o.position.set(k.q.x, C.y - 1.3 * (1 - ease(k.t)) - 0.12 + 0.1 * sin(t * 1.7 + k.i * 2), k.q.z); k.o.rotation.set(0.08 * sin(t + k.i), k.a * 2, 0.08 * cos(t * 0.8));
        if (!B.have && k.t >= 1 && !P.dead && hypot(P.pos.x - k.q.x, P.pos.z - k.q.z) < 2.1) { k.wait = 5; k.t = 0; k.a += 2.2; k.o.visible = false; B.have = true; G.sfx('chime'); G.burst(k.q, '#ffe9a0', 16, 0.5, 2.5); if (!B.told) { B.told = 1; G.toast('Avucunda toprak var. Ortadaki halkaya götür', 'quest'); } }
      }
      B.hand.visible = !!B.have; if (B.have) { B.hand.position.set(P.pos.x + sin(P.facing + 1.2) * 0.6, P.pos.y + 1.7 + 0.05 * sin(t * 4), P.pos.z + cos(P.facing + 1.2) * 0.6); B.hand.rotation.y = t; }
      B.spot.material.opacity = B.have ? 0.5 + 0.3 * sin(t * 5) : 0.12;
      if (B.have && hypot(P.pos.x - C.x, P.pos.z - C.z) < 2.5) { B.have = false; B.n++; B.want = min(17, (B.want ?? B.r) + 2); B.glow = 1.4; G.sfx('gong'); G.sfx('slam'); G.game.cam.shake = 0.3; G.blast(C, B.r, 1.2, '#ffe08a', 7); G.heal(0.07); if (B.n % 2 === 1) G.say(B, 'fis'); }
      if (B.have) G.aim(C, 'Ortaya götür'); else G.aim(G.nearest(B.K.filter((k) => k.o.visible).map((k) => k.q)));
    },
    a1(G, B, dt) {
      this.earth(G, B, dt); G.press(B, ['boru', 'karakus', 'abasi'], B.r > 11 ? 3 : 2, 3, dt);
      if (B.n >= 3 && !B.th) { const e = (B.th = G.foe('golge', { hp: 0.8 })); e.thief = true; e.title = 'Toprak hırsızı'; B.thO = clod(G); B.thO.scale.setScalar(0.42); B.thO.visible = true; B.tha = atan2(e.pos.x - G.C.x, e.pos.z - G.C.z); G.whisper(2); G.toast('Hırsız toprağı kaçırıyor, yakala!', 'warn'); }
      if (B.th && !B.thD) { const e = B.th; if (e.dead) { B.thD = true; B.thO.visible = false; if (!B.have) B.have = true; else B.n++; G.sfx('chime'); } else { G.runner(e, dt, () => { B.tha += dt * 0.42; return { x: G.C.x + sin(B.tha) * (B.r - 1.4), z: G.C.z + cos(B.tha) * (B.r - 1.4) }; }, 4.6); B.thO.position.set(e.pos.x, e.pos.y + 2.5, e.pos.z); if (!B.have) G.aim(e.pos, 'Hırsız', 3); } }
      if (B.n >= 5 && B.r >= 16.6) return G.act2(); return `Yer ${min(5, B.n)}/5 avuç`;
    },
    a2(G, B, dt) {
      const c = B.c; this.earth(G, B, dt); const big = B.r > 12.2; G.ward(c, !big, 0.3); G.press(B, ['boru', 'karakus'], 1, 8, dt);
      if (!B.bite && (B.next = (B.next ?? 7) - dt) <= 0) { const P = G.game.player.pos; B.bite = { t: 0, q: { x: P.x, y: G.C.y, z: P.z } }; B.bite.m = G.loop(B.bite.q, 3.6, '#ff5a3a', 0.8); B.bite.f = G.loop(B.bite.q, 3.6, '#ff5a3a', 0.25, 3.5); G.sfx('cue'); }
      if (B.bite) { const K = B.bite; K.t += dt; K.f.material.opacity = 0.1 + 0.45 * min(1, K.t / 1.4); if (K.t > 1.4) { G.unring(K.m); G.unring(K.f); B.bite = null; B.next = c.hp < c.maxHp * 0.45 ? 6.5 : 9; G.sfx('slam'); G.game.cam.shake = 0.5; G.burst(K.q, '#8fd0ff', 40, 1.6, 7); G.burst(K.q, '#6a4a2a', 26, 1.4, 5); B.want = max(7.5, (B.want ?? B.r) - 1.9); G.strike(K.q, 3.6, 0.24); if (!B.bt) { B.bt = 1; G.toast('Yutpa toprağı kemirdi, yer küçüldü. Sudan yeni toprak getir', 'warn'); } } }
      if (big && !B.have) G.aim(null); return big ? `Yer geniş, vur! · ${B.have ? 'avucunda toprak var' : 'kenarda toprak yüzüyor'}` : 'Yer dar: kenardan toprak al, ortaya götür';
    },
    stop(G) { G.size(17, 0, true); },
  },

  // ================================================================== Ayzıt: Can Kuşları
  ayca: {
    start(G, B) {
      const K = new Mason(G.C.x, G.C.y, G.C.z, 21); tree(K, B.root, G.realm, { x: 0, y: 0, z: 0, h: 4.6, bark: '#f6f4fa', leaf: '#ffd0ee', seed: 77, n: 260, spread: 0.9, glow: 0.4 }).userData.own = true; K.at(0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 0.698; K.at(sin(a) * 1.15, 0, cos(a) * 1.15, a).boulder(64 + (i % 3), 0.3, 0.22, 0.3, '#e8e4f0', { p: [0, 0.06, 0], detail: 3 }); }
      B.root.add(K.build(G.realm.mats)); B.birds = Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + 0.3, r = 1.5; return { i, m: bird(G), h: new THREE.Vector3(G.C.x + sin(a) * r, G.C.y + 2.9 + 0.35 * (i % 3), G.C.z + cos(a) * r), s: 'dal', p: new THREE.Vector3(), a }; }); for (const b of B.birds) { b.p.copy(b.h); b.m.position.copy(b.h); }
      B.saved = 0; B.lost = 0; B.th = []; B.next = 1.2;
    },
    fly(G, B, dt) {
      const t = G.game.time; if (birdM.userData.t) birdM.userData.t.value = t; G.solid(G.C, 0.75);
      for (const b of B.birds) {
        let to = null, sp = 6; if (b.s === 'dal') { to = V.copy(b.h); to.y += 0.14 * sin(t * 2.1 + b.i * 2); to.x += 0.22 * sin(t * 0.9 + b.i); to.z += 0.22 * cos(t * 0.8 + b.i * 1.7); sp = 3; } else if (b.s === 'don') { to = V.copy(b.h); sp = 5.5; if (b.p.distanceTo(b.h) < 0.6) { b.s = 'dal'; G.sfx('chime'); G.burst(b.h, '#ffd0f0', 12, 0.3, 1.6); } }
        else if (b.s === 'el') { const e = b.e; to = V.set(e.pos.x + 0.35 * sin(t * 6), e.pos.y + 2.35 * e.scale, e.pos.z + 0.35 * cos(t * 6)); sp = 16; } else if (b.s === 'al') { const e = B.c, a = t * 1.9 + b.i * 1.257; to = V.set(e.pos.x + sin(a) * 1.5, e.pos.y + 2.6 + 0.3 * sin(t * 3 + b.i), e.pos.z + cos(a) * 1.5); sp = 12; }
        b.m.visible = b.s !== 'yok'; if (!to) continue; const dx = to.x - b.p.x, dz = to.z - b.p.z, d = hypot(dx, dz, to.y - b.p.y); if (d > 0.01) b.p.lerp(to, min(1, (sp * dt) / d)); if (hypot(dx, dz) > 0.08) b.f = atan2(dx, dz); b.m.position.copy(b.p); b.m.rotation.set(0, b.f ?? b.a, 0);
      }
    },
    thieves(G, B, dt, want) {
      const C = G.C, home = B.birds.filter((b) => b.s === 'dal');
      if ((B.next -= dt) <= 0 && B.th.length < want && home.length && G.mobs().length < 5) { B.next = 3.6; const e = G.foe('albasti', { hp: 0.42, d: 15 }); e.thief = true; e.title = 'Can hırsızı'; B.th.push({ e, hp: e.hp, s: 'git', t: 0 }); }
      for (const h of B.th) {
        const e = h.e; if (e.dead) { this.drop(G, B, h); h.off = true; continue; }
        if (e.hp < h.hp - 1) { this.drop(G, B, h); h.off = true; e.thief = false; e.title = ''; e.state = 'idle'; e.aggro(); continue; } // vurulan hırsız kuşu bırakır, sana döner
        if (h.s === 'git') { G.runner(e, dt, () => C, 4.4); if (hypot(e.pos.x - C.x, e.pos.z - C.z) < 2.6) { const b = B.birds.find((x) => x.s === 'dal'); if (b) { b.s = 'el'; b.e = e; h.b = b; h.s = 'kac'; h.a = atan2(e.pos.x - C.x, e.pos.z - C.z) + (rand() - 0.5) * 2; G.sfx('cue'); G.over(e, 'KUŞU KAPTI', '#ff9ad0'); } else h.a ??= rand() * TAU; } }
        else { G.runner(e, dt, () => ({ x: C.x + sin(h.a) * 20, z: C.z + cos(h.a) * 20 }), 3.7); if (G.off(e.pos) > 15.6) { h.b.s = 'yok'; h.b = null; h.off = true; B.lost++; G.game.land.vanish(e); G.toast('Bir can kuşu suya götürüldü. Al Karısı\'ndan geri alacağız', 'warn'); G.sfx('dodge'); } }
      }
      B.th = B.th.filter((h) => !h.off); const car = B.th.filter((h) => h.s === 'kac').map((h) => h.e.pos); G.aim(G.nearest(car.length ? car : B.th.map((h) => h.e.pos)), car.length ? 'Kuşu kaçırıyor!' : 'Hırsız', 3.2);
    },
    drop(G, B, h) { if (h.b) { h.b.s = 'don'; h.b = null; } B.saved++; G.heal(0.03); if (B.saved % 3 === 1) G.say(B, 'fis'); },
    a1(G, B, dt) { this.fly(G, B, dt); if (B.saved < 9) { this.thieves(G, B, dt, B.saved > 4 ? 3 : 2); G.press(B, ['albasti', 'karakus'], 1, 7, dt); if (B.lost >= 5) { B.lost = 3; for (const b of B.birds.slice(0, 2)) { b.s = 'don'; b.p.set(G.C.x, G.C.y + 9, G.C.z); } G.hurt(0.15); G.toast('Ayzıt iki can daha indirdi. Bu kez bırakma', 'warn'); } } else return G.act2(); return `Durdurulan hırsız ${min(9, B.saved)}/9 · dalda ${B.birds.filter((b) => b.s !== 'yok').length} kuş`; },
    a2(G, B, dt) {
      const c = B.c; if (!B.b2) { B.b2 = true; for (const h of B.th) if (!h.e.dead) { h.e.thief = false; h.e.state = 'idle'; h.e.aggro(); } B.th = []; for (const b of B.birds) { if (b.s === 'yok') b.p.copy(c.pos); b.s = 'al'; } G.over(c, 'KUŞLARI KAPTI', '#ff9ad0'); G.sfx('phase'); }
      this.fly(G, B, dt); G.press(B, ['karakus', 'albasti'], c.hp < c.maxHp * 0.5 ? 2 : 1, 8, dt); const own = B.birds.filter((b) => b.s === 'al'), k = c.hp / c.maxHp;
      if (own.length && k < 0.16 + (own.length - 1) * 0.17) { own[0].s = 'don'; G.heal(0.08); G.over(c, 'BİR CAN KURTULDU', '#ffd0f0'); G.sfx('chime'); G.burst(c.pos, '#ffd0f0', 24, 0.8, 4); }
      return `Kurtulan can ${5 - own.length}/5`;
    },
    stop(G, B) { for (const b of B.birds) { b.s = 'dal'; b.p.copy(b.h); b.m.position.copy(b.h); b.m.visible = true; } },
  },

  // ================================================================== Demir Han: Göğün Çekici
  demir: {
    start(G, B) { B.h = { o: hammer(G), s: 'izle', t: 0, q: { x: G.C.x, y: G.C.y, z: G.C.z } }; B.h.r1 = G.loop(G.C, 3.5, '#4affd0', 0.6); B.h.r2 = G.loop(G.C, 3.5, '#4affd0', 0.2, 3.4); for (const r of [B.h.r1, B.h.r2]) { r.geometry.translate(-G.C.x, 0, -G.C.z); r.position.set(G.C.x, 0, G.C.z); } B.kills = 0; B.hits = 0; },
    /** Gölge oyuncuyu izler, durur, çekiç iner. Vuruş anında altındakiler ezilir. */
    swing(G, B, dt, gap) {
      const h = B.h, P = G.game.player, C = G.C; h.t += dt; const at = (r) => { for (const m of [h.r1, h.r2]) m.position.set(h.q.x, 0, h.q.z); h.r2.material.opacity = r; };
      if (h.s === 'izle') { const k = min(1, dt * 3.4); h.q.x += (P.pos.x - h.q.x) * k; h.q.z += (P.pos.z - h.q.z) * k; h.o.visible = true; h.o.position.set(h.q.x, C.y + 15 + 0.4 * sin(h.t * 2), h.q.z); h.o.rotation.y = h.t * 0.3; h.r1.material.opacity = 0.35; at(0.08 + 0.05 * sin(h.t * 6)); if (h.t > gap) { h.s = 'kilit'; h.t = 0; G.sfx('cue'); for (const m of [h.r1, h.r2]) m.material.color.set('#ff7a3a'); } }
      else if (h.s === 'kilit') { const k = h.t / 0.95; h.r1.material.opacity = 0.9; at(0.15 + 0.4 * k); h.o.position.y = C.y + 15 + 2.4 * ease(min(1, k / 0.72)) - (k > 0.72 ? 17.4 * ((k - 0.72) / 0.28) ** 2 : 0); if (h.t > 0.95) { h.s = 'yerde'; h.t = 0; h.o.position.y = C.y; this.land(G, B, h); } }
      else { h.r1.material.opacity = h.r2.material.opacity = 0; h.o.position.y = C.y + (h.t < 0.55 ? 0 : 15 * ease(min(1, (h.t - 0.55) / 0.8))); if (h.t > 1.35) { h.s = 'izle'; h.t = 0; for (const m of [h.r1, h.r2]) m.material.color.set('#4affd0'); } }
      const Q = G.game.camera.position; h.o.visible = !(hypot(Q.x - h.q.x, Q.z - h.q.z) < 5.4 && h.o.position.y - Q.y < 4); // kameranın önünü kapatmaz
    },
    stop(G, B) { B.h.o.visible = false; for (const r of [B.h.r1, B.h.r2]) r.visible = false; },
    land(G, B, h) {
      G.sfx('slam'); G.sfx('gong'); G.game.cam.shake = max(G.game.cam.shake, 0.7); G.game.particles.shockwave(V.set(h.q.x, G.C.y + 0.2, h.q.z).clone(), 8, '#7affe0'); G.burst(h.q, '#c8fff0', 34, 1.8, 7); G.strike(h.q, 3.4, 0.26); if (B.kills % 2 === 0 || B.act === 2) G.say(B, 'fis');
      for (const e of G.mobs(true)) if (hypot(e.pos.x - h.q.x, e.pos.z - h.q.z) < 3.5 + e.radius) { if (e === B.c) { B.hits++; G.over(e, B.hits >= 3 ? 'ZIRHI KALMADI' : `${B.hits}. KAT KIRILDI`, '#ffe39a'); G.stop(e, 2.4); B.open = B.hits >= 3 ? 1e9 : 7.5; } else { e.broke = true; G.over(e, 'ZIRHI KIRILDI', '#ffe39a'); G.stop(e, 2.8); } G.ward(e, false); e.takeDamage(Math.round(e.maxHp * (e === B.c ? 0.06 : 0.22)), 0, 0, true, '#aaffee', true); }
    },
    kill(G, B, e) { if (e.type === 'nobetci') B.kills++; },
    a1(G, B, dt) { this.swing(G, B, dt, 2.1); for (const e of G.mobs()) if (e.type === 'nobetci') { if (e.fresh !== B) { e.fresh = B; e.broke = false; } G.ward(e, !e.broke, 0.1); } G.press(B, B.kills > 2 ? ['nobetci', 'okcu', 'nobetci'] : ['nobetci', 'nobetci', 'boru'], 3, 3, dt); if (B.kills >= 5) return G.act2(); return `Dövülen zırh ${B.kills}/5${B.h.s === 'kilit' ? ' · KAÇ!' : ''}`; },
    a2(G, B, dt) { this.swing(G, B, dt, B.hits > 1 ? 1.7 : 2.4); if (B.open > 0) B.open -= dt; const op = B.open > 0; G.ward(B.c, !op, 0.12); G.press(B, ['okcu', 'boru'], 1, 8, dt); return op ? 'Zırhı açık. Vur!' : `Zırh ${3 - B.hits}/3 kat · çekicin altına çek${B.h.s === 'kilit' ? ' · KAÇ!' : ''}`; },
  },
};
