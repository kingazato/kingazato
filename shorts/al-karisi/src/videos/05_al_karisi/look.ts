// AL KARISI light story. Room = practical-lit interior (oil lamp + cool moonlight from the window), square = day, creek = night.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
import {shotAt} from '../../engine/core/clock';
export const ROOM_SHOTS = ['hook', 'ribbon', 'needle', 'son', 'legend', 'sleep', 'door', 'mother', 'far', 'feet', 'stab', 'frozen', 'pull'];
export const SQUARE_SHOTS = ['laugh', 'morning', 'years'];
export const CREEK_SHOTS = ['disguise', 'water', 'end'];
export const TOD: [number, Tod][] = [[0, 'workshop'], [R.laugh, 'day'], [R.ribbon, 'workshop'], [R.disguise, 'day'], [R.sleep, 'workshop'], [R.morning, 'day'], [R.pull, 'workshop'], [R.end, 'day']];
export const INTERIOR = {shots: ROOM_SHOTS, centre: [0, -0.4] as [number, number], pool: [0.2, 0, -0.9] as [number, number, number],
  lamp: [-1.1, 2.3, -1.9] as [number, number, number], lampPt: [-1.2, 1.75, -2.2] as [number, number, number], cool: [1.5, 1.8, -2.9] as [number, number, number], warm: [-1.2, 1.8, -2.0] as [number, number, number]};
/** night mood 0..1: the room is night except the 'pull' beat (day), the creek is full night */
export const MOOD = (f: number) => { const n = shotAt(f).name; if (CREEK_SHOTS.includes(n)) return 0.6; if (n === 'pull') return 0; if (ROOM_SHOTS.includes(n)) return n === 'hook' || n === 'ribbon' || n === 'needle' ? 0.35 : 0.6; return 0; };
