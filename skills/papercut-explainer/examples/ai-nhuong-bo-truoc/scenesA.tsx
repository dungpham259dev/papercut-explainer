import React from 'react';
import {Easing} from 'remotion';
import {Board, C, clamp01, Hills, Person, pop, PriceTag, ramp, rnd, shake, Shadow, Source, swing, T, Tower} from './kit';

type P = {s: number};

export const Listing: React.FC<P> = ({s}) => {
  const pan = ramp(s, 11, 0.7);
  return (
    <g>
      <g transform={`translate(${-pan * 1500} 0)`} opacity={1 - pan}>
        <PriceTag x={1330} y={300} s={s} at={2.7} top="Căn hộ 130 m² · Cầu Giấy" before="12 tỷ" after="10 tỷ" cutAt={8.15} stampAt={9.45} />
      </g>
      {s > 11 ? <g transform={`translate(${(1 - pan) * 900} 0)`}>
        <PriceTag x={620} y={300} s={s} at={11.7} top="Căn góc · 3 phòng ngủ" before="14 tỷ" after="11 tỷ" cutAt={14.6} stampAt={15.95} />
      </g> : null}
    </g>
  );
};

export const Collapse: React.FC<P> = ({s}) => {
  const lean = ramp(s, 19.15, 0.75, 0, -9, Easing.in(Easing.quad)) * (1 - ramp(s, 21.0, 0.45, 0, 1, Easing.out(Easing.back(2.6))));
  const zoom = ramp(s, 21.4, 0.9);
  const down = (i: number) => ramp(s, 24.9 + rnd(i * 3 + 1) * 1.35, 0.14);
  const order = Array.from({length: 100}, (_, i) => i).sort((a, b) => rnd(a + 60) - rnd(b + 60));
  const off = new Set(order.slice(0, 71));
  const count = Math.round(71 * ramp(s, 24.9, 1.55));
  return (
    <g>
      <rect width={1920} height={1080} fill={C.paper} />
      <g opacity={0.45}><Hills shift={-s * 4} /></g>
      <g transform={`rotate(${lean} 640 1080)`}>
        <Tower x={330} y={150} w={620} h={1000} cols={10} rows={10} unit={(i) => ({lit: 0.35 + 0.65 * zoom - (off.has(i) ? down(i) : 0)})} />
      </g>
      <g opacity={ramp(s, 17.7, 0.3) - ramp(s, 21.1, 0.3)} transform={`rotate(${lean * 0.6} 1400 500)`}>
        <T x={1400} y={370} size={92}>Giá nhà Hà Nội</T>
        <g transform={`translate(1400 600) scale(${pop(s, 19.35, 0.35)})`}><T x={0} y={0} size={186} fill={C.red}>sắp sụp?</T></g>
      </g>
      <g opacity={ramp(s, 21.7, 0.4)}>
        <T x={1400} y={250} size={46} body fill="#5E5A4A">Căn hộ mới bán được · Hà Nội, quý 3</T>
        <g transform={`translate(1400 ${470 + shake(s, 24.9, 1.6, 7)})`}>
          <T x={0} y={0} size={count > 0 ? 270 : 210} fill={count > 0 ? C.red : C.ink}>{count > 0 ? `−${count}%` : '≈ 1.700'}</T>
        </g>
        <T x={1400} y={590} size={46} body fill="#5E5A4A">{count > 0 ? 'so với cùng kỳ năm trước' : 'căn trong cả quý'}</T>
        <g opacity={ramp(s, 25.2, 0.4)}>
          <rect x={1150} y={676} width={44} height={44} fill={C.yellow} /><T x={1212} y={711} size={34} body anchor="start">bán được năm nay</T>
          <rect x={1150} y={742} width={44} height={44} fill="#7F8C85" /><T x={1212} y={777} size={34} body anchor="start">phần đã mất</T>
        </g>
        <Source>Nguồn: Doanh Nhân Pháp Luật, thị trường căn hộ Hà Nội quý 3/2026</Source>
      </g>
    </g>
  );
};

export const PriceBoard: React.FC<P> = ({s}) => {
  const num = Math.round(108 * ramp(s, 32.3, 0.9, 0, 1, Easing.out(Easing.cubic)));
  const slide = ramp(s, 35, 0.8);
  const steps = ramp(s, 38.7, 0.9);
  const down = ramp(s, 28.15, 0.7, -760, 0, Easing.out(Easing.back(1.1)));
  return (
    <g>
      <rect width={1920} height={1080} fill={C.green} />
      <g opacity={0.12}>{Array.from({length: 14}, (_, i) => <rect key={i} x={i * 150 - 30} width={74} height={1080} fill={C.card} />)}</g>
      <g transform={`translate(0 ${down})`}>
        <path d={`M${680 - slide * 230} -900 V300 M${1240 - slide * 230} -900 V300`} stroke={C.ink} strokeWidth={8} />
        <Board x={960 - slide * 430} y={500} k={1.16 + ramp(s, 28.8, 5.5, 0, 0.12) - slide * 0.3} bg={C.card} title="BẢNG GIÁ CHỦ ĐẦU TƯ" main={s > 32.25 ? `${num}` : '? ? ?'} sub="triệu đồng / m²" rot={swing(s, 28.7, 2.4)} />
      </g>
      <g opacity={slide} transform={`translate(${(1 - slide) * 200} 0)`}>
        <Shadow><rect x={1010} y={210} width={800} height={580} rx={14} fill={C.card} /></Shadow>
        {s < 37.15 ? (
          <g>
            <T x={1410} y={300} size={44} body fill="#5E5A4A">So với một năm trước</T>
            <rect x={1130} y={340} width={210} height={350 * ramp(s, 35.2, 0.5)} fill={C.sand} transform="translate(0 1030) scale(1 -1)" />
            <rect x={1480} y={340} width={210} height={336 * ramp(s, 35.45, 0.5)} fill={C.yellow} transform="translate(0 1030) scale(1 -1)" />
            <T x={1235} y={748} size={38} body>Quý 3/2025</T><T x={1585} y={748} size={38} body>Quý 3/2026</T>
            <g transform={`translate(1585 560) scale(${pop(s, 36.15, 0.4)})`}><T x={0} y={20} size={118} fill={C.red}>−4%</T></g>
          </g>
        ) : (
          <g>
            <T x={1410} y={300} size={44} body fill="#5E5A4A">Dự án đang bán dở</T>
            {[0, 1, 2, 3].map((i) => {
              const g = ramp(s, 37.2 + i * 0.4, 0.4, 0, 1, Easing.out(Easing.cubic));
              return <rect key={i} x={1100 + i * 165} y={700 - (250 + i * 14) * g} width={128} height={(250 + i * 14) * g} fill={i === 3 ? C.yellow : C.sand} />;
            })}
            <path d="M1110 432 L1700 384" stroke={C.red} strokeWidth={12} strokeLinecap="round" strokeDasharray={620} strokeDashoffset={620 * (1 - steps)} />
            <path d="M1672 362 L1716 382 L1680 414" fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={steps > 0.95 ? 1 : 0} />
            <T x={1410} y={756} size={40} body opacity={ramp(s, 39.9, 0.3)}>tăng khoảng 0–2% mỗi quý</T>
          </g>
        )}
      </g>
      <Source light>Nguồn: Doanh Nhân Pháp Luật, quý 3/2026</Source>
    </g>
  );
};

export const Contrast: React.FC<P> = ({s}) => {
  const drop = ramp(s, 42.25, 0.85, 1, 0.29, Easing.in(Easing.cubic));
  const pull = s < 44.05 ? 0 : 1;
  const strain = pull * (1 - ramp(s, 45.0, 0.3)) * Math.sin(s * 70) * 5;
  return (
    <g>
      <rect width={960} height={1080} fill={C.deep} />
      <rect x={960} width={960} height={1080} fill={C.paper} />
      <T x={480} y={180} size={76} fill={C.card}>HÀNG BÁN RA</T>
      <rect x={290} y={900 - 620 * drop} width={380} height={620 * drop} fill={C.yellow} />
      <rect x={290} y={280} width={380} height={620} fill="none" stroke={C.card} strokeWidth={5} strokeDasharray="16 14" opacity={0.5} />
      <T x={480} y={990} size={104} fill="#FF7A5C" opacity={ramp(s, 42.7, 0.2)}>−71%</T>
      <T x={1440} y={180} size={76}>BẢNG GIÁ</T>
      <Board x={1440} y={500} k={0.92} title="GIÁ CĂN HỘ MỚI" main="108" sub="triệu đồng / m²" />
      <g transform={`translate(${strain} 0)`} opacity={ramp(s, 43.6, 0.25)}>
        <path d={`M1250 706 V${800} M1630 706 V${800}`} stroke={C.ink} strokeWidth={9} />
        <Person x={1250} y={1010} h={250} body={C.red} lean={-9} look={1} />
        <Person x={1630} y={1010} h={250} body={C.dusk} lean={9} look={-1} />
      </g>
      <T x={1440} y={990} size={84} fill={C.red} opacity={ramp(s, 43.7, 0.2)}>−4%</T>
    </g>
  );
};