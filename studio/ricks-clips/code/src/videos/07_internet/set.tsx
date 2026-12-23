// SET - "Agar 1 din internet band ho jaye": the internet kit (engine/kits/internet) + the story props driven by stage fx.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {InternetWorld, InternetProps} from '../../engine/kits/internet/internet';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'internet/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod, cam}) => (<><InternetWorld tod={tod} /><InternetProps fx={st.fx} f={f} cam={cam} /></>);
export const SetAfter: React.FC<P> = () => null;
