// The rendered 3D worlds of E12-E16 (tools/blender/*_real.py): one still plate per world plus a few transparent
// layers that move. The camera never moves, so nothing under the lesson drifts.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FPS } from "../data/tokens";
import { BoardPreload } from "./Board";

type Props = { frame: number; W: number; H: number; tall: boolean };

const fill: React.CSSProperties = { position: "absolute", width: "100%", height: "100%" };

const plate = (world: string, tall: boolean, layer?: string) =>
  staticFile(`worlds3d/${world}_A_${tall ? "tall" : "wide"}${layer ? `_${layer}.png` : ".jpg"}`);

const Layer: React.FC<{ world: string; tall: boolean; name?: string; style?: React.CSSProperties }> = ({ world, tall, name, style }) => (
  <Img src={plate(world, tall, name)} style={{ ...fill, ...style }} />
);

/** framing foliage rocks about its foot; pushed a little out of frame so the edge never shows */
const sway = (t: number, side: "L" | "R", amp = 0.45): React.CSSProperties => {
  const p = side === "L" ? 0 : 2;
  return {
    transform: `translateX(${side === "L" ? -14 : 14}px) rotate(${Math.sin(t * 1.1 + p) * amp + Math.sin(t * 2.6 + p) * amp * 0.25}deg)`,
    transformOrigin: side === "L" ? "0% 100%" : "100% 100%",
  };
};

const Sky: React.FC<{ W: number; H: number; children: React.ReactNode }> = ({ W, H, children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <BoardPreload />
    {children}
  </AbsoluteFill>
);

const Bird: React.FC<{ x: number; y: number; s: number; flap: number; ink?: string }> = ({ x, y, s, flap, ink = "#3A3A48" }) => (
  <path d={`M ${x - 17 * s} ${y - flap * 8 * s} Q ${x - 8 * s} ${y - 7 * s} ${x} ${y} Q ${x + 8 * s} ${y - 7 * s} ${x + 17 * s} ${y - flap * 8 * s}`} fill="none" stroke={ink} strokeWidth={3 * s} strokeLinecap="round" opacity={0.7} />
);

export const FarmWorld: React.FC<Props> = ({ frame, W, H, tall }) => {
  const t = frame / FPS;
  return (
    <Frame>
      <Layer world="farm" tall={tall} />
      <Layer world="farm" tall={tall} name="blades" style={{ transform: `rotate(${t * 22}deg)`, transformOrigin: tall ? "79.7% 32.9%" : "82.04% 18.77%" }} />
      <Layer world="farm" tall={tall} name="treeL" style={sway(t, "L")} />
      <Layer world="farm" tall={tall} name="treeR" style={sway(t, "R")} />
      <Sky W={W} H={H}>
        {[["#FF8A1E", 0.2, 0.52, 0], ["#B25BE8", 0.74, 0.5, 2.1], ["#FFD21E", 0.4, 0.22, 4.3]].map(([c, x, y, ph]) => {
          const p = ph as number;
          const flap = 0.35 + Math.abs(Math.sin(t * 9 + p)) * 0.65;
          return (
            <g key={p} transform={`translate(${(x as number) * W + Math.sin(t * 0.5 + p) * 70} ${(y as number) * H + Math.sin(t * 1.3 + p) * 24}) scale(1.3)`}>
              <ellipse cx={-7 * flap} cy={0} rx={8 * flap} ry={11} fill={c as string} />
              <ellipse cx={7 * flap} cy={0} rx={8 * flap} ry={11} fill={c as string} />
              <rect x={-1.5} y={-9} width={3} height={18} rx={1.5} fill="#2A1608" />
            </g>
          );
        })}
      </Sky>
    </Frame>
  );
};

export const TrainWorld: React.FC<Props> = ({ frame, W, H, tall }) => {
  const t = frame / FPS;
  // the train runs left across the viaduct and comes round again from the right
  const span = W + 700;
  const lead = tall ? W * 0.75 : 1300;
  const x = ((((lead - t * 46) % span) + span) % span) - lead;
  const funnel = tall ? { x: 0.5708 * W, y: 0.355 * H } : { x: 0.6682 * W, y: 0.2276 * H };
  return (
    <Frame>
      <Layer world="train" tall={tall} />
      <Layer world="train" tall={tall} name="train" style={{ transform: `translate(${x}px, ${Math.sin(t * 11) * 0.8}px)` }} />
      <Sky W={W} H={H}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const k = (t * 0.55 + i / 6) % 1;
          return <circle key={i} cx={funnel.x + x + k * 90} cy={funnel.y - k * 55 - 4} r={7 + k * 20} fill="#FFFFFF" opacity={0.75 * (1 - k)} />;
        })}
        {[0, 1, 2].map((i) => <Bird key={i} x={((t * (22 + i * 6) + i * 640) % (W + 200)) - 100} y={70 + i * 34 + Math.sin(t + i) * 8} s={1 - i * 0.15} flap={Math.sin(t * 6 + i)} />)}
      </Sky>
      {/* the station house and signal stand nearer than the viaduct (the tall plate has no house) */}
      {tall ? null : <Layer world="train" tall={tall} name="front" />}
      <Layer world="train" tall={tall} name="pineL" style={sway(t, "L", 0.3)} />
      <Layer world="train" tall={tall} name="pineR" style={sway(t, "R", 0.3)} />
    </Frame>
  );
};

export const FairWorld: React.FC<Props> = ({ frame, W, H, tall }) => {
  const t = frame / FPS;
  return (
    <Frame>
      <Layer world="fair" tall={tall} />
      <Layer world="fair" tall={tall} name="wheel" style={{ transform: `rotate(${t * 9}deg)`, transformOrigin: tall ? "65% 32.66%" : "81.77% 21.52%" }} />
      <Sky W={W} H={H}>
        {Array.from({ length: 22 }, (_, i) => {
          const x = ((i * 463) % 997) / 997 * W;
          const y = ((i * 271) % 887) / 887 * H * 0.27 + 10;
          const k = Math.max(0, Math.sin(t * (1.3 + (i % 5) * 0.35) + i));
          return <path key={i} d={`M ${x} ${y - 9 * k} L ${x + 2} ${y - 2} L ${x + 9 * k} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 9 * k} L ${x - 2} ${y + 2} L ${x - 9 * k} ${y} L ${x - 2} ${y - 2} Z`} fill="#FFF6D0" opacity={k} />;
        })}
      </Sky>
      <Layer world="fair" tall={tall} name="balloonL" style={{ transform: `translateY(${Math.sin(t * 1.2) * 9}px) rotate(${Math.sin(t * 0.8) * 0.5}deg)`, transformOrigin: "0% 100%" }} />
      <Layer world="fair" tall={tall} name="balloonR" style={{ transform: `translateY(${Math.sin(t * 1.2 + 2) * 9}px) rotate(${Math.sin(t * 0.8 + 1) * 0.5}deg)`, transformOrigin: "100% 100%" }} />
    </Frame>
  );
};

export const CoveWorld: React.FC<Props> = ({ frame, W, H, tall }) => {
  const t = frame / FPS;
  return (
    <Frame>
      <Layer world="cove" tall={tall} />
      <Sky W={W} H={H}>
        <defs>
          <linearGradient id="coveShaft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D8FFF6" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#D8FFF6" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0.14, 0.33, 0.57, 0.8].map((k, i) => {
          const x = k * W + Math.sin(t * 0.35 + i * 1.7) * 40;
          return <polygon key={k} points={`${x},0 ${x + 80},0 ${x + 260},${H * 0.72} ${x + 90},${H * 0.72}`} fill="url(#coveShaft)" opacity={0.55 + Math.sin(t * 0.8 + i * 2) * 0.3} />;
        })}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const x = ((t * 34 + i * 41 + 300) % (W + 400)) - 200;
          const y = H * 0.13 + (i % 3) * 34 + Math.sin(t * 2 + i) * 7;
          const c = ["#FFB21E", "#FF7A4A", "#FFD84A"][i % 3];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse rx={20} ry={11} fill={c} />
              <path d={`M -16 0 L -32 ${-10 + Math.sin(t * 9 + i) * 3} L -32 ${10 + Math.sin(t * 9 + i) * 3} Z`} fill={c} />
              <circle cx={10} cy={-3} r={3} fill="#12303A" />
            </g>
          );
        })}
        {Array.from({ length: 16 }, (_, i) => {
          const k = (t * (0.08 + (i % 4) * 0.018) + i * 0.137) % 1;
          const x = (i % 2 ? 0.04 : 0.93) * W + ((i * 37) % 90) - 30 + Math.sin(t * 2 + i) * 8;
          return <circle key={i} cx={x} cy={H * (1 - k)} r={4 + (i % 4) * 2.5} fill="#E8FFFF" fillOpacity={0.18} stroke="#E8FFFF" strokeWidth={2} strokeOpacity={0.6} />;
        })}
      </Sky>
      <Layer world="cove" tall={tall} name="kelpL" style={sway(t, "L", 1.0)} />
      <Layer world="cove" tall={tall} name="kelpR" style={sway(t, "R", 1.0)} />
    </Frame>
  );
};

export const CanyonWorld: React.FC<Props> = ({ frame, W, H, tall }) => {
  const t = frame / FPS;
  // the tumbleweed bowls through every so often, hopping as it goes
  const hub = tall ? { x: 0.554 * W, y: 0.9378 * H } : { x: 0.62 * W, y: 0.8886 * H };
  const span = W + 900;
  const x = ((t * 120 + hub.x + 80) % span) - 80 - hub.x;
  return (
    <Frame>
      <Layer world="canyon" tall={tall} />
      <Sky W={W} H={H}>
        {[0, 1].map((i) => {
          const a = t * 0.35 + i * 2.6;
          return <Bird key={i} x={W * (0.3 + i * 0.36) + Math.cos(a) * 150} y={90 + i * 40 + Math.sin(a) * 36} s={1.5 - i * 0.4} flap={Math.sin(t * 2.2 + i) * 0.6} ink="#5A2A1E" />;
        })}
      </Sky>
      <Layer world="canyon" tall={tall} name="tumble" style={{ transform: `translate(${x}px, ${-Math.abs(Math.sin(t * 3.1)) * 16}px) rotate(${t * 160}deg)`, transformOrigin: `${hub.x}px ${hub.y}px` }} />
    </Frame>
  );
};
