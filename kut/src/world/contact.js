import * as THREE from 'three';
import { heightAt } from './Terrain.js';

/**
 * V56 · Temas gölgesi: ayakların ve kıvrılan gövdelerin yere değdiği yumuşak karaltı. Güneş gölgesinin görünmediği
 * yerlerde de (gece, fırtına, gölge) gövdeler havada durmaz. Hepsi tek çizim; eğime yatar, zıplayanda ve uçanda söner.
 */
const MAX = 40, UP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4();
/** Uzun gövdeliler: [en, boy] çarpanı; ötekiler yuvarlak. */
const LONG = { boru: [0.75, 1.75], suvari: [0.85, 1.9], engerek: [1.1, 1.4], sahmeran: [1.45, 1.45], karasatli: [0.85, 1.7] };

export class Contact {
  constructor(scene) {
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), k = (this.k = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1)); k.setUsage(THREE.DynamicDrawUsage); g.setAttribute('k', k);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -60,
      vertexShader: 'attribute float k; varying vec3 q; void main() { q = vec3(position.xz, k); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec3 q; void main() { float r = dot(q.xy, q.xy); if (r > 1.) discard; float a = (1. - r); gl_FragColor = vec4(.012, .014, .02, a * a * (.55 + .45 * a) * q.z); }' });
    const im = (this.mesh = new THREE.InstancedMesh(g, m, MAX)); im.frustumCulled = false; im.count = 0; im.renderOrder = -1; im.name = 'temas'; im.userData.hep = true; scene.add(im);
  }
  begin(cam, day) { this.n = 0; this.cam = cam; this.day = 0.62 - 0.1 * day; }
  /** Gövdenin altına gölge. r: yarıçap (m), sx/sz: en ve boy çarpanı, yaw: baktığı yön. */
  put(pos, r, yaw = 0, sx = 1, sz = 1, strength = 1) {
    if (this.n >= MAX) return; const d = Math.hypot(pos.x - this.cam.x, pos.z - this.cam.z); if (d > 48) return;
    const h = heightAt(pos.x, pos.z), lift = pos.y - h; if (lift > r * 2.2 || lift < -1) return;
    const e = Math.max(0.4, r * 0.7); N.set(heightAt(pos.x - e, pos.z) - heightAt(pos.x + e, pos.z), 2 * e, heightAt(pos.x, pos.z - e) - heightAt(pos.x, pos.z + e)).normalize();
    Q.setFromUnitVectors(UP, N).multiply(Q2.setFromAxisAngle(UP, yaw)); const w = 1 + Math.max(0, lift) * 0.25;
    this.mesh.setMatrixAt(this.n, M.compose(P.set(pos.x, h + 0.035, pos.z), Q, S.set(r * sx * w, 1, r * sz * w)));
    this.k.array[this.n++] = this.day * strength * Math.max(0, 1 - Math.max(0, lift) / (r * 2.2)) * Math.min(1, (48 - d) / 12);
  }
  body(e) { const L = LONG[e.type], r = Math.max(0.42, (e.def?.radius || 0.5)) * (e.scale || 1) * 1.45; this.put(e.pos, r, e.facing || 0, L ? L[0] : 1, L ? L[1] : 1, e.dead ? 0.6 : 1); }
  end() { const im = this.mesh; im.count = this.n; im.visible = this.n > 0; if (!this.n) return; im.instanceMatrix.clearUpdateRanges(); im.instanceMatrix.addUpdateRange(0, this.n * 16); im.instanceMatrix.needsUpdate = true; this.k.needsUpdate = true; }
}
