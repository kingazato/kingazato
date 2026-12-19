import * as THREE from 'three';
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
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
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
  constructor(game, { id, name, make, x, z, facing = 0 }) {
    this.game = game;
    this.id = id;
    this.name = name;
    this.mesh = make();
    this.parts = this.mesh.userData.parts;
    mergeParts(this.mesh, this.parts);
    this.pos = new THREE.Vector3(x, heightAt(x, z), z);
    this.baseFacing = facing;
    this.facing = facing;
    this.mesh.position.copy(this.pos);
    game.scene.add(this.mesh);
    game.world.addCollider(x, z, 0.6);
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
    const target = d < 8 ? Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z) : this.baseFacing;
    this.facing = dampAngle(this.facing, target, 3, dt);
    this.mesh.rotation.y = this.facing;
    // Davul çalma
    const beat = Math.max(0, Math.sin(this.t * 4.2));
    const p = this.parts;
    p.armR.rotation.x = damp(p.armR.rotation.x, -1.0 - beat * 0.7, 12, dt);
    p.armL.rotation.x = -1.2;
    p.armL.rotation.z = -0.2;
    p.body.rotation.x = Math.sin(this.t * 2.1) * 0.05;
    p.headPivot.rotation.z = Math.sin(this.t * 2.1) * 0.08;
    this.marker.position.y = 3.2 + Math.sin(this.t * 3) * 0.12;
  }
}
