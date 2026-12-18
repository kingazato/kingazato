// AL KARISI set: village kit (room / square / creek) + story props.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useVillageMats, Room, Square, Creek, Needle, Bowl, type VMats} from '../../engine/kits/village/village';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'al_karisi/mix.m4a', bed: null};   // voice + synthesized score, pre-mixed at -14 LUFS
export const useSetData = () => useVillageMats();
type P = {d: VMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st}) => (<>
  {st.place === 'room' && <Room m={d} f={f} door={st.door} lampK={st.lampK} needle={null} scissors={st.scissors} cradleRock={1} />}
  {st.place === 'square' && <Square m={d} />}
  {st.place === 'creek' && <Creek m={d} f={f} />}
</>);
export const SetAfter: React.FC<P> = ({d, st}) => (<>
  {st.needle && <Needle m={d} p={st.needle} ry={st.needleRot} s={2.2} />}
  {st.bowl && <Bowl m={d} p={[st.bowl[0], st.bowl[1] - 0.08, st.bowl[2]]} />}
</>);
