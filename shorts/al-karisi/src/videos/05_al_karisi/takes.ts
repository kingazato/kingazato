// AL KARISI camera: one take per beat, keys = subject + size + angle (the engine solves the framing).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';
import {ROOM, CREEK, CR_X} from '../../engine/kits/village/village';
const next = (s: string) => { const v = Object.values(R).sort((a, b) => a - b), i = v.indexOf(R[s]); return i + 1 < v.length ? v[i + 1] : END_REAL; };
const at = (s: string, k: number) => R[s] + (next(s) - R[s]) * k;   // a fraction of the beat
/** v2: a clean hard cut inside a take (was whip pans: their blur read as the picture 'mixing'); smooth 0 so no frame averages across it */
const CUT = {move: 'pan' as const, dur: 0.034, lead: 0, smooth: 0};
export const PROPS: Props = {
  pillow: [[ROOM.pillow[0] + 0.2, ROOM.pillow[1], ROOM.pillow[2] + 0.1], 0.3],
  needle: [ROOM.needle, 0.25],
  door: [[ROOM.door.x, 1.05, ROOM.door.z], [0.1, 1.05, 0.55]],
  window: [[ROOM.window.x, ROOM.window.y, ROOM.z0], [0.5, 0.6, 0.1]],
  cradle: [[ROOM.cradle[0], 0.55, ROOM.cradle[2]], 0.45],
  water: [[CR_X + 0.2, 0.3, CREEK.water.z], [3, 1.2, 1.5]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'scissors under the pillow, then she goes to guard the door', keys: [
    K(R.hook, 'nene', 'MS', -35, 6, 40, {push: 1.06}),
    K(at('hook', 0.18), 'prop:pillow', 'MCU', -75, 26, 38, {move: 'pullpush', dur: 0.6, push: 1.08}),
    K(at('hook', 0.5), 'nene', 'FS', 30, 8, 40, {move: 'arc', dur: 1.2}),
    K(at('hook', 0.82), 'nene', 'MS', 30, 4, 40, {move: 'pullpush', dur: 0.6, push: 1.06})]},
  {name: 'laugh', why: 'the village laughs; whip to nene walking past', keys: [
    K(R.laugh, ['koylu1', 'koylu2', 'koylu3'], 'FS', 12, 6, 40, {push: 1.08, smooth: 0}),
    K(at('laugh', 0.6), 'nene', 'MS', -20, 5, 40, CUT)]},
  {name: 'ribbon', why: 'red tulbent on the gelin', keys: [K(R.ribbon, ['gelin', 'nene'], 'MS', 18, 8, 40, {push: 1.1})]},
  {name: 'needle', why: 'needle into the door frame: hero prop push-in', keys: [
    K(R.needle, 'nene', 'MS', 45, 5, 40),
    K(at('needle', 0.5), 'prop:needle', 'CU', 60, 2, 34, {move: 'pullpush', dur: 0.45, ecu: true, push: 1.1})]},
  {name: 'son', why: 'son scolds, she does not move', keys: [
    K(R.son, 'ogul', 'MCU', 25, 3, 40, {push: 1.06, smooth: 0}),
    K(at('son', 0.55), 'nene', 'MCU', 0, 5, 40, CUT)]},
  {name: 'legend', why: 'she stares at the dark window', keys: [
    K(R.legend, 'nene', 'MCU', 40, 3, 40),
    K(at('legend', 0.45), 'prop:window', 'MS', 5, 0, 38, {move: 'dolly', dur: 1.6, push: 1.15})]},
  {name: 'disguise', why: 'a woman walks along the night creek', keys: [K(R.disguise, 'anne', 'FS', 25, 6, 40, {push: 1.05})]},
  {name: 'water', why: 'to the water', keys: [
    K(R.water, 'anne', 'MS', 40, 6, 40),
    K(at('water', 0.55), 'prop:water', 'WS', 10, 18, 40, {move: 'pullpush', dur: 0.9})]},
  {name: 'sleep', why: 'night 39: nene falls asleep', keys: [K(R.sleep, 'nene', 'MCU', 30, 6, 40, {push: 1.12})]},
  {name: 'door', why: 'door creaks, the mother walks in', keys: [
    K(R.door, 'prop:door', 'MS', 60, 3, 40, {push: 1.08}),
    K(at('door', 0.45), 'anne', 'FS', 45, 4, 40, {move: 'pan', dur: 0.9})]},
  {name: 'mother', why: '"Kizim... uyuyor musun?"', keys: [K(R.mother, 'anne', 'MCU', 30, 2, 38, {push: 1.1})]},
  {name: 'far', why: 'the gelin realises', keys: [K(R.far, 'gelin', 'CU', 15, 2, 38, {push: 1.12})]},
  {name: 'feet', why: 'tilt down: her feet point backwards', keys: [
    K(R.feet, 'anne', 'MS', 0, 3, 40),
    K(at('feet', 0.4), 'pos:-0.6,0.12,0.15,0.3', 'MS', 0, 8, 36, {move: 'pullpush', dur: 0.6, ecu: true, push: 1.12})]},
  {name: 'stab', why: 'eyes open -> the needle in the door -> in her hand -> walk -> into the collar (clean cuts, the needle always readable)', keys: [
    K(R.stab, 'nene', 'MCU', 40, 3, 40, {push: 1.08, smooth: 0}),
    K(at('stab', 0.14), 'prop:needle', 'CU', 60, 2, 34, {...CUT, ecu: true, push: 1.12}),
    K(at('stab', 0.3), 'arms:nene', 'MCU', 35, 4, 38, {...CUT, push: 1.06}),
    K(at('stab', 0.58), 'nene', 'MS', 0, 4, 40, {...CUT, push: 1.05}),
    K(at('stab', 0.77), 'anne', 'MCU', 25, 3, 38, {...CUT, push: 1.12})]},
  {name: 'frozen', why: 'frozen like stone: arc', keys: [
    K(R.frozen, 'anne', 'MS', -30, 4, 40),
    K(at('frozen', 0.4), 'anne', 'MS', 30, 4, 40, {move: 'arc', dur: 0.9})]},
  {name: 'morning', why: 'the village sees her carrying water', keys: [
    K(R.morning, ['anne', 'koylu1', 'koylu2'], 'WS', 10, 10, 40, {push: 1.06}),
    K(at('morning', 0.55), 'anne', 'MS', 20, 4, 40, {move: 'pullpush', dur: 0.8})]},
  {name: 'years', why: 'seven years of chores', keys: [K(R.years, 'anne', 'WS', 0, 6, 40, {push: 1.0, track: 4})]},
  {name: 'pull', why: 'the gelin pulls the needle out', keys: [
    K(R.pull, ['gelin', 'anne'], 'MS', 10, 4, 40, {push: 1.06}),
    K(at('pull', 0.6), 'arms:gelin', 'MCU', 30, 3, 38, {move: 'pullpush', dur: 0.5})]},
  {name: 'end', why: 'she smiles... and walks to the water', keys: [
    K(R.end, 'anne', 'MCU', 0, 2, 38, {push: 1.08}),
    K(at('end', 0.4), 'anne', 'FS', 28, 12, 40, {move: 'pullpush', dur: 1.4})]},
];
export const KICKS: Kick[] = [{t: at('stab', 0.78), a: 1.2, z: 0.03}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: at('stab', 0.78), a: 0.3}];
