// AL KARISI staging: who / what is where per frame (identity timeline: staging frame = voice frame).
import {TOTAL, shotAt, cl, ease, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {ROOM, SQ_X, CR_X, CREEK, SQUARE} from '../../engine/kits/village/village';
export {TOTAL, shotAt};
export type Place = 'room' | 'square' | 'creek';
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  place: Place; door: number; lampK: number; needle: V3 | null; needleRot: number; scissors: number; bowl: V3 | null; bucket: V3 | null; cradle: number};

const L = (a: V3, b: V3, t: number): V3 => { const e = ease(t); return [a[0] + (b[0] - a[0]) * e, 0, a[2] + (b[2] - a[2]) * e]; };
/** constant-speed walk between a and b during local frames [f0, f1] */
const walk = (lf: number, f0: number, f1: number, a: V3, b: V3): V3 => { const t = cl((lf - f0) / Math.max(1, f1 - f0)); return [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t]; };
const moving = (lf: number, f0: number, f1: number) => lf >= f0 && lf < f1;

// fixed marks
const STOOL: V3 = [-2.25, 0, 0.0];
const GELIN_BED: V3 = [ROOM.sedir.x + 0.25, 0, ROOM.sedir.z + 0.42];
const PILLOW_SIDE: V3 = [-0.35, 0, -0.95];
const DOOR_OUT: V3 = [-3.7, 0, ROOM.door.z], DOOR_IN: V3 = [-2.3, 0, ROOM.door.z];
const ANNE_STOP: V3 = [-1.1, 0, 0.35];
const SQ = (x: number, z: number): V3 => [SQ_X + x, 0, z];
const CR = (x: number, z: number): V3 => [CR_X + x, 0, z];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, n = s.len, P: PersonP[] = [];
  const st: Stage = {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0,
    place: 'room', door: 0, lampK: 1, needle: ROOM.needle, needleRot: 0, scissors: 1, bowl: null, bucket: null, cradle: 1};
  const gelinSit = (expr: PersonP['expr'] = 'worried', extra: Partial<PersonP> = {}): PersonP => ({who: 'gelin', p: GELIN_BED, sit: true, act: 'idle', expr, ...extra});
  switch (s.name) {
    case 'hook': {   // nene slides the scissors under the pillow, then walks to her stool by the door and sits
      st.needle = null; st.scissors = cl(lf / 40);
      const w0 = Math.round(n * 0.5), w1 = w0 + 55;
      const p = lf < w0 ? PILLOW_SIDE : walk(lf, w0, w1, PILLOW_SIDE, [STOOL[0] + 0.05, 0, STOOL[2] + 0.02]);
      P.push({who: 'nene', p, ...(lf < w0 ? seq(lf, [[0, 'pull', 'angry'], [40, 'idle', 'angry'], [w0 - 20, 'cross', 'angry']]) : lf < w1 ? {act: 'walk', expr: 'angry'} : {act: 'cross', expr: 'angry'}),
        sit: lf >= w1, gaze: lf >= w1 + 5 ? 'cam' : undefined, view: lf < w0 ? 'side' : 'auto', dir: lf < w0 ? -1 : undefined});
      P.push(gelinSit('tired'));
      break; }
    case 'laugh': {   // villagers laugh at nene on the square
      st.place = 'square'; st.needle = null;
      P.push({who: 'koylu1', p: SQ(-4.6, -0.1), ...seq(lf, [[0, 'point', 'grin'], [40, 'cheer', 'grin']]), gaze: SQ(0.5, 1.5)});
      P.push({who: 'koylu2', p: SQ(-3.5, 0.3), ...seq(lf, [[0, 'cheer', 'grin'], [30, 'shrug', 'smug']]), gaze: SQ(0.5, 1.5)});
      P.push({who: 'koylu3', p: SQ(-5.6, 0.4), ...seq(lf, [[0, 'shrug', 'smug'], [35, 'point', 'grin']]), gaze: SQ(0.5, 1.5)});
      P.push({who: 'nene', p: walk(lf, 0, n, SQ(1.5, 1.6), SQ(-0.5, 1.3)), act: 'walk', expr: 'angry', basket: true});
      break; }
    case 'ribbon': {   // nene ties the red tulbent on the gelin's head
      st.needle = null;
      P.push(gelinSit('sad', {gaze: [GELIN_BED[0] - 0.6, 1.2, GELIN_BED[2] + 0.4]}));
      P.push({who: 'nene', p: [GELIN_BED[0] - 0.62, 0, GELIN_BED[2] + 0.38], ...seq(lf, [[0, 'present', 'angry'], [30, 'pull', 'angry'], [60, 'idle', 'proud']]), gaze: [GELIN_BED[0], 1.0, GELIN_BED[2]]});
      break; }
    case 'needle': {   // ...and stabs a needle into the door frame
      const k = cl((lf - n * 0.55) / 6); st.needle = k > 0 ? ROOM.needle : null;
      P.push({who: 'nene', p: [-2.45, 0, 0.15], ...seq(lf, [[0, 'idle', 'angry'], [Math.round(n * 0.45), 'point', 'rage']]), gaze: ROOM.needle, view: 'side', dir: -1});
      P.push(gelinSit('worried'));
      break; }
    case 'son': {   // the son scolds her; she does not move
      P.push({who: 'ogul', p: [-1.0, 0, 1.25], ...seq(lf, [[0, 'talk', 'angry'], [Math.round(n * 0.5), 'shrug', 'angry']]), talk: true, gaze: [STOOL[0], 1.0, STOOL[2]]});
      P.push({who: 'nene', p: STOOL, sit: true, act: 'cross', expr: 'smug', gaze: [-1.0, 1.2, 1.25]});
      P.push(gelinSit('tired'));
      break; }
    case 'legend': {   // nene knows: she stares at the dark window
      st.lampK = 0.85;
      P.push({who: 'nene', p: STOOL, sit: true, ...seq(lf, [[0, 'idle', 'worried'], [Math.round(n * 0.6), 'think', 'worried']]), gaze: [ROOM.window.x, ROOM.window.y, -2.5]});
      P.push(gelinSit('worried', {gaze: [ROOM.window.x, ROOM.window.y, -2.5]}));
      break; }
    case 'disguise': {   // a woman walks along the creek in the dark: always someone you know
      st.place = 'creek';
      P.push({who: 'anne', p: walk(lf, 0, n, CR(3.2, CREEK.water.z + 2.4), CR(-1.0, CREEK.water.z + 2.2)), act: 'walk', expr: 'neutral'});
      break; }
    case 'water': {   // she carries something to the water
      st.place = 'creek';
      P.push({who: 'anne', p: CR(0.2, CREEK.water.z + 1.95), ...seq(lf, [[0, 'present', 'smirk'], [Math.round(n * 0.5), 'pull', 'grin']]), gaze: CR(0.2, CREEK.water.z), view: 'side', dir: -1});
      break; }
    case 'sleep': {   // night 39: nene falls asleep on her stool
      st.lampK = 0.7 - 0.25 * cl(lf / n);
      P.push({who: 'nene', p: STOOL, sit: true, ...seq(lf, [[0, 'tired', 'tired'], [Math.round(n * 0.45), 'slump', 'closed']])});
      P.push(gelinSit('tired'));
      break; }
    case 'door': {   // the door creaks; the gelin's mother walks in with a bowl of soup
      st.lampK = 0.5; st.door = ease(cl(lf / 30));
      const a = 34, b = Math.min(n - 4, a + 75), p = lf < a ? DOOR_OUT : walk(lf, a, b, DOOR_OUT, ANNE_STOP);
      P.push({who: 'nene', p: STOOL, sit: true, act: 'slump', expr: 'closed'});
      P.push({who: 'anne', p, ...(moving(lf, a, b) ? {act: 'walk' as const} : {act: 'idle' as const}), expr: 'happy', gaze: lf >= b ? [GELIN_BED[0], 1.0, GELIN_BED[2]] : undefined});
      st.bowl = [p[0] + 0.22, 0.66, p[2] + 0.2];
      P.push(gelinSit('surprised'));
      break; }
    case 'mother': {   // "Kizim... uyuyor musun?"
      st.lampK = 0.5; st.door = 1;
      P.push({who: 'anne', p: ANNE_STOP, act: 'talk', expr: 'fake', talk: true, gaze: [GELIN_BED[0], 1.0, GELIN_BED[2]]});
      st.bowl = [ANNE_STOP[0] + 0.22, 0.66, ANNE_STOP[2] + 0.2];
      P.push({who: 'nene', p: STOOL, sit: true, act: 'slump', expr: 'closed'});
      P.push(gelinSit('worried', {gaze: [ANNE_STOP[0], 1.3, ANNE_STOP[2]]}));
      break; }
    case 'far': {   // but her mother lives three villages away
      st.lampK = 0.5; st.door = 1;
      P.push(gelinSit('shock', {gaze: [ANNE_STOP[0], 1.3, ANNE_STOP[2]]}));
      P.push({who: 'anne', p: ANNE_STOP, act: 'idle', expr: 'fake', gaze: [GELIN_BED[0], 1.0, GELIN_BED[2]]});
      st.bowl = [ANNE_STOP[0] + 0.22, 0.66, ANNE_STOP[2] + 0.2];
      P.push({who: 'nene', p: STOOL, sit: true, act: 'slump', expr: 'closed'});
      break; }
    case 'feet': {   // ...and her feet point backwards (she steps toward the bed, seen from the side)
      st.lampK = 0.45; st.door = 1;
      const p = walk(lf, 6, n - 6, ANNE_STOP, [ANNE_STOP[0] + 0.75, 0, ANNE_STOP[2] - 0.35]);
      P.push({who: 'anne', p, act: moving(lf, 6, n - 6) ? 'walk' : 'idle', pace: 0.55, expr: 'smirk', revFeet: true, view: 'side', dir: 1});
      P.push(gelinSit('shock', {gaze: [p[0], 1.3, p[2]]}));
      P.push({who: 'nene', p: STOOL, sit: true, act: 'slump', expr: 'closed'});
      break; }
    case 'stab': {   // nene opens her eyes, pulls the needle from the door and stabs it into the woman's collar
      st.lampK = 0.6; st.door = 1;
      const AN: V3 = [ANNE_STOP[0] + 0.75, 0, ANNE_STOP[2] - 0.35], up = Math.round(n * 0.25), go = Math.round(n * 0.5), hit = Math.round(n * 0.78);
      const np = lf < go ? STOOL : L([STOOL[0] + 0.05, 0, STOOL[2] + 0.02], [AN[0] - 0.62, 0, AN[2] + 0.1], (lf - go) / (hit - go));
      P.push({who: 'nene', p: np, ...seq(lf, [[0, 'slump', 'closed'], [8, 'idle', 'surprised'], [up, 'pull', 'angry'], [go, 'walk', 'rage'], [hit, 'point', 'rage']]), sit: lf < up, gaze: [AN[0], 1.2, AN[2]], view: lf >= go ? 'side' : 'auto', dir: 1});
      P.push({who: 'anne', p: AN, act: 'idle', expr: lf < hit ? 'smirk' : 'shock', revFeet: true, view: 'side', dir: -1});
      // needle: in the frame -> in nene's hand -> in the collar
      const hand: V3 = [np[0] + 0.3, 1.0, np[2] + 0.05], collar: V3 = [AN[0] - 0.12, 1.12, AN[2] + 0.06];
      st.needle = lf < up ? ROOM.needle : lf < hit ? hand : collar; st.needleRot = lf < up ? 0 : Math.PI;
      P.push(gelinSit('shock'));
      break; }
    case 'frozen': {   // the woman freezes like stone
      st.lampK = 0.6; st.door = 1;
      const AN: V3 = [ANNE_STOP[0] + 0.75, 0, ANNE_STOP[2] - 0.35];
      P.push({who: 'anne', p: AN, act: 'idle', expr: 'shock', revFeet: true, view: 'front'});
      P.push({who: 'nene', p: [AN[0] - 0.62, 0, AN[2] + 0.1], act: 'point', expr: 'angry', gaze: [AN[0], 1.2, AN[2]]});
      st.needle = [AN[0] - 0.12, 1.12, AN[2] + 0.06]; st.needleRot = Math.PI;
      P.push(gelinSit('surprised'));
      break; }
    case 'morning': {   // next morning the village sees a strange woman carrying water for nene
      st.place = 'square'; st.needle = null;
      const p = walk(lf, 0, n, [SQUARE.fountain[0] - 0.4, 0, SQUARE.fountain[2] + 1.6], SQ(-1.2, 1.4));
      P.push({who: 'anne', p, act: 'walk', expr: 'sad', basket: true, revFeet: true});
      P.push({who: 'nene', p: SQ(-2.3, 1.9), act: 'proud', expr: 'smug', gaze: p});
      P.push({who: 'koylu1', p: SQ(-4.6, -0.1), act: 'idle', expr: 'shock', gaze: p});
      P.push({who: 'koylu2', p: SQ(-3.5, 0.3), act: 'idle', expr: 'surprised', gaze: p});
      P.push({who: 'koylu3', p: SQ(-5.6, 0.4), act: 'idle', expr: 'shock', gaze: p});
      break; }
    case 'years': {   // seven years: she does every chore (walks back and forth)
      st.place = 'square'; st.needle = null;
      const t = lf / n, leg = t < 0.5 ? walk(lf, 0, n / 2, SQ(3.5, 1.2), SQ(-2.5, 1.2)) : walk(lf, n / 2, n, SQ(-2.5, 1.0), SQ(3.5, 1.0));
      P.push({who: 'anne', p: leg, act: 'walk', expr: 'tired', basket: true, revFeet: true});
      P.push({who: 'nene', p: SQ(-4.2, -0.6), sit: false, act: 'cross', expr: 'smug', gaze: leg});
      break; }
    case 'pull': {   // until one day the gelin pities her... and pulls the needle out (daylight room)
      st.lampK = 0.15; st.door = 1;
      const AN: V3 = [-0.6, 0, 0.6], G: V3 = [0.15, 0, 0.75], hit = Math.round(n * 0.7);
      P.push({who: 'anne', p: AN, act: 'idle', expr: lf < hit ? 'sad' : 'smirk', gaze: G});
      P.push({who: 'gelin', p: G, ...seq(lf, [[0, 'idle', 'sad'], [Math.round(n * 0.45), 'pull', 'worried']]), gaze: [AN[0], 1.2, AN[2]]});
      const collar: V3 = [AN[0] + 0.12, 1.12, AN[2] + 0.06], hand: V3 = [G[0] - 0.28, 1.05, G[2] + 0.05];
      st.needle = lf < hit ? collar : hand; st.needleRot = 0;
      break; }
    case 'end': {   // she smiles... and walks toward the water
      st.place = 'creek';
      const a = Math.round(n * 0.35), p = walk(lf, a, n + 30, CR(0.6, CREEK.water.z + 3.2), CR(0.1, CREEK.water.z + 0.9));
      P.push({who: 'anne', p, ...(lf < a ? {act: 'idle' as const, expr: 'smirk' as const, gaze: 'cam' as const} : {act: 'walk' as const, expr: 'grin' as const}), revFeet: true, pace: 0.7});
      break; }
  }
  autoGaze(P, []);
  return st;
}
