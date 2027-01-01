import * as THREE from 'three';
import { indexed } from '../world/weld.js';
import { heightAt } from '../world/Terrain.js';
import { makeMarkerTexture } from '../world/models.js';
import { damp, dampAngle } from '../util/math.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TEX = {};
function markerTex(kind) {
  if (!TEX[kind]) TEX[kind] = makeMarkerTexture(kind, kind === '?' ? '#ffe27a' : '#ffcc33');
  return TEX[kind];
}

/**
 * Kodla yapılmış karakteri hareketli parçalarına göre birleştirir: aynı parçadaki (kol, baş, gövde...)
 * aynı malzemeli ağlar tek ağ olur. Animasyon parçaları döndürdüğü için görünüş ve hareket aynı kalır.
 */
function mergeParts(root, parts) {
  const anchors = new Set([root, ...Object.values(parts || {}).filter((v) => v && v.isObject3D)]);
  root.updateMatrixWorld(true);
  const buckets = new Map(), drop = [];
  const inv = new THREE.Matrix4(), rel = new THREE.Matrix4();
  root.traverse((o) => {
    if (!o.isMesh || anchors.has(o) || o.children.length || Array.isArray(o.material) || o.material.transparent || o.material.map) return;
    let a = o.parent;
    while (a && !anchors.has(a)) a = a.parent;
    if (!a) return;
    inv.copy(a.matrixWorld).invert();
    rel.multiplyMatrices(inv, o.matrixWorld);
    const g = indexed(o.geometry.clone()); g.clearGroups();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(rel);
    const key = a.uuid + '|' + o.material.uuid;
    if (!buckets.has(key)) buckets.set(key, { a, m: o.material, list: [] });
    buckets.get(key).list.push(g);
    drop.push(o);
  });
  for (const o of drop) o.parent.remove(o);
  for (const { a, m, list } of buckets.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(list), m);
    mesh.castShadow = mesh.receiveShadow = true;
    a.add(mesh);
  }
}

export class NPC {
  constructor(game, { id, name, make, x, z, facing = 0, anim = 'drum' }) {
    this.game = game;
    this.id = id;
    this.name = name;
    this.anim = anim; // 'drum' (kam), 'guard' (dik duruş, el kılıçta), 'calm' (sakin, konuşurken el hareketi)
    this.mesh = make();
    this.kisi = this.mesh.userData.kisi; // V66: iskeletli kişi (entities/kisi.js)
    this.parts = this.mesh.userData.parts;
    if (!this.mesh.userData.forged) mergeParts(this.mesh, this.parts); // dövme kam zaten birleşik
    this.markerY = this.mesh.userData.forged ? 2.64 : 3.2;
    this.pos = new THREE.Vector3(x, heightAt(x, z), z);
    this.baseFacing = facing;
    this.facing = facing;
    this.mesh.position.copy(this.pos);
    game.scene.add(this.mesh);
    this.col = game.world.addCollider(x, z, 0.6);
    this.marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTex('!'), depthTest: false, depthWrite: false, transparent: true }));
    this.marker.scale.set(0.9, 0.9, 0.9);
    this.marker.renderOrder = 10;
    this.marker.position.set(0, 3.2, 0);
    this.mesh.add(this.marker);
    this.t = Math.random() * 10;
  }

  setMarker(kind) {
    this.marker.visible = !!kind;
    if (kind) this.marker.material.map = markerTex(kind);
  }

  update(dt) {
    this.t += dt;
    const P = this.game.player;
    const d = P.pos.distanceTo(this.pos);
    if (this.far !== d > 14) { this.far = d > 14; this.mesh.traverse((o) => o.switchDistance?.(this.far)); }
    const target = d < 8 ? Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z) : this.baseFacing;
    this.facing = dampAngle(this.facing, target, 3, dt);
    this.mesh.rotation.y = this.facing;
    const p = this.parts || (this.parts = this.mesh.userData.parts);
    if (this.kisi && !p) this.kisi.update(dt, { say: this.game.talk?.of(this) ?? -1, davul: this.anim === 'drum' && !this.game.ui?.dialogOpen, uzak: Math.min(d, this.game.camera?.position.distanceTo(this.pos) ?? d) });
    else if (this.mesh.userData.forged && this.anim === 'drum') { // V23: konuşurken davulu bırakıp başını sallar
      const say = this.game.talk?.of(this) ?? -1, talk = this.game.ui?.dialogOpen, beat = talk ? 0.34 + 0.3 * Math.max(0, say) * Math.sin(this.t * 2.3) : Math.max(0, Math.sin(this.t * 4.2));
      p.armR.rotation.x = damp(p.armR.rotation.x, -0.58 - beat * 0.48, 12, dt);
      p.armL.rotation.x = -0.55;
      p.armL.rotation.z = -0.18;
      p.body.rotation.x = Math.sin(this.t * 2.1) * 0.05;
      p.headPivot.rotation.z = Math.sin(this.t * 2.1) * 0.045;
      p.headPivot.rotation.x = damp(p.headPivot.rotation.x, talk ? 0.05 + 0.07 * Math.max(0, say) * Math.sin(this.t * 3.4) : 0, 9, dt);
      p.headPivot.rotation.y = damp(p.headPivot.rotation.y, say > 0 ? 0.09 * say * Math.sin(this.t * 1.3) : 0, 5, dt);
    } else if (this.anim !== 'drum') { // Basat ve Ayşe Ana: nefes, konuşurken el hareketi
      const say = this.game.talk?.of(this) ?? -1, talk = say >= 0, breath = Math.sin(this.t * 1.8); // yalnız konuşan kişi kıpırdar, sesi yükseldikçe daha çok
      const g = talk ? Math.max(0, Math.sin(this.t * 2.2)) * (0.35 + 0.65 * say) : 0;
      p.armR.rotation.x = damp(p.armR.rotation.x, this.anim === 'guard' ? -0.25 - g * 0.9 : -0.15 - g * 0.7, 8, dt);
      p.armR.rotation.z = damp(p.armR.rotation.z, this.anim === 'guard' ? 0.12 : 0.05, 8, dt);
      p.armL.rotation.x = damp(p.armL.rotation.x, this.anim === 'guard' ? -0.45 : -0.6, 8, dt);
      p.armL.rotation.z = this.anim === 'guard' ? -0.25 : -0.1;
      p.body.rotation.x = breath * 0.015 + (this.anim === 'calm' ? 0.06 : 0);
      p.headPivot.rotation.x = damp(p.headPivot.rotation.x, talk ? 0.07 * say * Math.sin(this.t * 3.4) : 0.02 * breath, 8, dt);
      p.headPivot.rotation.y = damp(p.headPivot.rotation.y, talk ? 0.1 * say * Math.sin(this.t * 1.3) : 0, 5, dt);
      p.headPivot.rotation.z = Math.sin(this.t * 0.7) * 0.04;
    } else { // Davul çalma
      const beat = Math.max(0, Math.sin(this.t * 4.2));
      p.armR.rotation.x = damp(p.armR.rotation.x, -1.0 - beat * 0.7, 12, dt);
      p.armL.rotation.x = -1.2;
      p.armL.rotation.z = -0.2;
      p.body.rotation.x = Math.sin(this.t * 2.1) * 0.05;
      p.headPivot.rotation.z = Math.sin(this.t * 2.1) * 0.08;
    }
    this.marker.position.y = this.markerY + Math.sin(this.t * 3) * 0.12;
  }
}
