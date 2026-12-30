import * as THREE from 'three';

/** Kenarları yumuşak halka (yere yatık): köşe rengi ortada 1, iki kenarda 0; toplamalı karışımda keskin kenar kalmaz. */
export function softRing(r0, r1, seg, peak = 0.5, pow = 1.8) {
  const g = new THREE.RingGeometry(r0, r1, seg, 6).rotateX(-Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = (Math.hypot(p.getX(i), p.getZ(i)) - r0) / (r1 - r0), v = k < peak ? Math.max(0, k / peak) ** pow : Math.max(0, (1 - k) / (1 - peak)) ** 1.4; c.fill(v, i * 3, i * 3 + 3); } // kenarda k sıfırın altına bir kıl inebilir: üssü alınmadan kırpılır (yoksa siyah leke)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}

/** Havuzlanmış basit parçacıklar (kıvılcım, toz, kara duman, şimşek). */
export class Particles {
  constructor(scene, max = 360) {
    // Tüm parçacıklar tek örneklenmiş ağda (tek çizim çağrısı). Saydamlık örnek başına bir
    // öznitelikle verilir; ölü parçacıkların boyu sıfırdır.
    this.pool = [];
    this.i = 0; this.k = 1;
    const geo = new THREE.PlaneGeometry(2.6, 2.6); // hep kameraya bakan yumuşak yuvarlak (20 yerine 2 üçgen)
    this.alpha = new THREE.InstancedBufferAttribute(new Float32Array(max), 1);
    this.alpha.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aAlpha', this.alpha);
    this.smoke = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); // 0: ışıklı nokta; 0'dan büyükse duman ya da toz (sayı: biçim tohumu)
    this.smoke.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aSmoke', this.smoke);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'attribute float aAlpha, aSmoke;\nvarying float vAlpha, vS; varying vec2 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAlpha = aAlpha; vS = aSmoke; vP = position.xy / 1.3;')
        .replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.); mvPosition.xy += position.xy * instanceMatrix[0][0]; gl_Position = projectionMatrix * mvPosition;');
      sh.fragmentShader = 'varying float vAlpha, vS; varying vec2 vP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { float pr = length(vP), pc = max(0., 1. - pr);
          if (vS > 0.) { // duman ve toz: yuvarlak nokta değil, kenarı yırtık, dönerek dağılan bulut
            vec2 q = vP * 1.7 + vec2(vS * 7.1, vS * 3.3 - vAlpha * .8); q += .4 * sin(q.yx * 2.3 + vS * 5.);
            float n = .5 + .27 * sin(q.x * 3.1 + vS) + .23 * sin(q.y * 3.9 + q.x * 1.9);
            diffuseColor.a *= vAlpha * .48 * smoothstep(0., .5, pc) * smoothstep(.12, .95, n * .8 + pc * .55); diffuseColor.rgb *= .8 + .5 * n * (.6 + .4 * vP.y);
          } else if (vS < 0.) { // uyarı parıltısı: dört uçlu ince yıldız
            float sa = -vS * .9; vec2 q = abs(mat2(cos(sa), sin(sa), -sin(sa), cos(sa)) * vP); float ray = max(exp(-q.y * 34.) * max(0., 1. - q.x), exp(-q.x * 34.) * max(0., 1. - q.y) * .8);
            diffuseColor.a *= vAlpha * clamp(ray * ray * 1.3 + pow(pc, 9.), 0., 1.); diffuseColor.rgb *= 1.7;
          } else { diffuseColor.a *= vAlpha * min(1., pc * pc * 2.1); diffuseColor.rgb *= 1. + .55 * smoothstep(.55, .0, pr); } }`);
    };
    this.im = new THREE.InstancedMesh(geo, mat, max);
    this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.im.frustumCulled = false;
    this.im.count = 0;
    this.zero = new THREE.Matrix4().makeScale(0, 0, 0);
    this.m4 = new THREE.Matrix4();
    this.white = new THREE.Color();
    for (let k = 0; k < max; k++) {
      this.im.setMatrixAt(k, this.zero);
      this.im.setColorAt(k, this.white);
      this.pool.push({ pos: new THREE.Vector3(), life: 0, max: 1, vel: new THREE.Vector3(), g: 0, size: 0.1 });
    }
    scene.add(this.im);
    // Şimşek çizgileri
    this.bolts = [];
    this.scene = scene;
    this.boltMat = new THREE.MeshBasicMaterial({ color: '#d8ecff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.boltMat.color.multiplyScalar(6);
    this.flashLight = new THREE.PointLight('#bcdcff', 0, 40, 1.2);
    scene.add(this.flashLight);
    // Yere yayılan şok dalgaları
    this.waves = [];
    this.slashes = [];
    this.waveGeo = softRing(0.5, 1.04, 56, 0.84, 3.2);
    // Malzeme havuzları: efekt başına yeni malzeme yaratıp atmak gölgelendirici programını
    // serbest bırakıp sonraki efektte yeniden derletiyordu (anlık takılma).
    this.waveMats = [];
    this.slashMats = [];
  }

  /**
   * Efekt malzemelerini açılışta derle: ilk vuruşta/atışta takılma olmasın. Program anahtarı
   * sisi ve son işlem hedefini de içerdiği için gerçek sahnede, gözle görülmeyecek kadar küçük
   * çizilirler; birkaç kare sonra kaldırılırlar.
   */
  prewarm(extra = []) {
    const w = this.takeMat(this.waveMats, '#ffffff', 1, true), sl = this.takeMat(this.slashMats, '#ffffff', 1, true);
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 0, 1], 3));
    sg.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 4));
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(this.waveGeo, w), new THREE.Mesh(sg, sl), ...extra);
    grp.traverse((o) => { o.frustumCulled = false; });
    grp.scale.setScalar(1e-4);
    grp.position.y = -50;
    this.scene.add(grp);
    this.warm = { grp, frames: 4, done: () => { this.scene.remove(grp); this.waveMats.push(w); this.slashMats.push(sl); sg.dispose(); } };
  }

  takeMat(pool, color, mul, vertexColors) {
    const m = pool.pop() || new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexColors, forceSinglePass: true });
    m.color.set(color).multiplyScalar(mul);
    m.opacity = 1;
    return m;
  }

  /** Yerde genişleyip sönen halka (Batur'un Yer Sarsıntısı vb.). */
  shockwave(pos, radius, color = '#ffcf7a') {
    const mesh = new THREE.Mesh(this.waveGeo, this.takeMat(this.waveMats, color, 1.7, true));
    mesh.position.copy(pos).setY(pos.y + 0.2);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.waves.push({ mesh, t: 0, dur: 0.45, radius });
  }

  /** Ses dalgası (V60): art arda açılan üç ince halka; yeri örtmez. */
  soundwave(pos, radius, color = '#ffe39a') {
    this.thinGeo ??= softRing(0.93, 1.015, 72, 0.97, 2.4);
    for (let i = 0; i < 3; i++) { const mesh = new THREE.Mesh(this.thinGeo, this.takeMat(this.waveMats, color, 1.25, true)); mesh.position.copy(pos).setY(pos.y + 0.2); mesh.frustumCulled = false; mesh.visible = false; this.scene.add(mesh); this.waves.push({ mesh, t: -i * 0.13, dur: 0.75, radius: radius * (1 - i * 0.12), a: 0.8 - i * 0.22 }); }
  }

  /**
   * Kılıç izi: karakterin çevresinde süpürülen parlak yay.
   * yaw: karakterin baktığı yön; a0 -> a1: yayın başı ve sonu (yaw'a göre, radyan);
   * tilt: ileri eksen çevresinde eğim (çapraz kesik); r: yarıçap; w: yay kalınlığı.
   */
  slash(pos, yaw, o = {}) {
    const a0 = o.a0 ?? -1.2, a1 = o.a1 ?? 1.2, r = o.r ?? 1.9, w = o.w ?? 0.75, seg = 28;
    const P = [], C = [], I = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, a = a0 + (a1 - a0) * t, sx = Math.sin(a), cz = Math.cos(a);
      const fade = Math.pow(t, 1.6);
      P.push(sx * (r - w), 0, cz * (r - w), sx * r, 0, cz * r);
      C.push(1, 1, 1, 0, 1, 1, 1, fade);
      if (i < seg) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
    geo.setIndex(I);
    geo.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(geo, this.takeMat(this.slashMats, o.color || '#ffe6b0', o.glow ?? 2.2, true));
    mesh.position.copy(pos);
    mesh.rotation.set(0, yaw, o.tilt ?? 0, 'YZX');
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.slashes.push({ mesh, t: 0, dur: o.dur ?? 0.28, reveal: o.reveal ?? 0.1, n: seg * 6 });
  }

  burst(pos, o = {}) {
    const { color = '#ffffff', speed = 5, size = 0.12, life = 0.7, gravity = -9, up = 2, spread = 1 } = o;
    let count = o.count ?? 12; if (count > 4) count = Math.max(4, Math.round(count * this.k)); // k: uyum basamağı
    // Koyu ya da toprak rengi parçacık dumandır: noktadan iri başlar, büyüyerek dağılır
    const c = this.white.set(color), hi = Math.max(c.r, c.g, c.b), lo = Math.min(c.r, c.g, c.b), smoke = !o.star && (o.smoke ?? (size >= 0.09 && (hi < 0.05 || (hi < 0.7 && lo > hi * 0.33) || (hi < 0.35 && c.r > c.g && c.g > c.b && lo > hi * 0.15))));
    for (let k = 0; k < count; k++) {
      const slot = this.i;
      const p = this.pool[slot];
      this.i = (this.i + 1) % this.pool.length;
      p.pos.copy(pos);
      p.pos.x += (Math.random() - 0.5) * spread;
      p.pos.z += (Math.random() - 0.5) * spread;
      this.im.setColorAt(slot, this.white.set(color));
      this.im.instanceColor.needsUpdate = true;
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      p.vel.set(Math.cos(a) * s, up + Math.random() * up, Math.sin(a) * s);
      p.g = gravity;
      p.size = o.star ? size : size * (0.6 + Math.random() * 0.8);
      p.life = p.max = o.star ? life : life * (0.6 + Math.random() * 0.6);
      p.smoke = smoke; p.star = !!o.star; this.smoke.array[slot] = o.star ? -0.05 - Math.random() * 0.35 : smoke ? 0.1 + Math.random() : 0; this.smoke.needsUpdate = true; if (smoke) p.vel.multiplyScalar(0.75);
    }
  }

  /** far: ufuktaki fırtına yıldırımı (kalın çizgi, yakın ışık yok). */
  lightning(target, far = false) {
    const group = new THREE.Group();
    let x = target.x + (Math.random() - 0.5) * 4, y = target.y + 30, z = target.z + (Math.random() - 0.5) * 4;
    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const t = (i + 1) / steps;
      const nx = THREE.MathUtils.lerp(x, target.x, t * 0.5) + (Math.random() - 0.5) * 2.2 * (1 - t);
      const ny = THREE.MathUtils.lerp(target.y + 30, target.y, t);
      const nz = THREE.MathUtils.lerp(z, target.z, t * 0.5) + (Math.random() - 0.5) * 2.2 * (1 - t);
      const a = new THREE.Vector3(x, y, z), b = new THREE.Vector3(i === steps - 1 ? target.x : nx, ny, i === steps - 1 ? target.z : nz);
      const len = a.distanceTo(b);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(far ? 0.5 : 0.22, len, far ? 0.5 : 0.22), this.boltMat);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      group.add(seg);
      x = b.x; y = b.y; z = b.z;
    }
    this.scene.add(group);
    this.bolts.push({ group, life: 0.28 });
    if (far) return;
    this.flashLight.position.set(target.x, target.y + 4, target.z);
    this.flashLight.intensity = 220;
    this.burst(target, { count: 16, color: '#cfe8ff', speed: 8, size: 0.14, life: 0.5, up: 4 });
  }

  update(dt) {
    if (this.warm && --this.warm.frames <= 0) { this.warm.done(); this.warm = null; }
    let top = 0, any = false;
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (p.life <= 0) continue;
      any = true;
      p.life -= dt;
      if (p.life <= 0) { this.im.setMatrixAt(i, this.zero); this.alpha.array[i] = 0; continue; }
      top = i + 1;
      p.vel.y += p.g * dt;
      if (p.smoke) p.vel.multiplyScalar(Math.max(0, 1 - 2.2 * dt)); // hava dumanı yavaşlatır
      p.pos.addScaledVector(p.vel, dt);
      const k = p.life / p.max, sz = p.smoke ? p.size * (2.6 - 1.7 * k * k) : p.star ? p.size * Math.sin(Math.PI * (0.15 + 0.85 * k)) ** 0.7 : p.size * (0.4 + k * 0.6);
      this.m4.makeScale(sz, sz, sz).setPosition(p.pos);
      this.im.setMatrixAt(i, this.m4);
      this.alpha.array[i] = Math.min(1, k * 1.5);
    }
    // Sadece canlı parçacık varken çiz; dizi sonundaki ölüleri sayma
    this.im.count = top;
    if (any) { this.im.instanceMatrix.needsUpdate = true; this.alpha.needsUpdate = true; }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.life -= dt;
      b.group.visible = Math.random() > 0.25;
      if (b.life <= 0) {
        this.scene.remove(b.group);
        b.group.traverse((o) => o.geometry?.dispose());
        this.bolts.splice(i, 1);
      }
    }
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.t += dt;
      const k = Math.min(1, w.t / w.dur); if (k < 0) continue; w.mesh.visible = true;
      w.mesh.scale.setScalar(0.3 + w.radius * (1 - (1 - k) * (1 - k)));
      w.mesh.material.opacity = (1 - k) * (w.a ?? 1);
      if (k >= 1) { this.scene.remove(w.mesh); this.waveMats.push(w.mesh.material); this.waves.splice(i, 1); }
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const sl = this.slashes[i];
      sl.t += dt;
      const rv = Math.min(1, sl.t / sl.reveal);
      sl.mesh.geometry.setDrawRange(0, Math.floor(sl.n * rv / 6) * 6);
      sl.mesh.material.opacity = sl.t < sl.reveal ? 1 : Math.max(0, 1 - (sl.t - sl.reveal) / (sl.dur - sl.reveal));
      sl.mesh.scale.setScalar(1 + sl.t * 0.35);
      if (sl.t >= sl.dur) { this.scene.remove(sl.mesh); sl.mesh.geometry.dispose(); this.slashMats.push(sl.mesh.material); this.slashes.splice(i, 1); }
    }
    this.flashLight.intensity = Math.max(0, this.flashLight.intensity - dt * 900);
  }
}
