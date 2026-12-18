import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { makeMarkerTexture } from '../world/models.js';
import { damp, dampAngle } from '../util/math.js';

const TEX = {};
function markerTex(kind) {
  if (!TEX[kind]) TEX[kind] = makeMarkerTexture(kind, kind === '?' ? '#ffe27a' : '#ffcc33');
  return TEX[kind];
}

export class NPC {
  constructor(game, { id, name, make, x, z, facing = 0 }) {
    this.game = game;
    this.id = id;
    this.name = name;
    this.mesh = make();
    this.parts = this.mesh.userData.parts;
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
