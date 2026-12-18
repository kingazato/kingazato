import * as THREE from 'three';
import { mat, glow, at } from './models.js';

// Dosyası olmayan, kodla yapılan silahlar. Hepsi +Y yönünde uzanır, alt ucu y=0'dadır.
const cyl = (rt, rb, h, m, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);

function staff() {
  // Kam asası: eğri ağaç sap, tepede gök taşı, şeritler ve çıngıraklar
  const g = new THREE.Group();
  const wood = mat('#5b3a1f', { roughness: 0.85 });
  const gold = mat('#c9a03a', { metalness: 0.6, roughness: 0.4 });
  g.add(at(cyl(0.035, 0.045, 1.55, wood), 0, 0.775, 0));
  g.add(at(cyl(0.05, 0.05, 0.06, gold), 0, 1.5, 0));
  for (const s of [-1, 1]) g.add(at(cyl(0.02, 0.03, 0.32, wood, 6), s * 0.09, 1.66, 0, 0, 0, -s * 0.6)); // çatal
  g.add(at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 1), glow('#7fd4ff', 3)), 0, 1.68, 0)); // gök taşı
  const ribbons = ['#d23a2a', '#e8e0c8', '#2f6aa8'];
  ribbons.forEach((c, i) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.008), mat(c, { side: THREE.DoubleSide }));
    g.add(at(r, Math.cos(i * 2.1) * 0.05, 1.33, Math.sin(i * 2.1) * 0.05, 0.1, i * 2.1, 0.12));
  });
  for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), gold), Math.cos(i * 2.1) * 0.06, 1.44, Math.sin(i * 2.1) * 0.06));
  return g;
}

function drum() {
  // Tüngür (kam davulu): deri yüz, ağaç çember, yüzünde dünya ağacı işareti
  const g = new THREE.Group();
  const rim = cyl(0.3, 0.3, 0.09, mat('#6b4423', { roughness: 0.8 }), 24);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const skin = new THREE.Mesh(new THREE.CircleGeometry(0.285, 24), mat('#d9c39a', { roughness: 0.9 }));
  skin.position.z = 0.047;
  g.add(skin);
  const ink = mat('#8a1f1f');
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.004), ink), 0, 0, 0.05));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.004), ink), 0, 0.02, 0.05));
  for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.004), ink), s * 0.06, 0.13, 0.05, 0, 0, s * 0.7));
  g.position.y = 0.3;
  const root = new THREE.Group();
  root.add(g);
  return root;
}

export const WEAPON_BUILDERS = { staff, drum };
