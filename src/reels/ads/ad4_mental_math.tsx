// AD 4 — "Quick! 47 + 38?" Aspiration: mental math. The sum is done on real beads, right to left
// (the ones rod first: + 8, then the tens: + 30), then the abacus moves into Robo's head and new
// sums are answered without beads, then a speed-round win. World: galaxy; characters Alien and Robo.
//
// Bead logic, checked rod by rod (lower beads always move first):
//   47 +  8: ones rod 7 + 8 → no room → Big Friend +8 = −2 +10: two lower beads down on ones (−2) → 45,
//            then +10 = +1 on tens, tens is 4 (all lower beads up) → Small Friend +1 = −4 +5:
//            four lower beads down (−4), then the upper bead down (+5) → 55
//   55 + 30: tens rod 5 + 3 → direct: three lower beads up → 85
//
// Beats (30 fps) sit on the owner's voice-over, used exactly as he made it (public/audio/ads/ad4_vo.mp3 = his
// 0017_ad_mental_math.mp3, 21.8 s, untouched; word times by whisper, 2026-12-04). So this ad runs 22 s (AD4_FRAMES).
// 0-74 hook "What is 47 plus 38?" · 78-246 bead sum ("On the abacus" 2.7 s, "ones" 4.7 s, "first" 5.1 s, "tens" 6.3 s,
// "85" 7.1 s) · 246-402 mind abacus ("Soon" 8.3 s, "23 plus 45" 10.6 s, "68" 12.2 s) · 397 speed round ("3 out of 3"
// 13.2 s) · 441 free trial ("Try" 14.8 s, "7" 16.4 s) · 555 end ("Download" 18.6 s, "Level 1 is free" 20.2 s).
//
// Layout (2026-12-04): all text and the abacus sit inside the Meta Reels safe zone (SAFE_TOP-SAFE_BOTTOM); the rule
// chip rides beside "47 + 38" (it used to sit under the abacus, where Reels puts its caption).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Abacus } from "../../components/Abacus";
import { World } from "../../components/World";
import { Critter } from "../../components/cast";
import { Celebration } from "../../components/heroes/Celebration";
import { ResultPopup } from "../../components/gamezone/ResultPopup";
import { BB_RIGS } from "../../data/bbworlds";
import { BrandBadge } from "../../components/Brand";
import { KID_FONT } from "../../lib/fonts";
import {
  AD_H, AD_W, ABACUS_BOTTOM, ABACUS_FRAME_H, AdBuddies, AdEndCard, AdSound, endSfx, type CloseTiming, STACK_GAP, SAFE_TOP, VALUE_CARD_BOTTOM, VALUE_CARD_TOP, ChipPair, GameHud, HookBurst, NumberPlate, Panel, PlayableAbacus, PopLine, StarGain, Sticker,
  abacusAt, playBox, popIn, ramp, valueOf, windowIn, type AbacusPlay, type AdSfx,
} from "./AdKit";

const ACCENT = "#7C4DFF";
// Top to bottom with a STACK_GAP between each part: HUD, one line of chips ("47 + 38" + the step's rule), the
// number plate, then the abacus with its value cards (5 / 50 above the rods, 1 ones / 10 tens under them) reaching
// down to ABACUS_BOTTOM.
const HUD_TOP = SAFE_TOP + 15; // HUD ~70 tall
const ROW_Y = HUD_TOP + 70 + STACK_GAP + 2; // 385
const ROW_H = 110; // "47 + 38" panel ~107 tall
const PLATE_SIZE = 80; // plate ~110 tall
const PLATE_Y = ROW_Y + ROW_H + STACK_GAP; // 523
const CARDS_TOP = PLATE_Y + 110 + STACK_GAP; // 661: top of the 5 / 50 chips
const SCALE = (ABACUS_BOTTOM - CARDS_TOP) / (VALUE_CARD_TOP + ABACUS_FRAME_H + VALUE_CARD_BOTTOM); // ~1.22
const BAND_TOP = CARDS_TOP + VALUE_CARD_TOP * SCALE;
const BAND_BOTTOM = BAND_TOP + ABACUS_FRAME_H * SCALE; // the 1 / 10 cards end at ABACUS_BOTTOM
/** 22 s: the voice is 21.8 s and is not cut or sped up */
export const AD4_FRAMES = 660;
const HOOK_TO = 74;
const SUM_FROM = 78; // "On the abacus"
const SUM_TO = 246; // "Soon"
const MIND_TO = 402;
/** the trial on "Try everything free", the 7 flashes on "seven", the download card on "Download" */
const CLOSE: CloseTiming = { trialAt: 441, endAt: 555, flash: [493, 493] };

const PLAY: AbacusPlay = {
  rods: 2,
  start: [7, 4],
  moves: [
    // + 8 on the ones: −2 ...
    { at: 128, to: [5, 4], hand: { rod: 0, heaven: false, direction: "down", digit: "index" } },
    // ... +10 on the tens (4 → 5): −4 then +5
    { at: 152, to: [5, 0], hand: { rod: 1, heaven: false, direction: "down", digit: "index" } },
    { at: 166, to: [5, 5], hand: { rod: 1, heaven: true, direction: "down", digit: "index" } },
    // + 30 on the tens: three lower beads up
    { at: 188, to: [5, 8], hand: { rod: 1, heaven: false, direction: "up", digit: "thumb" } },
  ],
};
const FLASHES = [138, 162, 176, 198];
/** the step being done, with its formula (lower beads first) */
const stepAt = (f: number) =>
  f < 146 ? { op: "+ 8", rule: "Ones: +8 = −2 +10", c: "#FF8A3D" } : f < 176 ? { op: "+ 8", rule: "Tens: +1 = −4 +5", c: "#FF8A3D" } : { op: "+ 30", rule: "Tens: +3", c: "#2EB85C" };
const WIN = 206; // "= 85" pops at WIN + 4, on the spoken "85"

// `ans` = when the answer shows: "68" is spoken at 12.2 s; the second sum is not spoken, a quick one before "3 out of 3"
const MIND_SUMS = [
  { q: "23 + 45", a: "68", at: 314, ans: 365 },
  { q: "56 + 27", a: "83", at: 372, ans: 386 },
];
const RESULT_AT = 397; // "3 out of 3!" 

export const AD4_SFX: AdSfx[] = [
  { frame: 0, file: "gz_hook.mp3" },
  ...[8, 30, 52].map((f) => ({ frame: f, file: "bf1_tick.mp3" })),
  { frame: 128, file: "bead_subtract.mp3" },
  { frame: 152, file: "bead_subtract.mp3" },
  { frame: 166, file: "bead_upper_swap.mp3" },
  { frame: 188, file: "bead_add.mp3" },
  { frame: WIN, file: "gz_correct.mp3" },
  { frame: SUM_TO + 4, file: "gz_benefit.mp3" },
  ...MIND_SUMS.map((s) => ({ frame: s.ans, file: "gz_correct.mp3" })),
  { frame: RESULT_AT, file: "gz_win.mp3" },
  ...endSfx(CLOSE),
];

const Timer: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame >= SUM_FROM) return null;
  const t = Math.max(0, frame - 8);
  const left = Math.max(1, 3 - Math.floor(t / 22)); // 3, 2, 1 across the hook
  const k = (t % 22) / 22;
  return (
    <div style={{ position: "absolute", top: 640, right: 70, width: 150, height: 150, borderRadius: 999, background: "#E8432C", border: "8px solid #FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.15 * (1 - k)})`, boxShadow: "0 10px 0 rgba(0,0,0,0.3)" }}>
      <Sticker text={`${left}`} size={90} outline="rgba(0,0,0,0.4)" />
    </div>
  );
};

export const Ad4MentalMath: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const box = playBox(PLAY, SCALE, BAND_TOP, BAND_BOTTOM, frame, fps);
  const value = valueOf(abacusAt(PLAY, frame).values);
  const sumVis = windowIn(frame, SUM_FROM - 4, SUM_TO, 8); // starts as the hook text fades, so they do not overlap
  const plateY = PLATE_Y;
  const step = stepAt(frame);

  return (
    <AbsoluteFill style={{ fontFamily: KID_FONT }}>
      <World kind="spaceB" />

      {/* hook */}
      <HookBurst frame={frame} fps={fps} until={HOOK_TO} x={AD_W / 2} y={1040} text="⚡" size={240} rays="rgba(124,77,255,0.5)" />
      <PopLine frame={frame} fps={fps} at={0} until={HOOK_TO} y={290} text="Quick!" size={120} color="#FFD84D" outline="#3A1A6E" />
      <PopLine frame={frame} fps={fps} at={0} until={HOOK_TO} y={430} text="47 + 38 = ?" size={150} outline="#3A1A6E" />
      <Timer frame={frame} />

      {/* the sum on beads */}
      {sumVis > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: sumVis }}>
          {/* one line: the sum, then the step's rule beside it (lower beads first), then "= 85" on the win */}
          <ChipPair
            frame={frame} y={ROW_Y} h={ROW_H} leftW={330} rightW={610} pairAt={100}
            left={
              <Panel bg="#FFFFFF" base={ACCENT} radius={999} pad="10px 40px">
                <div style={{ fontWeight: 700, fontSize: 64, color: "#2A1A6E", whiteSpace: "nowrap" }}>47 + 38</div>
              </Panel>
            }
            right={
              frame >= WIN + 4 ? (
                <div style={{ transform: `scale(${popIn(frame, fps, WIN + 4)})` }}>
                  <Sticker text="= 85 ✔" size={84} color="#7CFFB2" outline="#0B3A20" />
                </div>
              ) : frame >= 104 ? (
                <div style={{ transform: `scale(${popIn(frame, fps, frame < 146 ? 104 : frame < 176 ? 146 : 176)})` }}>
                  <Panel bg={step.c} base="rgba(0,0,0,0.3)" radius={999} pad="10px 32px">
                    <div style={{ fontWeight: 700, fontSize: 54, color: "#FFFFFF", whiteSpace: "nowrap" }}>{step.rule}</div>
                  </Panel>
                </div>
              ) : null
            }
          />
          <PlayableAbacus frame={frame} fps={fps} play={PLAY} scale={SCALE} top={BAND_TOP} bottom={BAND_BOTTOM} palette={BB_RIGS.space} valueCards />
          <NumberPlate frame={frame} value={value} flashAt={FLASHES} x={AD_W / 2} y={plateY} ink="#2A1A6E" size={PLATE_SIZE} />
        </div>
      )}
      <GameHud frame={frame} fps={fps} level="Speed round" starAt={[WIN, ...MIND_SUMS.map((s) => s.ans)]} accent={ACCENT} showFrom={SUM_FROM} hideAt={CLOSE.trialAt} top={HUD_TOP} />
      <StarGain frame={frame} at={WIN + 2} x={AD_W * 0.8} y={plateY + 90} />

      {/* the abacus moves into Robo's head */}
      {frame >= SUM_TO && frame < MIND_TO && (
        <div style={{ position: "absolute", inset: 0, opacity: windowIn(frame, SUM_TO, MIND_TO) }}>
          <div style={{ position: "absolute", top: ROW_Y, left: 0, width: AD_W, display: "flex", justifyContent: "center", transform: `scale(${popIn(frame, fps, SUM_TO + 2)})` }}>
            <Sticker text={"Soon the beads move\nin their head ✨"} size={84} style={{ textAlign: "center", display: "block" }} />
          </div>
          {/* thought bubble with a glowing ghost abacus */}
          <div style={{ position: "absolute", left: AD_W / 2 - 300, top: 600, width: 600, height: 380, borderRadius: 190, background: "rgba(255,255,255,0.14)", border: "6px solid rgba(255,255,255,0.7)", boxShadow: "0 0 80px rgba(160,120,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${popIn(frame, fps, SUM_TO + 6)})` }}>
            <div style={{ opacity: 0.75, filter: "drop-shadow(0 0 18px #B9A2FF)" }}>
              <Abacus rods={[{ value: (frame >> 3) % 10 }, { value: (frame >> 4) % 10 }]} scale={0.72} palette={BB_RIGS.space} />
            </div>
          </div>
          <svg width={AD_W} height={AD_H} style={{ position: "absolute", inset: 0 }}>
            {/* the thought trail runs down the left side, past the sums, to Robo */}
            <circle cx={215} cy={1050} r={18} fill="rgba(255,255,255,0.5)" />
            <circle cx={172} cy={1122} r={13} fill="rgba(255,255,255,0.5)" />
            <circle cx={146} cy={1190} r={9} fill="rgba(255,255,255,0.5)" />
          </svg>
          {MIND_SUMS.map((s, i) => {
            if (frame < s.at) return null;
            const answered = frame >= s.ans;
            return (
              <div key={i} style={{ position: "absolute", top: 1004 + i * 124, left: 0, /* both sums end above SAFE_BOTTOM */ width: AD_W, display: "flex", justifyContent: "center", transform: `scale(${popIn(frame, fps, s.at)})` }}>
                <Panel bg={answered ? "#2EB85C" : "#FFFFFF"} base="rgba(0,0,0,0.3)" radius={999} pad="10px 44px">
                  <div style={{ fontWeight: 700, fontSize: 70, color: answered ? "#FFFFFF" : "#2A1A6E" }}>
                    {s.q} = {answered ? `${s.a} ✔` : "?"}
                  </div>
                </Panel>
              </div>
            );
          })}
        </div>
      )}

      {frame >= RESULT_AT && frame < CLOSE.trialAt + 4 && (
        <div style={{ opacity: 1 - ramp(frame, CLOSE.trialAt - 6, CLOSE.trialAt + 4) }}>
          <ResultPopup frame={frame} startFrame={RESULT_AT} title="Speed round!" subtitle="3 / 3 correct" stars={3} accent={ACCENT} x={AD_W / 2 - 380} y={560} width={760} />
        </div>
      )}

      <svg width={AD_W} height={AD_H} viewBox={`0 0 ${AD_W} ${AD_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Celebration x={AD_W / 2} y={plateY + 60} frame={frame} fps={fps} startFrame={WIN} />
        <Celebration x={AD_W / 2} y={800} frame={frame} fps={fps} startFrame={RESULT_AT + 6} />
        <Celebration x={AD_W / 2} y={800} frame={frame} fps={fps} startFrame={RESULT_AT + 30} />
        {frame >= SUM_TO && frame < MIND_TO && <Critter kind="robo" x={AD_W * 0.16} y={AD_H * 0.9} scale={1.3} mood={frame > MIND_SUMS[0].at ? "cheer" : "tilt"} frame={frame} fps={fps} />}
      </svg>

      {!(frame >= SUM_TO && frame < MIND_TO) && (
        <AdBuddies frame={frame} fps={fps} kinds={["alien", "robo"]} mood={[frame >= WIN && frame < WIN + 30 ? "cheer" : frame < SUM_FROM ? "tilt" : "calm", frame >= RESULT_AT ? "cheer" : "calm"]} />
      )}

      <AdEndCard frame={frame} fps={fps} headline="Start with Level 1 FREE" sub="Beads first, then mental math" accent={ACCENT} dim="rgba(8,6,30,0.55)" timing={CLOSE} />
      <BrandBadge portrait dark />
      <AdSound cues={AD4_SFX} voice="ad4_vo.mp3" />
    </AbsoluteFill>
  );
};
