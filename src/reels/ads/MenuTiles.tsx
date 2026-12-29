// The app's Home menu tiles, DRAWN (owner 2026-12-18: "draw icon proper again, don't cut out from app").
// A faithful SVG port of android AbMenuIcons.kt (the icons, authored in a 100 x 100 box) and AbMenuTile.kt (badge + name
// plate), light mode. Owner: no white layer, so the badge's white ring and the plate's white border are left out.
// Learning Path has no tile in the app: its icon (4 rising level steps + a star) is drawn here in the same sticker style.
import React from "react";
import { loadFont } from "@remotion/google-fonts/Baloo2";

const { fontFamily: BALOO } = loadFont("normal", { weights: ["600", "800"] });

// ---------------------------------------------------------------- colour maths (AbTokens.kt)
type RGB = [number, number, number];
const rgb = (hex: number): RGB => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const css = (c: RGB, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
const darken = (c: RGB, amt = 0.22): RGB => [c[0] * (1 - amt), c[1] * (1 - amt), c[2] * (1 - amt)];
const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const toSrgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const blend = (c: RGB, o: RGB, t: number): RGB => [0, 1, 2].map((i) => toSrgb(toLin(c[i]) + (toLin(o[i]) - toLin(c[i])) * t)) as RGB;
const WHITE: RGB = [1, 1, 1];

// ---------------------------------------------------------------- the pen: shapes in 100 x 100 units
type Box = { x: number; y: number; w: number; h: number };
type Shape = { d: string; box: Box };
const rr = (x: number, y: number, w: number, h: number, r: number): Shape => {
  const q = Math.min(r, w / 2, h / 2);
  return {
    d: `M${x + q} ${y} H${x + w - q} A${q} ${q} 0 0 1 ${x + w} ${y + q} V${y + h - q} A${q} ${q} 0 0 1 ${x + w - q} ${y + h} H${x + q} A${q} ${q} 0 0 1 ${x} ${y + h - q} V${y + q} A${q} ${q} 0 0 1 ${x + q} ${y} Z`,
    box: { x, y, w, h },
  };
};
const oval = (cx: number, cy: number, rx: number, ry: number): Shape => ({
  d: `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`,
  box: { x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry },
});
const circle = (cx: number, cy: number, r: number) => oval(cx, cy, r, r);
const poly = (pts: [number, number][]): Shape => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { d: "M" + pts.map((p) => `${p[0]} ${p[1]}`).join(" L") + " Z", box: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) } };
};
const sparklePts = (cx: number, cy: number, r: number): [number, number][] => {
  const k = 0.28;
  return [[cx, cy - r], [cx + r * k, cy - r * k], [cx + r, cy], [cx + r * k, cy + r * k], [cx, cy + r], [cx - r * k, cy + r * k], [cx - r, cy], [cx - r * k, cy - r * k]];
};
const starPts = (cx: number, cy: number, o: number, i: number): [number, number][] =>
  Array.from({ length: 10 }, (_, k) => {
    const a = (k * Math.PI) / 5 - Math.PI / 2;
    const r = k % 2 === 0 ? o : i;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

let uid = 0;
const nid = (p: string) => `${p}${++uid}`;

/** The "sticker" look: vertical gradient (32% lighter at the top), a clipped gloss oval, a darker outline. */
const Sticker: React.FC<{ s: Shape; base: number | RGB; lw?: number; outline?: number | RGB; gloss?: boolean; tf?: string }> = ({ s, base, lw = 2.6, outline, gloss = true, tf }) => {
  const b = typeof base === "number" ? rgb(base) : base;
  const o = outline === undefined ? darken(b, 0.42) : typeof outline === "number" ? rgb(outline) : outline;
  const g = nid("g"), c = nid("c"), { box } = s;
  return (
    <g transform={tf}>
      <defs>
        <linearGradient id={g} gradientUnits="userSpaceOnUse" x1={box.x + box.w / 2} y1={box.y} x2={box.x + box.w / 2} y2={box.y + box.h}>
          <stop offset="0" stopColor={css(blend(b, WHITE, 0.32))} /><stop offset="1" stopColor={css(b)} />
        </linearGradient>
        <clipPath id={c}><path d={s.d} /></clipPath>
      </defs>
      <path d={s.d} fill={`url(#${g})`} />
      {gloss && <ellipse clipPath={`url(#${c})`} cx={box.x - box.w * 0.1 + (box.w * 1.2) / 2} cy={box.y - box.h * 0.55 + (box.h * 0.95) / 2} rx={(box.w * 1.2) / 2} ry={(box.h * 0.95) / 2} fill="rgba(255,255,255,0.28)" />}
      <path d={s.d} fill="none" stroke={css(o)} strokeWidth={lw} strokeLinejoin="round" />
    </g>
  );
};
const Flat: React.FC<{ s: Shape; c: number; a?: number; tf?: string }> = ({ s, c, a = 1, tf }) => <path d={s.d} fill={css(rgb(c), a)} transform={tf} />;
const Line: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: number; lw: number; a?: number }> = ({ x1, y1, x2, y2, c, lw, a = 1 }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={css(rgb(c), a)} strokeWidth={lw} strokeLinecap="round" />
);
const Stroke: React.FC<{ s: Shape; c: number; lw: number; a?: number }> = ({ s, c, lw, a = 1 }) => <path d={s.d} fill="none" stroke={css(rgb(c), a)} strokeWidth={lw} />;
const Ground: React.FC<{ cx: number; cy: number; rx: number }> = ({ cx, cy, rx }) => <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.22} fill="rgba(0,0,0,0.16)" />;
const Twinkle: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => <Sticker s={poly(sparklePts(cx, cy, r))} base={0xfff3a0} lw={1.4} outline={0xe0a800} gloss={false} />;
/** Text centred on its ink (Baloo 2 ExtraBold). */
const Txt: React.FC<{ s: string; cx: number; cy: number; size: number; c: number | "white" }> = ({ s, cx, cy, size, c }) => (
  <text x={cx} y={cy + size * 0.34} textAnchor="middle" fontFamily={BALOO} fontWeight={800} fontSize={size} fill={c === "white" ? "#FFFFFF" : css(rgb(c))}>{s}</text>
);

// ---------------------------------------------------------------- the icons (AbMenuIcons.kt, same numbers)
const Abacus = () => {
  const wood = 0x8a4b1f, top = 22, bottom = 78, beamH = 6, bh = (bottom - top - beamH) / 7, beamY = top + 2 * bh, lowerTop = beamY + beamH;
  const rods = [29, 43, 57, 71], colors = [0xef5350, 0x42a5f5, 0x4cc764, 0xab47bc], upper = [true, false, true, false], lower = [2, 4, 0, 1], bw = 12.6;
  return (
    <>
      <Ground cx={50} cy={90} rx={38} />
      <Sticker s={rr(8, 14, 84, 72, 11)} base={wood} lw={3} />
      <Flat s={rr(16, 22, 68, 56, 6)} c={0xfff6e0} />
      <Stroke s={rr(16, 22, 68, 56, 6)} c={wood} lw={1.6} a={0.45} />
      {rods.map((x) => <Line key={x} x1={x} y1={top} x2={x} y2={bottom} c={0xc79a5e} lw={2.6} />)}
      <Sticker s={rr(16, beamY, 68, beamH, 2.4)} base={0xb8702e} lw={1.8} />
      {rods.map((x, i) => (
        <g key={i}>
          <Sticker s={rr(x - bw / 2, upper[i] ? beamY - bh : top, bw, bh - 0.4, 3.4)} base={colors[i]} lw={1.5} />
          {[0, 1, 2, 3].map((j) => (
            <Sticker key={j} s={rr(x - bw / 2, j < lower[i] ? lowerTop + j * bh : bottom - (4 - j) * bh, bw, bh - 0.4, 3.4)} base={colors[i]} lw={1.5} />
          ))}
        </g>
      ))}
      <Twinkle cx={90} cy={12} r={8} />
      <Twinkle cx={10} cy={88} r={5.5} />
    </>
  );
};

const Medal = () => (
  <>
    <Ground cx={50} cy={92} rx={30} />
    <Sticker s={poly([[30, 6], [46, 6], [58, 44], [42, 44]])} base={0x3f5ce0} lw={2.4} gloss={false} />
    <Sticker s={poly([[70, 6], [54, 6], [42, 44], [58, 44]])} base={0xf5538a} lw={2.4} gloss={false} />
    <Sticker s={circle(50, 62, 27)} base={0xffc53d} lw={3} outline={0xc98a00} />
    <Flat s={circle(50, 62, 19)} c={0xffd966} />
    <Stroke s={circle(50, 62, 19)} c={0xe0a800} lw={1.6} />
    <Sticker s={poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 === 0 ? 13 : 5.6, a = ((-90 + i * 36) * Math.PI) / 180; return [50 + r * Math.cos(a), 63 + r * Math.sin(a)] as [number, number]; }))} base={0xfff3a0} lw={1.6} outline={0xc98a00} gloss={false} />
    <Twinkle cx={84} cy={30} r={8} />
    <Twinkle cx={16} cy={80} r={5.5} />
  </>
);

const Notebook = () => (
  <>
    <Ground cx={48} cy={90} rx={34} />
    <Sticker s={rr(18, 14, 56, 72, 8)} base={0x2f8bea} lw={3} />
    <Flat s={rr(26, 20, 42, 60, 4)} c={0xffffff} />
    <Stroke s={rr(26, 20, 42, 60, 4)} c={0xa9c9f0} lw={1.2} />
    {[40, 50, 60, 70].map((y) => <Line key={y} x1={30} y1={y} x2={64} y2={y} c={0xc8ddf5} lw={1.4} />)}
    {[26, 40, 54, 68].map((y) => <Sticker key={y} s={rr(14, y, 10, 5, 2.5)} base={0xcfd8dc} lw={1.2} gloss={false} />)}
    <Txt s="2+3" cx={47} cy={31} size={15} c={0x1e5fb8} />
    <Txt s="=5" cx={47} cy={46} size={15} c={0x2fb35a} />
    <g transform="rotate(38 70 62)">
      <Sticker s={rr(64, 22, 12, 52, 3)} base={0xffc83d} lw={2} />
      <Sticker s={rr(64, 16, 12, 9, 3)} base={0xff7b9c} lw={2} />
      <Flat s={rr(64, 24, 12, 3, 0)} c={0xc9cfd6} />
      <Sticker s={poly([[64, 74], [76, 74], [70, 90]])} base={0xf2d2a0} lw={2} />
      <Flat s={poly([[67.5, 84], [72.5, 84], [70, 90]])} c={0x3a3a4a} />
    </g>
    <Twinkle cx={84} cy={20} r={7} />
  </>
);

const Stopwatch = () => {
  const steel = 0x8ea2b5;
  const end = [50 + 23 * Math.cos((-10 * Math.PI) / 180), 56 + 23 * Math.sin((-10 * Math.PI) / 180)];
  return (
    <>
      <Ground cx={50} cy={90} rx={30} />
      <Sticker s={rr(42, 10, 16, 9, 3)} base={steel} lw={2} />
      <Sticker s={rr(45, 17, 10, 8, 2)} base={steel} lw={1.6} gloss={false} />
      <Sticker s={rr(70, 21, 10, 7, 2.5)} base={steel} lw={1.8} tf="rotate(40 50 54)" />
      <Sticker s={circle(50, 56, 33)} base={0x2a7fe0} lw={3} />
      <Flat s={circle(50, 56, 25.5)} c={0xffffff} />
      <Stroke s={circle(50, 56, 25.5)} c={0xbfd9f7} lw={1.6} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6, r1 = 21, r2 = i % 3 === 0 ? 17 : 19;
        return <Line key={i} x1={50 + r1 * Math.sin(a)} y1={56 - r1 * Math.cos(a)} x2={50 + r2 * Math.sin(a)} y2={56 - r2 * Math.cos(a)} c={0x2a7fe0} lw={i % 3 === 0 ? 2.2 : 1.4} />;
      })}
      <path d={`M50 56 L50 33 A23 23 0 0 1 ${end[0]} ${end[1]} Z`} fill={css(rgb(0xff8a65), 0.55)} />
      <Line x1={50} y1={56} x2={64} y2={42} c={0xe23a3a} lw={3.2} />
      <Sticker s={circle(50, 56, 4)} base={0xe23a3a} lw={1.4} gloss={false} />
      <Sticker s={poly([[78, 66], [68, 80], [75, 80], [70, 94], [86, 75], [78, 75], [84, 66]])} base={0xffd23f} lw={2} />
      <Twinkle cx={14} cy={24} r={6} />
    </>
  );
};

/** Controller: the body's parts are stroked first, then filled on top, so the union shows no inner seams (Path.combine). */
const Controller = () => {
  const ink = rgb(0x4a2fa0);
  const parts = [rr(7, 31, 86, 40, 20), oval(23, 68, 15, 18), oval(77, 68, 15, 18)];
  const g = nid("g"), cl = nid("c");
  const plus = [rr(25.5, 40, 11, 30, 3.5), rr(16, 49.5, 30, 11, 3.5)];
  const btns: [number, number, number, string][] = [[71, 41, 0xffb800, "+"], [82, 52, 0x2fb35a, "−"], [71, 63, 0x2a7fe0, "×"], [60, 52, 0xe23a3a, "÷"]];
  return (
    <>
      <Ground cx={50} cy={84} rx={40} />
      <Sticker s={rr(15, 22, 22, 13, 6)} base={0x8e6cf0} lw={2} outline={ink} />
      <Sticker s={rr(63, 22, 22, 13, 6)} base={0x8e6cf0} lw={2} outline={ink} />
      <defs>
        <linearGradient id={g} gradientUnits="userSpaceOnUse" x1="50" y1="31" x2="50" y2="86"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <clipPath id={cl}>{parts.map((p, i) => <path key={i} d={p.d} />)}</clipPath>
      </defs>
      {parts.map((p, i) => <path key={`s${i}`} d={p.d} fill="none" stroke={css(ink)} strokeWidth={4.5} strokeLinejoin="round" />)}
      {parts.map((p, i) => <path key={`f${i}`} d={p.d} fill={`url(#${g})`} />)}
      <rect clipPath={`url(#${cl})`} x="0" y="66" width="100" height="30" fill={css(rgb(0xc9bee8), 0.55)} />
      <ellipse clipPath={`url(#${cl})`} cx={50} cy={31 + (-0.55 * 55) + (0.95 * 55) / 2} rx={51.6} ry={(0.95 * 55) / 2} fill="rgba(255,255,255,0.28)" />
      {plus.map((p, i) => <path key={`ps${i}`} d={p.d} fill="none" stroke={css(rgb(0x2e1b70))} strokeWidth={2.6} strokeLinejoin="round" />)}
      {plus.map((p, i) => <path key={`pf${i}`} d={p.d} fill={css(rgb(0x4a2fa0))} />)}
      <circle cx={31} cy={55} r={3.2} fill={css(rgb(0x6b4fd0))} />
      {btns.map(([x, y, c, t]) => (
        <g key={t}>
          <Sticker s={circle(x, y, 6.8)} base={c} lw={1.8} />
          <Txt s={t} cx={x} cy={y} size={10.5} c="white" />
        </g>
      ))}
      <circle cx={48} cy={50} r={1.9} fill={css(rgb(0xc9bee8))} />
      <circle cx={52} cy={50} r={1.9} fill={css(rgb(0xc9bee8))} />
      <Twinkle cx={90} cy={16} r={7.5} />
      <Twinkle cx={10} cy={20} r={5.5} />
    </>
  );
};

const ExamPaper = () => {
  const violet = 0x6d3ab5;
  const paper: Shape = { d: "M24 14 L62 14 L78 30 L78 86 Q78 90 72 90 L30 90 Q24 90 24 84 Z", box: { x: 24, y: 14, w: 54, h: 76 } };
  return (
    <>
      <Ground cx={50} cy={90} rx={30} />
      <Sticker s={paper} base={0xffffff} lw={3} outline={violet} />
      <Sticker s={poly([[62, 14], [62, 28], [78, 30]])} base={0xdccbf5} lw={2} outline={violet} gloss={false} />
      {[40, 50, 60].map((y, i) => <Line key={y} x1={32} y1={y} x2={i === 2 ? 52 : 66} y2={y} c={0xd9ccf0} lw={2.4} />)}
      <Sticker s={circle(52, 72, 13)} base={0xe23a3a} lw={2.2} outline={0x9e1f1f} />
      <Txt s="A+" cx={52} cy={72} size={14} c="white" />
      <Sticker s={poly(starPts(72, 26, 13, 5.6))} base={0xffc83d} lw={2} outline={0xc98a00} />
      <Twinkle cx={14} cy={30} r={6} />
    </>
  );
};

const Sliders = () => {
  const xs = [34, 50, 66], ys = [58, 36, 50], cs = [0xef5350, 0x35a853, 0x2a7fe0];
  return (
    <>
      <Ground cx={50} cy={88} rx={34} />
      <Sticker s={rr(14, 16, 72, 68, 14)} base={0xf2a91c} lw={3} />
      <Flat s={rr(21, 23, 58, 54, 8)} c={0xfff4d2} />
      {xs.map((x, i) => (
        <g key={x}>
          <Sticker s={rr(x - 3, 28, 6, 44, 3)} base={0xd9c9a0} lw={1.4} outline={0xb59a58} gloss={false} />
          <Flat s={rr(x - 3, ys[i], 6, 72 - ys[i], 3)} c={cs[i]} a={0.85} />
          <Sticker s={circle(x, ys[i], 8.2)} base={cs[i]} lw={2} />
          <circle cx={x - 2} cy={ys[i] - 2.4} r={2.2} fill="rgba(255,255,255,0.8)" />
        </g>
      ))}
      <Twinkle cx={84} cy={14} r={7} />
      <Twinkle cx={14} cy={80} r={5} />
    </>
  );
};

const Printer = () => {
  const ink = 0x44546a;
  return (
    <>
      <Ground cx={50} cy={91} rx={36} />
      <Sticker s={rr(28, 8, 44, 28, 3)} base={0xffffff} lw={2.2} outline={ink} gloss={false} />
      <Sticker s={rr(10, 28, 80, 34, 10)} base={0xff9a3c} lw={3} />
      <Flat s={rr(20, 50, 60, 6, 3)} c={0x7a3a0a} />
      <Sticker s={circle(79, 38, 4)} base={0x4ce38a} lw={1.4} outline={0x1f8a4c} gloss={false} />
      <Sticker s={rr(24, 53, 52, 37, 3)} base={0xffffff} lw={2.4} outline={ink} gloss={false} />
      <Txt s="3+4=7" cx={50} cy={65} size={14} c={0x1e5fb8} />
      <Line x1={32} y1={76} x2={68} y2={76} c={0xc9d3e3} lw={2.4} />
      <Line x1={32} y1={83} x2={56} y2={83} c={0xc9d3e3} lw={2.4} />
      <Twinkle cx={89} cy={14} r={7} />
      <Twinkle cx={11} cy={84} r={5} />
    </>
  );
};

/** Learning Path (new, same sticker style): 4 rising steps in the level colours, numbered, a gold star on the top step. */
const PathSteps = () => {
  const cols = [0x4cc764, 0x42a5f5, 0xab47bc, 0xff8a3d];
  return (
    <>
      <Ground cx={50} cy={90} rx={40} />
      {cols.map((c, i) => {
        const x = 10 + i * 20.5, h = 24 + i * 16, y = 86 - h;
        return (
          <g key={i}>
            <Sticker s={rr(x, y, 18, h, 4)} base={c} lw={2.2} />
            <Txt s={String(i + 1)} cx={x + 9} cy={86 - 9} size={11} c="white" />
          </g>
        );
      })}
      <Sticker s={poly(starPts(81, 14, 11, 4.8))} base={0xffc83d} lw={2} outline={0xc98a00} />
      <Twinkle cx={14} cy={34} r={6} />
    </>
  );
};

// ---------------------------------------------------------------- tiles (AbMenuTile.kt)

export type TileKind = "freemode" | "path" | "practice" | "exercise" | "exam" | "gradetest" | "challenge" | "games" | "worksheets";
const KINDS: Record<TileKind, { light: number; deep: number; title: string; sub: string; Icon: React.FC }> = {
  freemode: { light: 0xffc46b, deep: 0xf28a1e, title: "Abacus Free Mode", sub: "Perfect for beginner", Icon: Abacus },
  path: { light: 0x7fe3d2, deep: 0x14a38e, title: "Learning Path", sub: "Bead Basics to Times Tables", Icon: PathSteps },
  practice: { light: 0x8fdb8f, deep: 0x35a853, title: "Abacus Practice", sub: "Learn math in easy way", Icon: Notebook },
  exercise: { light: 0x7cc4ff, deep: 0x2a7fe0, title: "Abacus Exercise", sub: "Boost speed and accuracy", Icon: Stopwatch },
  exam: { light: 0xc9a0f5, deep: 0x8a4fd8, title: "Math Exam", sub: "Be ready, be confident", Icon: ExamPaper },
  gradetest: { light: 0xf3a6ff, deep: 0xd946ef, title: "Grade Test", sub: "Pass grades, earn certificates", Icon: Medal },
  challenge: { light: 0xffe27a, deep: 0xf2a91c, title: "Custom Challenge", sub: "Your rules, your challenge!", Icon: Sliders },
  games: { light: 0xff9dc0, deep: 0xe23a7b, title: "Math Game Zone", sub: "Unlock your mind's fun", Icon: Controller },
  worksheets: { light: 0xa9b3ff, deep: 0x5262e0, title: "Worksheets", sub: "Print and practice at home", Icon: Printer },
};

const CONFETTI: [number, number, number, number][] = [[0.18, 0.3, 0.02, 0], [0.8, 0.22, 0.024, 1], [0.88, 0.52, 0.016, 0], [0.12, 0.58, 0.018, 1], [0.7, 0.82, 0.02, 0], [0.3, 0.86, 0.016, 1], [0.52, 0.1, 0.016, 0]];

/** One Home tile, `size` px square: the glossy badge with the drawn icon, the name plate (title + subtitle). */
export const MenuTile: React.FC<{ kind: TileKind; size: number; title?: string; sub?: string }> = ({ kind, size, title, sub }) => {
  const k = KINDS[kind];
  const light = rgb(k.light), deep = rgb(k.deep);
  const d = size * 0.86, r = d / 2, edge = Math.max(5, size * 0.03);
  const fg = nid("f"), dc = nid("d"), gl = nid("l");
  const icon = d * 0.7;
  const w = size * 0.94, h = size * 0.24, corner = size * 0.07, edgeDy = size * 0.018;
  const plate = deep;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {/* badge */}
      <svg width={d} height={d + edge} viewBox={`0 0 ${d} ${d + edge}`} style={{ position: "absolute", left: (size - d) / 2, top: size * 0.01, overflow: "visible" }}>
        <defs>
          <radialGradient id={fg} gradientUnits="userSpaceOnUse" cx={0.36 * d} cy={0.2 * d} r={d * 0.95}>
            <stop offset="0" stopColor={css(light)} /><stop offset="1" stopColor={css(deep)} />
          </radialGradient>
          <clipPath id={dc}><circle cx={r} cy={r} r={r} /></clipPath>
          <linearGradient id={gl} gradientUnits="userSpaceOnUse" x1="0" y1={r - d * 0.32 - d * 0.17} x2="0" y2={r - d * 0.32 + d * 0.17}>
            <stop offset="0" stopColor="rgba(255,255,255,0.42)" /><stop offset="1" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <circle cx={r} cy={r + edge} r={r} fill={css(darken(deep, 0.34))} />
        <circle cx={r} cy={r} r={r} fill={`url(#${fg})`} />
        <g clipPath={`url(#${dc})`}>
          {CONFETTI.map(([x, y, pr, kd], i) => {
            const rr2 = d * pr, cx = x * d, cy = y * d;
            return kd === 0 ? <circle key={i} cx={cx} cy={cy} r={rr2} fill="rgba(255,255,255,0.35)" /> : (
              <g key={i} fill="rgba(255,255,255,0.4)">
                <rect x={cx - rr2 * 0.3} y={cy - rr2} width={rr2 * 0.6} height={rr2 * 2} rx={rr2 * 0.3} />
                <rect x={cx - rr2} y={cy - rr2 * 0.3} width={rr2 * 2} height={rr2 * 0.6} rx={rr2 * 0.3} />
              </g>
            );
          })}
          <ellipse cx={r - d * 0.14} cy={r - d * 0.32} rx={d * 0.31} ry={d * 0.17} fill={`url(#${gl})`} />
        </g>
      </svg>
      {/* the icon, with the tile's soft drop shadow */}
      <svg width={icon} height={icon} viewBox="0 0 100 100" style={{ position: "absolute", left: (size - icon) / 2, top: size * 0.01 + r - icon / 2 - d * 0.07, overflow: "visible",
        filter: `drop-shadow(0 ${size * 0.015}px ${size * 0.02}px rgba(0,0,0,0.22))` }}>
        <k.Icon />
      </svg>
      {/* name plate */}
      <div style={{ position: "absolute", left: (size - w) / 2, top: size - size * 0.04 - h, width: w, height: h }}>
        <div style={{ position: "absolute", left: 0, top: edgeDy, width: w, height: h, borderRadius: corner, background: css(darken(plate, 0.38)) }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: corner, background: `linear-gradient(180deg, ${css(blend(plate, WHITE, 0.12))}, ${css(darken(plate, 0.1))})`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `0 ${size * 0.05}px` }}>
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: size * 0.1, lineHeight: 1.02, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 1.5px 0 rgba(0,0,0,0.3)" }}>{title ?? k.title}</div>
          <div style={{ fontFamily: BALOO, fontWeight: 600, fontSize: size * 0.064, lineHeight: 1.02, color: "rgba(255,255,255,0.92)", whiteSpace: "nowrap" }}>{sub ?? k.sub}</div>
        </div>
      </div>
    </div>
  );
};
