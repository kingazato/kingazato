// maskeyap.mjs <maske klasörü> <hedef.glb>: maske.py çıktısını dokulu tek parça modele çevirir
import { Document, NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTTextureWebP, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'; import { quantize, reorder } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; const [,, B, H] = process.argv, bin = (f, T) => { const b = fs.readFileSync(`${B}/${f}.bin`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const d = new Document(), buf = d.createBuffer(), a = (t, x) => d.createAccessor().setType(t).setArray(x).setBuffer(buf), tx = (f) => d.createTexture(f).setImage(fs.readFileSync(`${B}/${f}.webp`)).setMimeType('image/webp');
d.createExtension(EXTTextureWebP).setRequired(true); const orm = tx('orm');
const m = d.createMaterial('KutMaske').setBaseColorTexture(tx('renk')).setNormalTexture(tx('normal')).setMetallicRoughnessTexture(orm).setRoughnessFactor(1).setMetallicFactor(1);
const p = d.createPrimitive().setIndices(a('SCALAR', bin('i', Uint16Array))).setAttribute('POSITION', a('VEC3', bin('p', Float32Array))).setAttribute('NORMAL', a('VEC3', bin('n', Float32Array))).setAttribute('TEXCOORD_0', a('VEC2', bin('uv', Float32Array))).setMaterial(m);
d.createScene().addChild(d.createNode('Maske').setMesh(d.createMesh('Maske').addPrimitive(p)));
await d.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder }); await io.write(H, d); console.log(H, (fs.statSync(H).size / 1024) | 0, 'KB');
