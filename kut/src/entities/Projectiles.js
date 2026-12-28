import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt } from '../world/Terrain.js';
import { angleDiff } from '../util/math.js';

const tmp = new THREE.Vector3();
const ORB_VS = `varying vec2 vP; varying float vL; void main(){
  vec4 a=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); vec3 d=normalize((modelViewMatrix*vec4(0.,0.,1.,0.)).xyz);
  float k=length(d.xy); vec2 u=k>.02?d.xy/k:vec2(0.,1.); vL=1.+5.5*k; // yandan bakınca kuyruk uzar, karşıdan gelirken yuvarlak kalır
  vP=vec2(position.x,position.y>0.?1.:-vL)*2.4; a.xy+=(u*vP.y+vec2(-u.y,u.x)*vP.x)*s; gl_Position=projectionMatrix*a; }`;
const ORB_FS = `varying vec2 vP; varying float vL; uniform vec3 uCol; uniform float uT;
  void main(){ float t=max(0.,-vP.y)/(2.4*vL), w=mix(1.,.16,sqrt(t)), wob=.16*t*sin(vP.y*2.6+uT*31.); vec2 q=vec2((vP.x-wob)/w,vP.y>0.?vP.y:vP.y*.16);
    float r=length(q), fade=(1.-t)*(1.-t), core=exp(-r*r*3.6)*fade, halo=max(0.,exp(-r*1.75)-.03)*fade*(.86+.14*sin(uT*43.));
    float edge=smoothstep(2.4,1.5,max(abs(vP.x),vP.y)); vec3 c=uCol*(halo*1.7+core*1.6)+vec3(1.)*pow(core,2.2)*1.9; gl_FragColor=vec4(c*edge,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/**
 * Oyuncunun uzak saldırı mermileri (Şaman'ın ışık topları).
 * Hedef verilirse ona doğru hafifçe kıvrılır; düşmana, yere ya da menzil sonuna çarpınca söner.
 * blast > 0 ise çarptığı yerde patlayıp çevresine de hasar verir.
 */
export class Projectiles {
  constructor(game) {
    this.game = game;
    this.list = [];
    this.geo = new THREE.PlaneGeometry(2, 2).translate(0, 0, 0);
    // Renk başına tek malzeme: mermi başına yeni malzeme yaratıp atmak, programın
    // serbest kalıp bir sonraki atışta yeniden derlenmesine yol açıyordu.
    this.mats = new Map(); this.clock = { value: 0 };
    // Ok: ucu +Z'ye bakan ince gövde, uç ve tüy
    this.arrowGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.1, 0.1, 6.4, 5).rotateX(Math.PI / 2),
      new THREE.ConeGeometry(0.3, 1.1, 4).rotateX(Math.PI / 2).translate(0, 0, 3.6),
      new THREE.BoxGeometry(0.7, 0.05, 1.3).translate(0, 0, -2.7), new THREE.BoxGeometry(0.05, 0.7, 1.3).translate(0, 0, -2.7),
    ].map((g) => (g.index ? g.toNonIndexed() : g)));
    // Sabit ışık havuzu: mermiye ışık ekleyip çıkarmak sahnedeki ışık sayısını değiştirir
    // ve TÜM malzemelerin gölgelendiricilerini yeniden derletir (Şaman'daki takılmanın
    // kaynağı). Işıklar bir kez eklenir, kullanılmayınca sönük bekler.
    const n = game.renderer?.mobile ? 1 : 2;
    this.lights = [];
    for (let k = 0; k < n; k++) {
      const l = new THREE.PointLight('#ffffff', 0, 6, 1.5);
      l.position.set(0, -500, 0);
      game.scene.add(l);
      this.lights.push(l);
    }
  }

  /**
   * V56: ışık topu = kameraya dönük tek dörtgen: akkor çekirdek, renkli hâle ve uçuş yönünün tersine incelen kuyruk
   * (eski topun düz renkli yuvarlağı yerine). Ok katı kalır ama kendi ışığıyla parlar.
   */
  matFor(color, arrow = false) {
    const key = arrow ? color + 'ok' : color; let m = this.mats.get(key);
    if (!m) {
      const c = new THREE.Color(color);
      if (arrow) { m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }); m.color.multiplyScalar(3); }
      else m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uCol: { value: c }, uT: this.clock }, vertexShader: ORB_VS, fragmentShader: ORB_FS });
      m.forceSinglePass = true; this.mats.set(key, m);
    }
    return m;
  }

  /** Işık havuzunu canlı mermilere dağıt (en yenisi önce; ağır atış öncelikli). */
  placeLights() {
    const L = this.lights;
    let k = 0;
    for (let i = this.list.length - 1; i >= 0 && k < L.length; i--) {
      const p = this.list[i];
      if (p.noLight) continue;
      const l = L[k++];
      l.position.copy(p.mesh.position);
      l.color.set(p.color);
      l.intensity = p.blast ? 16 : 12;
    }
    for (; k < L.length; k++) L[k].intensity = 0;
  }

  /** o: { from, dir (birim), target, speed, range, size, color, dmg, crit, kb, blast, homing } */
  fire(o) {
    const mesh = new THREE.Mesh(o.arrow ? this.arrowGeo : this.geo, this.matFor(o.color, o.arrow));
    mesh.scale.setScalar(o.size); mesh.renderOrder = 3;
    mesh.position.copy(o.from);
    mesh.frustumCulled = false;
    this.game.scene.add(mesh);
    this.list.push({ ...o, mesh, vel: o.dir.clone().multiplyScalar(o.speed), dist: 0, trailT: 0 });
  }

  update(dt) {
    const g = this.game; this.clock.value = g.time % 100;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      const pos = p.mesh.position;
      // Hedefe doğru yumuşak yönelme
      if (p.foe) {
        if (this.foeStep(p, dt)) { g.scene.remove(p.mesh); this.list.splice(i, 1); }
        continue;
      }
      if (p.target && !p.target.dead) {
        tmp.set(p.target.pos.x, p.target.pos.y + 1.1 * p.target.scale, p.target.pos.z).sub(pos).normalize().multiplyScalar(p.speed);
        p.vel.lerp(tmp, Math.min(1, (p.homing ?? 6) * dt)).setLength(p.speed);
      }
      p.mesh.lookAt(tmp.copy(pos).add(p.vel));
      p.trailT -= dt;
      if (p.trailT <= 0) {
        p.trailT = 0.03;
        g.particles.burst(pos, { count: 1, color: p.color, speed: 0.4, up: 0.2, gravity: 0, size: p.size * 0.6, life: 0.3, spread: 0.1 });
      }
      // Hızlı mermi düşmanın içinden atlamasın diye hareketi küçük adımlara böl
      const total = p.speed * dt, n = Math.max(1, Math.ceil(total / 0.35));
      let hit = null, ground = false;
      for (let k = 0; k < n && !hit && !ground; k++) {
        pos.addScaledVector(p.vel, dt / n);
        p.dist += total / n;
        hit = this.collide(pos, p.size);
        ground = pos.y < heightAt(pos.x, pos.z) + 0.1;
      }
      if (hit || ground || p.dist > p.range) {
        this.explode(p, hit);
        g.scene.remove(p.mesh);
        this.list.splice(i, 1);
      }
    }
    this.placeLights();
  }

  /**
   * Düşman mermisi: oyuncuya hafifçe kıvrılır. Oyuncunun savurduğu silah mermiye değerse geri döner
   * ve atana doğru gider (iki kat hasar). Bittiyse true döner.
   */
  foeStep(p, dt) {
    const g = this.game, P = g.player, pos = p.mesh.position;
    if (p.homing) { tmp.set(P.pos.x, P.pos.y + 1.1, P.pos.z).sub(pos).normalize().multiplyScalar(p.speed); p.vel.lerp(tmp, Math.min(1, p.homing * dt)).setLength(p.speed); }
    p.mesh.lookAt(tmp.copy(pos).add(p.vel));
    p.trailT -= dt;
    if (p.trailT <= 0) { p.trailT = 0.04; g.particles.burst(pos, { count: 1, color: p.color, speed: 0.4, up: 0.3, gravity: 0, size: p.size * 0.8, life: 0.4, spread: 0.12 }); }
    const n = Math.max(1, Math.ceil((p.speed * dt) / 0.35));
    for (let k = 0; k < n; k++) {
      pos.addScaledVector(p.vel, dt / n);
      p.dist += (p.speed * dt) / n;
      const dx = pos.x - P.pos.x, dz = pos.z - P.pos.z, d = Math.hypot(dx, dz), a = P.action;
      const swinging = a && (a.type === 'attack' || a.type === 'heavy') && a.t >= a.def.hitStart - 0.08 && a.t <= a.def.hitEnd + 0.08;
      if (swinging && !P.dead && d < 2.7 && Math.abs(angleDiff(P.facing, Math.atan2(dx, dz))) < 1.3) {
        this.reflect(p);
        return false;
      }
      if (!P.dead && d < P.radius + p.size + 0.2 && pos.y > P.pos.y && pos.y < P.pos.y + 2.3) {
        if (P.guardPerfect(pos)) { P.perfectBlock(null, pos); this.reflect(p); return false; } // kusursuz blok mermiyi geri yollar
        P.takeDamage(p.dmg, null, { from: { x: pos.x - p.vel.x, z: pos.z - p.vel.z } });
        g.particles.burst(pos, { count: 14, color: p.color, speed: 4, up: 2, gravity: -4, size: p.size * 0.7, life: 0.5 });
        return true;
      }
      if (pos.y < heightAt(pos.x, pos.z) + 0.1 || p.dist > p.range) {
        g.particles.burst(pos, { count: 8, color: p.color, speed: 3, up: 2, gravity: -4, size: p.size * 0.6, life: 0.4 });
        return true;
      }
    }
    return false;
  }

  /** Mermi atana geri döner (iki kat hasar). */
  reflect(p) {
    const g = this.game, P = g.player, pos = p.mesh.position, o = p.foe;
    p.foe = null; p.target = o; p.homing = 9; p.speed *= 1.9; p.dist = 0; p.range = 30; p.color = '#ffe39a';
    p.mesh.material = this.matFor(p.color);
    p.dmg = Math.round(P.power * 1.6 + p.dmg); p.crit = true;
    p.vel.set(o.pos.x - pos.x, o.pos.y + 1.2 - pos.y, o.pos.z - pos.z).setLength(p.speed);
    g.ui.damageNumber(pos.clone().setY(pos.y + 0.8), 'GERİ GÖNDERDİN', 'emove', '#ffe39a');
    g.sfx.perfect?.(); g.hitStop = 0.06; g.buzz?.(20);
    g.particles.shockwave(pos.clone(), 1.6, '#ffe39a');
  }

  collide(pos, size) {
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - pos.x, dz = e.pos.z - pos.z;
      const dy = pos.y - (e.pos.y + 1.1 * e.scale);
      if (Math.hypot(dx, dz) < e.radius + size + 0.25 && Math.abs(dy) < 1.4 * e.scale) return e;
    }
    return null;
  }

  explode(p, hit) {
    const g = this.game, pos = p.mesh.position;
    g.heavyBlast = !!p.blast; // patlayan ağır atış kalkanı kırar
    g.particles.burst(pos, { count: p.blast ? 26 : 10, color: p.color, speed: p.blast ? 7 : 4, up: 2, gravity: -4, size: p.size * 0.7, life: 0.5 });
    const dirTo = (e) => Math.atan2(e.pos.x - pos.x, e.pos.z - pos.z);
    if (p.blast) {
      const c = pos.clone().setY(heightAt(pos.x, pos.z));
      g.particles.shockwave(c, p.blast, p.color);
      g.sfx.slam();
      g.cam.shake = Math.max(g.cam.shake, 0.3);
      for (const e of g.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
        if (d > p.blast + e.radius) continue;
        e.takeDamage(e === hit ? p.dmg : Math.round(p.dmg * 0.6), dirTo(e), p.kb, p.crit && e === hit, p.color);
      }
    } else if (hit) {
      hit.takeDamage(p.dmg, Math.atan2(p.vel.x, p.vel.z), p.kb, p.crit, p.color);
      if (p.dot) hit.poison?.(p.dot.dps, p.dot.t, p.color);
      g.sfx.hit();
    }
    g.heavyBlast = false;
    if (hit) g.player.onHitLanded?.(p.dmg, p.spirit ? null : hit, { heavy: !!p.blast });
    if (hit) g.particles.burst(hit.pos.clone().setY(hit.pos.y + 1.3 * hit.scale), { count: 8, color: hit.def.blood, speed: 4, size: 0.1, life: 0.5 });
  }
}
