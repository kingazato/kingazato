import * as THREE from 'three';

/** Havuzlanmış basit parçacıklar (kıvılcım, toz, kara duman, şimşek). */
export class Particles {
  constructor(scene, max = 360) {
    this.pool = [];
    this.i = 0;
    const geo = new THREE.IcosahedronGeometry(1, 0);
    for (let k = 0; k < max; k++) {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      this.pool.push({ mesh, life: 0, max: 1, vel: new THREE.Vector3(), g: 0, size: 0.1 });
    }
    // Şimşek çizgileri
    this.bolts = [];
    this.scene = scene;
    this.boltMat = new THREE.MeshBasicMaterial({ color: '#d8ecff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.boltMat.color.multiplyScalar(6);
    this.flashLight = new THREE.PointLight('#bcdcff', 0, 40, 1.2);
    scene.add(this.flashLight);
  }

  burst(pos, o = {}) {
    const { count = 12, color = '#ffffff', speed = 5, size = 0.12, life = 0.7, gravity = -9, up = 2, spread = 1 } = o;
    for (let k = 0; k < count; k++) {
      const p = this.pool[this.i];
      this.i = (this.i + 1) % this.pool.length;
      p.mesh.visible = true;
      p.mesh.position.copy(pos);
      p.mesh.position.x += (Math.random() - 0.5) * spread;
      p.mesh.position.z += (Math.random() - 0.5) * spread;
      p.mesh.material.color.set(color);
      p.mesh.material.opacity = 1;
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      p.vel.set(Math.cos(a) * s, up + Math.random() * up, Math.sin(a) * s);
      p.g = gravity;
      p.size = size * (0.6 + Math.random() * 0.8);
      p.life = p.max = life * (0.6 + Math.random() * 0.6);
    }
  }

  lightning(target) {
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
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.22, len, 0.22), this.boltMat);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      group.add(seg);
      x = b.x; y = b.y; z = b.z;
    }
    this.scene.add(group);
    this.bolts.push({ group, life: 0.28 });
    this.flashLight.position.set(target.x, target.y + 4, target.z);
    this.flashLight.intensity = 220;
    this.burst(target, { count: 16, color: '#cfe8ff', speed: 8, size: 0.14, life: 0.5, up: 4 });
  }

  update(dt) {
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.mesh.visible = false; continue; }
      p.vel.y += p.g * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const k = p.life / p.max;
      p.mesh.scale.setScalar(p.size * (0.4 + k * 0.6));
      p.mesh.material.opacity = Math.min(1, k * 1.5);
    }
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
    this.flashLight.intensity = Math.max(0, this.flashLight.intensity - dt * 900);
  }
}
