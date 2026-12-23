import * as THREE from 'three';
import { loadGltf } from './CharacterModel.js';

/**
 * Ayça'nın mor yüz maskesi (assets/models/maske.glb, tools/model-uretim/maske.py). Yontulmuş yüzün ölçüsüne göre üretildi; gözler maskenin
 * altındaki yüz katmanından görünür, göz kırpma sürer. Baş kemiğine bağlanır: köşeler gövde ağının dinlenme uzayındadır. Tek çizimdir.
 */
export const maskUrl = 'models/maske.glb';
export async function addMask(cm) {
  let gltf; try { gltf = await loadGltf(maskUrl); } catch (e) { console.warn('Maske yüklenemedi:', e); return; }
  let body = null; cm.model.traverse((o) => { if (o.isSkinnedMesh && !body) body = o; });
  const i = body ? body.skeleton.bones.findIndex((b) => /head$/i.test(b.name)) : -1; if (i < 0) return;
  gltf.scene.updateMatrixWorld(true); let src = null; gltf.scene.traverse((o) => { if (o.isMesh) src = o; });
  const m = src.material.clone(); m.envMapIntensity = 1.25; cm.mats.push(m);
  const trim = (cm.metalTrim ||= { value: new THREE.Vector4(1, 1, 1, 0) }); // gümüş işleme 3. kademede zırhla birlikte altına döner
  m.onBeforeCompile = (sh) => { sh.uniforms.kutTrim = trim; sh.fragmentShader = 'uniform vec4 kutTrim;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,(.12+1.2*dot(diffuseColor.rgb,vec3(.3,.59,.11)))*kutTrim.rgb,kutTrim.a*smoothstep(.4,.8,metalnessFactor));'); };
  m.customProgramCacheKey = () => 'kutmaske';
  const o = new THREE.Mesh(src.geometry, m); o.name = 'Maske'; o.castShadow = o.receiveShadow = true;
  o.applyMatrix4(new THREE.Matrix4().multiplyMatrices(body.skeleton.boneInverses[i], body.bindMatrix).multiply(src.matrixWorld));
  body.skeleton.bones[i].add(o); cm.mask = o;
}
