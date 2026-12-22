// SET - "Mumbai ke Dabbawale": the Mumbai kit (engine/kits/mumbai) + the story props driven by stage fx.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Mumbai, MumbaiProps} from '../../engine/kits/mumbai/mumbai';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'dabba/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod}) => (<><Mumbai tod={tod} /><MumbaiProps fx={st.fx} f={f} /></>);
export const SetAfter: React.FC<P> = () => null;
