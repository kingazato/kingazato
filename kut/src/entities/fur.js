import * as THREE from 'three';

/**
 * Kahraman kürkü: omuz ve bilek kürküne gerçek hacim. Kürk olan üçgenler (pürüzlülük dokusunda 0,95 üstü) üst üste
 * birkaç ince kabukla yeniden çizilir; her kabukta teller biraz incelir. Ağ ve doku kahramanınkiyle ortaktır, tek çizimdir.
 * Düşük kalitede hiç çizilmez.
 */
const LAYERS = { low: 0, mid: 6, high: 11, ultra: 15 }, LEN = { barbar: 0.034, saman: 0.036, ayca: 0.03, demir: 0.036 };
const idxCache = new WeakMap(); let strand = null;

/** Tel haritası: her noktada telin boyu (kabuk bu boyu aşınca tel biter). */
function strandTex() {
  if (strand) return strand;
  const n = 256, d = new Uint8Array(n * n), h = new Float32Array(n * n); let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 5200; k++) { // sivri tepeli teller, kenarlarda sarmalı
    const x = rnd() * n, y = rnd() * n, r = 1.5 + rnd() * 1.5, t = 0.45 + 0.55 * rnd();
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = 1 - Math.hypot(i + Math.floor(x) - x, j + Math.floor(y) - y) / r; if (q <= 0) continue; const p = ((Math.floor(y) + j + n) % n) * n + ((Math.floor(x) + i + n) % n); h[p] = Math.max(h[p], t * Math.min(1, q * 1.5)); }
  }
  for (let i = 0; i < d.length; i++) d[i] = h[i] * 255;
  strand = new THREE.DataTexture(d, n, n, THREE.RedFormat); strand.wrapS = strand.wrapT = THREE.RepeatWrapping; strand.magFilter = THREE.LinearFilter; strand.minFilter = THREE.LinearMipmapLinearFilter; strand.generateMipmaps = true; strand.needsUpdate = true;
  return strand;
}

/** Üç köşesi de kürkte olan üçgenler. */
function furIndex(g, tex) {
  let r = idxCache.get(g); if (r) return r;
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(tex.image, 0, 0, n, n);
  const px = x.getImageData(0, 0, n, n).data, uv = g.attributes.uv, I = g.index.array, on = new Uint8Array(uv.count), out = [];
  const at = (u, v) => px[(Math.min(n - 1, Math.max(0, (v * n) | 0)) * n + Math.min(n - 1, Math.max(0, (u * n) | 0))) * 4 + 1] > 238;
  for (let i = 0; i < uv.count; i++) on[i] = at(uv.getX(i), uv.getY(i));
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], d = I[i + 2]; if (on[a] + on[b] + on[d] < 2) continue; if (at((uv.getX(a) + uv.getX(b) + uv.getX(d)) / 3, (uv.getY(a) + uv.getY(b) + uv.getY(d)) / 3)) out.push(a, b, d); }
  idxCache.set(g, (r = new THREE.BufferAttribute(new Uint32Array(out), 1))); return r;
}

/** cm: CharacterModel. patch: kahraman ışığını malzemeye ekleyen işlev. */
export function addFur(cm, quality, patch) {
  const len = LEN[cm.heroKind]; let body = null;
  cm.model.traverse((o) => { if (o.isSkinnedMesh && o.material.name === 'KutBoss') body = o; });
  if (!len || !body || !body.material.roughnessMap?.image) return;
  const src = body.geometry, g = new THREE.InstancedBufferGeometry(); g.setIndex(furIndex(src, body.material.roughnessMap)); if (!g.index.count) return;
  for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) g.setAttribute(k, src.attributes[k]);
  const L = LAYERS.ultra; g.setAttribute('kutKat', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: L }, (_, i) => i)), 1)); g.instanceCount = 0;
  const m = new THREE.MeshStandardMaterial({ map: body.material.map, roughness: 1, metalness: 0, transparent: true, depthWrite: false }); m.name = 'KutKurk';
  const U = { kutTel: { value: strandTex() }, kutOrm: { value: body.material.roughnessMap }, kutBoy: { value: (len * 2) / cm.def.model.height }, kutN: { value: L }, kutYel: { value: new THREE.Vector3() } };
  // Omuz zırhının ve pelerinin altında kalan kürk ezilir (içinden tel çıkmasın). Ölçüler modelden ağ birimine çevrilir.
  src.computeBoundingBox(); const bb = src.boundingBox, S = (bb.max.y - bb.min.y) / cm.def.model.height, Y = cm.gearYer || {}, p = Y.pelerin, om = Y.omuz || [[0, -9, 0, 0.01], [0, -9, 0, 0.01]];
  U.kutOmuz = { value: om.map(([x, y, z, r]) => new THREE.Vector4(x * S, y * S + bb.min.y, z * S, r * 1.22 * S)) }; U.kutPel = { value: p ? new THREE.Vector3((p.w0 + 0.05) * S, (p.y + 0.02) * S + bb.min.y, -0.1 * S) : new THREE.Vector3(-1, 0, 0) };
  patch(m, (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute float kutKat; uniform float kutBoy, kutN; uniform vec3 kutYel, kutPel; uniform vec4 kutOmuz[2]; varying float vKat, vEz; varying vec2 vTel;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
 vKat=(kutKat+1.)/kutN; vTel=uv;
 vEz=min(smoothstep(.8,1.05,distance(position,kutOmuz[0].xyz)/kutOmuz[0].w),smoothstep(.8,1.05,distance(position,kutOmuz[1].xyz)/kutOmuz[1].w));
 vEz*=max(smoothstep(0.,.05,abs(position.x)-kutPel.x),max(smoothstep(0.,.05,position.y-kutPel.y),smoothstep(0.,.05,position.z-kutPel.z)));
 { vec3 d=normalize(objectNormal); float e=vKat*vKat; transformed+=(d*vKat+vec3(0.,-.55,0.)*e+kutYel*e)*kutBoy*vEz; }`);
    sh.fragmentShader = 'uniform sampler2D kutTel, kutOrm; varying float vKat, vEz; varying vec2 vTel;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
 float tel=texture2D(kutTel,vTel*2.6).r, yer=smoothstep(.93,.965,texture2D(kutOrm,vTel).g);
 float ucu=smoothstep(vKat*.92,vKat*.92+.2,tel*yer*smoothstep(.0,.5,vEz));
 if(ucu<.03) discard;
 diffuseColor.a*=ucu*mix(1.,.72,vKat)*mix(.25,1.,step(.9,opacity)); // görünmezken üst üste binen kabuklar da silinsin
 diffuseColor.rgb*=.62+.62*vKat;`);
  }, 'kutkurk');
  const mesh = new THREE.SkinnedMesh(g, m); mesh.name = 'Kurk'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.renderOrder = 1;
  mesh.position.copy(body.position); mesh.quaternion.copy(body.quaternion); mesh.scale.copy(body.scale); mesh.bindMode = body.bindMode; mesh.bind(body.skeleton, body.bindMatrix);
  body.parent.add(mesh); cm.mats.push(m);
  const last = new THREE.Vector3(), now = new THREE.Vector3(), v = new THREE.Vector3(), q = new THREE.Quaternion(); let T = 0;
  const set = (k) => { const n = LAYERS[k] ?? 0; if (n === g.instanceCount && mesh.visible === n > 0) return; g.instanceCount = n; mesh.visible = n > 0; U.kutN.value = n || 1; };
  set(quality);
  cm.fur = { mesh, set, update(dt) { // koşunca ve dönünce teller geriye yatar, dururken rüzgârla oynar
    if (!mesh.visible || dt <= 0) return; T += dt; cm.root.getWorldPosition(now); v.subVectors(now, last).multiplyScalar(-0.13 / dt); last.copy(now); if (v.length() > 1.1) v.setLength(1.1);
    v.applyQuaternion(cm.root.getWorldQuaternion(q).invert()); v.x += 0.12 * Math.sin(T * 1.7); v.z += 0.1 * Math.sin(T * 2.3 + 1); U.kutYel.value.lerp(v, Math.min(1, dt * 7));
  } };
}
