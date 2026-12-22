// SET - "Highway ki lift": the highway kit (engine/kits/highway) + the story props driven by stage fx.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {HighwayWorld, HighwayProps} from '../../engine/kits/highway/highway';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'highway/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod, cam}) => (<><HighwayWorld tod={tod} /><HighwayProps fx={st.fx} f={f} cam={cam} /></>);
export const SetAfter: React.FC<P> = () => null;
