// writes videos/train/times.json for videos/train/music/make_music.py:  VIDEO=09_train npx tsx --tsconfig src/videos/09_train/tsconfig.json src/videos/09_train/music_times.ts > times.json
import {T, SHOT_REAL} from '../../engine/core/clock';
import {OUTS, w} from '@story/stage';
const o = OUTS().map(([a, b]) => [a / 30, b / 30]);
console.log(JSON.stringify({...SHOT_REAL, out1: o[0][0], back1: o[0][1], out2: o[1][0], back2: o[1][1], out3: o[2][0], back3: o[2][1],
  photo_push: T('tasveer', 'Tasveer', 2), smile: w('chehra', 'Ravi') / 30, horn1: T('hook', 'Aakhri'), horn2: T('harraat', 'local')}));
