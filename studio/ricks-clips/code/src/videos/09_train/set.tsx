// SET - "Aakhri local train": the train kit (engine/kits/train) + the story props driven by stage fx.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {TrainWorld, TrainProps, PlatformSigns} from '../../engine/kits/train/train';
import type {Stage} from './stage';
import {camAt} from '../../engine/camera/camera';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'train/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod}) =>   // practical lights pick their area from the camera timeline (deterministic per frame)
  (<><TrainWorld tod={tod} /><PlatformSigns /><TrainProps fx={st.fx} f={f} cam={camAt(f / 30).p} /></>);
export const SetAfter: React.FC<P> = () => null;
