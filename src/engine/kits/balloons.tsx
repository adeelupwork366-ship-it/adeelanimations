// Reusable story props: balloons (the detailed hero object), a short sidewalk railing, a box of old stock.
// Same style as the rest of the engine: flat toon materials + the shared ink pass.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../look/look';
import type {Things, V3} from './street';

const sph = new THREE.SphereGeometry(1, 20, 14);
const knot = new THREE.ConeGeometry(1, 1, 10);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 8);
const boxg = new THREE.BoxGeometry(1, 1, 1);
const KNOT = '#241726', STRING = '#e8dfcb', CARD = '#b08a5a', CARD_D = '#7a5a32';

const mats = new Map<string, THREE.MeshToonMaterial>();
const toon = (c: string) => { let m = mats.get(c); if (!m) { m = lookToon({color: c}); mats.set(c, m); } return m; };
const ballMat = (c: string) => toon(c);
const inkMat = toon(KNOT), stringMat = toon(STRING), cardMat = toon(CARD), cardDark = toon(CARD_D);

/** One balloon: lit toon ball, small ink knot, a thin string hanging to about hand height. */
export const Balloon: React.FC<{p: V3; col: string; k?: number; f?: number; i?: number}> = ({p, col, k = 1, f = 0, i = 0}) => {
  const bob = Math.sin(f * 0.042 + i * 1.9) * 0.035 * k;
  const m = ballMat(col);
  return (
    <group position={[p[0], p[1] + bob, p[2]]} scale={k}>
      <mesh geometry={sph} material={m} scale={[0.17, 0.21, 0.17]} castShadow />
      <mesh geometry={sph} material={m} position={[-0.055, 0.06, 0.13]} scale={[0.045, 0.055, 0.012]} />
      <mesh geometry={knot} material={inkMat} position={[0, -0.23, 0]} rotation={[0, 0, Math.PI]} scale={[0.045, 0.07, 0.045]} />
      <mesh geometry={cyl} material={stringMat} position={[0, -0.79, 0]} scale={[0.004, 1.12, 0.004]} />
    </group>
  );
};

export const BalloonsView: React.FC<{t: Things; f: number}> = ({t, f}) => (<>
  {t.balloons?.map((b, i) => <Balloon key={'b' + i} p={b.p} col={b.col} k={b.k} f={f} i={i} />)}
  {t.rail && (() => { const r = t.rail!, L = r.len ?? 1.4, p = r.p;
    return <group position={p}>
      {[-L / 2, L / 2].map((x, i) => <mesh key={'rp' + i} geometry={boxg} material={cardDark} position={[x, 0.48, 0]} scale={[0.07, 0.96, 0.07]} castShadow />)}
      {[0.46, 0.92].map((y, i) => <mesh key={'rb' + i} geometry={boxg} material={cardMat} position={[0, y, 0]} scale={[L + 0.07, 0.07, 0.07]} castShadow />)}
    </group>; })()}
  {t.box && (() => { const b = t.box!, k = b.k ?? 1;
    return <group position={b.p} scale={k}>
      <mesh geometry={boxg} material={cardMat} position={[0, 0.2, 0]} scale={[0.58, 0.4, 0.46]} castShadow />
      <mesh geometry={boxg} material={cardDark} position={[0, 0.41, 0]} scale={[0.6, 0.025, 0.48]} />
      {[[-0.16, '#c8432a'], [0.02, '#f2b234'], [0.18, '#2f6f9a']].map(([x, c], i) =>
        <mesh key={'bx' + i} geometry={sph} material={ballMat(String(c))} position={[Number(x), 0.47, 0]} scale={[0.1, 0.075, 0.1]} />)}
    </group>; })()}
</>);
