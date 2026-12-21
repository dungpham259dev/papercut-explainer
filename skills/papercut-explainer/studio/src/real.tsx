import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import data from './boxes.json';
import {BODY, C, DISPLAY, ramp} from './kit';

const FPS = 30;
const K = 1920 / 1100;
type Rect = number[];
const boxes = data as Record<string, Record<string, Rect[]>>;
type Mark = {text: string; at: number};
type Shot = {kind: 'video'; from: number; to: number; src: string; over?: boolean; tint?: string; title?: string; note?: string};
type Card = {kind: 'card'; from: number; to: number; src: string; title: string; sub: string; popAt: number; note: string};
type Page = {kind: 'page'; from: number; to: number; name: string; source: string; marks: Mark[]; zoom: [number, number]; mid?: number};
export type Cut = Shot | Card | Page;

const Label: React.FC<{children: string}> = ({children}) => (
  <div style={{position: 'absolute', left: 44, bottom: 30, padding: '9px 20px', borderRadius: 6, background: 'rgba(20,32,30,0.96)', color: '#F3EAD3', fontFamily: BODY, fontWeight: 500, fontSize: 25}}>{children}</div>
);

const VideoShot: React.FC<{c: Shot}> = ({c}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile(`shots/${c.src}.mp4`)} style={{width: 1920, height: 1080, objectFit: 'cover', transform: `scale(${1.03 + t * 0.018})`}} />
      <AbsoluteFill style={{background: c.tint ?? 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 45%, rgba(10,16,14,0.42) 100%)'}} />
      {c.title ? <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}><div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 148, color: C.card, transform: `scale(${0.94 + ramp(t, 0, 0.35) * 0.06 + t * 0.012})`, textAlign: 'center'}}>{c.title}</div></AbsoluteFill> : null}
      {c.note ? <Label>{c.note}</Label> : null}
    </AbsoluteFill>
  );
};

const CardShot: React.FC<{c: Card}> = ({c}) => {
  const t = useCurrentFrame() / FPS;
  const k = ramp(t, c.popAt - c.from, 0.3);
  return (
    <AbsoluteFill style={{backgroundColor: C.green, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 130, top: 80, width: 920, height: 920, background: C.card, padding: 22, transform: `rotate(-1.6deg) scale(${1 + t * 0.012})`, boxShadow: '0 24px 44px rgba(0,0,0,0.4)', boxSizing: 'border-box'}}>
        <OffthreadVideo muted src={staticFile(`shots/${c.src}.mp4`)} style={{width: 876, height: 876, objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: 1120, top: 330, width: 720, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 270, lineHeight: 1.2, color: C.yellow}}>{c.title}</div>
        <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 54, color: C.card}}>{c.sub}</div>
      </div>
      <Label>{c.note}</Label>
    </AbsoluteFill>
  );
};

const PageShot: React.FC<{c: Page}> = ({c}) => {
  const t = useCurrentFrame() / FPS;
  const found = boxes[c.name];
  const all = c.marks.flatMap((m) => found?.[m.text] ?? []);
  if (all.length === 0) throw new Error(`No captured phrase for page ${c.name}`);
  const cx = c.mid ? K * c.mid : K * (Math.min(...all.map((r) => r[0])) + Math.max(...all.map((r) => r[0] + r[2]))) / 2;
  const cy = K * (Math.min(...all.map((r) => r[1])) + Math.max(...all.map((r) => r[1] + r[3]))) / 2;
  const z = c.zoom[0] + (c.zoom[1] - c.zoom[0]) * ramp(t, 0, c.to - c.from);
  const lim = (v: number, size: number) => Math.min(0, Math.max(size - size * z, v));
  const x = lim(960 - cx * z, 1920);
  const y = lim(540 - cy * z, 1080);
  return (
    <AbsoluteFill style={{backgroundColor: '#fff', overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${z})`}}>
        <Img src={staticFile(`pages/${c.name}.png`)} style={{width: 1920}} />
        {c.marks.map((m) => found[m.text].map((r, i) => {
          const p = ramp(t, m.at - c.from + i * 0.22, 0.32);
          return <div key={m.text + i} style={{position: 'absolute', left: r[0] * K - 5, top: r[1] * K - 2, width: (r[2] * K + 10) * p, height: r[3] * K + 4, background: '#FFD23F', mixBlendMode: 'multiply'}} />;
        }))}
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 48%, rgba(30,24,10,0.34) 100%)'}} />
      <Label>{`Nguồn: ${c.source}`}</Label>
    </AbsoluteFill>
  );
};

export const RealLayer: React.FC<{cuts: Cut[]}> = ({cuts}) => (
  <>
    {cuts.map((c) => {
      const a = Math.round(c.from * FPS);
      return (
        <Sequence key={c.from} from={a} durationInFrames={Math.round(c.to * FPS) - a}>
          {c.kind === 'video' ? <VideoShot c={c} /> : c.kind === 'card' ? <CardShot c={c} /> : <PageShot c={c} />}
        </Sequence>
      );
    })}
  </>
);