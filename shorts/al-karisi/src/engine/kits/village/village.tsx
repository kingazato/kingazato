// ENGINE kit VILLAGE (Al Karisi, 2026-12): an Anatolian village in the Ricks Clips toon look.
//  ROOM   (origin)       lohusa room: whitewashed walls with a painted lower band, plank floor, kilim, sedir (raised bed), cradle,
//                         wall niche with an oil lamp, door in the left wall (x = -3), night window in the back wall (z = -2.5)
//  SQUARE (x = +40)      village square by day: mud-brick houses, flat roofs, a stone fountain (cesme), poplars, dirt ground
//  CREEK  (x = -40)      night creek: dark grass, a strip of water with the moon in it, reeds, willows, far hills
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';

export type V3 = [number, number, number];
export const SQ_X = 40, CR_X = -40;
const toon = lookToon;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, s = 3, col = '36,23,38') => { for (let k = 0; k < n; k++) { g.fillStyle = `rgba(${col},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, s, s); } };

// ---------- textures ----------
function plaster(base: string, band: string | null, seed = 3) {   // whitewash; optional painted lower band (1 tile = 2.8 m high wall)
  const [c, g] = cv(512, 512), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(120,90,60,${r() * 0.05})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
  speck(g, 512, 512, 1400, 0.08, r, 2);
  if (band) { g.fillStyle = band; g.fillRect(0, 512 * 0.68, 512, 512 * 0.32); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 512 * 0.68, 512, 6); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 512 * 0.68 + 6, 512, 4); speck(g, 512, 512, 300, 0.1, r, 3); }
  return tx(c);
}
function mudbrick(seed = 5) {
  const [c, g] = cv(512, 512), r = R(seed); g.fillStyle = '#c9a072'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,235,200' : '110,70,40'},${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 70, 14 + r() * 30, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(110,70,40,.22)'; g.lineWidth = 2; for (let row = 0; row < 12; row++) { const y = row * 43 + 20; if (r() < 0.5) continue; for (let x = (row % 2) * 40; x < 512; x += 80) { if (r() < 0.45) g.strokeRect(x, y, 78, 41); } }
  speck(g, 512, 512, 2000, 0.12, r, 2);
  return tx(c);
}
function planks(seed = 8) {
  const [c, g] = cv(256, 256), r = R(seed); g.fillStyle = '#8a5a32'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6; i++) { const y = i * 256 / 6; g.fillStyle = `hsl(25,${38 + r() * 10}%,${30 + r() * 8}%)`; g.fillRect(0, y, 256, 256 / 6 - 3); g.fillStyle = 'rgba(30,15,10,.55)'; g.fillRect(0, y + 256 / 6 - 3, 256, 3);
    for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(40,20,10,.18)'; g.lineWidth = 1; g.beginPath(); const yy = y + 4 + r() * 30; g.moveTo(0, yy); g.bezierCurveTo(80, yy + r() * 6 - 3, 170, yy + r() * 6 - 3, 256, yy); g.stroke(); } }
  return tx(c);
}
function kilim() {   // red / navy / mustard geometric rug
  const [c, g] = cv(512, 768); g.fillStyle = '#a8321f'; g.fillRect(0, 0, 512, 768);
  g.fillStyle = '#f2e3c0'; g.fillRect(0, 0, 512, 40); g.fillRect(0, 728, 512, 40);
  g.fillStyle = '#26324e'; g.fillRect(24, 56, 464, 656); g.fillStyle = '#a8321f'; g.fillRect(48, 80, 416, 608);
  const dia = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.lineTo(x - w, y); g.closePath(); g.fill(); };
  for (const y of [200, 384, 568]) { dia(256, y, 150, 80, '#f2b234'); dia(256, y, 110, 56, '#26324e'); dia(256, y, 60, 30, '#f2e3c0'); dia(256, y, 22, 12, '#a8321f'); }
  for (let y = 100; y < 700; y += 40) { dia(70, y, 12, 14, '#f2e3c0'); dia(442, y, 12, 14, '#f2e3c0'); }
  return tx(c);
}
function quilt() {   // bed cover: floral cotton
  const [c, g] = cv(256, 256), r = R(11); g.fillStyle = '#d9a8b8'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 40; k++) { const x = r() * 256, y = r() * 256; g.fillStyle = r() < 0.5 ? '#f4ead6' : '#b2391f'; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.26) * 6, y + Math.sin(p * 1.26) * 6, 5, 0, 7); g.fill(); } g.fillStyle = '#f2b234'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  return tx(c, 2, 2);
}
function nightWindow() {   // deep blue sky, stars, moon, a far hill line
  const [c, g] = cv(256, 320), r = R(17); const v = g.createLinearGradient(0, 0, 0, 320); v.addColorStop(0, '#0e1638'); v.addColorStop(1, '#2c3a78'); g.fillStyle = v; g.fillRect(0, 0, 256, 320);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.6})`; g.fillRect(r() * 256, r() * 220, 2, 2); }
  const m = g.createRadialGradient(170, 80, 4, 170, 80, 60); m.addColorStop(0, 'rgba(255,250,220,.55)'); m.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = m; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(170, 80, 20, 0, 7); g.fill();
  g.fillStyle = '#0a0f26'; g.beginPath(); g.moveTo(0, 260); g.quadraticCurveTo(80, 220, 150, 250); g.quadraticCurveTo(210, 270, 256, 240); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  return tx(c);
}
function dirt(base = '#c8a77a', seed = 9) { const [c, g] = cv(256, 256), r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 50; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,210' : '100,70,40'},${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
  speck(g, 256, 256, 1500, 0.2, r, 2); for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(90,70,60,.4)'; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 2.5, 0, 7); g.fill(); } return tx(c); }
function grassNight() { const [c, g] = cv(256, 256), r = R(13); g.fillStyle = '#24402f'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? '70,120,80' : '10,25,20'},${0.3 + r() * 0.4})`; g.lineWidth = 1.5; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 4 - r() * 6); g.stroke(); } return tx(c); }
function waterTex() { const [c, g] = cv(512, 256), r = R(23); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#1a2a5a'); v.addColorStop(1, '#0f1a3e'); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(200,215,255,${0.08 + r() * 0.18})`; g.fillRect(r() * 512, r() * 256, 10 + r() * 40, 2); }
  for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(255,245,200,${0.35 + r() * 0.4})`; const w = 20 + r() * 50; g.fillRect(256 - w / 2 + (r() - 0.5) * 40, 20 + k * 9, w, 3); }   // moon path
  return tx(c); }
function sky(top: string, mid: string, bot: string) { const [c, g] = cv(8, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, top); v.addColorStop(0.6, mid); v.addColorStop(1, bot); g.fillStyle = v; g.fillRect(0, 0, 8, 256); const t = tx(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }
function glow() { const [c, g] = cv(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export type VMats = ReturnType<typeof makeMats>;
function makeMats() {
  const wall = plaster('#efe6d4', '#4f8fa8', 3); wall.repeat.set(2, 1);
  const wallF = plaster('#efe6d4', '#4f8fa8', 4); wallF.repeat.set(2, 1);
  const mud = mudbrick(5); mud.repeat.set(1.5, 1);
  const fl = planks(8); fl.repeat.set(3, 3);
  const dr = dirt(); dr.repeat.set(18, 18);
  const gr = grassNight(); gr.repeat.set(20, 20);
  const wt = waterTex(); wt.repeat.set(2, 1);
  const glowT = glow();
  return {
    wall: toon({map: wall}), wallF: toon({map: wallF}), floor: toon({map: fl}), beam: toon({color: '#5a3a22'}), wood: toon({color: '#8a5a32'}), woodL: toon({color: '#b07a44'}), woodD: toon({color: '#4a2a18'}),
    kilim: toon({map: kilim()}), quilt: toon({map: quilt()}), linen: toon({color: '#f6efe0'}), pillow: toon({color: '#f2e3c0'}), red: toon({color: '#c8352a'}), navy: toon({color: '#26324e'}),
    win: new THREE.MeshBasicMaterial({map: nightWindow(), toneMapped: true}), frame: toon({color: '#3f6f86'}), iron: toon({color: '#2e2a33'}), steel: toon({color: '#c8ccd8'}),
    brass: toon({color: '#d8a640'}), glass: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.7, 0.9), transparent: true, opacity: 0.85}),
    flame: new THREE.MeshBasicMaterial({color: new THREE.Color(3.2, 2.0, 0.8)}), soup: toon({color: '#d8892a'}), bowl: toon({color: '#3f8a86'}), copper: toon({color: '#c46a3a'}),
    mud: toon({map: mud}), roof: toon({color: '#8a6a4a'}), roofTop: toon({color: '#a8885e'}), dirt: toon({map: dr}), stone: toon({color: '#cfc4ae'}), stoneD: toon({color: '#a89c86'}),
    leaf: toon({color: '#5f8a3a'}), leafD: toon({color: '#3f6a2a'}), trunk: toon({color: '#6a4a32'}), skyDay: new THREE.MeshBasicMaterial({map: sky('#5f86c8', '#a9c4e4', '#e8dcc0'), side: THREE.BackSide, fog: false, depthWrite: false}),
    grass: toon({map: gr}), water: toon({map: wt, emissive: '#0a1430'}), reed: toon({color: '#2f4a2a'}), hill: toon({color: '#141c36'}), willow: toon({color: '#1f3426'}),
    skyNight: new THREE.MeshBasicMaterial({map: sky('#070b20', '#141f4a', '#2a3a70'), side: THREE.BackSide, fog: false, depthWrite: false}),
    moon: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.1, 1.7), fog: false}), halo: new THREE.MeshBasicMaterial({map: glowT, color: '#fff2c8', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
    lampGlow: new THREE.MeshBasicMaterial({map: glowT, color: '#ffb860', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
  };
}
export const useVillageMats = () => useMemo(() => makeMats(), []);

// ---------- tiny geometry helpers ----------
const B = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const C = (rt: number, rb: number, h: number, s = 16) => new THREE.CylinderGeometry(rt, rb, h, s);
type MP = {m: THREE.Material; p: V3; r?: V3; s?: V3 | number; cast?: boolean};
const M: React.FC<MP & {g: THREE.BufferGeometry}> = ({g, m, p, r, s, cast = true}) => <mesh geometry={g} material={m} position={p} rotation={r ?? [0, 0, 0]} scale={s ?? 1} castShadow={cast} receiveShadow />;

// ============ ROOM ============
export const ROOM = {W: 6, D: 6, H: 2.8, x0: -3, x1: 3, z0: -2.5, z1: 3.5,
  door: {x: -3, z: 0.9, w: 0.95, h: 2.0},            // door in the left wall, hinge at z = door.z + w/2
  needle: [-2.93, 1.45, 0.3] as V3,                 // the needle stuck in the door frame (frame side towards +z... the jamb at z = door.z - w/2 - 0.05)
  sedir: {x: 0.6, z: -1.7, w: 2.2, d: 1.1, h: 0.42}, // raised bed along the back wall
  cradle: [2.2, 0, -0.9] as V3, lamp: [-1.2, 1.55, -2.38] as V3, window: {x: 1.5, y: 1.55, w: 0.9, h: 1.1},
  pillow: [-0.25, 0.52, -1.75] as V3,
};
/** door: open 0..1 (swings into the room) */
export const Room: React.FC<{m: VMats; f: number; door?: number; lampK?: number; needle?: V3 | null; needleRot?: number; scissors?: number; cradleRock?: number; ribbon?: boolean}> =
  ({m, f, door = 0, lampK = 1, needle = ROOM.needle, needleRot = 0, scissors = 1, cradleRock = 0}) => {
  const {W, D, H, x0, x1, z0, z1} = ROOM, dz = ROOM.door, S = ROOM.sedir, wi = ROOM.window;
  const flick = 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1);
  m.lampGlow.opacity = 0.55 * lampK * flick;
  const geo = useMemo(() => ({wall: B(1, 1, 0.12), floor: new THREE.PlaneGeometry(W, D), beam: B(W + 0.2, 0.16, 0.18)}), [W, D]);
  // left wall pieces around the door opening
  const dzA = dz.z - dz.w / 2, dzB = dz.z + dz.w / 2;
  return (<group>
    <mesh geometry={geo.floor} material={m.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (z0 + z1) / 2]} receiveShadow />
    <M g={B(2.4, 0.012, 3.2)} m={m.kilim} p={[0.2, 0.006, 0.4]} cast={false} />
    {/* back wall with window hole: 4 pieces */}
    <M g={B(W, wi.y - wi.h / 2, 0.14)} m={m.wall} p={[0, (wi.y - wi.h / 2) / 2, z0]} />
    <M g={B(W, H - (wi.y + wi.h / 2), 0.14)} m={m.wall} p={[0, (H + wi.y + wi.h / 2) / 2, z0]} />
    <M g={B(wi.x - wi.w / 2 - x0, wi.h, 0.14)} m={m.wall} p={[(x0 + wi.x - wi.w / 2) / 2, wi.y, z0]} />
    <M g={B(x1 - (wi.x + wi.w / 2), wi.h, 0.14)} m={m.wall} p={[(x1 + wi.x + wi.w / 2) / 2, wi.y, z0]} />
    <M g={B(wi.w, wi.h, 0.02)} m={m.win} p={[wi.x, wi.y, z0 - 0.06]} cast={false} />
    <M g={B(wi.w + 0.14, 0.08, 0.22)} m={m.frame} p={[wi.x, wi.y - wi.h / 2 - 0.02, z0 + 0.06]} />
    <M g={B(wi.w + 0.14, 0.07, 0.16)} m={m.frame} p={[wi.x, wi.y + wi.h / 2, z0 + 0.04]} />
    <M g={B(0.06, wi.h, 0.16)} m={m.frame} p={[wi.x - wi.w / 2, wi.y, z0 + 0.04]} /><M g={B(0.06, wi.h, 0.16)} m={m.frame} p={[wi.x + wi.w / 2, wi.y, z0 + 0.04]} />
    <M g={B(0.04, wi.h, 0.06)} m={m.frame} p={[wi.x, wi.y, z0 + 0.03]} /><M g={B(wi.w, 0.04, 0.06)} m={m.frame} p={[wi.x, wi.y + 0.1, z0 + 0.03]} />
    {/* right wall, front wall stub (camera side stays open most of the time) */}
    <M g={B(0.14, H, D)} m={m.wallF} p={[x1, H / 2, (z0 + z1) / 2]} />
    {/* left wall with the door opening */}
    <M g={B(0.14, H, dzA - z0)} m={m.wallF} p={[x0, H / 2, (z0 + dzA) / 2]} />
    <M g={B(0.14, H, z1 - dzB)} m={m.wallF} p={[x0, H / 2, (dzB + z1) / 2]} />
    <M g={B(0.14, H - dz.h, dz.w)} m={m.wallF} p={[x0, (H + dz.h) / 2, dz.z]} />
    {/* door frame + leaf (hinge at dzB, swings into the room) */}
    <M g={B(0.2, dz.h + 0.08, 0.08)} m={m.woodD} p={[x0 + 0.02, dz.h / 2, dzA - 0.04]} /><M g={B(0.2, dz.h + 0.08, 0.08)} m={m.woodD} p={[x0 + 0.02, dz.h / 2, dzB + 0.04]} />
    <M g={B(0.2, 0.1, dz.w + 0.16)} m={m.woodD} p={[x0 + 0.02, dz.h + 0.04, dz.z]} />
    <group position={[x0 + 0.04, 0, dzB]} rotation={[0, -door * 1.35, 0]}>
      <M g={B(0.06, dz.h - 0.02, dz.w - 0.02)} m={m.wood} p={[0, dz.h / 2, -dz.w / 2]} />
      {[0.4, 1.0, 1.6].map((y) => <M key={y} g={B(0.075, 0.08, dz.w - 0.1)} m={m.woodD} p={[0.005, y, -dz.w / 2]} />)}
      <M g={new THREE.SphereGeometry(0.035, 10, 8)} m={m.iron} p={[0.06, 1.0, -dz.w + 0.12]} />
    </group>
    {/* outside the door: dark night yard */}
    <M g={B(0.1, dz.h, dz.w)} m={m.navy} p={[x0 - 0.8, dz.h / 2, dz.z]} cast={false} />
    {/* ceiling beams + ceiling */}
    <M g={B(W, 0.06, D)} m={m.woodD} p={[0, H + 0.03, (z0 + z1) / 2]} cast={false} />
    {[-1.8, -0.6, 0.6, 1.8, 3.0].map((z) => <M key={z} g={geo.beam} m={m.beam} p={[0, H - 0.08, z]} cast={false} />)}
    {/* sedir (raised wooden bed) with mattress, quilt and pillows */}
    <M g={B(S.w, S.h - 0.12, S.d)} m={m.wood} p={[S.x, (S.h - 0.12) / 2, S.z]} />
    <M g={B(S.w + 0.04, 0.05, S.d + 0.04)} m={m.woodD} p={[S.x, S.h - 0.12, S.z]} />
    <M g={B(S.w - 0.05, 0.14, S.d - 0.05)} m={m.linen} p={[S.x, S.h - 0.03, S.z]} />
    <M g={B(S.w * 0.62, 0.06, S.d - 0.02)} m={m.quilt} p={[S.x + S.w * 0.18, S.h + 0.06, S.z + 0.01]} />
    <M g={new THREE.SphereGeometry(0.3, 18, 12)} m={m.pillow} p={ROOM.pillow} s={[1.15, 0.38, 0.7]} />
    <M g={new THREE.SphereGeometry(0.3, 18, 12)} m={m.red} p={[S.x - S.w / 2 + 0.25, S.h + 0.25, z0 + 0.22]} s={[0.9, 0.85, 0.35]} />
    {/* scissors peeking out from under the pillow (0 = hidden, 1 = tucked) */}
    {scissors > 0 && <Scissors m={m} p={[ROOM.pillow[0] + 0.32 - 0.25 * (1 - scissors), ROOM.pillow[1] - 0.02, ROOM.pillow[2] + 0.12]} ry={-0.5} />}
    {/* cradle (besik) on rockers */}
    <group position={ROOM.cradle} rotation={[0, 0.25, Math.sin(f * 0.09) * 0.06 * cradleRock]}>
      <M g={new THREE.TorusGeometry(0.42, 0.03, 8, 24, Math.PI)} m={m.woodD} p={[0, 0.42, 0.26]} r={[0, 0, Math.PI]} />
      <M g={new THREE.TorusGeometry(0.42, 0.03, 8, 24, Math.PI)} m={m.woodD} p={[0, 0.42, -0.26]} r={[0, 0, Math.PI]} />
      <M g={B(0.8, 0.3, 0.5)} m={m.woodL} p={[0, 0.3, 0]} />
      <M g={B(0.74, 0.04, 0.44)} m={m.linen} p={[0, 0.46, 0]} />
      <M g={B(0.05, 0.55, 0.5)} m={m.woodD} p={[-0.42, 0.5, 0]} /><M g={B(0.05, 0.55, 0.5)} m={m.woodD} p={[0.42, 0.5, 0]} />
      <M g={C(0.03, 0.03, 0.9, 8)} m={m.woodD} p={[0, 0.8, 0]} r={[0, 0, Math.PI / 2]} />
      {/* swaddled baby */}
      <M g={new THREE.CapsuleGeometry(0.09, 0.2, 6, 12)} m={m.pillow} p={[0.04, 0.52, 0]} r={[0, 0, Math.PI / 2]} />
      <M g={new THREE.SphereGeometry(0.075, 14, 10)} m={m.linen} p={[-0.2, 0.54, 0]} />
      <M g={C(0.08, 0.08, 0.06, 12)} m={m.red} p={[-0.2, 0.58, 0]} r={[0, 0, 0]} />
    </group>
    {/* wall niche (ocak/tokmak) with the oil lamp */}
    <M g={B(0.7, 0.06, 0.28)} m={m.woodD} p={[ROOM.lamp[0], ROOM.lamp[1] - 0.2, z0 + 0.12]} />
    <OilLamp m={m} p={[ROOM.lamp[0], ROOM.lamp[1] - 0.17, z0 + 0.16]} k={lampK * flick} />
    {/* copper pot + jug on the floor, a low stool by the door, a chest */}
    <M g={C(0.18, 0.14, 0.22, 16)} m={m.copper} p={[2.55, 0.11, -2.15]} />
    <M g={C(0.1, 0.16, 0.42, 14)} m={m.copper} p={[2.6, 0.21, -1.6]} />
    <M g={B(0.9, 0.5, 0.5)} m={m.woodL} p={[2.45, 0.25, 1.6]} r={[0, Math.PI / 2, 0]} />
    <M g={B(0.92, 0.08, 0.52)} m={m.red} p={[2.45, 0.52, 1.6]} r={[0, Math.PI / 2, 0]} />
    <M g={C(0.2, 0.22, 0.38, 12)} m={m.woodL} p={[-2.25, 0.19, 0.0]} />
    {/* the needle */}
    {needle && <Needle m={m} p={needle} ry={needleRot} />}
  </group>);
};
export const OilLamp: React.FC<{m: VMats; p: V3; k: number}> = ({m, p, k}) => (<group position={p}>
  <M g={C(0.07, 0.09, 0.08, 16)} m={m.brass} p={[0, 0.04, 0]} />
  <M g={C(0.02, 0.03, 0.04, 12)} m={m.brass} p={[0, 0.1, 0]} />
  <M g={new THREE.SphereGeometry(0.07, 16, 12)} m={m.glass} p={[0, 0.2, 0]} s={[1, 1.4, 1]} cast={false} />
  <M g={new THREE.ConeGeometry(0.018, 0.06, 8)} m={m.flame} p={[0, 0.18, 0]} s={[1, 0.8 + 0.4 * k, 1]} cast={false} />
  <mesh geometry={new THREE.PlaneGeometry(1, 1)} material={m.lampGlow} position={[0, 0.2, 0.05]} scale={0.9} />
</group>);
/** sewing needle (big enough to read: ~16 cm, a hero prop) with a red thread */
export const Needle: React.FC<{m: VMats; p: V3; ry?: number; rz?: number; s?: number}> = ({m, p, ry = 0, rz = 0, s = 1}) => (<group position={p} rotation={[0, ry, rz]} scale={s}>
  <M g={C(0.006, 0.0015, 0.16, 8)} m={m.steel} p={[0.08, 0, 0]} r={[0, 0, -Math.PI / 2]} />
  <M g={new THREE.TorusGeometry(0.008, 0.002, 6, 10)} m={m.steel} p={[0.004, 0, 0]} r={[0, Math.PI / 2, 0]} />
  <M g={new THREE.TorusGeometry(0.05, 0.004, 6, 20, Math.PI * 1.3)} m={m.red} p={[-0.01, -0.045, 0]} r={[0, 0, 1.2]} />
</group>);
export const Scissors: React.FC<{m: VMats; p: V3; ry?: number}> = ({m, p, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
  <M g={B(0.2, 0.012, 0.024)} m={m.steel} p={[0.1, 0, 0.012]} r={[0, 0.12, 0]} /><M g={B(0.2, 0.012, 0.024)} m={m.steel} p={[0.1, 0.004, -0.012]} r={[0, -0.12, 0]} />
  <M g={new THREE.TorusGeometry(0.035, 0.01, 6, 14)} m={m.iron} p={[-0.03, 0, 0.03]} r={[Math.PI / 2, 0, 0]} /><M g={new THREE.TorusGeometry(0.035, 0.01, 6, 14)} m={m.iron} p={[-0.03, 0, -0.03]} r={[Math.PI / 2, 0, 0]} />
</group>);
export const Bowl: React.FC<{m: VMats; p: V3}> = ({m, p}) => (<group position={p}>
  <M g={new THREE.SphereGeometry(0.1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)} m={m.bowl} p={[0, 0.08, 0]} />
  <M g={C(0.095, 0.095, 0.01, 16)} m={m.soup} p={[0, 0.07, 0]} />
</group>);
export const Bucket: React.FC<{m: VMats; p: V3}> = ({m, p}) => (<group position={p}>
  <M g={C(0.16, 0.12, 0.3, 16)} m={m.copper} p={[0, 0.15, 0]} />
  <M g={new THREE.TorusGeometry(0.15, 0.008, 6, 16, Math.PI)} m={m.iron} p={[0, 0.3, 0]} />
</group>);

// ============ SQUARE (day) ============
const HOUSES: [number, number, number, number, number, number][] = [   // x, z, w, d, h, ry   (relative to SQ_X)
  [-6.5, -6, 4.2, 3.4, 2.9, 0.1], [-1.2, -8, 4.8, 3.6, 3.2, 0], [4.4, -6.6, 4, 3.2, 2.7, -0.12], [9.4, -4, 3.6, 3.4, 3, -0.5], [-10.5, -2.6, 3.6, 3.2, 2.8, 0.55],
  [-12, -9, 4, 3.2, 3.0, 0.2], [12, -10, 4.2, 3.6, 3.2, -0.3], [2, -14, 5, 4, 3.4, 0.05],
];
export const SQUARE = {fountain: [SQ_X + 1.6, 0, -2.6] as V3};
export const Square: React.FC<{m: VMats}> = ({m}) => {
  return (<group>
    <mesh geometry={new THREE.SphereGeometry(200, 24, 12)} material={m.skyDay} position={[SQ_X, 0, 0]} />
    <mesh geometry={new THREE.PlaneGeometry(90, 90)} material={m.dirt} rotation={[-Math.PI / 2, 0, 0]} position={[SQ_X, 0, 0]} receiveShadow />
    {HOUSES.map(([x, z, w, d, h, ry], i) => <group key={i} position={[SQ_X + x, 0, z]} rotation={[0, ry, 0]}>
      <M g={B(w, h, d)} m={m.mud} p={[0, h / 2, 0]} />
      <M g={B(w + 0.3, 0.18, d + 0.3)} m={m.roof} p={[0, h + 0.09, 0]} />
      <M g={B(w + 0.1, 0.1, d + 0.1)} m={m.roofTop} p={[0, h + 0.23, 0]} />
      {[-0.35, -0.15, 0.05, 0.25].map((t) => <M key={t} g={C(0.05, 0.05, 0.5, 6)} m={m.woodD} p={[t * w, h + 0.05, d / 2 + 0.18]} r={[Math.PI / 2, 0, 0]} />)}
      <M g={B(0.9, 1.8, 0.06)} m={m.woodD} p={[-w * 0.2, 0.9, d / 2 + 0.02]} />
      <M g={B(0.6, 0.6, 0.06)} m={m.frame} p={[w * 0.25, 1.6, d / 2 + 0.02]} />
      <M g={B(0.5, 0.5, 0.07)} m={m.navy} p={[w * 0.25, 1.6, d / 2 + 0.03]} />
    </group>)}
    {/* fountain (cesme): stone wall with a spout and a trough */}
    <group position={SQUARE.fountain}>
      <M g={B(1.6, 1.9, 0.5)} m={m.stone} p={[0, 0.95, -0.2]} />
      <M g={new THREE.CylinderGeometry(0.8, 0.8, 0.5, 20, 1, false, 0, Math.PI)} m={m.stone} p={[0, 1.9, -0.2]} r={[Math.PI / 2, 0, Math.PI / 2]} s={[1, 0.5, 1]} />
      <M g={B(1.8, 0.45, 0.7)} m={m.stoneD} p={[0, 0.22, 0.35]} />
      <M g={B(1.6, 0.05, 0.5)} m={m.water} p={[0, 0.44, 0.35]} cast={false} />
      <M g={C(0.03, 0.03, 0.25, 8)} m={m.brass} p={[0, 1.05, 0.1]} r={[Math.PI / 2, 0, 0]} />
    </group>
    {/* poplars + a mulberry */}
    {[[-15, -12], [-8, -13], [15, -7], [7, -16], [-4, -15]].map(([x, z], i) => <group key={i} position={[SQ_X + x, 0, z]}>
      <M g={C(0.12, 0.16, 2.2, 8)} m={m.trunk} p={[0, 1.1, 0]} /><M g={new THREE.SphereGeometry(1, 12, 10)} m={i % 2 ? m.leaf : m.leafD} p={[0, 4, 0]} s={[0.9, 2.8, 0.9]} />
    </group>)}
    <group position={[SQ_X - 4.2, 0, -1.8]}><M g={C(0.18, 0.24, 1.8, 8)} m={m.trunk} p={[0, 0.9, 0]} /><M g={new THREE.SphereGeometry(1.6, 14, 10)} m={m.leaf} p={[0, 2.6, 0]} s={[1.2, 0.85, 1.2]} /></group>
    <M g={B(2.2, 0.42, 0.45)} m={m.woodL} p={[SQ_X - 4.2, 0.21, -0.6]} />
  </group>);
};

// ============ CREEK (night) ============
const FIRE = new THREE.MeshBasicMaterial({color: '#fff0a0', fog: false, toneMapped: false});
const FFG = new THREE.SphereGeometry(0.035, 8, 6);
const GLITTER = new THREE.MeshBasicMaterial({color: '#e4ecff', transparent: true, opacity: 0.35, depthWrite: false});
export const CREEK = {water: {z: -2.5, w: 3.2}, bank: [CR_X, 0, -0.6] as V3};
export const Creek: React.FC<{m: VMats; f: number}> = ({m, f}) => {
  const wz = CREEK.water.z, ww = CREEK.water.w;
  const t = m.water.map!; t.offset.x = (f * 0.0008) % 1;
  return (<group>
    <mesh geometry={new THREE.SphereGeometry(200, 24, 12)} material={m.skyNight} position={[CR_X, 0, 0]} />
    <mesh geometry={new THREE.CircleGeometry(4, 24)} material={m.halo} position={[CR_X + 6, 26, -120]} />
    <mesh geometry={new THREE.CircleGeometry(1.6, 24)} material={m.moon} position={[CR_X + 6, 26, -119]} />
    <mesh geometry={new THREE.PlaneGeometry(120, 60)} material={m.grass} rotation={[-Math.PI / 2, 0, 0]} position={[CR_X, 0, 20 + wz + ww / 2]} receiveShadow />
    <mesh geometry={new THREE.PlaneGeometry(120, 60)} material={m.grass} rotation={[-Math.PI / 2, 0, 0]} position={[CR_X, 0, wz - ww / 2 - 30]} receiveShadow />
    <mesh geometry={new THREE.PlaneGeometry(120, ww)} material={m.water} rotation={[-Math.PI / 2, 0, 0]} position={[CR_X, -0.06, wz]} receiveShadow />
    {/* far hills */}
    {[[-30, -60, 30, 9], [10, -70, 40, 12], [45, -55, 28, 8]].map(([x, z, r, h], i) => <M key={i} g={new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)} m={m.hill} p={[CR_X + x, 0, z]} s={[r, h, r * 0.4]} cast={false} />)}
    {/* reeds along both banks */}
    {Array.from({length: 70}, (_, i) => { const r = R(i + 7); const x = (r() - 0.5) * 30, side = r() < 0.5 ? -1 : 1, z = wz + side * (ww / 2 + 0.1 + r() * 0.5), h = 0.5 + r() * 0.7;
      return <M key={i} g={C(0.008, 0.015, h, 5)} m={m.reed} p={[CR_X + x, h / 2, z]} r={[(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3]} cast={false} />; })}
    {/* willows */}
    {[[-7, -6.5], [6, -7.5], [-14, 2], [13, 1.5]].map(([x, z], i) => <group key={i} position={[CR_X + x, 0, z]}>
      <M g={C(0.2, 0.3, 2.4, 8)} m={m.trunk} p={[0, 1.2, 0]} /><M g={new THREE.SphereGeometry(1.8, 14, 10)} m={m.willow} p={[0, 3.0, 0]} s={[1.2, 1.1, 1.2]} />
    </group>)}
    {/* stepping stones */}
    {[[-0.8, 0.2], [0.4, -0.3], [1.5, 0.15]].map(([x, dz], i) => <M key={i} g={new THREE.SphereGeometry(0.3, 10, 6)} m={m.stoneD} p={[CR_X + x, -0.02, wz - ww / 2 - 0.15 + dz]} s={[1, 0.3, 0.8]} />)}
    {/* v2: near-bank rocks + cattails so the bank is not an empty plane */}
    {Array.from({length: 14}, (_, i) => { const r = R(i + 91); const x = (r() - 0.5) * 14, z = wz + ww / 2 + 0.4 + r() * 4.5, sc = 0.12 + r() * 0.22;
      return <M key={'k' + i} g={new THREE.SphereGeometry(1, 9, 6)} m={m.stoneD} p={[CR_X + x, 0, z]} s={[sc * 1.3, sc * 0.55, sc]} />; })}
    {Array.from({length: 26}, (_, i) => { const r = R(i + 211); const x = (r() - 0.5) * 16, side = r() < 0.7 ? 1 : -1, z = wz + side * (ww / 2 + 0.05 + r() * 0.35), h = 0.7 + r() * 0.6;
      return <group key={'c' + i} position={[CR_X + x, 0, z]} rotation={[(r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25]}>
        <M g={C(0.007, 0.012, h, 5)} m={m.reed} p={[0, h / 2, 0]} cast={false} /><M g={C(0.028, 0.028, 0.14, 7)} m={m.trunk} p={[0, h - 0.05, 0]} cast={false} /></group>; })}
    {/* moon glitter on the water, fireflies */}
    <mesh geometry={new THREE.PlaneGeometry(1.1, ww * 0.95)} material={GLITTER} rotation={[-Math.PI / 2, 0, 0]} position={[CR_X + 2.2, -0.04, wz]} />
    {Array.from({length: 22}, (_, i) => { const r = R(i + 333); const x = (r() - 0.5) * 12, z = wz - 1 + r() * 6, y = 0.5 + r() * 1.3, ph = r() * 6.28, sp = 0.02 + r() * 0.03;
      const on = 0.5 + 0.5 * Math.sin(f * 0.11 + ph * 3);
      return <mesh key={'ff' + i} geometry={FFG} material={FIRE} scale={0.6 + 0.6 * on} position={[CR_X + x + Math.sin(f * sp + ph) * 0.35, y + Math.sin(f * sp * 1.7 + ph) * 0.15, z + Math.cos(f * sp + ph) * 0.3]} />; })}
  </group>);
};
