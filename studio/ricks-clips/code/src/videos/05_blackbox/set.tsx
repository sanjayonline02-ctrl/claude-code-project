// SET - "Black box": the black box kit (engine/kits/blackbox) + the story props driven by stage fx.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {BlackBoxWorld, BlackBoxProps} from '../../engine/kits/blackbox/blackbox';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'blackbox/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod}) => (<><BlackBoxWorld tod={tod} /><BlackBoxProps fx={st.fx} f={f} /></>);
export const SetAfter: React.FC<P> = () => null;
