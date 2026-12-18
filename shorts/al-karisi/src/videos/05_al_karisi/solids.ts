// AL KARISI solids: room walls / furniture for the checkers (box = x0, x1, y0, y1, z0, z1, name)
import {ROOM} from '../../engine/kits/village/village';
type Box = [number, number, number, number, number, number, string];
const S = ROOM.sedir;
export const SOLIDS: Box[] = [
  [-3.07, 3.07, 0, 2.8, -2.65, -2.43, 'back wall'], [2.93, 3.2, 0, 2.8, -2.5, 3.5, 'right wall'],
  [-3.2, -2.93, 0, 2.8, -2.5, ROOM.door.z - ROOM.door.w / 2, 'left wall a'], [-3.2, -2.93, 0, 2.8, ROOM.door.z + ROOM.door.w / 2, 3.5, 'left wall b'],
  [-3, 3, 2.8, 3.0, -2.5, 3.5, 'ceiling'],
];
export const LOGIC_SOLIDS: Box[] = [];   // the gelin sits ON the sedir edge (intended), so the bed is not a logic solid
void S;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
