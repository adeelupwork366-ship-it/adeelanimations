// The Balloon Man — staging. A fixed corner: six people, continuous across all takes.
// Static positions keep logic/continuity clean; the camera and small actions carry the motion.
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: []; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const ELIAS: V3 = [-0.6, 0, 7.35];
const OWNER: V3 = [2.3, 0, 7.55];
const GENT: V3 = [3.7, 0, 7.7];
const MOTHER: V3 = [-2.7, 0, 7.5];
const BOY: V3 = [-1.6, 0, 7.25];
const PAPER: V3 = [1.3, 0, 7.5];
const CARS: CarP[] = [
  {p: [6.75, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
  {p: [-6.75, 0, 9.45], ry: Math.PI, col: '#a8443a'},
];

const person = (who: PersonP['who'], p: V3, o: Partial<PersonP> = {}): PersonP => ({who, p, ...o});
const anim = (lf: number, list: [number, PersonP['act'], PersonP['expr']][]) => seq(lf, list);

function balloonsFor(shot: string): Things {
  const bunch: NonNullable<Things['balloons']> = [
    {p: [-0.86, 1.55, 7.3], col: '#c8432a'},
    {p: [-0.60, 1.64, 7.26], col: '#f2b234'},
    {p: [-0.34, 1.52, 7.3], col: '#2f6f9a'},
  ];
  const t: Things = {};
  if (['hook', 'gift', 'colors', 'yell', 'soft', 'bucket', 'mother'].includes(shot)) t.balloons = [...bunch];
  else if (shot === 'railing' || shot === 'tie') t.balloons = [{p: [-2.0, 0.92, 7.12], col: '#f2b234'}];
  else if (shot === 'drop') t.balloons = [{p: [-1.78, 2.55, 7.05], col: '#2f6f9a'}];
  if (['gift', 'colors', 'yell', 'soft', 'bucket', 'mother'].includes(shot))
    t.balloons = [...(t.balloons ?? []), {p: [-1.6, 1.42, 7.22], col: '#c8432a'}];
  if (['doors', 'end'].includes(shot)) t.balloons = [
    {p: [4.7, 2.15, 4.5], col: '#c8432a'}, {p: [6.2, 2.15, 4.5], col: '#f2b234'},
    {p: [-5.8, 2.15, 4.5], col: '#2f6f9a'}, {p: [-7.4, 2.15, 4.5], col: '#c8432a'},
  ];
  if (['railing', 'tie'].includes(shot)) t.rail = {p: [-2.0, 0, 7.12], len: 1.5};
  if (['bucket', 'mother', 'empty', 'workbench', 'turn'].includes(shot)) t.box = {p: [-0.25, 0, 7.0], k: shot === 'workbench' || shot === 'turn' ? 1.2 : 0.9};
  return t;
}

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], Mt: MeterP[] = [];
  switch (s.name) {
    case 'hook':
      P.push(person('magee', ELIAS, {act: 'present', expr: 'proud', gaze: 'cam'}));
      P.push(person('goldman', OWNER, {act: 'cross', expr: 'angry'}));
      break;
    case 'gift':
      P.push(person('magee', ELIAS, {...anim(lf, [[0, 'present', 'happy'], [W('gift', 'string'), 'proud', 'grin']]), gaze: 'cam'}));
      P.push(person('kid', BOY, {act: 'idle', expr: 'happy', gaze: ELIAS}));
      break;
    case 'colors':
      P.push(person('magee', ELIAS, {act: 'present', expr: 'proud'}));
      P.push(person('kid', BOY, {act: 'idle', expr: 'happy', gaze: ELIAS}));
      break;
    case 'yell':
      P.push(person('goldman', OWNER, {act: 'point', expr: 'rage', gaze: ELIAS}));
      P.push(person('magee', ELIAS, {act: 'idle', expr: 'worried'}));
      P.push(person('shopper2', GENT, {act: 'cross', expr: 'smug'}));
      break;
    case 'soft':
      P.push(person('shopper2', GENT, {act: 'cross', expr: 'smug'}));
      P.push(person('magee', ELIAS, {...anim(lf, [[0, 'idle', 'happy'], [W('soft', 'smiled'), 'present', 'grin']]), gaze: 'cam'}));
      P.push(person('kid', BOY, {act: 'idle', expr: 'happy', gaze: ELIAS}));
      break;
    case 'bucket':
      P.push(person('magee', ELIAS, {act: 'slump', expr: 'tired'}));
      break;
    case 'mother':
      P.push(person('woman', MOTHER, {act: 'cross', expr: 'angry', gaze: BOY}));
      P.push(person('kid', BOY, {act: 'idle', expr: 'sad', gaze: MOTHER}));
      P.push(person('magee', ELIAS, {act: 'idle', expr: 'neutral'}));
      break;
    case 'drop':
      P.push(person('kid', BOY, {act: 'slump', expr: 'sad'}));
      P.push(person('magee', ELIAS, {act: 'idle', expr: 'sad', gaze: BOY}));
      break;
    case 'railing':
      P.push(person('magee', ELIAS, {act: 'present', expr: 'neutral', gaze: [-2, 1, 7.1]}));
      P.push(person('kid', BOY, {act: 'idle', expr: 'happy', gaze: [-2, 1, 7.1]}));
      break;
    case 'empty':
      P.push(person('magee', ELIAS, {act: 'slump', expr: 'tired'}));
      break;
    case 'workbench':
      P.push(person('magee', ELIAS, {act: 'slump', expr: 'tired', gaze: [-0.25, 0.3, 7.0]}));
      break;
    case 'turn':
      P.push(person('magee', ELIAS, {...anim(lf, [[0, 'idle', 'neutral'], [W('turn', 'refused'), 'proud', 'happy']]), gaze: 'cam'}));
      P.push(person('goldman', OWNER, {act: 'idle', expr: 'surprised', gaze: ELIAS}));
      P.push(person('shopper2', GENT, {act: 'idle', expr: 'surprised', gaze: ELIAS}));
      break;
    case 'doors':
      P.push(person('magee', ELIAS, {act: 'idle', expr: 'smug'}));
      P.push(person('goldman', OWNER, {act: 'cheer', expr: 'happy'}));
      P.push(person('shopper2', GENT, {act: 'cheer', expr: 'grin'}));
      P.push(person('kid', BOY, {act: 'cheer', expr: 'happy'}));
      break;
    case 'tie':
      P.push(person('kid', BOY, {act: 'present', expr: 'happy', gaze: [-2, 1, 7.1]}));
      P.push(person('magee', ELIAS, {act: 'wink', expr: 'happy', gaze: BOY}));
      break;
    case 'end':
      P.push(person('magee', ELIAS, {act: 'proud', expr: 'grin', gaze: 'cam'}));
      P.push(person('kid', BOY, {act: 'cheer', expr: 'grin'}));
      P.push(person('goldman', OWNER, {act: 'cheer', expr: 'happy'}));
      P.push(person('shopper2', GENT, {act: 'cheer', expr: 'happy'}));
      P.push(person('woman', MOTHER, {act: 'cheer', expr: 'happy'}));
      P.push(person('youngman', PAPER, {act: 'cheer', expr: 'grin'}));
      break;
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: CARS, meters: Mt, things: balloonsFor(s.name), clock: 9.1 + f / 30 / 150, nStoryCars: CARS.length};
}
