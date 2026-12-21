import React from 'react';
import {Easing, interpolate} from 'remotion';

export const C = {paper: '#F0E6CF', card: '#FBF5E6', ink: '#22302F', green: '#3E6B45', deep: '#1F3A3A', yellow: '#F2B632', red: '#D2422A', dusk: '#2C5058', mute: '#8C8672', sand: '#DCCBA3'};
export const DISPLAY = 'Phudu';
export const BODY = 'BVP';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ramp = (s: number, a: number, d: number, from = 0, to = 1, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(s, [a, a + d], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const pop = (s: number, a: number, d = 0.5) => ramp(s, a, d, 0, 1, Easing.out(Easing.back(1.9)));
export const swing = (s: number, a: number, amp = 14) => (s < a ? 0 : amp * Math.exp(-(s - a) * 2.6) * Math.cos((s - a) * 9));
export const shake = (s: number, a: number, d: number, amp: number) => (s < a || s > a + d ? 0 : amp * (1 - (s - a) / d) * Math.sin((s - a) * 62));
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

type TProps = {x: number; y: number; size: number; children: React.ReactNode; fill?: string; anchor?: 'start' | 'middle' | 'end'; body?: boolean; weight?: number; opacity?: number};
export const T: React.FC<TProps> = ({x, y, size, children, fill = C.ink, anchor = 'middle', body = false, weight = 800, opacity = 1}) => (
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} opacity={opacity} fontFamily={body ? BODY : DISPLAY} fontWeight={body ? (weight > 600 ? 700 : 500) : weight}>
    {children}
  </text>
);

export const Shadow: React.FC<{children: React.ReactNode; d?: number}> = ({children, d = 10}) => (
  <g style={{filter: `drop-shadow(0px ${d}px ${d * 0.9}px rgba(30,25,10,0.32))`}}>{children}</g>
);

export const Source: React.FC<{children: string; light?: boolean}> = ({children, light = false}) => (
  <g>
    <rect x={44} y={1002} width={children.length * 12.9 + 40} height={48} rx={6} fill={light ? 'rgba(20,40,35,0.55)' : 'rgba(251,245,230,0.88)'} />
    <T x={64} y={1035} size={25} anchor="start" body weight={500} fill={light ? '#F3EAD3' : '#4F4B3D'}>{children}</T>
  </g>
);

export type Unit = {lit: number; label?: string; labelFill?: string; flip?: number};
type TowerProps = {x: number; y: number; w: number; h: number; cols: number; rows: number; unit: (i: number) => Unit; body?: string; roof?: boolean; dark?: string};
export const Tower: React.FC<TowerProps> = ({x, y, w, h, cols, rows, unit, body = C.card, roof = true, dark = '#7F8C85'}) => {
  const pad = w * 0.07;
  const cw = (w - pad * 2) / cols;
  const ch = (h - pad * 1.6) / rows;
  return (
    <Shadow d={16}>
      {roof ? <path d={`M${x - 14} ${y} h${w + 28} v-20 h-${w * 0.3} v-34 h-${w * 0.22} v34 h-${w * 0.48 + 28} z`} fill={C.green} /> : null}
      <rect x={x} y={y} width={w} height={h} fill={body} />
      <rect x={x + w * 0.9} y={y} width={w * 0.1} height={h} fill="rgba(34,48,47,0.09)" />
      {Array.from({length: cols * rows}, (_, i) => {
        const u = unit(i);
        const cx = x + pad + (i % cols) * cw;
        const cy = y + pad * 0.9 + Math.floor(i / cols) * ch;
        const sy = u.flip === undefined ? 1 : Math.abs(Math.cos(u.flip * Math.PI));
        const mid = cy + ch * 0.42;
        return (
          <g key={i} transform={`translate(0 ${mid}) scale(1 ${Math.max(0.04, sy)}) translate(0 ${-mid})`}>
            <rect x={cx + cw * 0.12} y={cy + ch * 0.1} width={cw * 0.76} height={ch * 0.68} fill={dark} />
            <rect x={cx + cw * 0.12} y={cy + ch * 0.1} width={cw * 0.76} height={ch * 0.68} fill={C.yellow} opacity={u.lit} />
            {u.label ? <T x={cx + cw / 2} y={cy + ch * 0.56} size={ch * 0.36} fill={u.labelFill ?? C.ink}>{u.label}</T> : null}
          </g>
        );
      })}
    </Shadow>
  );
};

type TagProps = {x: number; y: number; s: number; at: number; top: string; before: string; after?: string; cutAt?: number; stamp?: string; stampAt?: number; w?: number};
export const PriceTag: React.FC<TagProps> = ({x, y, s, at, top, before, after, cutAt = 1e9, stamp = '', stampAt = 1e9, w = 560}) => {
  const drop = ramp(s, at, 0.55, -700, 0, Easing.out(Easing.back(1.2)));
  const struck = ramp(s, cutAt, 0.28);
  const next = pop(s, cutAt + 0.32, 0.45);
  const st = ramp(s, stampAt, 0.16, 2.4, 1, Easing.in(Easing.quad));
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${swing(s, at + 0.4, 7) + swing(s, cutAt, 4) + Math.sin(s * 1.3) * 0.8})`}>
      <path d="M0 -900 V6" stroke={C.ink} strokeWidth={5} />
      <Shadow d={14}>
        <path d={`M${-w / 2} 60 L${-w / 2 + 60} 0 H${w / 2 - 60} L${w / 2} 60 V362 H${-w / 2} Z`} fill={C.card} />
      </Shadow>
      <circle cx={0} cy={28} r={14} fill={C.ink} />
      <T x={0} y={98} size={33} body fill="#5E5A4A">{top}</T>
      <g transform={`translate(0 ${after ? -4 * clamp01(next) : 0}) scale(${after ? 1 - 0.5 * clamp01(next) : 1})`} opacity={1 - 0.35 * clamp01(next)}>
        <T x={0} y={after ? 262 + 100 * clamp01(next) : 262} size={156}>{before}</T>
        <rect x={-w * 0.41} y={(after ? 196 + 100 * clamp01(next) : 196)} width={w * 0.82 * struck} height={15} fill={C.red} transform={`rotate(-4 0 ${after ? 200 : 200})`} />
      </g>
      {after ? <g transform={`translate(0 280) scale(${next})`}><T x={0} y={52} size={160} fill={C.red}>{after}</T></g> : null}
      {stamp && s >= stampAt ? (
        <g transform={`translate(${w * 0.36} 372) rotate(-9) scale(${st})`} opacity={clamp01((s - stampAt) * 10)}>
          <rect x={-165} y={-46} width={330} height={84} rx={8} fill={C.card} stroke={C.red} strokeWidth={8} />
          <T x={0} y={18} size={56} fill={C.red}>{stamp}</T>
        </g>
      ) : null}
    </g>
  );
};

type PersonProps = {x: number; y: number; h: number; body?: string; skin?: string; lean?: number; look?: number; sit?: boolean; back?: boolean};
export const Person: React.FC<PersonProps> = ({x, y, h, body = C.dusk, skin = '#E3B98C', lean = 0, look = 0, sit = false, back = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${h / 300})`}>
    {sit ? <path d="M-52 0 V-62 Q-52 -88 -20 -88 H72 V0 H44 V-46 H-14 V0 Z" fill={C.ink} /> : <path d="M-44 0 L-36 -120 H36 L44 0 H10 L0 -86 L-10 0 Z" fill={C.ink} />}
    <path d="M-62 -92 Q-66 -206 0 -210 Q66 -206 62 -92 Z" fill={body} />
    <rect x={-13} y={-226} width={26} height={30} fill={skin} />
    <circle cx={look * 5} cy={-256} r={42} fill={back ? C.ink : skin} />
    <path d={`M${look * 5 - 44} -256 A44 44 0 0 1 ${look * 5 + 44} -256 Q${look * 24} -286 ${look * 5 - 44} -256 Z`} fill={C.ink} />
    {look !== 0 ? <circle cx={look * 28} cy={-250} r={4.5} fill={C.ink} /> : null}
  </g>
);

export const Chair: React.FC<{x: number; y: number; color: string; k?: number; glow?: number}> = ({x, y, color, k = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={0} cy={6} rx={180} ry={26} fill={C.yellow} opacity={0.75 * glow} />
    <path d="M-86 0 L-74 -140 H74 L86 0 H64 L56 -112 H-56 L-64 0 Z" fill={C.ink} />
    <path d="M-78 -330 Q-78 -360 -48 -360 H48 Q78 -360 78 -330 V-176 H-78 Z" fill={color} />
    <rect x={-96} y={-182} width={192} height={50} rx={18} fill={color} />
    <rect x={-96} y={-150} width={192} height={18} rx={9} fill="rgba(0,0,0,0.18)" />
  </g>
);

type BoardProps = {x: number; y: number; k?: number; title: string; main: string; sub?: string; mainFill?: string; bg?: string; rot?: number};
export const Board: React.FC<BoardProps> = ({x, y, k = 1, title, main, sub, mainFill = C.ink, bg = C.card, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <Shadow d={16}>
      <rect x={-400} y={-220} width={800} height={440} rx={14} fill={C.green} />
      <rect x={-374} y={-118} width={748} height={312} rx={6} fill={bg} />
    </Shadow>
    {[[-376, -196], [376, -196], [-376, 196], [376, 196]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={9} fill={C.yellow} />)}
    <T x={0} y={-148} size={56} fill={C.card}>{title}</T>
    <T x={0} y={sub ? 58 : 92} size={sub ? 164 : main.length > 7 ? 150 : 186} fill={mainFill}>{main}</T>
    {sub ? <T x={0} y={146} size={48} body fill="#5E5A4A">{sub}</T> : null}
  </g>
);

export const Hills: React.FC<{shift?: number}> = ({shift = 0}) => (
  <g>
    {[0, 1, 2].map((layer) => (
      <g key={layer} transform={`translate(${shift * (layer + 1) * 0.35} 0)`} opacity={0.35 + layer * 0.22}>
        {Array.from({length: 26}, (_, i) => {
          const h = 130 + rnd(i + layer * 40) * (330 - layer * 60);
          return <rect key={i} x={i * 120 - 500} y={980 - h + layer * 30} width={92 + rnd(i + 9 + layer * 7) * 40} height={h + 200} fill={['#B9BBA2', '#8FA294', '#5D7F7B'][layer]} />;
        })}
      </g>
    ))}
  </g>
);