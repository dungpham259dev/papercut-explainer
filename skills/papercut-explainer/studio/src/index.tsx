import React from 'react';
import {AbsoluteFill, Composition, continueRender, delayRender, Easing, Img, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import {C, ramp} from './kit';
import {RealLayer} from './real';
import {TOTAL} from './time';
import {CUTS, SCENES} from './video';

const FPS = 30;
const FACES: [string, string, string][] = [['Phudu', 'Phudu', '300 900'], ['BVP', 'BVP-Bold', '700'], ['BVP', 'BVP-Medium', '500']];

const wait = delayRender('fonts');
Promise.all(FACES.map(([name, src, weight]) => new FontFace(name, `url(${staticFile(`fonts/${src}.ttf`)})`, {weight}).load())).then((faces) => {
  faces.forEach((f) => document.fonts.add(f));
  continueRender(wait);
});

const Wipe: React.FC<{s: number; at: number; color: string}> = ({s, at, color}) => {
  const p = ramp(s, at - 0.24, 0.48, -1, 1, Easing.inOut(Easing.quad));
  if (p <= -1 || p >= 1) return null;
  return <path d={`M${p * 2300 - 120} -20 H${p * 2300 + 2040} L${p * 2300 + 2200} 540 L${p * 2300 + 2040} 1100 H${p * 2300 - 120} L${p * 2300 - 280} 540 Z`} fill={color} />;
};

const Video: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const real = CUTS.find((c) => s >= c.from && s < c.to);
  const showScene = !real || (real.kind === 'video' && real.over);
  const active = [...SCENES].reverse().find((c) => s >= c.from) ?? SCENES[0];
  const El = active.el;
  const push = 1 + Math.min(0.04, Math.max(0, s - active.from) * 0.004);
  return (
    <AbsoluteFill style={{backgroundColor: C.paper}}>
      <RealLayer cuts={CUTS} />
      <svg style={{position: 'absolute', inset: 0}} viewBox="0 0 1920 1080" width={1920} height={1080}>
        {showScene ? <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}><El s={s} /></g> : null}
        {SCENES.map((c) => (c.wipe ? <Wipe key={c.from} s={s} at={c.from} color={c.wipe} /> : null))}
      </svg>
      <Img src={staticFile('paper.png')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, mixBlendMode: 'multiply', opacity: real ? 0.3 : 0.85}} />
    </AbsoluteFill>
  );
};

const Root: React.FC = () => <Composition id="Video" component={Video} fps={FPS} width={1920} height={1080} durationInFrames={Math.round(TOTAL * FPS)} />;
registerRoot(Root);
