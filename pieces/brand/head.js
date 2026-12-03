// brand stills: one frame each, drawn with the Drakkar props in crosshatch ink. W/H come from BRAND_W/BRAND_H.
const FPS = 24, W = BRAND_W, H = BRAND_H, DURATION = 1, NFRAMES = 24, LOOP_T = 1;
const BPM = 120, BEAT = 0.5, E8 = 0.25, E16 = 0.125;
const SAFE = { top: 0, bottom: 0, right: 0 };
const HAND = '"Comic Neue", "Comic Sans MS", cursive';
const CX = W / 2;
const SHIP = [500, 1010];
const ERA_LIST = [[0, 1, () => brandScene()]];
const SHOT_LIST = [[0, 'brand', 'none']];
const TIMELINE = {
  width: W, height: H, fps: FPS, duration: 1, frames: 24, loop: 1, safe: SAFE, format: 'still',
  shots: [{ id: 1, key: 'brand', era: 0, t0: 0, t1: 1, title: 'brand' }], cuts: [], morphs: [],
  cues: { board: 0, sail: 0, oars: 0, sailAway: 99, serpent: -1, hush: 99, strike: 99, ravenGo: 99, fogOpen: 99, kara: 99, beach: 99, fire: 0, title: 0 },
  acts: [], board: [], narration: [],
};
window.TIMELINE = TIMELINE;
const BRIDGES = [];
function pieceCam() { return null; }
const ERA_BG = ['#f4ecd9'];
// a big hand-lettered word on a hatched paper card
function bigCard(str, x, y, size, o = {}) {
  ctx.save(); ctx.font = `700 ${size}px ${HAND}`; const w = ctx.measureText(str).width + size * 0.9, h = size * 1.35; ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03);
  pc(rp(-w / 2, -h / 2, w, h, 14), o.fill ?? PAL.paper, { key: 'bc' + str, crayon: o.crayon });
  ctx.font = `700 ${size}px ${HAND}`; ctx.fillStyle = o.color ?? PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, size * 0.05);
  ctx.restore();
}
