import * as THREE from 'three';

/**
 * Adım 33 · Canlı çevre ışığı. Eskiden metal ve su bütün gün öğle göğünü yansıtıyordu; şimdi 64 piksellik küçük
 * bir çevre küpü, güneş ~3° ilerledikçe ya da hava değiştikçe yeniden çizilir (gök + yer + ufuk çizgisi).
 * Aynı doku nesnesi kullanıldığı için malzemeler yeniden derlenmez; yer ve ufuk, metallere koyu-açık karşıtlığı verir.
 */
export class EnvLight {
  constructor(renderer, scene, sky) {
    this.r = renderer;
    const pm = (this.pm = new THREE.PMREMGenerator(renderer)); let keep = null;
    const alloc = pm._allocateTarget.bind(pm); pm._setSize = () => { pm._cubeSize = 64; }; pm._allocateTarget = () => (keep ||= alloc());
    const S = (this.scene = new THREE.Scene()), dome = new THREE.Mesh(sky.geometry, sky.material); dome.scale.copy(sky.scale); dome.frustumCulled = false;
    const flat = () => new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, side: THREE.DoubleSide });
    this.ground = new THREE.Mesh(new THREE.CircleGeometry(420, 24).rotateX(-Math.PI / 2), flat()); this.ground.position.y = -3;
    // Ufukta alçak tepeler: köşe başına değişen boyda halka
    const ring = new THREE.CylinderGeometry(400, 400, 1, 40, 1, true), p = ring.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) > 0 ? 26 + 16 * Math.sin(a * 3 + 1) + 11 * Math.sin(a * 7) : -4); }
    this.hills = new THREE.Mesh(ring, flat()); S.add(dome, this.ground, this.hills);
    this.dir = new THREE.Vector3(9, 0, 0); this.state = 0; this.wait = 0; this.tmp = new THREE.Color();
    scene.environmentIntensity = 0.45; this.draw(); scene.environment = this.target.texture; this.dir.set(9, 0, 0);
  }
  draw() { const t = this.r.getRenderTarget(), n = this.r.shadowMap.needsUpdate; this.target = this.pm.fromScene(this.scene, 0, 1, 2000); this.r.setRenderTarget(t); this.r.shadowMap.needsUpdate = n; this.count = (this.count || 0) + 1; }
  /** Grafik bağlamı geri gelince: harita bir sonraki karede baştan çizilir. */
  rebuild() { this.wait = 0; this.dir.set(9, 0, 0); this.draw(); }
  update(world, dt) {
    if ((this.wait -= dt) > 0 || world.bolt > 0.01) return; // şimşek anında çekilen harita geceyi uzun süre bembeyaz bırakıyordu
    const s = world.daylight + world.storm * 2; if (this.dir.dot(world.sunDir) > 0.9986 && Math.abs(s - this.state) < 0.07) return;
    this.dir.copy(world.sunDir); this.state = s; this.wait = 1.2;
    const sun = world.sun, h = world.hemi, g = this.ground.material.color, k = this.tmp;
    g.copy(sun.color).multiplyScalar(sun.intensity * Math.max(0.12, world.sunDir.y) * 0.32).add(k.copy(h.color).multiplyScalar(h.intensity * 0.3)); g.r *= 0.17; g.g *= 0.155; g.b *= 0.085;
    this.hills.material.color.copy(world.scene.fog.color).multiplyScalar(0.42);
    this.draw();
  }
}
