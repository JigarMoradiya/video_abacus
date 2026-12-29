// Real-app ad 1 "challenge" (2026-12-18, premium look v2 after the owner rejected the plain v1). Hook: an in-your-head sum
// with a 3-second countdown; then the SAME sum answered in the real app (Grade 6 test, "Mental sums", no abacus on screen)
// on a phone moving in 3D; the Grade 1-10 map; the shared close (Yearly plan 60% OFF, Level 1 free).
// Recordings: gt6b.mp4 (sum 6 = 37 + 56 + 26 at 33.9 s, typed 1 / 11 / 119 by 39.0 s; sums 7-9 to 58 s), gtmap.mp4.
// Landing link: abacus.vedaavi.com/go/?ad=challenge
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Bear, Confetti, GlassPill, HEAVY, KineticText, Phone3D, PremiumBg, PremiumEnd, PremiumSound, THEMES, clamp01, ramp, springIn, type Cue,
} from "./PremiumKit";

const THEME = THEMES.sunset;
const COUNT_AT = 14; // 3, 2, 1
const REVEAL = COUNT_AT + 90;
const APP_AT = 140; // the same sum in the app
const FAST_AT = APP_AT + 86; // sums 7-8 at 4x
const MAP_AT = 292;
const MINUTES_AT = 400;
const END_AT = 444;

/** The hook card: the sum, big, on a white glass card that floats; a ring counts 3-2-1, then 119 + confetti. */
const HookSum: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  if (frame >= APP_AT) return null;
  const out = 1 - ramp(frame, APP_AT - 8, APP_AT);
  const s = frame < 2 ? 1 : springIn(frame, fps, 0, 11, 170); // already on screen at frame 0
  const left = Math.max(1, 3 - Math.floor((frame - COUNT_AT) / 30));
  const t = clamp01((frame - COUNT_AT) / 90);
  const done = frame >= REVEAL;
  const float = Math.sin(frame / 12) * 10;
  const R = 92;
  const C = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640 + float, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ position: "relative", transform: `scale(${s}) rotate(${-3 + Math.sin(frame / 20) * 1.5}deg)` }}>
        <div style={{ background: "rgba(255,255,255,0.96)", borderRadius: 60, padding: "40px 110px 44px", boxShadow: "0 30px 70px rgba(60,0,90,0.45), 0 14px 0 rgba(120,30,140,0.35)",
          display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          {["37", "+ 56", "+ 26"].map((n, i) => (
            <div key={n} style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 150, lineHeight: 1.02, color: "#2A0A55", letterSpacing: -3 }}>{n}</div>
          ))}
          <div style={{ alignSelf: "stretch", height: 12, borderRadius: 8, background: "linear-gradient(90deg,#FF7A45,#FF3D7F)", margin: "14px 0 18px" }} />
          <div style={{ alignSelf: "stretch", textAlign: "right", fontFamily: HEAVY, fontWeight: 900, fontSize: 160, lineHeight: 1, letterSpacing: -3,
            color: done ? "#16A34A" : "#C9BEDF", transform: `scale(${done ? springIn(frame, fps, REVEAL, 8, 200) : 1})`, transformOrigin: "right center" }}>
            {done ? "119" : "?"}
          </div>
        </div>
        {/* countdown badge on the card's corner */}
        <div style={{ position: "absolute", right: -150, top: -120, width: 2 * R + 36, height: 2 * R + 36, opacity: ramp(frame, COUNT_AT - 6, COUNT_AT) }}>
          <svg width={2 * R + 36} height={2 * R + 36}>
            <circle cx={R + 18} cy={R + 18} r={R + 10} fill={done ? "#16A34A" : "#2A0A55"} />
            <circle cx={R + 18} cy={R + 18} r={R - 6} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={14} />
            <circle cx={R + 18} cy={R + 18} r={R - 6} fill="none" stroke="#FFE14D" strokeWidth={14} strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * t} transform={`rotate(-90 ${R + 18} ${R + 18})`} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAVY, fontWeight: 900,
            fontSize: 110, color: "#FFFFFF", transform: `scale(${done ? 1 : 1 + 0.25 * (1 - ((frame - COUNT_AT) % 30) / 30)})` }}>{done ? "✓" : left}</div>
        </div>
      </div>
    </div>
  );
};

export const Ad7Challenge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues: Cue[] = [
    { frame: 0, file: "gz_hook.mp3" },
    { frame: COUNT_AT, file: "tick.mp3", vol: 0.8 },
    { frame: COUNT_AT + 30, file: "tick.mp3", vol: 0.8 },
    { frame: COUNT_AT + 60, file: "tick.mp3", vol: 0.8 },
    { frame: REVEAL, file: "gz_win.mp3" },
    { frame: APP_AT, file: "swipe.mp3", vol: 0.5 },
    { frame: APP_AT + 78, file: "gz_correct.mp3", vol: 0.5 },
    { frame: FAST_AT + 30, file: "gz_correct.mp3", vol: 0.4 },
    { frame: FAST_AT + 62, file: "gz_correct.mp3", vol: 0.4 },
    { frame: MAP_AT, file: "swipe.mp3", vol: 0.5 },
    { frame: MAP_AT + 20, file: "boing.mp3", vol: 0.4 },
    { frame: MINUTES_AT, file: "reveal.mp3", vol: 0.5 },
    { frame: END_AT, file: "cta_pop.mp3" },
    { frame: END_AT + 12, file: "gz_star.mp3" },
  ];
  return (
    <AbsoluteFill>
      <PremiumBg frame={frame} theme={THEME} />

      {/* hook */}
      <KineticText frame={frame} fps={fps} at={0} step={2} until={REVEAL} y={250} size={98} text={"Can your child add\nthese [in their head?]"} />
      <KineticText frame={frame} fps={fps} at={REVEAL} step={3} until={APP_AT} y={250} size={104} text={"[119!] Abacus kids\ndo it in seconds"} />
      <HookSum frame={frame} fps={fps} />
      <Confetti frame={frame} at={REVEAL} x={540} y={900} n={50} />

      {/* the real app on a phone */}
      <KineticText frame={frame} fps={fps} at={APP_AT + 4} until={MAP_AT} y={250} size={96} text={"Real app.\n[No abacus!]"} />
      <GlassPill frame={frame} fps={fps} at={APP_AT + 14} until={FAST_AT} y={500} icon="📱" text="REAL GRADE TEST · GRADE 6" />
      <GlassPill frame={frame} fps={fps} at={FAST_AT} until={MAP_AT} y={500} icon="⏩" text="MORE SUMS · 4× SPEED" />
      <Phone3D frame={frame} fps={fps} cx={540} cy={1010} width={1000} enterAt={APP_AT} exitAt={MAP_AT}
        shots={[{ src: "gt6b", startSec: 36.6, from: APP_AT, to: FAST_AT }, { src: "gt6b", startSec: 39.5, rate: 4, from: FAST_AT, to: MAP_AT }]}
        move={(f) => f < FAST_AT
          ? { t: (f - APP_AT) / 70, zoom: [1, 1.5], focus: [0.62, 0.5], rotY: [-22, -8], rotX: [12, 5] }
          : { t: (f - FAST_AT) / 60, zoom: [1.5, 1.42], focus: [0.62, 0.5], rotY: [-8, 6], rotX: [5, 8] }} />

      {/* the grade map */}
      <KineticText frame={frame} fps={fps} at={MAP_AT + 4} until={MINUTES_AT} y={250} size={100} text={"From [Grade 1]\nto [Grade 10]"} />
      <Phone3D frame={frame} fps={fps} cx={540} cy={900} width={1000} enterAt={MAP_AT} exitAt={MINUTES_AT + 4}
        shots={[{ src: "gtmap", startSec: 1.2, rate: 1.7, from: MAP_AT, to: MINUTES_AT + 4 }]}
        move={(f) => ({ t: (f - MAP_AT) / 108, zoom: [1.18, 1.38], focus: [0.5, 0.45], rotY: [16, -10], rotX: [8, 4] })} />
      <Bear frame={frame} fps={fps} at={MAP_AT + 16} until={MINUTES_AT} x={640} y={1130} size={300} bubble="Step by step!" flip />

      {/* bridge */}
      <KineticText frame={frame} fps={fps} at={MINUTES_AT} step={3} until={END_AT} y={620} size={130} text={"Just\n[10 minutes]\na day"} />
      <Bear frame={frame} fps={fps} at={MINUTES_AT + 6} until={END_AT} x={360} y={1180} size={360} />

      <PremiumEnd frame={frame} fps={fps} at={END_AT} theme={THEME} />
      <PremiumSound cues={cues} />
    </AbsoluteFill>
  );
};
