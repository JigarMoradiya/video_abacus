// REAL-APP AD KIT (2026-12-18) — the second set of paid ads: portrait 9:16 (1080 x 1920), 18 s, built from REAL screen
// recordings of the app (public/videos/ads_real, recorded on the Xiaomi test copy), not the cartoon worlds of AdKit.
// Owner rules: no free trial (gone 2026-12-18); the offer is "Yearly plan 60% OFF" with no price and no end date;
// Level 1 is free. Text stays inside SAFE_TOP..SAFE_BOTTOM (Reels / Stories cover the rest), pictures may go to
// ABACUS_BOTTOM. Every message is on screen (ads are watched muted first).
//
// The app is landscape only, so a whole recording would be a thin strip in a tall video: `AppCrop` cuts the parts
// that matter out of the recording (the sum card, the keypad, the certificate...) and lays them out big.

import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { KID_FONT } from "../../lib/fonts";
import { ABACUS_BOTTOM, SAFE_BOTTOM, SAFE_TOP, clamp01, popIn, ramp } from "./AdKit";

export const REAL_W = 1080;
export const REAL_H = 1920;
export const REAL_FPS = 30;
export const REAL_FRAMES = 540; // 18 s

/** Size of every recording (the phone's landscape screen). */
export const REC_W = 2392;
export const REC_H = 1080;

export { SAFE_TOP, SAFE_BOTTOM, ABACUS_BOTTOM, clamp01, popIn, ramp };

// ---------------------------------------------------------------- background

/** Deep indigo (the website's colour), two soft glows that drift: the bright app screens stand out on it. */
export const RealBg: React.FC<{ frame: number; tint?: string }> = ({ frame, tint = "#7C3AED" }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#1E1B4B 0%,#2A1F6B 55%,#1E1B4B 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 999, background: tint, opacity: 0.28, filter: "blur(160px)",
      left: -300 + Math.sin(frame / 60) * 60, top: 200 + Math.cos(frame / 70) * 50 }} />
    <div style={{ position: "absolute", width: 800, height: 800, borderRadius: 999, background: "#2563EB", opacity: 0.25, filter: "blur(160px)",
      right: -280 + Math.cos(frame / 55) * 60, top: 1000 + Math.sin(frame / 65) * 50 }} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- text

/** A big headline line. Words wrapped in *stars* get the yellow highlight. Pops in at `at`. */
export const Headline: React.FC<{ frame: number; fps: number; at: number; text: string; size?: number; y: number; until?: number }> = ({
  frame, fps, at, text, size = 88, y, until,
}) => {
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const s = popIn(frame, fps, at, 13);
  const out = until !== undefined ? 1 - ramp(frame, until - 6, until) : 1;
  const parts = text.split("*");
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center", opacity: out, transform: `scale(${0.85 + 0.15 * s})`, transformOrigin: "center top" }}>
      <div style={{ fontFamily: KID_FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: "#FFFFFF", whiteSpace: "pre-line", textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
        {parts.map((p, i) => (i % 2 ? <span key={i} style={{ color: "#FFD84D" }}>{p}</span> : <span key={i}>{p}</span>))}
      </div>
    </div>
  );
};

/** A small pill label ("Real app · Grade 6 test"). */
export const Chip: React.FC<{ frame: number; fps: number; at: number; text: string; y: number; bg?: string; ink?: string; until?: number }> = ({
  frame, fps, at, text, y, bg = "#FFFFFF", ink = "#1E1B4B", until,
}) => {
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const out = until !== undefined ? 1 - ramp(frame, until - 6, until) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${popIn(frame, fps, at, 12)})`, background: bg, color: ink, borderRadius: 999, padding: "12px 34px",
        fontFamily: KID_FONT, fontWeight: 600, fontSize: 40, boxShadow: "0 8px 0 rgba(0,0,0,0.25)", whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- the recordings

export type Region = { x: number; y: number; w: number; h: number };

/**
 * One region of a recording, drawn into a box at (left, top) with the given scale. `from` / `to` are the composition
 * frames it shows; the clip starts `startSec` into the file and plays at `rate`. Rounded, white edge, drop shadow.
 */
export const AppCrop: React.FC<{
  frame: number;
  src: string;
  from: number;
  to: number;
  startSec: number;
  rate?: number;
  region: Region;
  left: number;
  top: number;
  scale: number;
  radius?: number;
  fadeIn?: number;
}> = ({ frame, src, from, to, startSec, rate = 1, region, left, top, scale, radius = 34, fadeIn = 6 }) => {
  if (frame < from - 1 || frame >= to) return null;
  const w = region.w * scale;
  const h = region.h * scale;
  const a = ramp(frame, from, from + fadeIn) * (1 - ramp(frame, to - 5, to));
  const pop = 0.94 + 0.06 * ramp(frame, from, from + 8);
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, borderRadius: radius, overflow: "hidden", opacity: a,
      transform: `scale(${pop})`, border: "6px solid #FFFFFF", boxShadow: "0 22px 50px rgba(0,0,0,0.45)", background: "#DDEFFF" }}>
      {/* its own Sequence, so the video seeks by time since this crop started (see AppNavMontage) */}
      <Sequence from={from} durationInFrames={to - from}>
        <OffthreadVideo
          src={staticFile(`videos/ads_real/${src}.mp4`)}
          startFrom={Math.round(startSec * REAL_FPS)}
          playbackRate={rate}
          muted
          style={{ position: "absolute", left: -region.x * scale, top: -region.y * scale, width: REC_W * scale, height: REC_H * scale, maxWidth: "none" }}
        />
      </Sequence>
    </div>
  );
};

// ---------------------------------------------------------------- end card

/**
 * The close every real-app ad shares: icon + name, the offer ribbon ("Yearly plan / 60% OFF"), "Level 1 is free",
 * a Download button and both store badges. No price, no trial, no end date (owner 2026-12-18).
 */
export const RealEndCard: React.FC<{ frame: number; fps: number; at: number; line?: string }> = ({ frame, fps, at, line = "Abacus and mental math at home" }) => {
  if (frame < at) return null;
  const dim = ramp(frame, at, at + 8);
  const pulse = 1 + 0.04 * Math.sin((frame - at) / 5);
  return (
    <AbsoluteFill style={{ background: `rgba(15,10,45,${0.88 * dim})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_TOP + 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ transform: `scale(${popIn(frame, fps, at, 12)})`, display: "flex", alignItems: "center", gap: 26 }}>
          <Img src={staticFile("brand/app_icon.png")} style={{ width: 150, height: 150, borderRadius: 36, boxShadow: "0 10px 0 rgba(0,0,0,0.3)" }} />
          <div style={{ fontFamily: KID_FONT, fontWeight: 700, fontSize: 84, color: "#FFFFFF", textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>Abacus Kids</div>
        </div>
        <div style={{ opacity: ramp(frame, at + 6, at + 14), fontFamily: KID_FONT, fontWeight: 500, fontSize: 46, color: "#C7D2FE" }}>{line}</div>
        {/* the offer ribbon */}
        <div style={{ marginTop: 14, transform: `scale(${popIn(frame, fps, at + 12, 10) * pulse}) rotate(-2deg)` }}>
          <div style={{ background: "linear-gradient(180deg,#FFE15A,#FFB020)", border: "8px solid #FFFFFF", borderRadius: 44, padding: "18px 56px 22px",
            boxShadow: "0 14px 0 rgba(0,0,0,0.3), 0 0 70px rgba(255,200,60,0.55)", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontFamily: KID_FONT, fontWeight: 600, fontSize: 50, color: "#5A2D00", lineHeight: 1.1 }}>Yearly plan</div>
            <div style={{ fontFamily: KID_FONT, fontWeight: 700, fontSize: 150, color: "#E8432C", lineHeight: 1, textShadow: "0 6px 0 rgba(90,45,0,0.25)" }}>60% OFF</div>
          </div>
        </div>
        <div style={{ marginTop: 18, opacity: ramp(frame, at + 22, at + 30), display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.12)",
          borderRadius: 999, padding: "12px 34px", fontFamily: KID_FONT, fontWeight: 600, fontSize: 48, color: "#FFFFFF" }}>
          <span style={{ color: "#4ADE80" }}>✓</span> Level 1 is free
        </div>
        <div style={{ marginTop: 22, transform: `scale(${popIn(frame, fps, at + 28, 11)})`, background: "#22C55E", borderRadius: 999, padding: "22px 80px",
          boxShadow: "0 10px 0 #15803D", fontFamily: KID_FONT, fontWeight: 700, fontSize: 64, color: "#FFFFFF" }}>
          Download now
        </div>
        <div style={{ marginTop: 18, opacity: ramp(frame, at + 34, at + 42), display: "flex", gap: 22 }}>
          <Img src={staticFile("brand/playstore.png")} style={{ width: 300 }} />
          <Img src={staticFile("brand/appstore.png")} style={{ width: 300 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound

export type RealCue = { frame: number; file: string; vol?: number };

/** Light music under every real-app ad + its sound cues (the owner's voice can be added later, untouched). */
export const RealSound: React.FC<{ cues: RealCue[]; voice?: string; music?: number }> = ({ cues, voice, music = 0.22 }) => (
  <>
    <Audio src={staticFile("music_bed.mp3")} volume={voice ? music * 0.6 : music} loop />
    {voice && <Audio src={staticFile(`audio/ads/${voice}`)} volume={1} />}
    {cues.map((c, i) => (
      <Sequence key={i} from={Math.max(0, c.frame)} durationInFrames={45}>
        <Audio src={staticFile(`audio/sfx/${c.file}`)} volume={(c.vol ?? 0.6) * (voice ? 0.5 : 1)} />
      </Sequence>
    ))}
  </>
);
