// The Balloon Man — 15 continuous takes, ASL ~3.9 s. Push-ins land on nouns; travel instead of cutting.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  bunch: [[-0.6, 1.58, 7.28], [0.36, 0.34, 0.24]],
  bucket: [[-0.25, 0.3, 7.05], [0.27, 0.26, 0.24]],
  tie: [[-2.0, 0.92, 7.12], [0.16, 0.32, 0.16]],
  dropballoon: [[-1.78, 2.55, 7.05], [0.2, 0.26, 0.2]],
  box: [[-0.25, 0.25, 7.0], [0.34, 0.26, 0.3]],
  doorballoon: [[5.45, 2.15, 4.5], [0.25, 0.3, 0.22]],
};

export const TAKES: Take[] = [
  {name: 'hook', why: 'fist of balloon strings, push in on the noun, pull back on the hated reaction', keys: [
    K(R.hook, ['magee', 'goldman'], 'FS', 20, 8, 44, {push: 1.05}),
    K(T('hook', 'balloon'), 'arms:magee', 'MCU', -20, 4, 40, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.05}),
    K(T('hook', 'hated'), 'goldman', 'MS', 18, 6, 42, {move: 'pullpush', lead: 0.3, dur: 0.8}),
  ]},
  {name: 'gift', why: 'travel from the two people to the gift gesture', keys: [
    K(R.gift, ['magee', 'kid'], 'MS', 16, 8, 44),
    K(T('gift', 'string'), 'arms:magee', 'MCU', -16, 4, 40, {move: 'arc', lead: 0.3, dur: 0.8}),
  ]},
  {name: 'colors', why: 'arc across red, blue, gold, then pull back to Elias', keys: [
    K(R.colors, 'prop:bunch', 'MCU', 14, 6, 42, {push: 1.06}),
    K(T('colors', 'gold'), 'prop:bunch', 'MS', -12, 4, 38, {move: 'arc', lead: 0.3, dur: 0.7}),
    K(T('colors', 'penny'), 'magee', 'MS', 18, 6, 44, {move: 'pullpush', lead: 0.3, dur: 0.8}),
  ]},
  {name: 'yell', why: 'push in on the shouting owner', keys: [
    K(R.yell, ['goldman', 'magee'], 'MS', 18, 8, 44),
    K(T('yell', 'ruining'), 'goldman', 'CU', -14, 4, 40, {move: 'arc', lead: 0.3, dur: 0.7, push: 1.06}),
  ]},
  {name: 'soft', why: 'the smirk, then travel to Elias still smiling', keys: [
    K(R.soft, 'shopper2', 'MS', 16, 8, 44),
    K(T('soft', 'smiled'), 'arms:magee', 'MCU', -16, 4, 40, {move: 'arc', lead: 0.3, dur: 0.8}),
  ]},
  {name: 'bucket', why: 'tilt down to the half-empty bucket', keys: [
    K(R.bucket, 'prop:bucket', 'MS', 16, 10, 42, {push: 1.06}),
  ]},
  {name: 'mother', why: 'the mother pulls her son away', keys: [
    K(R.mother, ['woman', 'kid'], 'MS', 18, 8, 44),
    K(T('mother', 'woman'), 'woman', 'MCU', -14, 4, 40, {move: 'arc', lead: 0.3, dur: 0.7}),
  ]},
  {name: 'drop', why: 'the boy drops his balloon; tilt follows it up', keys: [
    K(R.drop, 'kid', 'MCU', 16, 6, 42),
    K(T('drop', 'dropped'), 'prop:dropballoon', 'MS', -12, 12, 40, {move: 'pullpush', lead: 0.3, dur: 0.6}),
  ]},
  {name: 'railing', why: 'Elias ties a fresh balloon to the railing', keys: [
    K(R.railing, ['magee', 'kid'], 'MS', 18, 8, 44),
    K(T('railing', 'railing'), 'prop:tie', 'MS', -10, 6, 40, {move: 'arc', lead: 0.3, dur: 0.7}),
  ]},
  {name: 'empty', why: 'bucket empty, Elias gone; pull back off the bucket', keys: [
    K(R.empty, 'prop:bucket', 'MS', 12, 8, 42),
    K(T('empty', 'back'), 'magee', 'MS', 16, 6, 44, {move: 'pullpush', lead: 0.3, dur: 0.8}),
  ]},
  {name: 'workbench', why: 'close on the shaking hands and the last box of stock', keys: [
    K(R.workbench, 'prop:box', 'MS', 16, 10, 42),
    K(T('workbench', 'forty'), 'arms:magee', 'MCU', -14, 4, 38, {move: 'arc', lead: 0.3, dur: 0.7}),
  ]},
  {name: 'turn', why: 'the reveal: arc round Elias, pull back to the whole street', keys: [
    K(R.turn, 'arms:magee', 'MCU', 16, 6, 42),
    K(T('turn', 'refused'), ['magee', 'goldman'], 'MS', 18, 8, 44, {move: 'pullpush', lead: 0.3, dur: 0.8}),
  ]},
  {name: 'doors', why: 'balloons on every shop door; pan down the street', keys: [
    K(R.doors, ['magee', 'goldman'], 'MS', 16, 8, 44),
    K(T('doors', 'door'), 'prop:doorballoon', 'MS', -12, 6, 40, {move: 'pan', lead: 0.3, dur: 0.7}),
  ]},
  {name: 'tie', why: 'the boy ties his balloon where Elias left it', keys: [
    K(R.tie, ['kid', 'magee'], 'MS', 18, 8, 44),
    K(T('tie', 'railing'), 'prop:tie', 'MS', -10, 6, 40, {move: 'arc', lead: 0.3, dur: 0.7}),
  ]},
  {name: 'end', why: 'pull back to the whole street giving balloons away', keys: [
    K(R.end, ['magee', 'kid', 'goldman'], 'FS', 18, 10, 44, {push: 1.05}),
    K(T('end', 'free'), ['magee', 'kid'], 'FS', -14, 8, 44, {move: 'pullpush', lead: 0.3, dur: 0.8}),
  ]},
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

