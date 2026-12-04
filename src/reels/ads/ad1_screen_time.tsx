// AD 1 — "Screen time that builds a brain." Parent pain: screen time. Cartoon watching vs
// learning on the abacus, then two quick wins with real bead swipes, then the app's 4 learning-path levels + 8 practice levels and
// "Level 1 is FREE". World: cloud castle sky; characters Cloudy and Sparky.
//
// VOICE-OVER: the owner's ElevenLabs take, used exactly as he made it (public/audio/ads/ad1_vo.mp3 = his
// 0014_ad_screen_time.mp3, 19.1 s, untouched; word times by whisper, 2026-12-04). Every beat sits on its words:
//   0.00 "Screen time" · 1.48 "That builds a brain" · 3.00 "Same screen" · 4.04 "different brain" · 5.36 "Swipe the beads"
//   · 6.36 "Make three" · 7.20 "now make eight" (eight 7.68) · 8.56 "Four learning levels" · 9.94 "eight practice levels"
//   · 11.52 "Level one is free" · 13.08 "Try everything free" (seven 14.70) · 16.86 "Download Abacus Kids" · 18.38 "It's free"
// Layout (2026-12-04): everything inside the Meta Reels safe zone (SAFE_TOP-SAFE_BOTTOM) like ads 2-4: HUD, goal chip,
// number plate, then the abacus with its value cards (5 / 50 / 500 above, 1 ones / 10 tens / 100 hundreds below) down to
// ABACUS_BOTTOM; the level cards are slimmer so the whole list fits.
// Beats (30 fps): 0-86 hook · 86-156 compare · 156-254 play (Make 3 lands 196, Make 8 lands 232) · 254-390 levels
// (practice 297, FREE 346) · 390-504 free trial (7 flashes 441) · 504-584 end card.

import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { World } from "../../components/World";
import { Celebration } from "../../components/heroes/Celebration";
import { BB_RIGS } from "../../data/bbworlds";
import { BrandBadge } from "../../components/Brand";
import { KID_FONT } from "../../lib/fonts";
import {
  AD_H, AD_W, ABACUS_BOTTOM, ABACUS_FRAME_H, SAFE_TOP, STACK_GAP, VALUE_CARD_BOTTOM, VALUE_CARD_TOP, AdBuddies, AdEndCard, AdSound, endSfx, type CloseTiming, GameHud, GoalChip, HookBurst, NumberPlate, Panel, PlayableAbacus, PopLine, StarGain, Sticker,
  abacusAt, playBox, popIn, valueOf, windowIn, type AbacusPlay, type AdSfx,
} from "./AdKit";

const ACCENT = "#FF7A1A";
// Top to bottom with a STACK_GAP between each part: HUD, goal chip, number plate, abacus + value cards.
const HUD_TOP = SAFE_TOP + 15; // HUD ~70 tall
const ROW_Y = HUD_TOP + 70 + STACK_GAP + 2; // 385: the goal chip, ~100 tall
const PLATE_SIZE = 80; // plate ~110 tall
const PLATE_Y = ROW_Y + 110 + STACK_GAP; // 523
const CARDS_TOP = PLATE_Y + 110 + STACK_GAP; // 661: top of the 5 / 50 / 500 chips
const SCALE = (ABACUS_BOTTOM - CARDS_TOP) / (VALUE_CARD_TOP + ABACUS_FRAME_H + VALUE_CARD_BOTTOM); // ~1.22
const BAND_TOP = CARDS_TOP + VALUE_CARD_TOP * SCALE;
const BAND_BOTTOM = BAND_TOP + ABACUS_FRAME_H * SCALE; // the 1 / 10 / 100 cards end at ABACUS_BOTTOM
const PLAY_FROM = 156; // "Swipe the beads"
const PLAY_TO = 254; // "Four learning levels"
const HOOK_TO = 86; // "Same screen"
const BRAIN_AT = 42; // "That builds a brain"
const STAMP_BAD = 100; // ❌ on "Same screen"
const STAMP_GOOD = 126; // ✅ on "different brain"
const MAKE8_AT = 214; // "now make eight"
/** "eight practice levels" */
const PRACTICE_AT = 297;
/** "Level one is free" */
const FREE_AT = 346;
/** the trial on "Try everything free", the 7 flashes on "seven", the download card on "Download" */
const CLOSE: CloseTiming = { trialAt: 390, endAt: 504, flash: [441, 441] };
/** 19.5 s: the voice is 19.1 s and is not cut or sped up */
export const AD1_FRAMES = 584;

const PLAY: AbacusPlay = {
  rods: 3,
  start: [0, 0, 0],
  moves: [
    { at: 186, to: [3, 0, 0], hand: { rod: 0, heaven: false, direction: "up", digit: "thumb" } },
    { at: 222, to: [8, 0, 0], hand: { rod: 0, heaven: true, direction: "down", digit: "index" } },
  ],
};
const WIN_1 = 196; // "three"
const WIN_2 = 232; // "eight"

export const AD1_SFX: AdSfx[] = [
  { frame: 0, file: "gz_hook.mp3" },
  { frame: 10, file: "gz_star.mp3" },
  { frame: STAMP_BAD, file: "gz_wrong.mp3" },
  { frame: STAMP_GOOD, file: "gz_correct.mp3" },
  { frame: 186, file: "bead_add.mp3" },
  { frame: WIN_1, file: "gz_star.mp3" },
  { frame: 222, file: "bead_upper_swap.mp3" },
  { frame: WIN_2, file: "gz_win.mp3" },
  { frame: PLAY_TO + 2, file: "gz_benefit.mp3" },
  { frame: PRACTICE_AT, file: "gz_tap.mp3", vol: 0.45 },
  { frame: FREE_AT, file: "gz_star.mp3" },
  ...endSfx(CLOSE),
];


/** Left: just watching (grey, ✗). Right: learning on the abacus (bright, ✓). */
const Compare: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const vis = windowIn(frame, HOOK_TO, PLAY_FROM);
  if (vis <= 0) return null;
  const card = (side: 0 | 1) => {
    const at = HOOK_TO + 4 + side * 10;
    const good = side === 1;
    const stamp = popIn(frame, fps, good ? STAMP_GOOD : STAMP_BAD, 9);
    return (
      <div style={{ transform: `scale(${popIn(frame, fps, at)}) rotate(${good ? Math.sin(frame / 8) * 2 : 0}deg)`, position: "relative" }}>
        <Panel bg={good ? "linear-gradient(180deg,#FFE27A,#FF9F1C)" : "linear-gradient(180deg,#C9CED6,#9AA1AC)"} base={good ? "#B4570A" : "#6B717B"} pad="34px 24px" style={{ width: 420, textAlign: "center" }}>
          <div style={{ fontSize: 170, lineHeight: 1.1, filter: good ? "none" : "grayscale(1)" }}>{good ? "🧮" : "📺"}</div>
          <Sticker text={good ? "Abacus" : "Cartoons"} size={58} outline={good ? "#7A3A00" : "#4A4F57"} />
          <div style={{ fontFamily: KID_FONT, fontWeight: 600, fontSize: 40, color: good ? "#6A2E00" : "#3E434B", marginTop: 10 }}>
            {good ? "Thinks + learns" : "Just watches"}
          </div>
        </Panel>
        <div style={{ position: "absolute", right: -26, top: -36, transform: `scale(${stamp})`, fontSize: 130 }}>{good ? "✅" : "❌"}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 560, left: 0, width: AD_W, display: "flex", justifyContent: "center", gap: 50, opacity: vis }}>
      {card(0)}
      {card(1)}
    </div>
  );
};

/** The app's two level tracks on one screen. Top: the 4 learning-path levels as the Home level cards (HomeView
 *  levelsPager: gradient pill, emoji circle, "LEVEL n", title, chevron). Bottom: the 8 Abacus Practice levels as the real
 *  practice cards (Chick … Lion, cropped from app captures in public/images/ads). Level 1 of BOTH tracks is free (owner). */
const LEVEL_CARDS = [
  { n: 1, icon: "🔢", title: "Bead Basics", c: ["#2E7D32", "#43A047"] },
  { n: 2, icon: "➕", title: "Add & Subtract", c: ["#1565C0", "#1976D2"] },
  { n: 3, icon: "⚡", title: "Speed & Anzan", c: ["#6A1B9A", "#7B1FA2"] },
  { n: 4, icon: "✖️", title: "Times Tables", c: ["#E65100", "#F57C00"] },
];
const CARDS_AT = PLAY_TO + 6;

const LevelCards: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const vis = windowIn(frame, PLAY_TO, CLOSE.trialAt);
  if (vis <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: vis, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: SAFE_TOP + 20, gap: 14 }}>
      <div style={{ transform: `scale(${popIn(frame, fps, PLAY_TO + 2)})` }}>
        <Sticker text="Learning path · 4 levels" size={56} style={{ whiteSpace: "nowrap" }} />
      </div>
      {LEVEL_CARDS.map((l, i) => {
        const at = CARDS_AT + i * 6;
        const pulse = l.n === 1 && frame > at + 20 ? 1 + Math.sin((frame - at) / 5) * 0.03 : 1;
        return (
          <div key={l.n} style={{ position: "relative", transform: `scale(${popIn(frame, fps, at) * pulse})` }}>
            <div
              style={{
                width: 740,
                height: 76,
                borderRadius: 999,
                background: `linear-gradient(90deg, ${l.c[0]}, ${l.c[1]})`,
                boxShadow: `0 9px 0 ${l.c[0]}88`,
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "0 36px 0 18px",
                boxSizing: "border-box",
              }}
            >
              <div style={{ width: 58, height: 58, borderRadius: 999, background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>{l.icon}</div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
                <span style={{ fontFamily: KID_FONT, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: "rgba(255,255,255,0.85)" }}>LEVEL {l.n}</span>
                <span style={{ fontFamily: KID_FONT, fontWeight: 700, fontSize: 34, color: "#FFFFFF", whiteSpace: "nowrap" }}>{l.title}</span>
              </div>
              <span style={{ fontFamily: KID_FONT, fontWeight: 700, fontSize: 42, color: "rgba(255,255,255,0.8)" }}>›</span>
            </div>
            {l.n === 1 && (
              <div style={{ position: "absolute", top: -16, right: 26, transform: `rotate(8deg) scale(${popIn(frame, fps, at + 14)})`, background: "#FFD84D", borderRadius: 999, padding: "2px 16px", border: "4px solid #FFFFFF", fontFamily: KID_FONT, fontWeight: 700, fontSize: 28, color: "#6A3A00" }}>
                FREE
              </div>
            )}
          </div>
        );
      })}
      <div style={{ marginTop: 6, transform: `scale(${popIn(frame, fps, PRACTICE_AT)})` }}>
        <Sticker text="Practice · 8 levels" size={56} style={{ whiteSpace: "nowrap" }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 164px)", gap: 12 }}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => (
          <div key={n} style={{ position: "relative", transform: `scale(${popIn(frame, fps, PRACTICE_AT + 6 + i * 3)}) translateY(${Math.sin((frame + i * 7) / 8) * 4}px)` }}>
            <Img src={staticFile(`images/ads/practice_lvl${n}.png`)} style={{ width: 164, height: 142, borderRadius: 22, boxShadow: "0 8px 0 rgba(0,0,0,0.18)" }} />
            {n === 1 && (
              <div style={{ position: "absolute", top: -18, right: -14, transform: `rotate(10deg) scale(${popIn(frame, fps, PRACTICE_AT + 20)})`, background: "#FFD84D", borderRadius: 999, padding: "2px 12px", border: "4px solid #FFFFFF", fontFamily: KID_FONT, fontWeight: 700, fontSize: 24, color: "#6A3A00" }}>
                FREE
              </div>
            )}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 4, transform: `scale(${popIn(frame, fps, FREE_AT)})` }}>
        <Panel bg="#2EB85C" base="#1B7A3A" radius={999} pad="10px 40px">
          <Sticker text="Level 1 is FREE" size={52} outline="rgba(0,0,0,0.4)" />
        </Panel>
      </div>
    </div>
  );
};

export const Ad1ScreenTime: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const box = playBox(PLAY, SCALE, BAND_TOP, BAND_BOTTOM, frame, fps);
  const value = valueOf(abacusAt(PLAY, frame).values);
  const playVis = windowIn(frame, PLAY_FROM, PLAY_TO, 8);
  const plateY = PLATE_Y;
  const cheering = (frame >= WIN_1 && frame < WIN_1 + 30) || (frame >= WIN_2 && frame < WIN_2 + 50) || frame < HOOK_TO;

  return (
    <AbsoluteFill style={{ fontFamily: KID_FONT }}>
      <World kind="cloudB" />

      {/* hook */}
      <HookBurst frame={frame} fps={fps} until={HOOK_TO} x={AD_W / 2} y={1050} text="🧠" size={260} />
      <PopLine frame={frame} fps={fps} at={0} until={HOOK_TO} y={300} text="Screen time" size={140} />
      <PopLine frame={frame} fps={fps} at={BRAIN_AT} until={HOOK_TO} y={480} text={"that builds\na BRAIN"} size={112} color="#FFD84D" outline="#5A2E00" tilt={-2} />

      <PopLine frame={frame} fps={fps} at={HOOK_TO + 2} until={PLAY_FROM} y={300} text={"Same screen.\nDifferent brain."} size={96} />
      <Compare frame={frame} fps={fps} />

      {playVis > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: playVis }}>
          <PlayableAbacus frame={frame} fps={fps} play={PLAY} scale={SCALE} top={BAND_TOP} bottom={BAND_BOTTOM} palette={BB_RIGS.cloud} focusRod={0} valueCards />
          <NumberPlate frame={frame} value={value} flashAt={[WIN_1, WIN_2]} x={AD_W / 2} y={plateY} ink="#7A3A00" size={PLATE_SIZE} />
          {frame < MAKE8_AT ? (
            <GoalChip frame={frame} fps={fps} at={PLAY_FROM + 2} text="Make 3" y={ROW_Y} bg={ACCENT} done={frame >= WIN_1} />
          ) : (
            <GoalChip frame={frame} fps={fps} at={MAKE8_AT} text="Make 8" y={ROW_Y} bg="#2C6FE8" done={frame >= WIN_2} />
          )}
        </div>
      )}
      <GameHud frame={frame} fps={fps} level="Level 1" starAt={[WIN_1, WIN_2]} accent={ACCENT} showFrom={PLAY_FROM} hideAt={PLAY_TO} top={HUD_TOP} />
      <StarGain frame={frame} at={WIN_1 + 2} x={AD_W * 0.8} y={plateY + 90} />
      <StarGain frame={frame} at={WIN_2 + 2} x={AD_W * 0.8} y={plateY + 90} />

      <LevelCards frame={frame} fps={fps} />

      <svg width={AD_W} height={AD_H} viewBox={`0 0 ${AD_W} ${AD_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Celebration x={AD_W / 2} y={plateY + 60} frame={frame} fps={fps} startFrame={WIN_1} />
        <Celebration x={AD_W / 2} y={plateY + 60} frame={frame} fps={fps} startFrame={WIN_2} />
        <Celebration x={AD_W * 0.72} y={640} frame={frame} fps={fps} startFrame={STAMP_GOOD} />
      </svg>

      <AdBuddies frame={frame} fps={fps} kinds={["cloudy", "sparky"]} mood={cheering || (frame >= PLAY_TO && frame < CLOSE.trialAt) ? "cheer" : "calm"} />

      <AdEndCard frame={frame} fps={fps} headline="Level 1 is FREE" sub="Screen time that teaches" accent={ACCENT} timing={CLOSE} />
      <BrandBadge portrait />
      <AdSound cues={AD1_SFX} voice="ad1_vo.mp3" />
    </AbsoluteFill>
  );
};
