import React from 'react';
import {C, ramp, T} from './kit';
import type {Cut} from './real';
import {Beat, BEATS} from './time';

export type Scene = {from: number; el: React.FC<{s: number}>; wipe?: string};

const lines = (text: string, max = 38): string[] =>
  text.split(' ').reduce<string[]>((out, w) => {
    const last = out[out.length - 1];
    return last !== undefined && last.length + w.length < max ? [...out.slice(0, -1), `${last} ${w}`] : [...out, w];
  }, []);

const placeholder = (b: Beat, i: number): React.FC<{s: number}> => ({s}) => {
  const rows = lines(b.text);
  const size = Math.min(76, 820 / rows.length / 1.35);
  return (
    <g>
      <rect width={1920} height={1080} fill={[C.paper, C.sand][i % 2]} />
      <g opacity={ramp(s, b.start - 0.1, 0.25)}>
        <T x={120} y={110} size={40} body anchor="start" fill={C.red}>{b.id}</T>
        {rows.map((r, k) => <T key={k} x={960} y={560 + (k - (rows.length - 1) / 2) * size * 1.35} size={size} body>{r}</T>)}
      </g>
    </g>
  );
};

// Animatic: replace each placeholder with a real scene, timed with at('p03', 'phrase') from ./time.
export const SCENES: Scene[] = BEATS.map((b, i) => ({from: i === 0 ? 0 : b.start - 0.15, el: placeholder(b, i)}));

export const CUTS: Cut[] = [];
