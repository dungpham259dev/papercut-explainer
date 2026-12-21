import React from 'react';
import {Easing} from 'remotion';
import {Board, C, Chair, clamp01, Hills, Person, pop, ramp, rnd, shake, Shadow, Source, T, Tower} from './kit';

type P = {s: number};

export const Questions: React.FC<P> = ({s}) => {
  const q = s < 48.7 ? 0 : s < 50.35 ? 1 : 2;
  const tug = q === 2 ? Math.sin(s * 3.1) * 46 : 0;
  const lock = pop(s, 47.7, 0.4);
  return (
    <g>
      <rect width={1920} height={1080} fill={[C.red, C.dusk, C.paper][q]} />
      {q === 0 ? (
        <g>
          <T x={960} y={190} size={92} fill={C.card}>Hàng ế, sao không hạ giá?</T>
          <Board x={960} y={600} k={1.05} title="BẢNG GIÁ" main="108" sub="triệu đồng / m²" />
          <g transform={`translate(1360 770) scale(${lock}) rotate(8)`}>
            <path d="M-52 -30 V-84 A52 52 0 0 1 52 -84 V-30" fill="none" stroke={C.ink} strokeWidth={22} />
            <rect x={-86} y={-40} width={172} height={138} rx={16} fill={C.yellow} /><circle cx={0} cy={18} r={17} fill={C.ink} /><rect x={-7} y={20} width={14} height={42} fill={C.ink} />
          </g>
        </g>
      ) : null}
      {q === 1 ? (
        <g>
          <T x={960} y={190} size={92} fill={C.card}>Người mua đang chờ điều gì?</T>
          <circle cx={960} cy={440} r={150} fill={C.card} /><circle cx={960} cy={440} r={10} fill={C.ink} />
          <path d="M960 440 V336" stroke={C.ink} strokeWidth={12} strokeLinecap="round" transform={`rotate(${s * 260} 960 440)`} />
          <path d="M960 440 V372" stroke={C.red} strokeWidth={14} strokeLinecap="round" transform={`rotate(${s * 30} 960 440)`} />
          <rect x={330} y={866} width={1260} height={34} rx={8} fill={C.ink} /><rect x={400} y={900} width={26} height={90} fill={C.ink} /><rect x={1494} y={900} width={26} height={90} fill={C.ink} />
          {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={450 + i * 250} y={958} h={340} sit look={i % 2 ? -1 : 1} body={[C.red, C.yellow, C.green, C.sand, '#8FA294'][i]} />)}
        </g>
      ) : null}
      {q === 2 ? (
        <g>
          <g transform={`translate(960 230) rotate(${(1 - pop(s, 51.0, 0.5)) * -12}) scale(${pop(s, 50.9, 0.45)})`}><Shadow><rect x={-230} y={-130} width={460} height={220} rx={12} fill={C.card} /></Shadow><rect x={-230} y={-130} width={460} height={50} fill={C.red} /><T x={0} y={62} size={146}>2027</T></g>
          <g transform={`translate(${tug} 0)`}>
            <path d="M430 706 H1490" stroke={C.ink} strokeWidth={14} />
            <Shadow><rect x={850} y={620} width={220} height={170} rx={10} fill={C.yellow} /></Shadow><T x={960} y={734} size={80}>GIÁ</T>
            <Person x={400} y={960} h={420} body={C.green} lean={-14} look={1} />
            <Person x={1520} y={960} h={420} body={C.red} lean={14} look={-1} />
          </g>
          <T x={330} y={1040} size={54}>Chủ đầu tư</T><T x={1590} y={1040} size={54}>Người mua</T>
          <g transform={`translate(960 470) scale(${pop(s, 53.2, 0.4)})`}><T x={0} y={0} size={96} fill={C.red}>Ai nhượng bộ trước?</T></g>
        </g>
      ) : null}
    </g>
  );
};

export const Title: React.FC<P> = ({s}) => {
  const grow = ramp(s, 54.85, 1.3, 0, 1, Easing.out(Easing.cubic));
  return (
    <g>
      <rect width={1920} height={1080} fill={C.green} />
      <path d="M-40 940 C300 1010 420 700 700 830 S1200 980 1440 800 S1800 700 1980 780" fill="none" stroke="#A9C27A" strokeWidth={18} strokeLinecap="round" strokeDasharray={2500} strokeDashoffset={2500 * (1 - grow)} />
      {[[260, 930, 0.2], [700, 830, 0.45], [1130, 905, 0.65], [1440, 800, 0.8], [1740, 742, 1.0]].map(([x, y, d], i) => {
        const k = pop(s, 54.9 + d, 0.6);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 31 + (1 - k) * 90}) scale(${k * (0.9 + (i % 2) * 0.35)})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-52} rx={34} ry={50} fill={C.yellow} transform={`rotate(${a})`} />)}
            <circle r={20} fill="#C98418" />
          </g>
        );
      })}
      <g transform={`translate(960 500) scale(${0.7 + 0.3 * pop(s, 55.15, 0.6)})`} opacity={ramp(s, 55.1, 0.2)}><T x={0} y={0} size={250} weight={900} fill={C.card}>MƯỚP</T><T x={0} y={150} size={128} fill={C.yellow}>KINH TẾ</T></g>
    </g>
  );
};

export const Chairs: React.FC<P> = ({s}) => {
  const zoom = ramp(s, 63.8, 1.0);
  const lights = [ramp(s, 61.8, 0.25), ramp(s, 62.25, 0.25), ramp(s, 62.7, 0.25)];
  const names = ['Chủ đầu tư', 'Người mua', 'Ngân hàng'];
  const xs = [430, 960, 1490];
  return (
    <g>
      <rect width={1920} height={1080} fill={C.deep} />
      <g transform={`translate(960 540) scale(${1 + zoom * 0.62 + s * 0.0005}) translate(${-960 + zoom * 420} ${-540 - zoom * 90})`}>
        <rect y={830} width={1920} height={700} x={-600} fill="#19302F" /><rect y={830} width={3200} height={700} x={-600} fill="#19302F" />
        {xs.map((x, i) => {
          const on = zoom > 0 ? (i === 0 ? 1 : 1 - zoom) * lights[i] : lights[i];
          const base = i === 0 ? 0.55 : 0.55 * (1 - zoom);
          return (
            <g key={i}>
              <path d={`M${x - 60} -200 L${x - 230} 850 H${x + 230} L${x + 60} -200 Z`} fill={C.yellow} opacity={0.2 * on} />
              <g opacity={base + 0.45 * on} transform={`translate(0 ${(1 - pop(s, 57.6 + i * 0.14, 0.5)) * 500})`}><Chair x={x} y={850} color={[C.green, C.red, C.yellow][i]} glow={on} k={1.05} /></g>
              <T x={x} y={950} size={54} fill={C.card} opacity={on * (1 - zoom)}>{names[i]}</T>
            </g>
          );
        })}
        <g transform={`translate(960 ${220 + (1 - pop(s, 59.3, 0.5)) * -500})`} opacity={1 - zoom}>
          <Shadow><rect x={-300} y={-120} width={600} height={250} rx={12} fill={C.card} /></Shadow>
          <T x={0} y={-62} size={36} body fill="#5E5A4A">Căn hộ giả định</T><T x={0} y={84} size={150} fill={s > 60.4 ? C.red : C.sand}>{s > 60.4 ? '4 tỷ' : '? tỷ'}</T>
        </g>
      </g>
      <g opacity={ramp(s, 64.9, 0.25)}><T x={1330} y={510} size={64} fill={C.yellow}>GHẾ THỨ NHẤT</T><T x={1330} y={650} size={136} fill={C.card}>Chủ đầu tư</T></g>
    </g>
  );
};

export const Office: React.FC<P> = ({s}) => {
  const quiet = ramp(s, 72.3, 0.7);
  const think = pop(s, 74.7, 0.5);
  const sheets = Math.floor(ramp(s, 68.6, 1.6, 0, 9, Easing.linear));
  const turn = ramp(s, 73.45, 0.35);
  return (
    <g>
      <rect width={1920} height={1080} fill="#E5D4AC" />
      <rect y={800} width={1920} height={280} fill="#B89F70" />
      <g transform={`translate(960 540) scale(${1.04 + (s - 66) * 0.006}) translate(-960 -540)`}>
        <rect x={110} y={120} width={620} height={440} fill="#BFD0C4" stroke={C.card} strokeWidth={18} />
        <g transform="translate(0 -420)" opacity={0.5}><rect x={160} y={740} width={110} height={230} fill="#8FA294" /><rect x={320} y={680} width={130} height={290} fill="#7D9488" /><rect x={520} y={770} width={150} height={200} fill="#8FA294" /></g>
        <T x={1330} y={210} size={74} fill={C.green} opacity={1 - ramp(s, 74.4, 0.3)}>PHÒNG BÁN HÀNG</T>
        <Shadow><rect x={650} y={800} width={900} height={50} rx={6} fill={C.green} /><rect x={690} y={850} width={820} height={150} fill="#2F5438" /></Shadow>
        <g transform={`translate(0 ${(1 - pop(s, 66.9, 0.6)) * 300})`} opacity={ramp(s, 66.9, 0.2)}>
          <Tower x={850} y={480} w={220} h={320} cols={4} rows={7} unit={(i) => ({lit: rnd(i + 5) < 0.55 ? 1 : 0})} />
        </g>
        {Array.from({length: sheets}, (_, i) => <g key={i} transform={`translate(${1370 + rnd(i) * 26} ${790 - i * 22}) rotate(${rnd(i + 4) * 10 - 5})`}><Shadow d={4}><rect x={-130} y={-10} width={260} height={24} fill={C.card} /></Shadow></g>)}
        <g opacity={ramp(s, 70.0, 0.25) - ramp(s, 74.4, 0.3)}><T x={1370} y={540} size={118} fill={C.red}>4 tỷ</T><T x={1370} y={586} size={34} body>một căn, đã ký</T></g>
        <Person x={400} y={1000} h={430} body={C.dusk} look={turn > 0.5 ? 1 : 0} />
        <Person x={1690} y={1000} h={430} body={C.red} look={turn > 0.5 ? -1 : 0} />
      </g>
      <rect width={1920} height={1080} fill={C.deep} opacity={quiet * 0.42} />
      {think > 0 ? (
        <g transform={`translate(960 330) scale(${think})`}>
          <Shadow><rect x={-430} y={-190} width={860} height={330} rx={160} fill={C.card} /></Shadow>
          <circle cx={-250} cy={170} r={30} fill={C.card} /><circle cx={-300} cy={226} r={17} fill={C.card} />
          <T x={-170} y={36} size={150} fill={s > 75.6 ? C.mute : C.ink}>4 tỷ</T>
          <rect x={-320} y={-22} width={300 * ramp(s, 75.6, 0.25)} height={12} fill={C.red} />
          <g transform={`translate(200 36) scale(${pop(s, 76.1, 0.4)})`}><T x={0} y={0} size={150} fill={C.red}>3,8 tỷ</T></g>
        </g>
      ) : null}
    </g>
  );
};

export const Crowd: React.FC<P> = ({s}) => {
  const ask = pop(s, 80.0, 0.4);
  return (
    <g>
      <rect width={1920} height={1080} fill="#F1C98A" />
      <circle cx={960} cy={ramp(s, 77.5, 2.2, 760, 420)} r={260} fill="#FBE8B7" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          {Array.from({length: 11}, (_, i) => {
            const id = row * 11 + i;
            const up = pop(s, 78.3 + rnd(id) * 1.1, 0.45);
            return <Person key={i} x={i * 190 + (row % 2) * 95 - 40} y={1500 + row * 70 - 560 * up - (3 - row) * 88 + Math.sin(s * 5 + id) * 4} h={390 + row * 42} body={[C.red, C.dusk, C.green, '#8A6D3B', '#5D7F7B'][id % 5]} skin={['#E3B98C', '#D8A878', '#EBC59B'][id % 3]} />;
          })}
        </g>
      ))}
      <g transform={`translate(960 230) scale(${ask}) rotate(-2)`}>
        <Shadow><path d="M-700 -150 H700 V110 H120 L40 190 L20 110 H-700 Z" fill={C.card} /></Shadow>
        <T x={0} y={s > 81.75 ? -44 : 14} size={s > 81.75 ? 62 : 104}>Sao tôi mua đắt hơn?</T>
        {s > 81.75 ? <T x={0} y={74} size={122} fill={C.red}>hơn 200 triệu</T> : null}
      </g>
    </g>
  );
};

export const Reprice: React.FC<P> = ({s}) => {
  const rewind = ramp(s, 89.35, 0.85);
  const flip = (i: number) => clamp01(ramp(s, 82.85 + (i % 6) * 0.1 + Math.floor(i / 6) * 0.14, 0.35) - ramp(s, 89.35 + rnd(i) * 0.5, 0.25));
  const few = (i: number) => s > 85 && s < 86.7 && [8, 15].includes(i);
  const fall = ramp(s, 87.2, 0.9, 0, 1, Easing.in(Easing.quad)) * (1 - rewind);
  const dip = ramp(s, 91.0, 0.9);
  const lock = pop(s, 90.0, 0.4);
  return (
    <g>
      <rect width={1920} height={1080} fill={C.paper} />
      <g transform={`translate(0 ${-dip * 330})`}>
        <g opacity={0.4}><Hills /></g>
        <Tower x={250} y={120} w={760} h={980} cols={6} rows={8} dark="#EADFC2" unit={(i) => {
          const f = flip(i);
          const cheap = f > 0.5;
          return {lit: few(i) ? 1 : cheap ? 0 : 0.55, flip: f, label: cheap ? '3,8' : '4,0', labelFill: cheap ? C.red : C.ink};
        }} />
        <g transform={`translate(1440 ${430 + fall * 170}) rotate(${fall * 7 + shake(s, 87.2, 0.9, 1.4)})`}>
          <Board x={0} y={0} k={0.95} title="CẢ DỰ ÁN" main={s > 87.5 && rewind < 0.5 ? '3,8 tỷ' : '4 tỷ'} mainFill={s > 87.5 && rewind < 0.5 ? C.red : C.ink} />
        </g>
        <g transform={`translate(1770 640) scale(${lock}) rotate(8)`}>
          <path d="M-46 -30 V-76 A46 46 0 0 1 46 -76 V-30" fill="none" stroke={C.ink} strokeWidth={20} /><rect x={-78} y={-38} width={156} height={126} rx={14} fill={C.yellow} /><circle cx={0} cy={18} r={15} fill={C.ink} />
        </g>
      </g>
      <g transform={`translate(0 ${(1 - dip) * 520})`}>
        <rect y={760} width={1920} height={420} fill={C.dusk} /><rect y={760} width={1920} height={18} fill="rgba(0,0,0,0.25)" />
        <Shadow><rect x={560} y={840} width={800} height={260} rx={10} fill={C.sand} /></Shadow><rect x={860} y={880} width={200} height={24} rx={12} fill={C.ink} />
        <T x={960} y={1000} size={78}>chỗ khác…</T>
      </g>
    </g>
  );
};

const CUTS = [
  {at: 96.5, w: 150, name: 'Trả đỡ lãi', note: '24–30 tháng', fill: '#8FA294'},
  {at: 99.6, w: 120, name: 'Voucher', note: '', fill: C.yellow},
  {at: 100.6, w: 140, name: 'Chiết khấu', note: 'trả sớm', fill: '#E08A4B'},
];

export const RealPrice: React.FC<P> = ({s}) => {
  const full = 1400;
  const left = 260;
  const gone = CUTS.map((c) => ramp(s, c.at, 0.4));
  const cut = CUTS.reduce((a, c, i) => a + c.w * gone[i], 0);
  const range = ramp(s, 110.7, 0.5);
  const wide = ramp(s, 111.35, 0.6, 0.25, 0.35);
  const paid = range > 0 ? full * (1 - (cut / full) * (1 - range) - wide * range) : full - cut;
  const bright = ramp(s, 103.4, 0.4) - ramp(s, 105.0, 0.5);
  return (
    <g>
      <rect width={1920} height={1080} fill={C.paper} />
      <T x={left} y={190} size={58} anchor="start">Giá niêm yết</T>
      <T x={left + full} y={196} size={110} anchor="end">4 tỷ</T>
      <Shadow><rect x={left} y={230} width={full} height={150} fill={C.ink} /></Shadow>
      <T x={left + full / 2} y={332} size={84} fill={C.card} opacity={ramp(s, 102.9, 0.3)}>không đổi</T>
      <rect x={left - 14} y={216} width={full + 28} height={178} fill="none" stroke={C.red} strokeWidth={12} opacity={bright} />
      <T x={left} y={520} size={58} anchor="start" fill={C.green}>Tiền người mua thật sự bỏ ra</T>
      <rect x={left} y={560} width={full} height={150} fill="none" stroke={C.mute} strokeWidth={5} strokeDasharray="14 12" />
      <Shadow><rect x={left} y={560} width={paid} height={150} fill={C.green} /></Shadow>
      <g opacity={ramp(s, 93.7, 0.3) - ramp(s, 96.3, 0.3)}>
        <rect x={left} y={560} width={140} height={150} fill={C.yellow} /><path d={`M${left + 70} 730 V790`} stroke={C.ink} strokeWidth={6} />
        <T x={left} y={850} size={54} anchor="start">Trả trước khoảng 10% là ký</T>
      </g>
      {CUTS.map((c, i) => {
        const g = gone[i];
        const before = CUTS.slice(0, i).reduce((a, b) => a + b.w, 0);
        const x0 = left + full - before - c.w;
        const out = ramp(s, 107.0 + i * 0.12, 0.6);
        return (
          <g key={i} opacity={g > 0 ? 1 - range : 0}>
            <g transform={`translate(${x0 + ([1390, 1110, 800][i] - c.w / 2 - x0) * g * (1 - out)} ${560 + 210 * g}) rotate(${(1 - out) * (i - 1) * 5 * g + Math.sin(s * 1.8 + i) * 1.4 * (1 - out)})`}>
              <Shadow><rect width={c.w} height={150} fill={c.fill} /></Shadow>
              <path d={`M0 0 l12 14 l-12 14 l12 14 l-12 14 l12 14 l-12 14 l12 14 l-12 14 l12 14 l-12 24`} fill={C.paper} />
            </g>
            <g opacity={g * (1 - out)}>
              <T x={[1390, 1110, 800][i]} y={980} size={50}>{c.name}</T>
              {c.note ? <T x={[1390, 1110, 800][i]} y={1024} size={32} body fill="#5E5A4A">{c.note}</T> : null}
            </g>
          </g>
        );
      })}
      {range > 0 ? (
        <g opacity={range}>
          <rect x={left + full * 0.65} y={560} width={full * 0.1} height={150} fill={C.green} opacity={0.35} />
          <path d={`M${left + full * 0.65} 750 H${left + full} M${left + full * 0.65} 730 V770 M${left + full} 730 V770`} stroke={C.red} strokeWidth={9} fill="none" />
          <T x={left + full * 0.825 - 60} y={920} size={150} fill={C.red}>{s > 111.35 ? '−25 đến −35%' : '−25%'}</T>
          <T x={left + full * 0.825 - 60} y={985} size={38} body fill="#5E5A4A">dự báo cuối năm 2027, so với lúc đỉnh</T>
        </g>
      ) : null}
      {s < 107.7 ? <Source>Kích thước từng miếng chỉ để minh họa</Source> : <Source>Nguồn: dự báo của Pinetree, dẫn theo Báo Công Luận</Source>}
    </g>
  );
};

export const Reveal: React.FC<P> = ({s}) => {
  const turn = ramp(s, 113.85, 0.75, 0, 1, Easing.inOut(Easing.cubic));
  const sx = Math.max(0.02, Math.abs(Math.cos(turn * Math.PI)));
  const back = turn > 0.5;
  const orbit = ramp(s, 114.7, 1.5);
  const push = 1 + (s - 113) * 0.012;
  const all = back;
  return (
    <g>
      <rect width={1920} height={1080} fill={all ? C.red : C.deep} />
      <g opacity={all ? 0.22 : 0.16}>{Array.from({length: 24}, (_, i) => <path key={i} d="M960 470 L880 -900 H1040 Z" fill={C.yellow} transform={`rotate(${i * 15 + s * 4} 960 470)`} />)}</g>
      <g transform={`translate(${960 + orbit * 330} 430) scale(${sx * push * (1.25 - orbit * 0.12)} ${push * (1.25 - orbit * 0.12)})`}>
        {back ? <Board x={0} y={0} title="MẶT SAU · TIỀN THẬT TRẢ" main="dưới 4 tỷ" mainFill={C.red} /> : <Board x={0} y={0} title="GIÁ NIÊM YẾT" main="4 tỷ" />}
      </g>
      <g opacity={orbit} transform={`translate(${(1 - orbit) * -500} 0)`}>
        <g transform="translate(330 430) skewY(-7) scale(0.62)"><Board x={0} y={0} title="MẶT TRƯỚC" main="4 tỷ" /></g>
      </g>
      {Array.from({length: 9}, (_, i) => {
        const x = 90 + i * 215 - orbit * (i * 138 - 40);
        return <Person key={i} x={x} y={1290 + (i % 2) * 34} h={440} body={[C.dusk, C.ink, C.green][i % 3]} look={orbit > 0.4 ? -0.4 : 0} back={orbit <= 0.4} />;
      })}
      <g opacity={ramp(s, 115.7, 0.4)}><T x={1370} y={880} size={62} fill={C.card}>Giảm rồi. Ở mặt không ai nhìn.</T></g>
      <g transform="translate(0 -960)"><Source light>Ví dụ minh họa: căn hộ niêm yết 4 tỷ</Source></g>
      <rect width={1920} height={1080} fill="#000" opacity={ramp(s, 117.9, 0.9)} />
    </g>
  );
};