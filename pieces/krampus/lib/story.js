// =====================================================================
//  KRAMPUS — long video (16:9, ~4.5 min), voiced. Built as 5 parts (giris, kim, koken, gece, bugun);
//  each part is its own piece (pieces/krampus/<id>) with SEGID set in its head. Lines + voice durations come
//  from lib/lines.js and lib/durs.js (generated). NO "ğ" or "İ" in on-screen text (Comic Neue lacks them).
// =====================================================================
const FPS = 24, W = 1920, H = 1080;
const BPM = 120, BEAT = 60 / BPM, E8 = BEAT / 2, E16 = BEAT / 4;
const SAFE = { top: 70, bottom: 60, right: 60 };
const HAND = '"Comic Neue", "Ink Free", "Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive';
const CX = W / 2;
const FACT = ['Biliyor muydun?', 'Demre\'de Aziz Nikolaos Kilisesi bugün de ziyaret edilebilir.', 'Yani Noel Baba\'nın hikâyesi Anadolu\'da başladı.'];
const CAM = {
  hook: { z: [1.0, 1.1], p: [[960, 540], [1250, 470]] }, reveal: { z: [1.15, 1.0] }, map: { z: [1.0, 1.05] }, title: { z: [1.08, 1.0] },
  portrait: { z: [1.0, 1.08] }, portrait2: { z: [1.08, 1.0] }, tongue: { z: [1.1, 1.6], p: [[960, 600], [960, 800]] }, feet: { z: [1.05, 1.15], p: [[960, 700], [960, 820]] },
  birch: { z: [1.0, 1.1], p: [[960, 540], [1150, 420]] }, basket: { z: [1.0, 1.25], p: [[960, 540], [1150, 560]] },
  coins2: { z: [1.2, 1.5], p: [[1300, 600], [1300, 650]] }, saint: { z: [1.08, 1.0] }, vs: { z: [1.0, 1.04] }, outro: { z: [1.06, 1.0] },
};
const SEGS = {};
LINES.forEach(([part, sc, cap, v], i) => {
  (SEGS[part] = SEGS[part] || { key: 'D', mood: 'dark', shots: [] }).shots.push(Object.assign({ id: i, d: SDUR[i], v: VDUR[i], sc: sc === 'fact' ? 'fact' : 'kr_' + sc, name: sc, cap: cap || null, fact: sc === 'fact' ? FACT : undefined }, CAM[sc] || {}));
});
SEGS.kapak = { key: 'D', mood: 'dark', shots: [{ id: 99, d: 2, sc: 'kr_cover', name: 'cover', cap: null, z: [1, 1] }] };
const SEG = SEGS[SEGID];
let _t = 0;
SEG.shots.forEach((s) => { s.t0 = _t; _t += s.d; s.t1 = _t; });
const DURATION = _t;
const NFRAMES = Math.round(DURATION * FPS);
const LOOP_T = NFRAMES / FPS;
const SHOT_LIST = SEG.shots.map((s) => [s.t0, s.sc, 'kb']);
const ERA_LIST = SEG.shots.map((s) => [s.t0, s.t1, () => drawShot(s)]);
const SHOTS = SEG.shots.map((s, i) => [s.sc, i, s.t0, s.t1, s.sc]);
const TIMELINE = {
  width: W, height: H, fps: FPS, bpm: BPM, duration: DURATION, frames: NFRAMES, loop: LOOP_T, safe: SAFE, format: 'F5',
  shots: SHOTS.map(([key, era, t0, t1, title], i) => ({ id: i + 1, key, era, t0, t1, title })),
  cuts: SEG.shots.slice(1).map((s) => s.t0), morphs: [], cues: {}, acts: [], narration: [],
  board: SEG.shots.map((s) => ({ t: s.t0 + s.d * 0.7, title: s.cap || s.sc, sound: '', next: '' })),
};
window.TIMELINE = TIMELINE;
