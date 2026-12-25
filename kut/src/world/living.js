import * as THREE from 'three';
import { SH, LIT } from './look.js';
import { heightAt } from './Terrain.js';
import { fbm, mulberry32 } from '../util/noise.js';
import { clamp, smoothstep } from '../util/math.js';
import * as M from './models.js';
import { rockTexture, rockGeo, rockMaterial } from './rock.js';

// Yaşayan dünya: Demir Kale, Gök Tapınağı, Ak Çağlayan, oba kapısı ve çadır avluları;
// gece-gündüz döngüsü, yağmur, yıldızlar ve ufuktaki sıradağ halkası.
// (Kut-Bozkir-V2 sürümünden alındı.)

// ------------------------------------------------------------ yüzey dokuları
const surfaceCache = new Map();

/**
 * Yapı yüzeyleri için 512x512 döşenebilir ayrıntı dokusu ve normal haritası (bir kez üretilir).
 * kind: 'wall' (taş örgü), 'wood' (tahta damarı), 'felt' (keçe), 'crag' (kaba kaya).
 */
export function surfaceTextures(kind) {
  if (surfaceCache.has(kind)) return surfaceCache.get(kind);
  const rng = mulberry32(6151);
  const S = 512;
  const wall = kind === 'wall', wood = kind === 'wood', felt = kind === 'felt';
  // Çok ölçekli döşenebilir gürültü
  const noise = new Float32Array(S * S);
  for (const P of [4, 8, 16, 32, 64, 128, 256, 512]) {
    const grid = Float32Array.from({ length: P * P }, () => rng() - 0.5);
    const at = (x, y) => grid[(x % P) + (y % P) * P];
    for (let j = 0; j < S; j++) {
      const fy = (j * P) / S, iy = fy | 0, ty = fy - iy;
      for (let i = 0; i < S; i++) {
        const fx = (i * P) / S, ix = fx | 0, tx = fx - ix;
        noise[j * S + i] += ((1 - ty) * (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) + ty * (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx)) * 0.15;
      }
    }
  }
  const color = new Uint8ClampedArray(S * S * 4);
  const height = new Float32Array(S * S);
  const stoneTone = Array.from({ length: 128 }, () => rng() * 0.35);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, n = noise[k], grain = rng() - 0.5;
    let v = 0.79 + n * 1.3 + grain * 0.11, hgt = n * 0.28;
    if (wall) {
      // Şaşırtmalı taş sıraları: her taşın kendi tonu, kenarlarda harç
      const row = j >> 6, col = Math.floor((i + (row % 2) * 64) / 128);
      const u = (i + (row % 2) * 64) % 128, w = j % 64;
      const edge = Math.min(u, 127 - u, w, 63 - w) + n * 13 + grain * 2;
      const s = THREE.MathUtils.smoothstep(edge, 0, 6);
      v = (0.45 + stoneTone[row * 4 + (col % 4)] + n + grain * 0.14) * (0.51 + 0.49 * s) + (w < 6 ? 0.07 : 0);
      hgt = s * 0.3 + n * 0.21;
    } else if (wood) {
      v = 0.72 + 0.18 * Math.sin(i * 0.73631 + n * 9 + 2 * Math.sin(j * 0.02454)) + 0.6 * n + grain * 0.08;
      if (i % 64 < 3) v *= 0.45; // tahta aralıkları
      hgt = v * 0.27;
    } else if (felt) {
      v = 0.86 + n * 0.35 + grain * 0.12 + ((i + j) % 2) * 0.07;
      hgt = n * 0.16 + grain * 0.07;
    } else {
      const strata = Math.sin(j * 0.07363 + i * 0.02454 + n * 6);
      v += 0.09 * strata - 0.18 * Math.abs(strata) ** 16;
      hgt += strata * 0.04;
    }
    color.set([255 * v, 255 * v, 255 * v, 255], 4 * k);
    height[k] = hgt;
  }
  const normal = new Uint8ClampedArray(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, h = height[k];
    const dx = (h - height[j * S + ((i + 1) % S)]) * 4, dy = (h - height[((j + 1) % S) * S + i]) * 4;
    const l = 127 / Math.hypot(dx, dy, 1);
    normal.set([128 + dx * l, 128 + dy * l, 128 + l, 255], 4 * k);
  }
  const tex = (data) => {
    const t = new THREE.DataTexture(new Uint8Array(data.buffer), S, S);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const out = { map: tex(color), normalMap: tex(normal), normalScale: new THREE.Vector2(0.66, 0.66) };
  surfaceCache.set(kind, out);
  return out;
}

/**
 * Oba ateşi alevi (V12): kameraya dönük tek düzlemde, gürültüyle kıvrılan alev ve üstünde ince duman.
 * Eski 36 parçalı alev dillerinin yerine; her kare yalnız bir saat değeri değişir.
 */
function buildFlame(parent) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { clock: { value: 0 } },
    vertexShader: `varying vec2 coord;
     void main(){
       coord=uv;
       vec4 base=modelViewMatrix*vec4(0.,0.,0.,1.);
       base.xy+=position.xy;
       gl_Position=projectionMatrix*base;
     }`,
    fragmentShader: `varying vec2 coord; uniform float clock;
   float hash(vec2 p){
     vec3 h=fract(p.xyx*.1031);
     h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
   }
   float noise2d(vec2 p){
     vec2 a=floor(p),s=fract(p);s=s*s*(3.-2.*s);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),s.x),
                mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),s.x),s.y);
   }
   void main(){
     float y=coord.y*4.2,x=(coord.x-.5)*3.4;
     vec2 p=vec2(x*4.,y*1.8-clock*3.7);
     float curl=noise2d(p)*.57+noise2d(p*2.4+clock*.7)*.28+noise2d(p*5.1)*.15;
     float bend=x-y*.12-y*.135*sin(y*2.-clock*2.2)-.31*(curl-.5);
     float core=.69-abs(bend)*1.42-y*.62+1.43*(curl-.49);
     vec3 fire=mix(vec3(2.4,.19,.006),vec3(5.4,2.35,.18),smoothstep(.0,.39,core));
     fire+=vec3(3.8,3.1,1.9)*smoothstep(.39,.8,core);
     float alpha=smoothstep(-.14,.11,core)*smoothstep(.0,.18,y);
     float smoke=(1.-smoothstep(.05,.19+.24*y,abs(bend)))*smoothstep(.52,1.5,y)*(1.-smoothstep(1.6,4.1,y))*smoothstep(.32,.74,curl)*.24;
     gl_FragColor=vec4(mix(vec3(.146,.129,.12),fire,alpha),max(alpha,smoke));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`,
  });
  mat.forceSinglePass = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2).translate(0, 2.1, 0), mat);
  mesh.position.y = 0.13;
  mesh.frustumCulled = false;
  parent.add(mesh);
  return (t, visible) => { mesh.visible = visible; mat.uniforms.clock.value = t; };
}

/** Malzemeye yüzey dokusu ekler; birleştirmede (mergeStatics) geometriye uv yansıtılır. */
export function applySurface(material, kind) {
  Object.assign(material, surfaceTextures(kind));
  material.userData.projection = kind;
  return material;
}

/** Üç düzlemli uv: her üçgen baktığı eksene göre dünya ölçüsünde doku alır (uv'siz geometriler için). */
export function projectUV(geo, kind) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  const scale = kind === 'wood' ? 2.9 : kind === 'wall' ? 5.2 : kind === 'felt' ? 1.85 : 7;
  for (let i = 0; i < p.count; i += 3) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    for (let k = i; k < i + 3; k++) {
      uv[k * 2] = (ax > az ? p.getZ(k) : p.getX(k)) / scale;
      uv[k * 2 + 1] = (ay > Math.max(ax, az) ? (ax > az ? p.getX(k) : p.getZ(k)) : p.getY(k)) / scale;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ------------------------------------------------------------- uzak dağlar
/**
 * Dünyanın çevresinde iki katlı, karlı sıradağ halkası (V23 biçimi). Halka 8 dilime bölünür: her dilim
 * kendi sınır kutusuyla ayrı ağdır, görüş dışındakiler çizilmez. Düşük/orta kalitede her dilim için
 * ikişer atlayan yarım dizin kullanılır (dönen işlev ile seçilir).
 */
function buildMountainRing(scene) {
  const pos = [], col = [], idx = [];
  const low = new THREE.Color('#455970'), mid = new THREE.Color('#7e91a1'), snow = new THREE.Color('#f7fcff');
  const SEG = 960, ROWS = 14, PARTS = 8;
  for (let ring = 0; ring < 2; ring++) for (let s = 0; s <= SEG; s++) {
    const a = ((s % SEG) * Math.PI * 2) / SEG, cx = Math.cos(a), sz = Math.sin(a);
    const big = fbm(cx * 6 + 15, sz * 6 + 17, 5, 43 + ring);
    const ridge = Math.abs(0.5 - fbm(cx * 19, sz * 19, 4, 89 + ring));
    const peak = 13 + ring * 35 + big * 74 + ridge * 68 + 28 * Math.sin(9 * a + ring) * Math.cos(3 * a) - 12 * Math.sin(23 * a)
      + 35 * Math.abs(Math.cos(8 * a + ring)) ** 9 + 9 * Math.sin(47 * a + ring);
    for (let r = 0; r <= ROWS; r++) {
      const f = r / ROWS;
      const m = fbm(cx * 55 + f * 2, sz * 55 - f * 3, 4, 77);
      const dist = 291 + ring * 71 + f * 85 + (64 - 26 * f) * (m - 0.5) + 19 * Math.sin(a * 14 + ring);
      const y = -14 + f * peak + 19 * (m - 0.5);
      const snowK = THREE.MathUtils.smoothstep(y + m * 30 + 10 * Math.sin(27 * a), 105, 148);
      const c = low.clone().lerp(mid, m).lerp(snow, snowK).multiplyScalar(0.59 + m * 0.72);
      pos.push(cx * dist, y, sz * dist);
      col.push(c.r, c.g, c.b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Tam dizin (normaller için) ve dilim başına tam/yarım dizinler
  const V = (ring, s, r) => (ring * (SEG + 1) + s) * (ROWS + 1) + r;
  const quad = (out, ring, s0, s1, r) => out.push(V(ring, s0, r - 1), V(ring, s1, r - 1), V(ring, s1, r), V(ring, s0, r - 1), V(ring, s1, r), V(ring, s0, r));
  for (let ring = 0; ring < 2; ring++) for (let s = 1; s <= SEG; s++) for (let r = 1; r <= ROWS; r++) quad(idx, ring, s - 1, s, r);
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.kutRock = { value: rockTexture('kaya') };
    sh.fragmentShader = `uniform sampler2D kutRock;
    float ridgeHash(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.103,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float ridgeField(vec2 p){ vec2 k=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(ridgeHash(k),ridgeHash(k+vec2(1,0)),f.x),mix(ridgeHash(k+vec2(0,1)),ridgeHash(k+1.),f.x),f.y); }
    ` + sh.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    // V23: oyuk, kaya ve raf katmanlarıyla yamaç; kar çizgisi kayaya göre kırılır
    vec3 wp=cameraPosition+vFogRel;
    vec2 uvRock=vec2(wp.x*.89-wp.z*.71,wp.y);
    uvRock.x+=12.*sin(wp.z*.043+wp.x*.021)+wp.y*.34;
    float gully=ridgeField(uvRock*vec2(.089,.032));
    float rock=ridgeField(uvRock*vec2(.39,.114)+gully*2.7);
    float shelf=ridgeField(uvRock*vec2(.21,.5)+rock);
    float lee=clamp(.08+.54*gully+.67*rock+.19*shelf,0.,1.3);
    float face=texture2D(kutRock,uvRock*.0125).r,fine=texture2D(kutRock,uvRock.yx*vec2(.031,.027)+.3).r; // Adım 32: kaya yüzü
    lee=clamp(lee*(.3+1.4*face)*(.62+.76*fine),0.,1.35);
    float snowM=smoothstep(94.,117.,wp.y+46.*(rock-.52)+44.*(gully-.56)+14.*shelf);
    vec3 scree=mix(vec3(.028,.044,.073),vec3(.26,.235,.215),lee*.76);
    diffuseColor.rgb=.08*diffuseColor.rgb+.92*mix(scree*lee*.65,vec3(.68,.79,.91)*(.46+.57*lee),snowM);
    `);
  };
  const per = SEG / PARTS, parts = [], tmp = new THREE.Vector3();
  for (let p = 0; p < PARTS; p++) {
    const full = [], half = [], box = new THREE.Box3();
    for (let ring = 0; ring < 2; ring++) {
      for (let s = p * per + 1; s <= (p + 1) * per; s++) for (let r = 1; r <= ROWS; r++) quad(full, ring, s - 1, s, r);
      for (let s = p * per + 2; s <= (p + 1) * per; s += 2) for (let r = 1; r <= ROWS; r++) quad(half, ring, s - 2, s, r);
    }
    for (const i of full) box.expandByPoint(tmp.fromBufferAttribute(geo.attributes.position, i));
    const g = new THREE.BufferGeometry();
    for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    const fa = new THREE.Uint32BufferAttribute(full, 1), ha = new THREE.Uint32BufferAttribute(half, 1);
    g.setIndex(fa);
    g.boundingBox = box;
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    scene.add(new THREE.Mesh(g, mat));
    parts.push([g, fa, ha]);
  }
  return (lowRes) => { for (const [g, fa, ha] of parts) g.setIndex(lowRes ? ha : fa); };
}

// ------------------------------------------------- gece-gündüz ve hava durumu
/**
 * Gökyüzü gölgelendiricisine gece (ay, yıldız rengi) ve fırtına karartması ekler; yıldızlar,
 * yağmur çizgileri ve ateşten kıvılcımlar kurar. Dönen fonksiyon her karede (zaman, kamera konumu)
 * ile çağrılır: güneşi döndürür, ışıkları, sisi ve gökyüzünü günün saatine ve havaya göre ayarlar.
 * Gün 8 dakika sürer; world.daylight (0 gece .. 1 gündüz) ve world.weather güncellenir.
 */
function dayCycle(world, rng) {
  const sm = world.sky.material, u = sm.uniforms;
  u.dayLight = { value: 1 };
  u.storm = { value: 0 };
  u.bolt = { value: 0 };
  u.golden = { value: 0 };
  sm.fragmentShader = 'uniform float dayLight, storm, bolt, golden;\n' + sm.fragmentShader.replace('gl_FragColor = vec4( texColor * uSkyScale, 1.0 );', `
    vec3 night = mix(vec3(.045, .082, .154), vec3(.002, .004, .023), smoothstep(-.04, .56, direction.y));
    float moon = max(0., cosTheta); // ay, ışığın geldiği yerde
    night += vec3(.51, .75, 1.) * (.19 * pow(moon, 85.) + 2. * smoothstep(.9987, .99895, moon));
    // Ufukta sıcak, tepede serin gök; güneşin çevresinde parlak hale (V12)
    vec3 skyFinal = mix(night, texColor * uSkyScale * mix(vec3(1.46, .86, .53), vec3(.72, .91, 1.04), smoothstep(.015, .38, direction.y)) + vec3(1.5, .68, .22) * pow(max(cosTheta, 0.), 54.), dayLight);
    // V23: ufukta havanın kalınlığı (gündüz pus ve güneş yönünde sıcak parıltı)
    float air = 1. - smoothstep(.025, .46, direction.y);
    float glow = pow(max(0., cosTheta), 8.);
    skyFinal += dayLight * air * (vec3(.11, .126, .145) + vec3(.24, .122, .048) * glow);
    // Adım 33: altın saat. Ufukta geniş turuncu-pembe kuşak, güneş yönünde daha derin; tepeye doğru morumsu mavi
    float low = 1. - smoothstep(-.02, .42, direction.y), side = .35 + .65 * pow(max(0., .5 + .5 * cosTheta), 2.);
    skyFinal = mix(skyFinal, skyFinal * vec3(1.02, .86, .92) + vec3(.62, .27, .1) * low * low * side + vec3(.2, .09, .13) * low * (1. - low) + vec3(.05, .055, .085) * (1. - low), golden);
    // Fırtına göğü: ufka doğru açılan ağır kurşuni bulut
    gl_FragColor = vec4(mix(min(skyFinal, vec3(4., 3.2, 2.1)), mix(vec3(.06, .075, .1), vec3(.2, .235, .27), low) * (.12 + .88 * dayLight), storm * .92) + bolt * vec3(.34, .42, .6) * (.35 + air), 1.);
  `);
  sm.needsUpdate = true; // çevre haritası bu göğü daha önce çizmişti: söylenmezse eski gölgelendirici (kısılmamış güneş) kullanılmaya devam eder
  const stars = [], rain = [];
  for (let i = 0; i < 1050; i++) {
    const a = rng() * 6.283, y = rng(), r = Math.sqrt(1 - y * y);
    stars.push(424 * r * Math.cos(a), 424 * y, 424 * r * Math.sin(a));
  }
  for (let i = 0; i < 550; i++) {
    const x = rng() * 20 - 10, y = rng() * 16, z = rng() * 20 - 10;
    rain.push(x, y, z, x - 0.07, y + 0.32, z);
  }
  const geo = (a) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  const starPts = new THREE.Points(geo(stars), new THREE.PointsMaterial({ color: 0xd1e8ff, size: 1.55, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false }));
  const rainLines = new THREE.LineSegments(geo(rain), new THREE.LineBasicMaterial({ color: 0xbed5ed, transparent: true, depthWrite: false }));
  const embers = new THREE.Points(geo(new Float32Array(135)), new THREE.PointsMaterial({ size: 0.067, color: 0xffac46, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  // Yıldız ve kıvılcımlar yumuşak, yuvarlak nokta (V12)
  const dotCv = document.createElement('canvas');
  dotCv.width = dotCv.height = 64;
  const dc = dotCv.getContext('2d'), dg = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  dg.addColorStop(0, '#fff'); dg.addColorStop(0.25, '#ffffffe0'); dg.addColorStop(0.54, '#ffffff52'); dg.addColorStop(1, '#ffffff00');
  dc.fillStyle = dg;
  dc.fillRect(0, 0, 64, 64);
  embers.material.map = new THREE.CanvasTexture(dotCv);
  starPts.material.map = embers.material.map;
  starPts.material.size = 2.24;
  embers.position.copy(world.firePos);
  embers.frustumCulled = false;
  rainLines.frustumCulled = false;
  world.scene.add(starPts, rainLines, embers);
  const noon = new THREE.Color(0xffdcb0), dusk = new THREE.Color(0xff8a3e), moonCol = new THREE.Color(0x86b0ff);
  const goldFog = new THREE.Color(0xe2a26c), goldSky = new THREE.Color(0xb7a2c6), grassUp = new THREE.Color(0x857a52), nightUp = new THREE.Color(0x2a3350), stormSun = new THREE.Color(0xc9d6e4), hazeDay = new THREE.Color(0xf2d2a4), hazeGold = new THREE.Color(0xff9a4a);
  let wet = 0;
  const skyDay = new THREE.Color(0x9db7cc), stormFog = new THREE.Color(0x849aaf), up = new THREE.Vector3(0, 1, 0);
  // Gökkuşağı: fırtına dağılırken güneşin karşısında belirir
  const BOW = [0x8a5cff, 0x3f7bff, 0x35c7d8, 0x5fd06a, 0xf0dd55, 0xf09a3c, 0xe5483c], bowGeo = new THREE.RingGeometry(250, 282, 72, BOW.length - 1, 0, Math.PI), bc = [], bcol = new THREE.Color();
  for (let r = 0; r < BOW.length; r++) for (let i = 0; i <= 72; i++) { bcol.set(BOW[r]).multiplyScalar(r === 0 || r === BOW.length - 1 ? 0.25 : 1); bc.push(bcol.r, bcol.g, bcol.b); }
  bowGeo.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
  const bow = new THREE.Mesh(bowGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true }));
  bow.frustumCulled = false; bow.visible = false;
  // Rüzgârda uçuşan yaprak ve ot kırıntıları
  const LEAF = 54, leafSeed = Array.from({ length: LEAF * 4 }, () => rng());
  const leaves = new THREE.Points(geo(new Float32Array(LEAF * 3)), new THREE.PointsMaterial({ size: 0.13, color: 0xc98a3a, map: starPts.material.map, transparent: true, opacity: 0.85, depthWrite: false }));
  leaves.frustumCulled = false;
  world.scene.add(bow, leaves);
  const haze = new THREE.Color();
  let windX = 0, bowK = 0, prevStorm = 0, boltT = 5, lastT = 0;
  world.daylight = 1; world.storm = 0; world.mist = 0;
  world.weather = 'Açık';

  return (t, camPos) => {
    const ang = (t * Math.PI) / 240 + 2.72, sunH = Math.sin(ang);
    const day = smoothstep(-0.18, 0.22, sunH);
    const storm = smoothstep(0.55, 0.93, Math.sin(t * 0.038 - 1.85));
    world.daylight = day; world.sunH = sunH;
    const golden = smoothstep(-0.2, 0.05, sunH) * (1 - smoothstep(0.2, 0.5, sunH)) * (1 - storm);
    // Sabah sisi: güneş doğarken çöker, yükselince dağılır
    const mist = smoothstep(-0.2, 0.06, sunH) * (1 - smoothstep(0.24, 0.52, sunH)) * smoothstep(0, 0.3, Math.cos(ang)) * (1 - storm);
    const dt = clamp(t - lastT, 0, 0.1); lastT = t;
    world.storm = storm; world.mist = mist;
    world.weather = storm > 0.8 ? 'Fırtına' : mist > 0.45 ? 'Sis' : storm > 0.32 ? 'Yağmur' : day < 0.28 ? 'Gece' : sunH < 0.29 ? 'Alacakaranlık' : 'Açık';
    // Güneş yayı; gölge kamerasının eksenleri de güneşle döner
    world.sunDir.set(0.8 * Math.cos(ang), 0.1 + Math.abs(sunH) * 0.61, 0.92).normalize();
    world.sunRight.crossVectors(world.sunDir, up).normalize();
    world.sunUp.crossVectors(world.sunRight, world.sunDir).normalize();
    u.sunPosition.value.copy(world.sunDir);
    u.dayLight.value = day;
    u.storm.value = storm; u.golden.value = golden;
    if (u.cloudCoverage) u.cloudCoverage.value = 0.465 + storm * 0.44;
    u.turbidity.value = 3.2 + storm * 7 + 4 * (1 - smoothstep(0, 0.33, sunH));
    if (storm > 0.7 && (boltT -= dt) <= 0) { boltT = 6 + Math.random() * 9; u.bolt.value = 1; world.struck = true; }
    world.bolt = u.bolt.value = Math.max(0, u.bolt.value - dt * 3.2);
    world.hemi.intensity = (1.3 + 0.8 * day * (1 - 0.5 * storm) + 0.1 * golden + 0.45 * (1 - day)) * (1 + (0.1 + 0.55 * (1 - day)) * storm) + 1.1 * u.bolt.value;
    world.hemi.color.set(0x6f97ea).lerp(skyDay, day).lerp(goldSky, golden * 0.6);
    world.hemi.groundColor.copy(nightUp).lerp(grassUp, day);
    // Ay (gece) -> kızıl (ufukta) -> altın -> öğle; fırtınada güneş bulutun arkasında, renksiz ve zayıf
    world.sun.color.copy(moonCol).lerp(dusk, day).lerp(noon, smoothstep(0.08, 0.5, sunH)).lerp(stormSun, storm * 0.85 * day);
    world.sun.intensity = (1.25 * (1 - day) + 4.75 * smoothstep(-0.14, 0.26, sunH)) * (1 - (0.4 + 0.46 * day) * storm); // gece fırtınasında ay bulutun arasından sızar
    world.scene.environmentIntensity = 1.1 - 0.15 * (1 - day); // gündüz gölgeleri karanlıkta kalmasın
    world.scene.fog.color.set(0x1b2a45).lerp(skyDay, day).lerp(goldFog, golden * 0.62).lerp(stormFog, storm * 0.6 * day).multiplyScalar(1 - (0.1 + 0.4 * day) * storm);
    // Güneş yönündeki pus: öğlen ölçülü (yapıları beyaza boğmaz), altın saatte derin turuncu, gecede ay ışığı
    const ks = SH.kutSun.value, kc = haze.copy(hazeDay).lerp(hazeGold, golden); ks.x = kc.r; ks.y = kc.g; ks.z = kc.b; ks.w = (0.55 + 0.45 * golden) * day * (1 - storm);
    // Yağmur yüzeyleri yavaşça ıslatır, dindikten sonra yaklaşık 40 saniyede kurur
    wet = Math.min(1, Math.max(0, wet + (storm > 0.3 ? 0.13 * storm : -0.025) * dt)); if (world.dryIn) wet = 0;
    SH.kutAir.value.x = wet; SH.kutAir.value.y = day * (1 - storm);
    world.scene.fog.density = 0.0056 + storm * 0.004 + mist * 0.0105;
    // Gökkuşağı yalnız fırtına azalırken ve gündüz
    const want = storm < prevStorm && storm > 0.02 && storm < 0.75 && day > 0.6 && sunH < 0.85 ? 1 : 0; prevStorm = storm;
    bowK += (want - bowK) * Math.min(1, dt * 0.5);
    bow.visible = bowK > 0.02;
    if (bow.visible) {
      bow.material.opacity = 0.2 * bowK;
      const hx = -world.sunDir.x, hz = -world.sunDir.z, hl = Math.hypot(hx, hz) || 1;
      bow.position.set(camPos.x + (hx / hl) * 390, camPos.y - 60, camPos.z + (hz / hl) * 390);
      bow.lookAt(camPos.x, camPos.y - 60, camPos.z);
    }
    // Yapraklar kameranın çevresinde sürüklenir; fırtınada hızlanır
    const lp = leaves.geometry.attributes.position, lv = 2.2 + storm * 7, wrap = (v, r) => ((v % r) + r) % r - r / 2;
    windX += lv * dt;
    for (let i = 0; i < LEAF; i++) {
      const s = i * 4, x = wrap(leafSeed[s] * 34 + windX * (0.7 + leafSeed[s + 3] * 0.6) - camPos.x, 34), z = wrap(leafSeed[s + 1] * 34 + windX * 0.35 - camPos.z, 34);
      lp.setXYZ(i, camPos.x + x, camPos.y - 1.6 + leafSeed[s + 2] * 4.2 + 0.5 * Math.sin(t * (1 + leafSeed[s + 3]) * 1.7 + i), camPos.z + z);
    }
    lp.needsUpdate = true;
    leaves.material.color.setHex(0xc98a3a).multiplyScalar(0.25 + 0.75 * day);
    starPts.position.copy(camPos);
    starPts.material.opacity = (1 - day) * (1 - storm);
    starPts.visible = starPts.material.opacity > 0.015;
    rainLines.visible = storm > 0.01;
    rainLines.material.opacity = (0.13 + 0.15 * day) * storm;
    rainLines.position.copy(camPos);
    rainLines.position.y -= 7;
    if (rainLines.visible) {
      const p = rainLines.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 2) {
        const y = (((rain[3 * i + 1] - t * 14) % 16) + 16) % 16;
        p.setY(i, y);
        p.setY(i + 1, y + 0.32);
      }
      p.needsUpdate = true;
    }
    const e = embers.geometry.attributes.position;
    for (let i = 0; i < e.count; i++) {
      const k = (t * 0.51 + i * 0.618) % 1;
      e.setXYZ(i, 0.49 * Math.sin(i * 34 + t) + k * k * 0.85, 0.4 + k * 2.6, 0.41 * Math.cos(i + t * 1.5));
    }
    e.needsUpdate = true;
  };
}

// ---------------------------------------------------------------- yapılar
const WOOD = 0x633422, IRON = 0x2c414d, STONE = 0xb29e89, RED = 0x9b2721, GOLD = 0xd69d47, TEAL = 0x126575;
const CRAG = [0x74685e, 0x514c48, 0x958577, 0x584f49, 0x657743];

/** Yaşayan dünyayı kurar; her karede çağrılacak güncelleme fonksiyonunu döndürür. */
export function buildLivingWorld(world) {
  const rng = mulberry32(4312);
  const TAU = Math.PI * 2;
  const mats = new Map();
  const glow = new THREE.MeshBasicMaterial({ color: 0xffbc53 });

  /** Ağ ekler: renk numarası verilirse renk başına ortak malzeme (yüzey dokusuyla). */
  function add(parent, geo, colorOrMat, x, y, z) {
    if (!mats.has(colorOrMat)) mats.set(colorOrMat, colorOrMat.isMaterial ? colorOrMat : new THREE.MeshStandardMaterial({ color: colorOrMat, roughness: 0.86 }));
    const m = mats.get(colorOrMat);
    if (!m.map && m.isMeshStandardMaterial) {
      const c = colorOrMat;
      const kind = c === STONE ? 'wall' : c === WOOD ? 'wood' : c === IRON || CRAG.includes(c) ? 'crag' : c === RED || c === TEAL ? 'felt' : null;
      if (kind) applySurface(m, kind);
      if (c === GOLD) { m.metalness = 0.92; m.roughness = 0.34; }
    }
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const box = (p, c, x, y, z, w, h, d) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const cyl = (p, c, x, y, z, rt, rb, h, seg = 10) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
  const spot = (x, z, rot = 0) => world.place(new THREE.Group(), x, z, rot);

  /** Tuğ benzeri sancak: direk, tepelik, kumaş, altın süsler ve saçaklar. */
  function banner(parent, x, y, z, cloth, scale = 1) {
    const g = new THREE.Group();
    parent.add(g);
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    box(g, WOOD, 0, 0, 0, 0.12, 6, 0.12);
    cyl(g, GOLD, 0, 3.3, 0, 0, 0.2, 0.64);
    box(g, GOLD, 0, 2.65, 0, 2.3, 0.09, 0.09);
    box(g, cloth, 0, 0.8, 0.06, 1.82, 3.62, 0.055);
    for (const sx of [-1, 1]) {
      box(g, GOLD, sx * 0.8, 0.8, 0.1, 0.042, 3.62, 0.05);
      for (const sy of [-1, 1]) box(g, GOLD, sx * 0.24, 0.98 + sy * 0.37, 0.12, 0.095, 0.92, 0.054).rotation.z = sx * sy * 0.56;
    }
    for (let i = -2; i <= 2; i++) {
      const len = 0.48 - 0.09 * Math.abs(i);
      box(g, cloth, i * 0.355, -0.98 - len / 2, 0.06, 0.33, len, 0.05);
      box(g, GOLD, i * 0.355, -0.98 - len, 0.08, 0.3, 0.055, 0.05);
    }
    box(g, GOLD, 0, 0.97, 0.13, 0.12, 2.43, 0.04);
    box(g, GOLD, 0, -0.82, 0.12, 1.7, 0.055, 0.06);
    return g;
  }

  /** Kule çatısı: kat kat çatı, kirişler, saçak uçları ve tepe çubuğu. */
  function roof(parent, y, r, sides = 4) {
    for (const [dy, kTop, kBot, h, col] of [[0, 0.98, 1, 0.28, GOLD], [0.98, 0.25, 1, 1.75, IRON], [2.06, 0.05, 0.27, 0.46, GOLD]]) {
      cyl(parent, col, 0, y + dy, 0, r * kTop, r * kBot, h, sides).rotation.y = Math.PI / sides;
    }
    for (let i = 0; i < sides; i++) {
      const g = new THREE.Group();
      g.rotation.y = ((i + 0.5) * TAU) / sides;
      parent.add(g);
      const beam = box(g, GOLD, 0, y + 1, r * 0.625, 0.09, 0.105, Math.hypot(0.75 * r, 1.75));
      beam.rotation.x = Math.atan2(1.75, 0.75 * r);
      cyl(g, GOLD, 0, y + 0.26, r, 0.035, 0.14, 0.68, 6);
    }
    for (let i = 1; i < 6; i++) {
      const rr = r * (1 - (0.75 * i) / 6);
      cyl(parent, 0x152635, 0, y + 0.1 + (1.75 * i) / 6, 0, rr, rr + 0.16, 0.092, sides).rotation.y = Math.PI / sides;
    }
    cyl(parent, GOLD, 0, y + 2.8, 0, 0.02, 0.14, 1.3);
  }

  // Oba kapısı (kaleye giden yolun başı): iki direk, sancaklar, kemer ve renkli kumaş şeritler
  for (const sx of [-1, 1]) {
    const g = spot(sx * 4, -21);
    cyl(g, WOOD, 0, 3, 0, 0.22, 0.34, 6);
    for (let i = 0; i < 6; i++) cyl(g, GOLD, 0, 0.5 + i, 0, 0.34 - i * 0.02, 0.34 - i * 0.02, 0.12);
    banner(g, 0, 4.2, 0.32, RED, 1.22);
    world.addCollider(sx * 4, -21, 0.46);
    world.addCamCyl(sx * 4, -21, 0.4, heightAt(sx * 4, -21), heightAt(sx * 4, -21) + 6.3);
    box(g, WOOD, 0, 5.68, 0, 2.8, 0.24, 0.26).rotation.z = 0.23 * sx;
    cyl(g, glow, 0, 2, 0.52, 0.2, 0.24, 0.52);
  }
  const arch = spot(0, -21);
  { const y = arch.position.y; world.addCamBox(-5, 5, y + 5, y + 6, -21.3, -20.7); }
  box(arch, WOOD, 0, 5.43, 0, 10, 0.46, 0.45);
  box(arch, GOLD, 0, 5.45, 0.24, 10, 0.058, 0.036);
  for (let i = -5; i <= 5; i++) box(arch, i % 2 ? RED : TEAL, i * 0.59, 5 - 0.24 * Math.cos(i * 0.36), 0, 0.27, 0.5 + 0.41 * Math.cos(i * 0.36), 0.06);

  // Çadır avluları: kafes çit, kapı, odun yığını / fıçılar, kilim
  for (const a of [0.45, 1.65, 2.75, 3.95, 5.15]) {
    const x = Math.sin(a) * 17, z = Math.cos(a) * 17;
    const yard = spot(x, z, Math.atan2(-x, -z));
    // Keçe duvarın kuşakları ve saçak halkası (V12)
    for (const y of [0.21, 0.34, 1.61, 1.89]) cyl(yard, y === 0.34 || y === 1.61 ? GOLD : RED, 0, y, 0, 3.24, 3.24, y === 0.21 ? 0.2 : 0.038, 48);
    cyl(yard, RED, 0, 2.23, 0, 2.63, 2.99, 0.166, 48);
    cyl(yard, GOLD, 0, 2.336, 0, 2.56, 2.62, 0.028, 48);
    for (let i = 0; i < 24; i++) {
      const ang = (TAU * i) / 24, seg = new THREE.Group();
      yard.add(seg);
      seg.rotation.y = ang;
      box(seg, GOLD, 0, 1.77, 3.245, 0.22, 0.22, 0.042).rotation.z = Math.PI / 4;
      if (i > 1 && i < 23) {
        for (const sx of [-1, 1]) {
          box(seg, RED, sx * 0.135, 1.14, 3.21, 0.057, 0.41, 0.06).rotation.z = sx * 0.79;
          box(seg, RED, sx * 0.135, 0.86, 3.21, 0.057, 0.41, 0.06).rotation.z = -sx * 0.79;
        }
        box(seg, GOLD, 0, 1, 3.22, 0.13, 0.13, 0.08).rotation.z = Math.PI / 4;
      }
      if (i % 3 === 0 && i !== 0) { // dayanak direkleri, kazıkları ve süs levhaları
        box(seg, WOOD, 0, 0.64, 3.24, 0.047, 1.47, 0.044);
        box(seg, WOOD, 0, 0.88, 3.59, 0.025, 2.07, 0.025).rotation.x = -0.384;
        cyl(seg, WOOD, 0, 0.09, 3.98, 0.042, 0.055, 0.41, 5);
        box(seg, RED, 0, 1.42, 3.29, 0.098, 0.36, 0.05);
        box(seg, GOLD, 0, 1.49, 3.327, 0.089, 0.089, 0.024).rotation.z = 0.785;
      }
      if (i % 2) box(seg, WOOD, 0, 2.71, 1.9, 0.052, 0.056, 3.65).rotation.x = 0.46;
    }
    for (const sx of [-1, 1]) {
      box(yard, WOOD, sx * 0.64, 0.76, 3.16, 0.12, 1.65, 0.26);
      cyl(yard, glow, sx * 0.84, 1.45, 3.23, 0.11, 0.13, 0.29);
    }
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      yard.add(g);
      g.position.set(sx * 2.42, 0, 2.92);
      if (sx > 0) {
        for (let i = 0; i < 3; i++) { // fıçılar
          const b = new THREE.Group();
          g.add(b);
          b.position.set(i * 0.52, 0, 0.24 * Math.sin(i * 4));
          b.scale.setScalar(1 - 0.13 * i);
          cyl(b, WOOD, 0, 0.42, 0, 0.31, 0.34, 0.92, 12);
          for (const y of [0.12, 0.74, 0.89]) cyl(b, IRON, 0, y, 0, 0.35, 0.35, 0.057, 12);
        }
      } else {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) { // odun yığını
          const log = cyl(g, WOOD, i * 0.27 + row * 0.13, 0.11 + row * 0.22, 0, 0.135, 0.13, 1.16 + 0.12 * Math.sin(row + i), 8);
          log.rotation.x = Math.PI / 2;
        }
      }
    }
    for (let i = 0; i < 7; i++) { // kapı kanatları
      box(yard, WOOD, (i - 3) * 0.155, 0.77, 3.245, 0.14, 1.55, 0.072);
      for (const y of [0.25, 1.33]) box(yard, GOLD, (i - 3) * 0.155, y, 3.31, 0.06, 0.06, 0.055);
    }
    for (const y of [0.25, 1.33]) box(yard, IRON, 0, y, 3.29, 1.12, 0.11, 0.05);
    for (const sx of [-1, 1]) { // kapı tokmakları, fener askıları, kilim saçakları
      cyl(yard, WOOD, sx * 0.84, 1.26, 3.23, 0.16, 0.16, 0.073, 8);
      cyl(yard, WOOD, sx * 0.84, 1.64, 3.23, 0.06, 0.21, 0.13, 8);
      for (const k of [-1, 1]) box(yard, WOOD, sx * 0.84 + k * 0.092, 1.45, 3.325, 0.022, 0.36, 0.022);
      box(yard, GOLD, sx * 0.68, 0.081, 4.18, 0.034, 0.02, 2.17);
    }
    box(yard, RED, 0, 0.045, 4.2, 1.55, 0.06, 2.2); // kilim
    for (let i = 0; i < 4; i++) box(yard, GOLD, 0, 0.085, 4.84 + i * 0.1, 1.47, 0.02, 0.036);
  }

  // ------------------------------------------------------------ Demir Kale
  /** Kale kulesi: taş gövde, demir kuşaklar, ahşap mazgallar, çatı ve sancak. */
  function tower(x, z, h) {
    const g = spot(x, z);
    cyl(g, STONE, 0, h / 2 - 0.4, 0, 2.74, 3.6, h + 1, 8);
    for (let i = 1; i <= 4; i++) cyl(g, IRON, 0, (h * i) / 4, 0, 3.68 - i * 0.19, 3.68 - i * 0.19, 0.23, 8);
    for (let i = 0; i < 8; i++) {
      const s = new THREE.Group();
      s.rotation.y = ((i + 0.5) * TAU) / 8;
      g.add(s);
      box(s, IRON, 0, h * 0.61, 2.97, 0.21, 1.14, 0.23);
      box(s, WOOD, 1.1, h + 1.23, 2.79, 0.18, 2.8, 0.19);
      box(s, GOLD, 0, h + 2.18, 2.8, 2.47, 0.08, 0.08);
      for (const sx of [-1, 1]) {
        box(s, WOOD, sx * 0.56, h - 0.18, 2.98, 0.21, 1.31, 0.39).rotation.x = 0.46;
        box(s, WOOD, sx * 0.31, h + 1.32, 2.81, 0.15, 1.54, 0.15);
      }
      box(s, WOOD, 0, h + 0.2, 3, 0.28, 1, 0.42);
    }
    cyl(g, WOOD, 0, h + 1.3, 0, 3, 3, 2.6, 8);
    for (let i = 0; i < 8; i++) { // ışıklı pencereler
      const a = ((i + 0.5) * TAU) / 8;
      box(g, glow, Math.sin(a) * 2.8, h + 1.3, Math.cos(a) * 2.8, 0.38, 1.15, 0.1).rotation.y = a;
    }
    roof(g, h + 2.6, 4.3, 8);
    banner(g, 0, h - 2, 3.34, RED, 1.3);
    world.addCollider(x, z, 3.5).camBox = true;
    world.addCamCyl(x, z, 3.75, g.position.y, g.position.y + h + 5.2);
  }
  for (const sx of [-1, 1]) {
    tower(sx * 6, -70, 10);
    tower(sx * 18, -70, 8);
    tower(sx * 18, -104, 10);
    // Surlar: taş duvar, demir başlık, payandalar, mazgal dişleri
    for (const [x, z, len, alongX, alongZ] of [[sx * 12, -70, 7, 1, 0], [sx * 18, -87, 30, 0, 1], [sx * 9, -104, 18, 1, 0]]) {
      const w = spot(x, z, alongX ? 0 : Math.PI / 2);
      { // kamera engeli: gövde + payandalar (1,46) ve mazgal dişleri (7,5 m)
        const hl = len / 2 + 0.4, ht = 1.5, y = w.position.y;
        if (alongX) world.addCamBox(x - hl, x + hl, y, y + 7.6, z - ht, z + ht);
        else world.addCamBox(x - ht, x + ht, y, y + 7.6, z - hl, z + hl);
      }
      box(w, STONE, 0, 3, 0, len, 6.4, 2);
      box(w, IRON, 0, 6.12, 0, len, 0.42, 2.3);
      for (let i = 2; i < len - 1; i += 5) {
        box(w, IRON, i - len / 2, 2.65, 0, 0.81, 5.5, 2.76);
        box(w, STONE, i - len / 2, 2.53, 0, 0.62, 5.36, 2.92);
      }
      for (let i = 0.5; i < len; i += 2) {
        box(w, STONE, i - len / 2, 6.88, 0, 1.1, 1.26, 1.95);
        world.addCollider(x + alongX * (i - len / 2), z + alongZ * (i - len / 2), 1.39).camBox = true;
      }
    }
    spot(10 * sx, -83).add(M.makeYurt()); // avluda çadırlar
    world.addCollider(10 * sx, -83, 3.32);
  }
  // Kale kapısı
  const gate = spot(0, -70);
  { const y = gate.position.y; world.addCamBox(-5, 5, y + 5.5, y + 9.5, -71.95, -68.05); } // kapı kemeri
  box(gate, WOOD, 0, 7, 0, 10, 2.8, 3);
  box(gate, GOLD, 0, 6, 0, 10, 0.18, 3.1);
  for (let i = -2; i <= 2; i++) box(gate, RED, i * 1.46, 7, 1.54, 1.26, 1.26, 0.16).rotation.z = 0.785;
  for (const sx of [-1, 1]) {
    box(gate, WOOD, sx * 2.49, 2.93, 0, 0.43, 6.35, 3.18);
    box(gate, WOOD, sx * 2, 5.01, 0, 0.49, 2.42, 3.02).rotation.z = sx * 0.72;
    for (let i = 0; i < 5; i++) box(gate, GOLD, sx * 2.49, 0.51 + i * 1.17, 0, 0.54, 0.17, 3.29);
  }
  for (let i = -5; i <= 5; i++) cyl(gate, 0x382519, i * 0.42, 5.43, 0, 0.16, 0.01, 0.96, 5); // kafes dişleri
  box(gate, IRON, 0, 8.47, 0, 9, 0.36, 3.86);
  for (let i = -4; i <= 4; i++) box(gate, STONE, i * 0.95, 9, 0, 0.5, 0.92, 3.51);
  // Han sarayı: iki katlı, kat kat çatılı
  const keep = spot(0, -96);
  for (let i = 0; i < 2; i++) {
    const w = 8 - i * 2;
    box(keep, WOOD, 0, 3 + 7 * i, 0, w * 1.4, 6, w * 1.4);
    roof(keep, 6 + 7 * i, w + 2);
    for (let k = -2; k <= 2; k++) box(keep, glow, k * 1.6, 4 + 7 * i, w * 0.7, 0.52, 1.65, 0.1);
  }
  world.addCollider(0, -96, 7.5).camBox = true;
  { // saray: alt kat + geniş saçak, üst kat + çatı
    const y = keep.position.y;
    world.addCamBox(-5.7, 5.7, y, y + 6.2, -101.7, -90.3);
    world.addCamBox(-7.1, 7.1, y + 6.2, y + 8.6, -103.1, -88.9);
    world.addCamBox(-5.7, 5.7, y + 8.6, y + 15.8, -101.7, -90.3);
  }

  // ---------------------------------------------------------- Gök Tapınağı
  const SX = -132, SZ = 35;
  for (let i = 1; i < 12; i++) { // sütun halkası (giriş boşluğu bırakılır)
    const a = (i * TAU) / 12, x = SX + 10 * Math.cos(a), z = SZ + 10 * Math.sin(a);
    const col = spot(x, z, -a), h = 7 + 2 * Math.cos(a * 2);
    for (let k = 0; k < 3; k++) cyl(col, IRON, 0, 0.3 + k * 0.41, 0, 1.65 - 0.23 * k, 1.8 - 0.23 * k, 0.55, 8);
    cyl(col, STONE, 0, h / 2 + 0.5, 0, 0.82, 1.03, h - 1, 8);
    for (const y of [1.6, h - 0.65, h]) cyl(col, GOLD, 0, y, 0, 1.06, 1.06, 0.2, 8);
    cyl(col, IRON, 0, h + 0.55, 0, 0.1, 1.3, 1.13, 8);
    banner(col, -1.13, h - 2.9, 0, TEAL, 0.76).rotation.y = Math.PI / 2;
    world.addCollider(x, z, 1.58).camBox = true;
    world.addCamCyl(x, z, 1.2, col.position.y, col.position.y + h + 1.2);
  }
  const rune = new THREE.MeshBasicMaterial({ color: 0x79ffee });
  for (let i = 1; i < 12; i++) {
    const a = (i * TAU) / 12;
    const g = spot(SX + 10 * Math.cos(a), SZ + 10 * Math.sin(a), Math.PI / 2 - a);
    for (let k = 0; k < 3; k++) { // parlayan damga levhaları
      const y = 2.27 + k * 0.91;
      box(g, IRON, 0, y, 0.914, 0.64, 0.91, 0.14);
      box(g, rune, 0, y, 1.004, 0.041, 0.66, 0.03);
      for (const sx of [-1, 1]) box(g, rune, sx * 0.128, y + 0.08, 1.007, 0.045, 0.35, 0.031).rotation.z = -sx * (k === 1 ? -0.85 : 0.85);
    }
    if (i < 11) { // sütunlar arası kemer kirişleri
      const b = a + TAU / 24;
      const g2 = spot(SX + 9.67 * Math.cos(b), SZ + 9.67 * Math.sin(b), Math.PI / 2 - b);
      const y = 7 + Math.cos(2 * a) + Math.cos(2 * (a + TAU / 12));
      for (const [col, dy, h] of [[IRON, 0, 0.72], [GOLD, 0.42, 0.1], [STONE, 0.67, 0.4]]) {
        box(g2, col, 0, y + dy, 0, 5.68, h, 1.18).rotation.z = Math.atan2(2 * Math.cos(2 * a) - 2 * Math.cos(2 * (a + TAU / 12)), 5.18);
      }
    }
  }
  const altar = spot(SX, SZ);
  const shrineLight = new THREE.PointLight(0x48efff, 55, 16, 1.65);
  shrineLight.position.set(SX, 16.4, SZ);
  world.scene.add(shrineLight);
  for (let i = 0; i < 4; i++) cyl(altar, IRON, 0, 0.25 + 0.48 * i, 0, 3 - i * 0.52, 3.16 - i * 0.52, 0.51, 12);
  world.addCollider(SX, SZ, 3);
  // Süzülen gök küresi: halkalar ve dönen ışın çarkı
  const orb = new THREE.Group();
  orb.position.set(SX, 16.7, SZ);
  world.scene.add(orb);
  for (let i = 0; i < 2; i++) add(orb, new THREE.TorusGeometry(2 + i * 0.34, 0.085, 6, 44), i ? GOLD : glow, 0, 0, 0).rotation.y = Math.PI / 2;
  add(orb, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0x66efff }), 0, 0, 0).scale.y = 1.65;
  const wheel = new THREE.Group();
  orb.add(wheel);
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Group();
    wheel.add(s);
    s.rotation.x = (i * TAU) / 24;
    box(s, i % 3 ? GOLD : rune, 0, 2.18, 0, 0.13, i % 3 ? 0.15 : 0.81, 0.12);
  }
  for (let i = 0; i < 3; i++) add(altar, new THREE.TorusGeometry(3.7 + i * 0.46, 0.033, 5, 72), i === 1 ? rune : GOLD, 0, 0.09, 0).rotation.x = Math.PI / 2;

  world.mountainLod = buildMountainRing(world.scene);

  // ---------------------------------------------------------- Ak Çağlayan
  /** Çağlayan kayaları: katmanlı, ıslak ve yosunlu (üç biçim, tek malzeme). */
  // Yakındaki sütunlar ince, kıyıdakiler kaba örülür (biçim aynı); hepsi tek ağda birleştiği için uzaklığa göre değişemez
  const rockForms = [[501, { cuts: 15, strata: 0.12, soft: 22, sy: 0.95 }], [502, { cuts: 13, strata: 0.1, soft: 20, sy: 0.9 }], [503, { cuts: 17, strata: 0.13, soft: 24, sy: 0.92 }]];
  const fallRocks = rockForms.map(([q, o]) => rockGeo(q, { ...o, detail: 5 })), sideRocks = rockForms.map(([q, o]) => rockGeo(q, { ...o, detail: 3 }));
  const fallMat = [rockMaterial({ kind: 'kaya', scale: 5.5, moss: 0.55, wet: 0.35, color: '#8f8a84' }), rockMaterial({ kind: 'kaya', scale: 5.5, moss: 1.25, color: '#7f8a62' })];
  let fallN = 0;
  const lumpyRock = (side) => (side ? sideRocks : fallRocks)[fallN++ % 3];
  // Dere yatağının iki yanında basamak basamak kaya duvarları, üstlerinde yosun ve sarkan sarmaşıklar
  for (let n = -8; n <= 8; n++) {
    if (!n) continue;
    const z = 80 + Math.sign(n) * (5.2 + Math.abs(n) * 2), x = 163 - Math.abs(n) * 0.8;
    const g = spot(x, z);
    g.position.y = -3;
    let up = 0;
    for (let i = 0; i < 6; i++) {
      const step = 2.4 + rng() * 1.42;
      up += step;
      const rock = add(g, lumpyRock(Math.abs(n) > 4), fallMat[0], i * 0.9 - 4, up, 0);
      rock.rotation.set(rng() * 0.44, rng() * 2, rng() * 0.4);
      rock.scale.set(5 + rng() * 2, 3.5 + rng() * 2, 2.8 + rng() * 1.6);
      rock.updateMatrix();
      const rp = rock.geometry.attributes.position;
      for (let k = 0; k < 9; k++) {
        const v = new THREE.Vector3().fromBufferAttribute(rp, Math.floor(rng() * rp.count)).applyMatrix4(rock.matrix);
        if (v.x > rock.position.x || v.y < rock.position.y || Math.abs(n) > 5) continue;
        add(g, new THREE.IcosahedronGeometry(1, 0), 0x546b33, v.x, v.y, v.z).scale.set(0.76, 0.35, 0.84);
        for (let t = 0; t < 8; t++) {
          const leaf = add(g, new THREE.OctahedronGeometry(0.25), [0x62752d, 0x38542b, 0x839448][t % 3], v.x - 0.48 - 0.17 * Math.sin(t), v.y - 0.21 * t, v.z + 0.17 * Math.cos(3 * t));
          leaf.scale.set(0.51, 1.56, 0.85);
          leaf.rotation.x = 0.59 * Math.cos(3 * t);
          leaf.rotation.z = -0.22;
        }
      }
      if (i === 5) add(g, lumpyRock(Math.abs(n) > 4), fallMat[1], i * 0.9 - 4, up + 3.1, 0).scale.set(4.5, 1.7, 3.6);
    }
    world.addCollider(x, z, 3.9).camBox = true;
    // Her büyük kaya için köşe noktalarından hesaplanan kutu (yumru kaya kutudan biraz dar)
    g.updateMatrixWorld(true);
    for (const ch of g.children) if (ch.scale.x > 2.5) {
      const b = world.addCamBoxOf(ch, 0.85, 0.5, true);
      // Kaya yer yüzeyine değiyorsa içine yürünmesin
      if (b.y1 > heightAt(b.x, b.z) + 0.5 && b.y0 < heightAt(b.x, b.z) + 1.5) world.addCollider(b.x, b.z, b.r * 0.8).camBox = true;
    }
  }
  const streamRocks = [rockGeo(511, { detail: 3, soft: 20 }), rockGeo(512, { detail: 3, cuts: 9 }), rockGeo(513, { detail: 3, cuts: 13 })];
  for (let i = 0; i < 27; i++) { // derede dağınık taşlar
    const g = spot(145 + rng() * 13, 80 + (i % 2 ? 1 : -1) * (6 + rng() * 8));
    g.position.y = -1.5;
    const r = add(g, streamRocks[i % 3], fallMat[0], 0, 0, 0);
    r.scale.set(1 + rng() * 2, 1 + rng() * 3, 1 + rng());
    r.rotation.set(rng(), rng(), rng());
  }
  const lip = spot(168, 80); // şelalenin döküldüğü kaya dudağı
  lip.position.y = 0;
  add(lip, lumpyRock(), fallMat[0], 0, 12, 0).scale.set(5.5, 4.6, 9);
  box(lip, 0x55aab2, -2.15, 15.97, 0, 4.5, 0.28, 8.7);
  // Akan su perdesi (gölgelendirici) ve köpük
  const falls = new THREE.Group();
  falls.position.set(160, 0, 80);
  world.scene.add(falls);
  const waterMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { clock: { value: 0 }, light: { value: 1 }, kutLit: LIT },
    vertexShader: `varying vec2 tex;
      void main() { tex = uv; vec3 p = position; p.z = 4. * uv.y * uv.y + .27 * sin(uv.x * 47.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 tex; uniform float clock, light; uniform vec3 kutLit;
      void main() {
        float w = tex.x * 106. + sin(tex.x * 29. + tex.y * 3.) * 3. + sin(tex.y * 6. + clock) * .43;
        float f = tex.y * 11. + clock * 4. + sin(w) * 2.;
        float foam = .07 + .22 * sin(3. * f + sin(4. * w)) + .13 * sin(w * 4. + f * 2.) + smoothstep(.4, 1., sin(f) * .38 + sin(w) * .42 + sin(7. * w + f) * .2 + .27) + pow(1. - tex.y, 5.);
        gl_FragColor = vec4(kutLit * mix(vec3(.06, .2, .23), vec3(.8, .9, .93), clamp(foam, 0., 1.)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sheet = add(falls, new THREE.PlaneGeometry(8.8, 18, 60, 16), waterMat, 0, 7.1, 0);
  sheet.rotation.y = Math.PI / 2;
  sheet.castShadow = false;

  // Yumuşak ışık lekesi dokusu (ateş, sis, ışık halesi)
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const cx = cv.getContext('2d'), grad = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(1, '#ffffff00');
  cx.fillStyle = grad;
  cx.fillRect(0, 0, 64, 64);
  const softTex = new THREE.CanvasTexture(cv);
  // Oba ateşi: eski koniler yerine parlak hale ve yükselen alev dilleri
  const fire = world.fires[0];
  for (const f of fire.flames) f.visible = false;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xff7222, opacity: 0.75, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  halo.scale.set(3.2, 3.2, 1);
  halo.position.set(0, 0.58, 0);
  fire.group.add(halo);
  const flame = buildFlame(fire.group);
  const mist = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }), 84);
  // Işık haleleri: tapınak küresi ve kapı fenerleri
  for (const [x, y, z, s, c] of [[SX, 16.7, SZ, 7, 0x42ecff], ...[4, -4].map((x) => [x, heightAt(x, -21) + 2, -20.43, 2, 0xff8924])]) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: c, transparent: true, opacity: 0.44, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.set(x, y, z);
    sp.scale.setScalar(s);
    world.scene.add(sp);
  }
  falls.add(mist);
  mist.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const sky = dayCycle(world, rng);
  return (t, camPos) => {
    // Ateş yalnız yakındayken (105 m) çizilir
    halo.visible = camPos.lengthSq() < 11025;
    flame(t, halo.visible);
    sky(t, camPos);
    wheel.rotation.x = t * 0.21;
    shrineLight.intensity = 75 + 11 * Math.sin(2 * t);
    orb.rotation.y = 0.38 * Math.sin(t);
    orb.position.y = 16.7 + 0.21 * Math.sin(1.6 * t);
    waterMat.uniforms.clock.value = t;
    waterMat.uniforms.light.value = 0.18 + 0.82 * world.daylight;
    // Şelale köpüğü yalnız yakındayken (210 m)
    falls.visible = camPos.distanceToSquared(falls.position) < 44100;
    if (falls.visible) {
      for (let i = 0; i < 84; i++) {
        const k = (t * 1.25 + i * 0.764) % 1;
        dummy.position.set(-0.2 - 3 * k, -1.25 + Math.sin(k * Math.PI) * (i % 4) * 0.57, 4.5 * Math.sin(i * 52));
        dummy.rotation.y = -1.57;
        dummy.scale.setScalar(1.5 + k * 2.7);
        dummy.updateMatrix();
        mist.setMatrixAt(i, dummy.matrix);
      }
      mist.instanceMatrix.needsUpdate = true;
    }
  };
}
