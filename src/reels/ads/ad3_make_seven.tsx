// AD 3 — "Can your child make 7?" Proof ad: the app's own playable tutorial, rebuilt. A finger
// swipes real beads (lower beads first, then the upper bead), the number plate flashes gold,
// stars land, then the Small Friend trick (4 + 3: +3 = −2 +5, lower beads first). World: pirate island;
// characters Parrot and Crab.
//
// Beats (30 fps) sit on the owner's voice-over, used exactly as he made it (public/audio/ads/ad3_vo.mp3 = his
// 0016_ad_make_seven.mp3, 21.4 s, untouched; word times by whisper, 2026-12-04). So this ad runs 21.7 s (AD3_FRAMES).
// 0-70 hook · 70-206 make 7 ("up" 3.3 s, "down" 5.0 s, "Seven" 5.9 s) · 206-390 4 + 3 Small Friend ("Four" 6.9 s,
// "Small friend" 8.3 s, "Minus two" 9.7 s, "plus five" 10.5 s, "Seven" 11.9 s) · 390-447 tutorial steps + FREE ("Learn"
// 13.1 s) · 447 free trial ("Try" 15.0 s, "seven" 16.7 s) · 564 end card ("Download" 18.9 s, "try it today" 20.3 s).
//
// Layout (2026-12-04): all text and the abacus sit inside the Meta Reels safe zone (SAFE_TOP-SAFE_BOTTOM); the win
// text and the Small Friend card ride on the goal chip's line instead of under the abacus.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { World } from "../../components/World";
import { Celebration } from "../../components/heroes/Celebration";
import { BB_RIGS } from "../../data/bbworlds";
import { BrandBadge } from "../../components/Brand";
import {
  AD_H, AD_W, ABACUS_BOTTOM, ABACUS_FRAME_H, AdBuddies, AdEndCard, AdSound, endSfx, type CloseTiming, STACK_GAP, SAFE_TOP, VALUE_CARD_BOTTOM, VALUE_CARD_TOP, ChipPair, GameHud, HookBurst, NumberPlate, Panel, PlayableAbacus, PopLine, StarGain, Sticker,
  abacusAt, playBox, type BuddyMood, popIn, ramp, valueOf, windowIn, type AbacusPlay, type AdSfx,
} from "./AdKit";
import { KID_FONT } from "../../lib/fonts";

const ACCENT = "#2E9E62";
// Top to bottom with a STACK_GAP between each part: HUD, one line of chips (goal + win text / Small Friend card),
// the number plate, then the abacus with its value cards (5 / 50 / 500 above the rods, 1 ones / 10 tens /
// 100 hundreds under them) reaching down to ABACUS_BOTTOM.
const HUD_TOP = SAFE_TOP + 15; // HUD ~70 tall
const ROW_Y = HUD_TOP + 70 + STACK_GAP + 2; // 385
const ROW_H = 160; // the Small Friend card is ~153 tall
const PLATE_SIZE = 80; // plate ~110 tall
const PLATE_Y = ROW_Y + ROW_H + STACK_GAP - 10; // 563: the row slot has a little air inside it already
const CARDS_TOP = PLATE_Y + 110 + STACK_GAP; // 701: top of the 5 / 50 / 500 chips
const SCALE = (ABACUS_BOTTOM - CARDS_TOP) / (VALUE_CARD_TOP + ABACUS_FRAME_H + VALUE_CARD_BOTTOM); // ~1.16
const BAND_TOP = CARDS_TOP + VALUE_CARD_TOP * SCALE;
const BAND_BOTTOM = BAND_TOP + ABACUS_FRAME_H * SCALE; // the 1 / 10 / 100 cards end at ABACUS_BOTTOM
const GOAL_W = 360;
const SIDE_W = 560;

const PLAY: AbacusPlay = {
  rods: 3,
  start: [0, 0, 0],
  moves: [
    // make 7: two lower beads up, then the upper bead down
    { at: 90, to: [2, 0, 0], hand: { rod: 0, heaven: false, direction: "up", digit: "thumb" } },
    { at: 142, to: [7, 0, 0], hand: { rod: 0, heaven: true, direction: "down", digit: "index" } },
    // next step: the abacus shows 4 ...
    { at: 210, dur: 8, to: [4, 0, 0] },
    // ... + 3 with no lower beads left: Small Friend +3 = −2 +5, lower beads first: two lower beads down (−2) ...
    { at: 296, to: [2, 0, 0], hand: { rod: 0, heaven: false, direction: "down", digit: "index" } },
    // ... then the upper bead down (+5)
    { at: 322, to: [7, 0, 0], hand: { rod: 0, heaven: true, direction: "down", digit: "index" } },
  ],
};
/** 21.7 s: the voice is 21.4 s and is not cut or sped up */
export const AD3_FRAMES = 650;
const HOOK_TO = 70;
const WIN_1 = 174; // "Seven!"
const WIN_2 = 356; // "Seven!" again
const FLASHES = [100, 152, 218, 306, 332];
const P1_TO = 206; // the make-7 chips leave on "Four plus three"
const CARD_AT = 250; // "Small friend trick"
const ABACUS_OUT = 390; // "Learn it step by step"
const FREE_AT = ABACUS_OUT + 30;
/** the trial on "Try everything free", the 7 flashes on "seven", the download card on "Download" */
const CLOSE: CloseTiming = { trialAt: 447, endAt: 564, flash: [502, 502] };

export const AD3_SFX: AdSfx[] = [
  { frame: 0, file: "gz_hook.mp3" },
  { frame: 14, file: "gz_star.mp3" },
  { frame: HOOK_TO, file: "gz_tap.mp3" },
  { frame: 90, file: "bead_add.mp3" },
  { frame: 142, file: "bead_upper_swap.mp3" },
  { frame: WIN_1, file: "gz_correct.mp3" },
  { frame: WIN_1 + 4, file: "gz_star.mp3" },
  { frame: 210, file: "abacus_move.mp3" },
  { frame: CARD_AT, file: "gz_benefit.mp3" },
  { frame: 296, file: "bead_subtract.mp3" },
  { frame: 322, file: "bead_upper_swap.mp3" },
  { frame: WIN_2, file: "gz_win.mp3" },
  { frame: FREE_AT, file: "gz_star.mp3" },
  ...endSfx(CLOSE),
];

const STEPS = ["1", "3", "7", "2+1", "4+3"];

/** The tutorial's goal capsule ("Make 7"), turning green with a tick when it is done. */
const Goal: React.FC<{ frame: number; fps: number; at: number; text: string; bg: string; done: boolean }> = ({ frame, fps, at, text, bg, done }) => (
  <div style={{ transform: `scale(${popIn(frame, fps, at)})` }}>
    <Panel bg={done ? "#2EB85C" : bg} base="rgba(0,0,0,0.3)" radius={999} pad="14px 44px">
      <Sticker text={done ? `✔ ${text}` : text} size={64} outline="rgba(0,0,0,0.45)" />
    </Panel>
  </div>
);

export const Ad3MakeSeven: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const box = playBox(PLAY, SCALE, BAND_TOP, BAND_BOTTOM, frame, fps);
  const value = valueOf(abacusAt(PLAY, frame).values);
  const abacusOp = 1 - ramp(frame, ABACUS_OUT, ABACUS_OUT + 10);
  const plateY = PLATE_Y;

  const mood = (who: 0 | 1): BuddyMood => {
    if (frame < HOOK_TO) return "cheer";
    if ((frame >= WIN_1 && frame < WIN_1 + 50) || (frame >= WIN_2 && frame < WIN_2 + 60)) return "cheer";
    if (frame >= CARD_AT && frame < 296) return who === 0 ? "calm" : "tilt";
    return "calm";
  };

  return (
    <AbsoluteFill style={{ fontFamily: KID_FONT }}>
      <World kind="pirateA" />

      {/* the playable abacus + plate */}
      {frame < ABACUS_OUT + 10 && (
        <>
          <PlayableAbacus frame={frame} fps={fps} play={PLAY} scale={SCALE} top={BAND_TOP} bottom={BAND_BOTTOM} palette={BB_RIGS.pirate} focusRod={0} opacity={abacusOp} valueCards />
          <div style={{ opacity: abacusOp * ramp(frame, HOOK_TO - 4, HOOK_TO + 4) }}>
            <NumberPlate frame={frame} value={value} flashAt={FLASHES} x={AD_W / 2} y={plateY} ink="#1F5A33" size={PLATE_SIZE} />
          </div>
        </>
      )}

      {/* hook */}
      <HookBurst frame={frame} fps={fps} until={HOOK_TO} x={AD_W / 2} y={1050} text="7" size={280} />
      <PopLine frame={frame} fps={fps} at={0} until={HOOK_TO} y={290} text="Can your child" size={112} />
      <PopLine frame={frame} fps={fps} at={10} until={HOOK_TO} y={430} text="make 7?" size={170} color="#FFD84D" outline="#5A2E00" tilt={-3} />

      <GameHud frame={frame} fps={fps} level="Level 1" starAt={[WIN_1, WIN_2, FREE_AT]} accent={ACCENT} showFrom={HOOK_TO - 4} hideAt={CLOSE.trialAt} top={HUD_TOP} />
      {/* one line: the goal chip, then the win text (step 1) or the Small Friend card (step 2) beside it */}
      {frame >= HOOK_TO + 2 && frame < P1_TO && (
        <div style={{ opacity: 1 - ramp(frame, P1_TO - 6, P1_TO) }}>
        <ChipPair
          frame={frame} y={ROW_Y} h={ROW_H} leftW={GOAL_W} rightW={SIDE_W} pairAt={WIN_1 + 2}
          left={<Goal frame={frame} fps={fps} at={HOOK_TO + 2} text="Make 7" bg="#FF8A3D" done={frame >= WIN_1} />}
          right={frame >= WIN_1 + 4 ? (
            <div style={{ transform: `scale(${popIn(frame, fps, WIN_1 + 4)})` }}>
              <Sticker text="You made 7! 🎉" size={70} color="#FFFFFF" outline="#1F5A33" />
            </div>
          ) : null}
        />
        </div>
      )}
      {frame >= P1_TO && frame < ABACUS_OUT && (
        <ChipPair
          frame={frame} y={ROW_Y} h={ROW_H} leftW={GOAL_W} rightW={SIDE_W} pairAt={CARD_AT - 2}
          left={<Goal frame={frame} fps={fps} at={P1_TO} text="4 + 3" bg="#7E57C2" done={frame >= WIN_2} />}
          right={frame >= CARD_AT ? (
            <div style={{ transform: `scale(${popIn(frame, fps, CARD_AT)})`, opacity: windowIn(frame, CARD_AT, ABACUS_OUT) }}>
              <Panel bg="#FFFFFF" base="#7E57C2" pad="12px 30px">
                <div style={{ textAlign: "center" }}>
                  <Sticker text="Small Friend trick" size={44} color="#7E57C2" outline="#FFFFFF" />
                  <div style={{ fontSize: 66, fontWeight: 700, color: "#3A1F6E", lineHeight: 1.1 }}>
                    +3 = <span style={{ color: "#E8432C" }}>− 2</span> <span style={{ color: "#2E9E62" }}>+ 5</span>
                  </div>
                </div>
              </Panel>
            </div>
          ) : null}
        />
      )}

      {/* step-by-step tutorial path, FREE */}
      {frame >= ABACUS_OUT && frame < CLOSE.trialAt && (
        <div style={{ position: "absolute", top: 520, left: 0, width: AD_W, display: "flex", flexDirection: "column", alignItems: "center", gap: 44, opacity: windowIn(frame, ABACUS_OUT, CLOSE.trialAt) }}>
          <div style={{ transform: `scale(${popIn(frame, fps, ABACUS_OUT + 2)})` }}>
            <Sticker text={"Learn it step\nby step"} size={104} style={{ textAlign: "center", display: "block" }} />
          </div>
          <div style={{ display: "flex", gap: 22 }}>
            {STEPS.map((s, i) => {
              const at = ABACUS_OUT + 6 + i * 5;
              const k = popIn(frame, fps, at);
              return (
                <div key={s} style={{ transform: `scale(${k}) translateY(${Math.sin((frame + i * 9) / 9) * 6}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 150, height: 150, borderRadius: 999, background: i < 3 ? "#FF8A3D" : "#7E57C2", border: "7px solid #FFFFFF", boxShadow: "0 10px 0 rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Sticker text={s} size={s.length > 1 ? 50 : 72} outline="rgba(0,0,0,0.4)" />
                  </div>
                  <span style={{ fontSize: 40 }}>{frame >= at + 10 ? "⭐" : "☆"}</span>
                </div>
              );
            })}
          </div>
          <div style={{ transform: `scale(${popIn(frame, fps, FREE_AT)})` }}>
            <Panel bg="#FFD84D" base="#B7791F" radius={999} pad="16px 48px">
              <Sticker text="Playable tutorial · FREE" size={60} color="#FFFFFF" outline="#7A4A00" />
            </Panel>
          </div>
        </div>
      )}

      {/* starts beside the plate and floats up to the chip line, not over it */}
      <StarGain frame={frame} at={WIN_1 + 2} x={AD_W * 0.8} y={plateY + 90} />
      <StarGain frame={frame} at={WIN_2 + 2} x={AD_W * 0.8} y={plateY + 90} />

      <svg width={AD_W} height={AD_H} viewBox={`0 0 ${AD_W} ${AD_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Celebration x={AD_W / 2} y={plateY + 60} frame={frame} fps={fps} startFrame={WIN_1} />
        <Celebration x={AD_W / 2} y={plateY + 60} frame={frame} fps={fps} startFrame={WIN_2} />
        <Celebration x={AD_W * 0.3} y={900} frame={frame} fps={fps} startFrame={FREE_AT} />
        <Celebration x={AD_W * 0.7} y={900} frame={frame} fps={fps} startFrame={FREE_AT + 6} />
      </svg>

      <AdBuddies frame={frame} fps={fps} kinds={["parrot", "crab"]} mood={[mood(0), mood(1)]} />

      <AdEndCard frame={frame} fps={fps} headline="Try today" sub="Real beads · Real progress" accent={ACCENT} timing={CLOSE} />
      <BrandBadge portrait />
      <AdSound cues={AD3_SFX} voice="ad3_vo.mp3" />
    </AbsoluteFill>
  );
};
