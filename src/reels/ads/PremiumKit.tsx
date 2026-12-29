// PREMIUM AD KIT (2026-12-18, second look). Owner on the first real-app look (RealKit): "very bad UI of ads": cheap /
// plain, cut-out app pieces, no emotion, weak text. This kit: the WHOLE app screen inside a real-looking phone that
// moves in 3D with camera push-ins, bright gradients with glowing floating abacus beads, heavy kinetic words with a
// marker behind the key word, and the app's bear for the feeling. Portrait 1080 x 1920, text inside the Reels safe zone.

import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, spring, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { KID_FONT } from "../../lib/fonts";
import { SAFE_TOP, clamp01, ramp } from "./AdKit";

const { fontFamily: HEAVY } = loadFont("normal", { weights: ["600", "700", "800", "900"] });
export { HEAVY, KID_FONT, SAFE_TOP, clamp01, ramp };

export const P_W = 1080;
export const P_H = 1920;
export const P_FPS = 30;
export const REC_W = 2392;
export const REC_H = 1080;

const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const springIn = (frame: number, fps: number, at: number, damping = 12, stiffness = 140) =>
  frame < at ? 0 : spring({ frame: frame - at, fps, config: { damping, stiffness, mass: 0.8 } });

// ---------------------------------------------------------------- background

export type Theme = { a: string; b: string; c: string; glow: string };
export const THEMES = {
  sunset: { a: "#FF7A45", b: "#FF3D7F", c: "#7B2FF7", glow: "#FFD25A" },
  ocean: { a: "#12C2E9", b: "#4E6CF5", c: "#7B2FF7", glow: "#7CF7FF" },
  candy: { a: "#FF9A3C", b: "#FF5FA2", c: "#B44CF5", glow: "#FFE66D" },
  mint: { a: "#21D4A7", b: "#1E9BF0", c: "#5B3DF5", glow: "#B4FF8A" },
} satisfies Record<string, Theme>;

const BEAD_COLORS = [["#FFB36B", "#F07A1A"], ["#FF9EC4", "#E5508C"], ["#8FD3FF", "#3B8FE0"], ["#B9F08C", "#57B83A"], ["#D7B6FF", "#8B5CF6"]];

/** One glossy hexagon bead (the app's bead shape) with a light from the top-left. */
export const Bead: React.FC<{ w: number; colors: string[]; style?: React.CSSProperties }> = ({ w, colors, style }) => {
  const h = w * 0.56;
  return (
    <svg width={w} height={h} viewBox="0 0 100 56" style={style}>
      <defs>
        <linearGradient id={`g${colors[0]}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <polygon points="22,2 78,2 98,28 78,54 22,54 2,28" fill={`url(#g${colors[0]})`} stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
      <ellipse cx="38" cy="16" rx="18" ry="6" fill="rgba(255,255,255,0.55)" />
    </svg>
  );
};

/** Bright gradient, two big soft glows and floating beads drifting up slowly (parallax: big = near = faster). */
export const PremiumBg: React.FC<{ frame: number; theme: Theme }> = ({ frame, theme }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${theme.a} 0%, ${theme.b} 48%, ${theme.c} 100%)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: 999, left: -420, top: -260, background: theme.glow, opacity: 0.35, filter: "blur(170px)" }} />
    <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: 999, right: -420, bottom: -200, background: "#FFFFFF", opacity: 0.18, filter: "blur(170px)" }} />
    {Array.from({ length: 14 }, (_, i) => {
      const depth = 0.4 + ((i * 37) % 10) / 10; // 0.4 .. 1.3
      const w = 60 + depth * 70;
      const x = ((i * 293) % 1180) - 60;
      const y = ((i * 517 + 300) % 2300) - frame * (0.6 + depth * 1.1);
      const yy = ((y % 2300) + 2300) % 2300 - 200;
      const rot = Math.sin((frame + i * 40) / 50) * 18;
      return (
        <div key={i} style={{ position: "absolute", left: x, top: yy, opacity: 0.25 + depth * 0.35, filter: `blur(${depth < 0.7 ? 4 : 0}px)`, transform: `rotate(${rot}deg)` }}>
          <Bead w={w} colors={BEAD_COLORS[i % BEAD_COLORS.length]} />
        </div>
      );
    })}
    {/* soft vignette so white text always reads */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 45%, rgba(20,0,50,0.35) 100%)" }} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- kinetic words

/**
 * Big heavy words that pop in one by one from `at` (every `step` frames). A word in [brackets] sits on a marker
 * block of `mark` colour, slightly tilted. Lines split on "\n". Fades out before `until`.
 */
export const KineticText: React.FC<{
  frame: number; fps: number; at: number; text: string; y: number; size?: number; step?: number; mark?: string; markInk?: string; until?: number; color?: string;
}> = ({ frame, fps, at, text, y, size = 100, step = 3, mark = "#FFE14D", markInk = "#2A0A55", until, color = "#FFFFFF" }) => {
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const out = until !== undefined ? 1 - ramp(frame, until - 6, until) : 1;
  let n = 0;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: size * 0.14, opacity: out }}>
      {text.split("\n").map((line, li) => (
        <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.26}px` }}>
          {(line.match(/\[[^\]]+\]|\S+/g) || []).map((word, wi) => {
            const i = n++;
            const s = springIn(frame, fps, at + i * step, 11, 180);
            const marked = word.startsWith("[") && word.endsWith("]");
            const w = marked ? word.slice(1, -1) : word;
            return (
              <span key={wi} style={{ display: "inline-block", position: "relative", whiteSpace: "nowrap", isolation: "isolate", transform: `translateY(${(1 - s) * 40}px) scale(${0.6 + 0.4 * s})`, opacity: clamp01(s * 2),
                fontFamily: HEAVY, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: -1, color: marked ? markInk : color,
                textShadow: marked ? "none" : "0 6px 24px rgba(40,0,80,0.45)", padding: marked ? `0 ${size * 0.16}px` : 0 }}>
                {marked && (
                  <span style={{ position: "absolute", inset: `${size * 0.06}px 0 ${size * 0.02}px`, background: mark, borderRadius: size * 0.16, transform: `rotate(-2.5deg) scaleX(${s})`,
                    transformOrigin: "left center", boxShadow: "0 8px 0 rgba(0,0,0,0.18)", zIndex: -1 }} />
                )}
                <span style={{ position: "relative" }}>{w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** A glassy pill label ("REAL APP · GRADE 6 TEST"). */
export const GlassPill: React.FC<{ frame: number; fps: number; at: number; text: string; y: number; until?: number; icon?: string }> = ({ frame, fps, at, text, y, until, icon }) => {
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const out = until !== undefined ? 1 - ramp(frame, until - 6, until) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${springIn(frame, fps, at, 12)})`, background: "rgba(255,255,255,0.22)", border: "2px solid rgba(255,255,255,0.55)",
        backdropFilter: "blur(14px)", borderRadius: 999, padding: "14px 36px", fontFamily: HEAVY, fontWeight: 700, fontSize: 36, letterSpacing: 2,
        color: "#FFFFFF", whiteSpace: "nowrap", display: "flex", gap: 14, alignItems: "center", boxShadow: "0 10px 30px rgba(40,0,80,0.25)" }}>
        {icon && <span style={{ fontSize: 34 }}>{icon}</span>}
        {text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- the phone

export type PhoneShot = {
  /** the recording (public/videos/ads_real/<src>.mp4) and where in it this shot starts */
  src: string; startSec: number; rate?: number;
  /** composition frames of this shot */
  from: number; to: number;
};
export type PhoneMove = {
  /** camera zoom on the screen (1 = whole phone) and the screen point it zooms to (0..1 of the screen) */
  zoom: [number, number]; focus: [number, number];
  /** 3D tilt in degrees, from -> to over the shot */
  rotY: [number, number]; rotX: [number, number];
};

/**
 * A landscape phone (black body, thin bezel, camera dot, glass shine) showing the whole app recording, tilted in 3D and
 * pushed in on `focus`. Centre at (cx, cy); `width` = the phone body's width before zoom.
 */
export const Phone3D: React.FC<{ frame: number; fps: number; shots: PhoneShot[]; move: (frame: number) => PhoneMove & { t: number }; cx: number; cy: number; width: number; enterAt: number; exitAt: number }> = ({
  frame, fps, shots, move, cx, cy, width, enterAt, exitAt,
}) => {
  if (frame < enterAt || frame >= exitAt) return null;
  const m = move(frame);
  const t = ease(m.t);
  const lerp = (p: [number, number]) => p[0] + (p[1] - p[0]) * t;
  const zoom = lerp(m.zoom);
  const enter = springIn(frame, fps, enterAt, 14, 120);
  const out = 1 - ramp(frame, exitAt - 6, exitAt);
  const bezel = width * 0.022;
  const screenW = width - bezel * 2;
  const screenH = (screenW * REC_H) / REC_W;
  const h = screenH + bezel * 2;
  // move the phone so the focus point slides toward the centre as it zooms
  const fx = (m.focus[0] - 0.5) * screenW * (zoom - 1);
  const fy = (m.focus[1] - 0.5) * screenH * (zoom - 1);
  return (
    <div style={{ position: "absolute", left: cx - width / 2, top: cy - h / 2, width, height: h, perspective: 2600, opacity: out }}>
      <div style={{ width, height: h, transformStyle: "preserve-3d",
        transform: `translate(${-fx}px, ${-fy + (1 - enter) * 500}px) scale(${zoom * (0.8 + 0.2 * enter)}) rotateY(${lerp(m.rotY)}deg) rotateX(${lerp(m.rotX)}deg) rotateZ(${(1 - enter) * -8}deg)` }}>
        {/* body */}
        <div style={{ position: "absolute", inset: 0, borderRadius: width * 0.075, background: "linear-gradient(145deg,#3A3A44,#0E0E14 40%,#22222C)",
          boxShadow: `0 ${width * 0.06}px ${width * 0.09}px rgba(30,0,60,0.55), inset 0 0 0 3px rgba(255,255,255,0.12)` }} />
        {/* screen */}
        <div style={{ position: "absolute", left: bezel, top: bezel, width: screenW, height: screenH, borderRadius: width * 0.058, overflow: "hidden", background: "#CFE6FF" }}>
          {shots.map((s, i) =>
            frame >= s.from - 1 && frame < s.to ? (
              <Sequence key={i} from={s.from} durationInFrames={s.to - s.from}>
                <OffthreadVideo src={staticFile(`videos/ads_real/${s.src}.mp4`)} startFrom={Math.round(s.startSec * P_FPS)} playbackRate={s.rate ?? 1} muted
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              </Sequence>
            ) : null,
          )}
          {/* glass shine */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0) 58%)" }} />
        </div>
        {/* camera dot (landscape: on the left edge) */}
        <div style={{ position: "absolute", left: bezel * 0.32, top: h / 2 - bezel * 0.22, width: bezel * 0.44, height: bezel * 0.44, borderRadius: 999, background: "#05050A", boxShadow: "inset 0 0 0 2px #23233A" }} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- the bear

/** The app's bear, popping in from a side with a little bob; `flip` makes it face left. */
export const Bear: React.FC<{ frame: number; fps: number; at: number; until?: number; x: number; y: number; size: number; flip?: boolean; bubble?: string }> = ({
  frame, fps, at, until, x, y, size, flip, bubble,
}) => {
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const s = springIn(frame, fps, at, 10, 150);
  const out = until !== undefined ? 1 - ramp(frame, until - 6, until) : 1;
  const bob = Math.sin((frame - at) / 6) * 8;
  return (
    <div style={{ position: "absolute", left: x, top: y + bob, width: size, opacity: out, transform: `scale(${s}) rotate(${(1 - s) * 20}deg)`, transformOrigin: "bottom center" }}>
      <Img src={staticFile("images/ads/bear.png")} style={{ width: size, transform: flip ? "scaleX(-1)" : undefined, filter: "drop-shadow(0 18px 24px rgba(40,0,80,0.4))" }} />
      {bubble && (
        <div style={{ position: "absolute", bottom: size * 1.02, left: flip ? -size * 0.4 : size * 0.1, transform: `scale(${springIn(frame, fps, at + 6, 11)})`, transformOrigin: "bottom left",
          background: "#FFFFFF", borderRadius: 34, padding: "14px 26px", fontFamily: HEAVY, fontWeight: 800, fontSize: 40, color: "#2A0A55", whiteSpace: "nowrap",
          boxShadow: "0 10px 0 rgba(0,0,0,0.15)" }}>{bubble}</div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- confetti burst

export const Confetti: React.FC<{ frame: number; at: number; x: number; y: number; n?: number }> = ({ frame, at, x, y, n = 40 }) => {
  if (frame < at || frame > at + 70) return null;
  const t = (frame - at) / 30;
  const colors = ["#FFE14D", "#FF5FA2", "#4ADE80", "#60A5FA", "#FFFFFF", "#FF9A3C"];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const v = 500 + ((i * 97) % 400);
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 600 * t * t;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 18, height: 30, borderRadius: 4, background: colors[i % colors.length],
          transform: `rotate(${frame * 12 + i * 30}deg)`, opacity: 1 - ramp(frame, at + 45, at + 70) }} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- end card

/** The shared close: glowing icon, name, the offer ribbon (Yearly plan 60% OFF), "Level 1 is free", Download, store badges. */
export const PremiumEnd: React.FC<{ frame: number; fps: number; at: number; theme: Theme }> = ({ frame, fps, at, theme }) => {
  if (frame < at) return null;
  const k = (d: number, damp = 12) => springIn(frame, fps, at + d, damp, 160);
  const shine = ((frame - at) % 60) / 60;
  return (
    <AbsoluteFill style={{ opacity: ramp(frame, at, at + 6) }}>
      <PremiumBg frame={frame} theme={theme} />
      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_TOP - 30, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ transform: `scale(${k(0)})`, position: "relative" }}>
          <div style={{ position: "absolute", inset: -60, borderRadius: 999, background: theme.glow, filter: "blur(60px)", opacity: 0.7 }} />
          <Img src={staticFile("brand/app_icon.png")} style={{ position: "relative", width: 230, height: 230, borderRadius: 56, boxShadow: "0 22px 40px rgba(40,0,80,0.45)" }} />
        </div>
        <div style={{ marginTop: 26, transform: `scale(${k(4)})`, fontFamily: HEAVY, fontWeight: 900, fontSize: 96, color: "#FFFFFF", letterSpacing: -2, textShadow: "0 8px 28px rgba(40,0,80,0.45)" }}>
          Abacus Kids
        </div>
        <div style={{ opacity: ramp(frame, at + 8, at + 16), fontFamily: HEAVY, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,0.92)", marginTop: -4 }}>
          Abacus &amp; mental math at home
        </div>
        {/* offer */}
        <div style={{ marginTop: 44, transform: `scale(${k(12, 9)}) rotate(-3deg)`, position: "relative" }}>
          <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(180deg,#FFF27A,#FFC21A)", borderRadius: 40, padding: "18px 70px 24px",
            boxShadow: "0 16px 0 #C98A00, 0 30px 60px rgba(40,0,80,0.45)", textAlign: "center" }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 44, color: "#5A2D00", letterSpacing: 1 }}>YEARLY PLAN</div>
            <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 168, lineHeight: 0.95, color: "#E8213C", letterSpacing: -4 }}>60% OFF</div>
            <div style={{ position: "absolute", top: 0, bottom: 0, width: 120, left: `${-30 + shine * 160}%`, background: "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.7),rgba(255,255,255,0))", transform: "skewX(-20deg)" }} />
          </div>
        </div>
        <div style={{ marginTop: 40, transform: `scale(${k(20)})`, display: "flex", gap: 14, alignItems: "center", background: "rgba(255,255,255,0.22)", border: "2px solid rgba(255,255,255,0.5)",
          borderRadius: 999, padding: "12px 34px", fontFamily: HEAVY, fontWeight: 700, fontSize: 42, color: "#FFFFFF" }}>
          <span style={{ background: "#22C55E", borderRadius: 999, width: 46, height: 46, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>✓</span>
          Level 1 is free
        </div>
        <div style={{ marginTop: 36, transform: `scale(${k(26) * (1 + 0.035 * Math.sin((frame - at) / 4))})`, background: "#FFFFFF", borderRadius: 999, padding: "26px 90px",
          boxShadow: "0 12px 0 rgba(40,0,80,0.3)", fontFamily: HEAVY, fontWeight: 900, fontSize: 60, color: theme.c, display: "flex", gap: 18, alignItems: "center" }}>
          Download now <span style={{ fontSize: 54 }}>→</span>
        </div>
        <div style={{ marginTop: 30, opacity: ramp(frame, at + 30, at + 38), display: "flex", gap: 20 }}>
          <Img src={staticFile("brand/playstore.png")} style={{ width: 290 }} />
          <Img src={staticFile("brand/appstore.png")} style={{ width: 290 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound

export type Cue = { frame: number; file: string; vol?: number };
export const PremiumSound: React.FC<{ cues: Cue[]; music?: number }> = ({ cues, music = 0.3 }) => (
  <>
    <Audio src={staticFile("music_bed.mp3")} volume={music} loop />
    {cues.map((c, i) => (
      <Sequence key={i} from={Math.max(0, c.frame)} durationInFrames={45}>
        <Audio src={staticFile(`audio/sfx/${c.file}`)} volume={c.vol ?? 0.6} />
      </Sequence>
    ))}
  </>
);

// ---------------------------------------------------------------- still images (image ads, 2026-12-18)

/** A landscape phone showing one screenshot (public/images/ads/real/<image>), tilted in 3D. Centre (cx, cy). */
export const PhoneStill: React.FC<{ image: string; cx: number; cy: number; width: number; rotY?: number; rotX?: number; rotZ?: number; crop?: { x: number; y: number; zoom: number } }> = ({
  image, cx, cy, width, rotY = -14, rotX = 8, rotZ = -3, crop,
}) => {
  const bezel = width * 0.022;
  const screenW = width - bezel * 2;
  const screenH = (screenW * REC_H) / REC_W;
  const h = screenH + bezel * 2;
  const z = crop?.zoom ?? 1;
  return (
    <div style={{ position: "absolute", left: cx - width / 2, top: cy - h / 2, width, height: h, perspective: 2600 }}>
      <div style={{ width, height: h, transformStyle: "preserve-3d", transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: width * 0.075, background: "linear-gradient(145deg,#3A3A44,#0E0E14 40%,#22222C)",
          boxShadow: `0 ${width * 0.06}px ${width * 0.09}px rgba(30,0,60,0.55), inset 0 0 0 3px rgba(255,255,255,0.12)` }} />
        <div style={{ position: "absolute", left: bezel, top: bezel, width: screenW, height: screenH, borderRadius: width * 0.058, overflow: "hidden", background: "#CFE6FF" }}>
          <Img src={staticFile(`images/ads/real/${image}`)} style={{ position: "absolute", width: screenW * z, height: screenH * z,
            left: -(crop?.x ?? 0) * screenW * z, top: -(crop?.y ?? 0) * screenH * z, maxWidth: "none" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0) 58%)" }} />
        </div>
        <div style={{ position: "absolute", left: bezel * 0.32, top: h / 2 - bezel * 0.22, width: bezel * 0.44, height: bezel * 0.44, borderRadius: 999, background: "#05050A" }} />
      </div>
    </div>
  );
};

/** The bottom strip of every image ad: icon + name, the offer badge, "Level 1 is free". Top at `y`. */
export const BrandBand: React.FC<{ y: number; theme: Theme }> = ({ y, theme }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: y, display: "flex", alignItems: "center", justifyContent: "space-between",
    background: "rgba(255,255,255,0.95)", borderRadius: 48, padding: "24px 30px", boxShadow: "0 18px 40px rgba(40,0,80,0.35)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <Img src={staticFile("brand/app_icon.png")} style={{ width: 120, height: 120, borderRadius: 30 }} />
      <div>
        <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 50, color: "#2A0A55", letterSpacing: -1, lineHeight: 1.05 }}>Abacus Kids</div>
        <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 30, color: "#16A34A", display: "flex", alignItems: "center", gap: 8 }}>✓ Level 1 is free</div>
      </div>
    </div>
    <div style={{ transform: "rotate(-4deg)", background: "linear-gradient(180deg,#FFF27A,#FFC21A)", borderRadius: 30, padding: "10px 26px 14px", textAlign: "center",
      boxShadow: `0 10px 0 #C98A00` }}>
      <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 26, color: "#5A2D00", letterSpacing: 1 }}>YEARLY PLAN</div>
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 70, lineHeight: 0.95, color: "#E8213C", letterSpacing: -2 }}>60% OFF</div>
    </div>
  </div>
);

/** Static heavy text with [marked] words (the still version of KineticText). */
export const BigText: React.FC<{ text: string; y: number; size?: number; mark?: string; color?: string }> = ({ text, y, size = 100, mark = "#FFE14D", color = "#FFFFFF" }) => (
  <KineticText frame={999} fps={30} at={0} text={text} y={y} size={size} mark={mark} color={color} />
);
