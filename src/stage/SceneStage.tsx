// The interpreter: Scene -> pixels.
//
// One abacus instance, one world instance, driven by the ABSOLUTE frame. There are no
// per-beat <Sequence> wrappers around the stage, because a remount between beats restarts
// idle motion and snaps beads mid-travel. Beats decide state, not ownership.
//
// The layer order below is load-bearing and matches E01's shipped render exactly:
//   world · wash · brand · headline · counter · behind · stage · under · hand
//   · rod band · section band · group box · arrow · card · sum · beadWorth · label
//   · over · celebrate · caption · sfx · narration
// Episode content enters through the slots (`renderProp`, `renderUnder`, `renderOver`)
// so that inserting it cannot reorder the annotation layers.

import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Abacus } from "../components/Abacus";
import { BeadWorth, SumBreakdown } from "../components/BeadWorth";
import { BrandBadge, HeadlinePill, PoweredBy } from "../components/Brand";
import { Caption } from "../components/Caption";
import { FingerHand, chipDy, chipDx, DIGIT_TIP, NEAT, CHIP_HALF } from "../components/FingerHand";
import { PartArrow, samplePath } from "../components/PartArrow";
import { Chip } from "../components/Sticker";
import { SegPanel, cardHeight, segsLines, segsWidth } from "../components/Tooltip";
import { WORLDS, type RigPalette } from "../data/theme";
import { KID_FONT } from "../lib/fonts";
import { boardStyle, Skin3dContext } from "../components/Board";
import { World } from "../components/World";
import { BEAD_H, FPS, HEAVEN_H, PLACE_COLORS, ROD_PITCH } from "../data/tokens";
import { bob, pulse } from "../lib/motion";
import { TYPE } from "../lib/fonts";
import { sec, type Track, type TPhrase } from "../lib/timing";
import {
  abacusBox,
  beamY,
  contains,
  groupBox,
  handAnchor,
  intersects,
  lowerBeadY,
  rodBand as rodBandRect,
  rodX,
  sectionBand,
  upperBeadY,
  type AbacusBox,
  type Pt,
  type Rect,
} from "./geometry";
import {
  applyLiveBeads,
  applyRodRamp,
  applySweep,
  clockAt,
  rodsWithFrom,
  runSlotMap,
  runStartFor,
  smoothField,
  spokenCount,
  wordFrameIn,
} from "./clock";
import { StageLabel } from "./cards";
import { BeadArrow } from "./BeadArrow";
import { Celebrate } from "./Celebrate";
import { fitScale, layoutFor, stageOffsetX, NO_ROOM, type Layout, type SideRoom } from "./layout";
import type { CardSpec, Scene } from "./types";

/** A box that must not be covered by, or cover, any other content. */
export interface GuardBox {
  label: string;
  r: Rect;
  /** The hand reaches in to touch a bead, so it is allowed to sit over the abacus. */
  mayTouchAbacus?: boolean;
  /** The hand's forearm comes in from off-screen: with the abacus pinned to the frame
   *  centre (user call), its far side may cross the frame edge — that reads naturally. */
  mayExitFrame?: boolean;
}

export interface SfxCue {
  frame: number;
  file: string;
  len: number;
  vol: number;
}

/** What the episode's slots get to draw with. */
export interface StageCtx {
  frame: number;
  fps: number;
  /** phrase index */
  p: number;
  box: AbacusBox;
  /** 0..1 through the current phrase */
  beatProgress: number;
  /** 0..1 bead travel for this frame. A prop that stands for the count must follow this,
   *  or it announces the move before the beads make it. */
  settle: number;
  /** absolute frame the phrase starts on — pass `frame - phraseStart` to prop components */
  phraseStart: number;
  /** centre X of the rod this line is about, and of the ones rod */
  tRodX: number;
  onesCx: number;
  /** the card box, so an episode extra can line up with it instead of guessing */
  panel: { x: number; y: number; w: number; h: number };
  /** the aspect-specific layout, so an episode's own slots can arrange for both cuts */
  layout: Layout;
}

export interface SceneStageProps<S extends Scene> {
  phrases: TPhrase[];
  track: Track;
  sceneFor: (p: number) => S;
  /** narration, relative to public/ */
  narration: string;
  sfx?: SfxCue[];
  /** Opt-in soft background bed under the narration (looped, faded in and out). `file` is relative to public/. */
  music?: { file: string; loopFrames: number; vol: number; fadeInFrames?: number; fadeOutFrames?: number };
  /** Frame the abacus first appears on, so its arrival is a real reveal. */
  abacusFirstFrame?: number;
  /** The teaching card for a line, if it has one. */
  cardFor?: (p: number) => CardSpec | undefined;
  /** What the line is ABOUT, for grouping consecutive lines into one card run. A line with
   *  no card but the same subject continues the run; a line about nothing ends it. */
  subjectFor?: (p: number) => unknown;
  /** Vertical slots for successive card runs, so consecutive sections differ but a single
   *  card never moves while it is on screen. */
  runSlots?: number[];
  /** Draw a non-abacus stage prop. */
  renderProp?: (stage: string, scene: S, ctx: StageCtx) => React.ReactNode;
  /**
   * Episode extras BEHIND the abacus — the only slot that is, and the reason it exists: E06's monkey
   * holds the instrument, and a hand that holds something has to pass behind it. Every other slot
   * (`renderUnder` included, despite its name) draws above the stage, so a hand placed in any of them
   * sat on top of the frame instead of gripping it.
   *
   * Use it only for things that are genuinely occluded by the abacus. Anything readable belongs in
   * front, where the guard can see it.
   */
  renderBehind?: (scene: S, ctx: StageCtx) => React.ReactNode;
  /** Episode extras UNDER the annotation layer (chips below the abacus, and so on). */
  renderUnder?: (scene: S, ctx: StageCtx) => React.ReactNode;
  /** Episode extras OVER everything but the caption (quiz cards, close compositions). */
  renderOver?: (scene: S, ctx: StageCtx) => React.ReactNode;
  /**
   * Boxes the episode's own slots occupy, so the overlap check can see them. SceneStage
   * cannot measure what it does not draw.
   */
  boxesFor?: (scene: S, ctx: StageCtx) => GuardBox[];
  /**
   * Fail the render if any two pieces of content overlap (EPISODE_RULES.md §4). Opt-in:
   * E01 is approved and frozen, and enabling it there would change an accepted episode.
   */
  guardOverlap?: boolean;
  /**
   * Widen the arrow's bow when its target sits roughly level with the card, so the arc
   * cannot pass back through the card. Separate from `guardOverlap` because E01 shipped with
   * the flat bow and wants the check without the change.
   */
  arrowClearance?: boolean;
  /** Colours for the abacus. Each episode gets its own; omitted means E01/E02's wood rig. */
  palette?: RigPalette;
  /**
   * Draw a direction arrow on the beads that move, on EVERY line where the rod's value changes.
   * Before this the only arrow lived inside FingerHand, so it appeared on the handful of lines
   * with a hand and on none of the rest. Opt-in: E01 and E02 shipped without it.
   */
  beadArrows?: boolean;
  /** Colour beads by where they are rather than where they are going. Opt-in for the same reason. */
  colorOnArrival?: boolean;
  /**
   * Space the episode needs BESIDE the abacus for a prop of its own (E02's ladder). Used only
   * in portrait, where the margins are otherwise too narrow to hold anything: the abacus is
   * fitted smaller and shifted off centre to make the room.
   */
  sideRoom?: (scene: S) => SideRoom;
  /**
   * Room actually occupied on THIS line. Separate from `sideRoom`, which is reserved for a
   * whole section so the scale never changes: a line with nothing beside the abacus should
   * still be centred, and using one figure for both left it hanging off to one side.
   */
  stageShift?: (scene: S) => SideRoom;
  /** Opt-in: shift the abacus (and everything anchored to it) sideways by this many px, to leave a wider column for a card. */
  stageOffset?: (scene: S) => number;
  /**
   * Override the band the abacus is vertically centred in (`abacusBox`'s `band` argument),
   * per episode. Every OTHER use of `layout.band`/`layout.cardBand` (headline, caption, the
   * portrait card band, the landscape side-card slot) is untouched — this affects only where
   * the rig itself sits, nothing that is positioned relative to the shared layout bands
   * directly. Opt-in and returns `null` to fall back to `layout.band`, so an episode that
   * does not pass this prop renders byte-identical to before. Built for E13's portrait cut:
   * its card band sat directly under a vertically-CENTRED abacus, leaving less clearance
   * below the rig than the coexistence card layout wanted; lifting just the rig (not the
   * shared `PORTRAIT_BANDS` constant every portrait episode reads) grows that clearance
   * without moving anything in E11/E12's portrait cuts or in any 16:9 cut.
   */
  rigBand?: (scene: S, layout: Layout) => { stageTop: number; stageBottom: number } | null;
  /** Forwarded to `Abacus`'s `placeLabelHalo` — see that prop's own doc. Opt-in per episode
   *  (and, via `layout`, per cut) so an episode that doesn't pass this renders unchanged. */
  placeLabelHalo?: (scene: S, layout: Layout) => boolean;
  /** Opt-in (E15): ink for the worth chips' numerals and for the place-name labels, forwarded to `Abacus`. */
  chipInk?: string;
  labelInk?: readonly string[];
  countInk?: string;
  /** Opt-in (E-series remake): one clean place card per rod (see Abacus `placeCard`). */
  placeCard?: boolean;
  placeCompact?: boolean;
  /** Opt-in (Bead Buddies): a navy "powered by" pill and a rimmed logo card, so the brand reads on any light world. */
  brandDark?: boolean;
  /** Opt-in: neat finger-hand name pills (see FingerHand `neat`). */
  neatHands?: boolean;
  /** Opt-in caption colours for the not-yet-spoken words (see Caption). */
  captionComing?: { coming: string; keyComing: string };
  /** Opt-in: replaces the flat World with this background (E11: the rendered 3D island). */
  renderWorld?: (scene: S, ctx: { frame: number; p: number; phraseStart: number; layout: Layout }) => React.ReactNode;
  /** Opt-in: the 3D abacus look, with a contact shadow. */
  abacus3d?: boolean;
  /** Opt-in: rendered 3D soroban sprites (see Abacus `skin`). */
  abacusSkin?: string;
  /** Opt-in: 3D wooden boards for the caption and headline. */
  uiSkin3d?: boolean;
  /** Opt-in: the abacus stands still instead of bobbing (it rests on a 3D deck). */
  noBob?: boolean;
}

const DEFAULT_SLOTS = [120, 265, 195, 345];

/** How long a `burst` runs, once anchored to a word. ~1.1 s: long enough to read as a reward,
 *  short enough that the next line is clean. */
const CELEBRATE_FRAMES = 34;

export const SceneStage = <S extends Scene>({
  phrases,
  track,
  sceneFor,
  narration,
  sfx = [],
  music,
  abacusFirstFrame,
  cardFor,
  subjectFor,
  runSlots = DEFAULT_SLOTS,
  renderProp,
  renderBehind,
  renderUnder,
  renderOver,
  boxesFor,
  guardOverlap,
  arrowClearance,
  palette,
  beadArrows,
  colorOnArrival,
  sideRoom,
  stageShift,
  stageOffset,
  rigBand,
  placeLabelHalo,
  chipInk,
  labelInk,
  countInk,
  placeCard,
  placeCompact,
  brandDark,
  neatHands,
  captionComing,
  renderWorld,
  abacus3d,
  abacusSkin,
  uiSkin3d,
  noBob,
}: SceneStageProps<S>) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames: videoDuration } = useVideoConfig();
  // The layout comes from the canvas the composition was registered at, so one reel serves
  // both cuts. Nothing below reads W/H or BAND directly.
  const L = layoutFor(width, height);
  const { p, startF: phraseStart, endF: phraseEnd, beatProgress, linePop } =
    clockAt(phrases, frame, FPS);
  const scene0 = sceneFor(p);
  // timed bead steps (see Scene.beadSteps): while a step is the latest, its hands replace the line's hands
  const stepIdx = scene0.beadSteps ? scene0.beadSteps.reduce((k, s, i) => (frame >= s.at ? i : k), -1) : -1;
  const scene: S =
    stepIdx >= 0 ? { ...scene0, hand: scene0.beadSteps![stepIdx].hand, hand2: scene0.beadSteps![stepIdx].hand2, moveOn: undefined } : scene0.beadSteps ? { ...scene0, hand: undefined, hand2: undefined, moveOn: undefined } : scene0;
  // Bead travel begins on the word that commands it, not at the line's start.
  const moveF =
    (stepIdx >= 0 ? scene0.beadSteps![stepIdx].at : null) ?? (scene.moveOn ? wordFrameIn(phrases[p], scene.moveOn, FPS) : null) ?? phraseStart;
  const settle = interpolate(frame, [moveF, moveF + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  NEAT.on = Boolean(neatHands);
  const world = WORLDS[scene.world];
  const room = sideRoom ? sideRoom(scene) : NO_ROOM;
  const shift = stageShift ? stageShift(scene) : room;
  const scale = fitScale(
    L,
    scene.rods.length,
    smoothField(phrases, frame, FPS, sceneFor, (s) => s.scale),
    room
  );

  // ---- hands ----
  //
  // TWO HANDS ON ONE ROD. "Push the upper bead down and all four lower beads up" is one instruction
  // with two techniques in it, and a single hand teaches half of it. Two full-size hands do not fit
  // one rod's gutter, which is why the first attempt at this was four rounds of nudging a collision
  // from the caption to the badge to the other chip. Offsets were the wrong tool: the fix is a
  // LAYOUT, and it is two rules.
  //
  //   1. Both hands shrink. Two 267x262 hands cannot share a gutter sized for one.
  //   2. The chip goes on the side the hand is on, not the side it is moving. On auto the upper
  //      hand (moving down) puts its chip low and the lower hand (moving up) puts its chip high, so
  //      the two labels meet in the middle. Forcing them apart is what makes the pair readable.
  //
  // Everything below is keyed off `twoHands`, so every episode with a single hand is untouched.
  const twoHands = Boolean(scene.hand && scene.hand2);
  /**
   * Which side the hand's name-chip sits on.
   *
   * Two hands: decided by POSITION, so the pair's labels spread apart instead of meeting.
   *
   * One hand: "auto" — EXCEPT when the auto placement would land on the place-value chips under the
   * abacus. A downward hand puts its label low, and this is the first episode with both a downward
   * hand and 1/10 chips under the rods, so in the 4:5 cut the two met. Tested geometrically rather
   * than flipped by rule, so an episode whose chip already clears is left exactly as it renders —
   * E04 has downward hands over chips too and none of them collide.
   */
  const chipSideFor = (h: NonNullable<Scene["hand"]>): "auto" | "above" | "below" => {
    if (twoHands) return h.heaven ? "above" : "below";
    const dir: 1 | -1 = h.direction === "up" ? -1 : 1;
    if (!NEAT.on && chipDy(dir, "auto") < 0) return "auto"; // already high; nothing below to hit
    const hs = handScaleFor(h);
    const hx = rodX(box, h.rod);
    const y = handAnchor(
      box,
      h.heaven,
      h.direction,
      rods[h.rod]?.from ?? 0,
      rods[h.rod]?.value ?? 0,
      h.digit,
      hs
    ).y;
    const chip = {
      x: hx + chipDx(dir, "auto") * hs - chipOverhang(hx, h.direction, h.rod) - CHIP_HALF() * hs + (h.dx ?? 0),
      y: y + chipDy(dir, "auto") * hs - 32 * hs + (h.dy ?? 0),
      w: 2 * CHIP_HALF() * hs,
      h: 64 * hs,
    };
    const rowTop = top + abacusH + 12 * scale;
    const row = { x: box.innerLeft, y: rowTop, w: box.innerW, h: (placeCard ? (L.portrait ? 76 : 88) : 46) * scale };
    const hasChips = rods.some((r) => r.chipLower);
    return hasChips && intersects(chip, row, 4) ? "above" : "auto";
  };

  // ---- rods: only the beads the next number needs may travel ----
  const prevScene = p > 0 ? sceneFor(p - 1) : scene;
  const sameRig =
    prevScene.rods.length === scene.rods.length && prevScene.stage === scene.stage;
  let rods = rodsWithFrom(scene.rods, prevScene.rods, sameRig);
  // A STAGING RESET is not the lesson — snap to the target with no travel and no arrow, instead
  // of animating from whatever the previous phrase happened to show.
  if (scene.silentCut) rods = rods.map((r) => ({ ...r, from: r.value }));
  if (scene0.beadSteps) {
    const steps = scene0.beadSteps;
    rods = rods.map((r, i) => ({
      ...r,
      value: stepIdx >= 0 ? steps[stepIdx].values[i] ?? r.value : (prevScene.rods[i]?.value ?? r.value),
      from: stepIdx >= 1 ? steps[stepIdx - 1].values[i] ?? r.value : (prevScene.rods[i]?.value ?? r.value),
    }));
  }
  if (scene.sweepRods) {
    rods = applySweep(rods, scene.sweepRods, frame, phraseStart, phraseEnd);
  }
  let liveSettle = 1;
  if (scene.liveBeads) {
    const live = applyLiveBeads(rods, frame, phraseStart);
    rods = live.rods;
    liveSettle = live.settle;
  }
  if (scene.rodRamp) {
    const ramp = applyRodRamp(rods, scene.rodRamp, frame, phraseStart, phraseEnd);
    rods = ramp.rods;
    liveSettle = ramp.settle;
  }

  // The abacus springs in on the frame it is first named, and stays put after.
  const firstF = abacusFirstFrame ?? 0;
  const reveal =
    frame < firstF
      ? 1
      : interpolate(frame, [firstF, firstF + 12], [0.7, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const box = abacusBox(
    scene.rods.length,
    scale,
    width,
    noBob ? 0 : frame,
    FPS,
    rigBand?.(scene, L) ?? L.band,
    stageOffsetX(L, shift) + (stageOffset ? stageOffset(scene) : 0)
  );
  const { left, top, w: abacusW, h: abacusH } = box;

  /**
   * IS THE INSTRUMENT ACTUALLY DRAWN THIS FRAME?
   *
   * `closing` takes it off the stage for the outro, and every annotation that points AT it has to go
   * with it. The bead arrows did not: the close resets the rod to zero, that counts as a value
   * change, and so two arrows were drawn pointing down at rods that were not on screen — floating in
   * the middle of the practice card's beat.
   */
  const abacusOnStage = scene.stage === "abacus" && !scene.closing;

  /**
   * THE HAND FITS ITSELF TO THE ROOM UNDER ITS BEAD.
   *
   * Putting the digit on the right bead is not free: the fist hangs well below the fingertip, so a
   * hand aimed at a bead in the LOWEST slot runs into the caption band. E02's "one more" is exactly
   * that — going 3 -> 4, the only bead still parked is the bottom one, and there is no other bead to
   * point at.
   *
   * The bead is not negotiable and the caption is not negotiable, so the HAND gives way: shrink it
   * until its lowest point clears the caption pill. Its own height is what it has to trade, and a
   * smaller hand pointing at the right bead beats a full-size one pointing at empty space.
   *
   * Derivation: the fist's bottom sits at `dir*26 + 132` hand-units below the anchor, and the anchor
   * is `-DIGIT_TIP.dy` below the bead. So bottom = beadY + (dir*26 + 132 - tipDy) * s, and the
   * largest s that clears `limit` follows directly.
   */
  const handScaleFor = (h: NonNullable<Scene["hand"]>): number => {
    const base = scale * (twoHands ? 0.56 : 0.82);
    if (scene.noCaption) return base;
    const beadY = handAnchor(
      box,
      h.heaven,
      h.direction,
      rods[h.rod]?.from ?? 0,
      rods[h.rod]?.value ?? 0,
      h.digit,
      0
    ).y;
    const dir = h.direction === "up" ? -1 : 1;
    const drop = dir * 26 + 132 - DIGIT_TIP[h.digit].dy;
    const limit = L.band.captionTop + 26 - 8 - (h.dy ?? 0);
    return drop > 0 ? Math.min(base, (limit - beadY) / drop) : base;
  };

  // ---- where the card goes, and what the arrow points at ----
  // Rule: the card sits on the SAME SIDE as the bead being discussed, so the arrow is short
  // and unambiguous. A card pinned left while the subject was the rightmost rod meant the
  // pointer crossed the whole abacus.
  const targetRod = scene.targetRod ?? Math.floor(scene.rods.length / 2);
  const tRodX = rodX(box, targetRod);
  // The SIDE is decided from the phrase's own target scale with no bob — never from the live
  // box. `scale` ramps across a phrase boundary, and where the target rod sits near the
  // screen centre (E01's default middle rod lands at x=959 against a centre of 960) the ramp
  // walks it across the threshold and the card jumps from one side to the other while it is
  // on screen. A card must not move while the viewer is reading it.
  const sideBox = abacusBox(
    scene.rods.length,
    fitScale(L, scene.rods.length, scene.scale, room),
    width,
    0,
    FPS,
    rigBand?.(scene, L) ?? L.band,
    stageOffsetX(L, shift) + (stageOffset ? stageOffset(scene) : 0)
  );
  const panelRight = scene.panelSide
    ? scene.panelSide === "right"
    : rodX(sideBox, targetRod) > L.W / 2;

  const cardKeyAt = React.useCallback(
    (i: number) => (cardFor ? cardFor(i)?.key : undefined),
    [cardFor]
  );
  const slotOf = React.useMemo(
    () => runSlotMap(phrases.length, cardKeyAt, runSlots),
    [phrases.length, cardKeyAt, runSlots]
  );
  const run = cardFor
    ? runStartFor(p, cardKeyAt, (i) => (subjectFor ? subjectFor(i) : undefined))
    : null;
  const card = run ? cardFor!(run.start) : undefined;

  const panelW = scene.sumBreakdown
    ? 520 // the SumBreakdown card's own fixed width
    : card
    ? segsWidth(card.segs)
    : (() => {
        const s = scene.sideLabel?.text ?? "";
        const longest = Math.max(...s.split("\n").map((l) => l.length), 6);
        return Math.round(
          Math.min(500, Math.max(240, longest * TYPE.tooltip.size * 0.58 + 84))
        );
      })();
  const aboveRod = scene.panelPlace === "aboveRod";
  // PORTRAIT: there is no "beside". The abacus fills nearly the whole 1080 width, so a card
  // sits in its own band under the stage, centred, and the arrow points UP into the beads.
  // `aboveRod` collapses into the same place — its whole purpose was to escape a side slot.
  const inCardBand = L.portrait && L.cardBand !== null;
  const panelXRaw = aboveRod
    ? Math.max(40, Math.min(L.W - 40 - panelW, tRodX - panelW / 2))
    : panelRight
    ? L.W - 60 - panelW
    : 60;
  // A fixed 60 px margin assumes the card fits the gap beside the abacus. The app's own
  // tour cards cap at 560 px and the gap is 527, so those overhung the frame by 13 px —
  // twice, once in each episode. Slide the card out until it clears, and only as far as the
  // canvas edge allows.
  // Tight on purpose. E01's finger section runs the abacus at PUSH scale, leaving 560 px
  // each side, and the app's "Add upper · index finger · down" card is 552 — so the only way
  // to clear the frame at all is to sit close to the canvas edge. The alternatives were
  // shrinking the close-up (bead detail is the whole point of that section) or cutting the
  // app's own wording, and neither is worth 20 px of margin. E01 previously overlapped the
  // frame here by 52 px.
  const CLEAR = 4;
  const EDGE = 4;
  const panelX = inCardBand
    ? (L.W - panelW) / 2
    : !guardOverlap || aboveRod
    ? panelXRaw
    : panelRight
    ? Math.min(L.W - EDGE - panelW, Math.max(panelXRaw, left + abacusW + CLEAR))
    : Math.max(EDGE, Math.min(panelXRaw, left - CLEAR - panelW));
  // the bead-worth card is ~420 wide whatever the side label says, so size its box from the card and keep 28 px inside the frame
  const bwW = Math.max(panelW, 420);
  const bwLeft = inCardBand ? 0 : Math.min(panelX - (bwW - panelW) / 2, L.W - 28 - bwW);
  // the card's real height, so the arrow can start ON its edge instead of near it
  const cardH = cardHeight(
    card ? segsLines(card.segs) : (scene.sideLabel?.text ?? "").split("\n").length
  );
  const panelY = inCardBand
    ? L.cardBand!.top + Math.max(0, (L.cardBand!.height - cardH) / 2) + bob(frame, FPS, 4, 3.8)
    : aboveRod
    // high enough that the card clears the abacus and the arrow has room to be seen
    ? L.band.stageTop - 168 + bob(frame, FPS, 6, 3.8)
    : L.band.stageTop + (run ? slotOf[run.start] ?? 190 : 190) + bob(frame, FPS, 6, 3.8);
  // pop and arrow-draw progress measured from the RUN's first frame, so neither restarts
  const runStart = sec(phrases[run?.start ?? p].start, FPS);
  const runProgress = interpolate(frame, [runStart, runStart + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 0..1 through the phrase, for the two bands that SWEEP across a line naming two things
  const bandFrac = Math.max(
    0,
    Math.min(0.999, (frame - phraseStart) / Math.max(1, phraseEnd - phraseStart))
  );
  const pick = <T,>(seq: T[]) => seq[Math.min(seq.length - 1, Math.floor(bandFrac * seq.length))];
  const bandWhich = scene.bandSeq && scene.bandSeq.length ? pick(scene.bandSeq) : scene.band;
  const bandRect = bandWhich ? sectionBand(box, bandWhich) : null;
  // The band can also SWEEP: `rodBandSeq` steps it through several rods across the line, so a phrase
  // that says "one rod, then the other rod" shows one rod, then the other rod.
  const bandRod =
    scene.rodBandSeq && scene.rodBandSeq.length ? pick(scene.rodBandSeq) : scene.rodBand;
  const rodBand = bandRod !== undefined ? rodBandRect(box, bandRod) : null;
  const gbox = scene.boxRods ? groupBox(box, scene.boxRods) : null;

  const arrowTarget: Pt | null = (() => {
    // A whole-rod band. In the card band the arrow rises from below, and aiming at the band's
    // centre put the head on top of the beads it is pointing out — so it stops just LEFT of the
    // band instead. At 16:9 the approved behaviour is kept.
    if (rodBand) {
      return inCardBand
        ? { x: rodBand.x - 6, y: rodBand.y + rodBand.h * 0.5 }
        : { x: rodBand.x + rodBand.w / 2, y: rodBand.y + 14 };
    }
    // a whole-section band — aim at its near edge
    if (bandRect) {
      return panelRight
        ? { x: bandRect.x + bandRect.w - 10, y: bandRect.y + bandRect.h / 2 }
        : { x: bandRect.x + 10, y: bandRect.y + bandRect.h / 2 };
    }
    // a card sitting over its rod points straight down at that rod's top bead
    if (aboveRod) return { x: tRodX, y: box.innerTop + BEAD_H * 0.4 * scale };
    // a boxed group of rods — the near edge at 16:9, the left edge from the card band so the
    // head does not land on the beads
    if (gbox) {
      if (inCardBand) return { x: gbox.x - 6, y: gbox.y + gbox.h * 0.5 };
      return panelRight
        ? { x: gbox.x + gbox.w + 4, y: gbox.y + gbox.h * 0.5 }
        : { x: gbox.x - 4, y: gbox.y + gbox.h * 0.5 };
    }
    const val = scene.rods[targetRod]?.value ?? 0;
    switch (scene.highlight) {
      case "frame":
        return { x: panelRight ? left + abacusW - 12 : left + 12, y: top + abacusH * 0.8 };
      case "beam":
        return { x: tRodX, y: beamY(box) };
      case "rods":
        return { x: tRodX, y: box.innerTop + (HEAVEN_H - BEAD_H * 0.3) * scale };
      case "top":
        // the heaven bead's actual position: down at the beam when the rod reads 5+
        return { x: tRodX, y: upperBeadY(box, val >= 5) };
      case "bottom":
        // the topmost earth bead, up against the beam when any are raised
        return { x: tRodX, y: lowerBeadY(box, val % 5 > 0 ? 0.5 : 1.5) };
      default:
        return null;
    }
  })();

  // stage-space position of the ones rod, for the hand
  const onesCx = rodX(box, 0);

  const ctx: StageCtx = {
    frame,
    fps: FPS,
    p,
    box,
    beatProgress,
    settle,
    phraseStart,
    tRodX,
    onesCx,
    panel: { x: panelX, y: panelY, w: panelW, h: cardH },
    layout: L,
  };

  // ---- everything that carries content, and must not be covered ----
  // The abacus is listed separately: bands, arrows and the hand legitimately sit over it,
  // but a CARD never may.
  // The digit chip is TEXT: unlike the hand it may not leave the frame. How far its
  // guard box would poke past the right edge at this line's scale (0 when it fits).
  /**
   * Horizontal nudge for the digit chip, in FRAME units. Two jobs, and they pull opposite ways.
   *
   * OUT: a hand working a rod that is not the rightmost leaves its chip sitting on the beads of
   * every rod to its right — E06 works the TENS rod, and the "thumb" label landed squarely on the
   * ones rod's beads. Pushing it clear of the instrument is the only placement that reads.
   *
   * BACK IN: the chip is text and must stay on the frame. Whatever the push-out asks for, the
   * clamp against the right edge wins.
   */
  const chipOverhang = (hx: number, direction: "up" | "down", rod = 0) => {
    const d = direction === "up" ? -1 : 1;
    const cx = (d > 0 ? 214 : 120) * scale;
    // clear the rods to the RIGHT of the one being worked, plus half a rod of air
    const out = rod > 0 && !NEAT.on ? -(rod + 0.5) * ROD_PITCH * scale : 0;
    const back = Math.max(0, hx + (NEAT.on ? 236 * scale : cx) - out + CHIP_HALF() * scale - (L.W - 16));
    return out + back;
  };

  const guardBoxes: GuardBox[] = (() => {
    if (!guardOverlap) return [];
    const out: GuardBox[] = [];
    // The badge and the credit are content: they were placed at absolute coordinates tuned to
    // 1920, and in the 4:5 cut the badge landed off the frame entirely while the credit sat
    // under the headline pill. Registering them is what makes that impossible rather than
    // something to notice later.
    out.push(
      L.portrait
        ? { label: "badge", r: { x: L.W - 26 - 238, y: L.H - 4 - 69, w: 238, h: 69 } }
        : { label: "badge", r: { x: L.W - 320, y: 30, w: 290, h: 84 } }
    );
    out.push({
      label: "credit",
      r: {
        x: L.portrait ? 26 : 44,
        y: L.H - (L.portrait ? 12 : 26) - 40,
        w: 250,
        h: 40,
      },
    });
    if (scene.headline) {
      // the pill is centred and sized from its text; a generous box is the safe direction
      const w = Math.min(L.W - 60, scene.headline.length * 34 + 160);
      out.push({ label: "headline", r: { x: (L.W - w) / 2, y: 30, w, h: 96 } });
    }
    if (scene.counter) {
      const w = scene.counter.length * 34 + 90;
      out.push({
        label: "counter",
        r: { x: (L.W - w) / 2, y: scene.headline ? 128 : 52, w, h: 72 },
      });
    }
    if (card) out.push({ label: "card", r: { x: panelX, y: panelY, w: panelW, h: cardH } });
    if (scene.centreNote) {
      const w = Math.max(200, scene.centreNote.length * 19 + 70);
      out.push({
        label: "centreNote",
        r: {
          x: Math.max(10, Math.min(L.W - 470, tRodX - 230)) + (460 - w) / 2,
          y: L.portrait ? top - 74 : top + abacusH + 18,
          w,
          h: 62,
        },
      });
    }
    if (scene.sideLabel && !card) {
      const above = !aboveRod && (scene.labelPos ?? "side") === "above";
      if (above) {
        // it renders centred in the headline band, not at the side slot — checking the side
        // slot would have been a check of the wrong rectangle
        const t = scene.sideLabel.text;
        const big = /\d/.test(t) && t.replace(/\s/g, "").length <= 7;
        const size = big ? 104 : 46;
        const w = Math.max(160, t.length * size * 0.6 + 80);
        out.push({ label: "label", r: { x: (L.W - w) / 2, y: 24, w, h: size * 1.35 + 40 } });
      } else {
        out.push({ label: "label", r: { x: panelX, y: panelY, w: panelW, h: cardH } });
      }
    }
    if (scene.sumBreakdown) {
      out.push({
        label: "sum",
        r: inCardBand
          ? { x: (L.W - 520) / 2, y: L.cardBand!.top + 6, w: 520, h: 210 }
          : { x: panelX, y: L.band.stageTop + 20, w: 520, h: 210 },
      });
    }
    if (scene.beadWorth && !card) {
      out.push({
        label: "beadWorth",
        r: inCardBand
          ? { x: (L.W - 420) / 2, y: L.cardBand!.top + 30, w: 420, h: 150 }
          : { x: bwLeft, y: L.band.stageTop + 150, w: bwW, h: 150 },
      });
    }
    for (const h of [scene.hand, scene.hand2].filter(Boolean) as NonNullable<Scene["hand"]>[]) {
      // FingerHand reaches in from the right of its rod, with its digit chip above it
      const hx = rodX(box, h.rod);
      const chipOver = chipOverhang(hx, h.direction, h.rod);
      const handS = handScaleFor(h);
      const { y } = handAnchor(
        box,
        h.heaven,
        h.direction,
        rods[h.rod]?.from ?? 0,
        rods[h.rod]?.value ?? 0,
        h.digit,
        handS
      );
      const side = chipSideFor(h);
      // TWO boxes, read off FingerHand's own transforms, because one rect around both is
      // wrong enough to matter: it reported the hand sitting in the badge's corner on a line
      // where only the far-left chip was that high. A guard box larger than its artwork is a
      // guard that fails on frames that are fine.
      const dir: 1 | -1 = h.direction === "up" ? -1 : 1;
      // fist: translate(120, dir*26), path x 12..244, y -96..132 — all in HAND-local units, so they
      // scale by the hand's own scale. This used to use the abacus scale and so described a box 22%
      // larger than the artwork; a guard box bigger than the thing it guards fails frames that are
      // fine, and it would have hidden the whole point of shrinking the hands.
      out.push({
        label: h === scene.hand ? "hand" : "hand2",
        r: {
          x: hx + 132 * handS + (h.dx ?? 0),
          y: y + (dir * 26 - 96) * handS + (h.dy ?? 0),
          w: 232 * handS,
          h: 228 * handS,
        },
        mayTouchAbacus: true,
        mayExitFrame: true,
      });
      // digit chip: translate(dir>0?214:120, chipDy(dir, side)), rect 216x64 — skipped entirely
      // (no guard box either) when this hand's chip is hidden
      if (!h.noChip) {
        const chipCx = chipDx(dir, side) * handS - chipOver;
        const chipCy = chipDy(dir, side) * handS;
        out.push({
          label: h === scene.hand ? "handChip" : "handChip2",
          r: {
            x: hx + chipCx - CHIP_HALF() * handS + (h.dx ?? 0),
            y: y + chipCy - 32 * handS + (h.dy ?? 0),
            w: 2 * CHIP_HALF() * handS,
            h: 64 * handS,
          },
          mayTouchAbacus: true,
        });
      }
    }
    // THE PLACE-VALUE CHIPS. `Abacus` draws them inside its own SVG, below and above the frame, so
    // they extend past `box` — and nothing outside `Abacus` knew they were there. E04 shipped a frame
    // with "1 · 10 · 100" half-hidden behind the caption pill because of it.
    const chipRods = rods
      .map((r, i) => (r.chipLower || r.chipUpper ? i : -1))
      .filter((i) => i >= 0);
    for (const i of chipRods) {
      const cx = rodX(box, i);
      if (rods[i].chipLower) {
        out.push({
          label: `chip${i}`,
          r: { x: cx - (ROD_PITCH / 2 - 5) * scale, y: top + abacusH + 12 * scale, w: (ROD_PITCH - 10) * scale, h: (placeCard ? (rods[i].placeName ? (L.portrait ? 76 : 88) : (L.portrait ? 40 : 46)) : 46) * scale },
        });
      }
      if (rods[i].chipUpper) {
        out.push({
          label: `chipUp${i}`,
          r: { x: cx - (ROD_PITCH / 2 - 5) * scale, y: top - (placeCard ? 62 : 58 + 46) * scale, w: (ROD_PITCH - 10) * scale, h: (placeCard ? 52 : 46) * scale },
        });
      }
    }

    // THE CAPTION BAND. It has never been a guard box, which is exactly why the chips could slide
    // underneath it unnoticed: the check can only see what it is told about, and the caption is the
    // one element on screen that every episode has on nearly every frame.
    if (!scene.noCaption) {
      // THE PILL, not the band. The caption band is a reserved strip; the thing actually drawn in it
      // is a rounded pill inset from the top and sides. Guarding the whole band reported E01's
      // place-value chip as an overlap on phrase 29 — a 9 px intrusion into empty band space that has
      // shipped, correctly, since E01 was made. A guard box larger than its artwork fails frames that
      // are fine, which is the same lesson the hand's two boxes taught.
      const capPad = 26;
      out.push({
        label: "caption",
        r: {
          x: L.edge,
          y: L.band.captionTop + capPad,
          w: L.W - L.edge * 2,
          h: L.band.captionBottom - L.band.captionTop - capPad,
        },
      });
    }

    return [...out, ...(boxesFor ? boxesFor(scene, ctx) : [])];
  })();

  if (guardOverlap) {
    const abacusRect: Rect = { x: left, y: top, w: abacusW, h: abacusH };
    // Nothing may run off the canvas. The 4:5 cut clipped the pushing hand at the right edge
    // and no overlap check could see it — an element half outside the frame overlaps nothing.
    for (const g of guardBoxes) {
      if (!g.mayExitFrame && (g.r.x < -12 || g.r.x + g.r.w > L.W + 12)) {
        throw new Error(
          `"${g.label}" runs off the frame on phrase ${p} — ` +
            `x ${g.r.x.toFixed(0)}..${(g.r.x + g.r.w).toFixed(0)} in a ${L.W}px frame`
        );
      }
    }
    // THE ABACUS IS ONLY IN THE WAY WHEN IT IS ON SCREEN. `closing` takes it off the stage for the
    // outro beats, but this rectangle was computed either way — so a closing card was being failed
    // for overlapping an instrument that is not drawn on that frame. The check can only ask about
    // what the frame actually contains.
    for (let i = 0; abacusOnStage && i < guardBoxes.length; i++) {
      const a = guardBoxes[i];
      if (!a.mayTouchAbacus && intersects(a.r, abacusRect, -6)) {
        throw new Error(
          `"${a.label}" overlaps the abacus on phrase ${p} — ` +
            `[${a.r.x.toFixed(0)},${a.r.y.toFixed(0)} ${a.r.w.toFixed(0)}x${a.r.h.toFixed(0)}] ` +
            `vs [${left.toFixed(0)},${top.toFixed(0)} ${abacusW.toFixed(0)}x${abacusH.toFixed(0)}]`
        );
      }
      for (let j = i + 1; j < guardBoxes.length; j++) {
        const b = guardBoxes[j];
        const ownPill = NEAT.on && ((a.label === "hand" && b.label === "handChip") || (a.label === "hand2" && b.label === "handChip2") || (a.label === "handChip" && b.label === "hand") || (a.label === "handChip2" && b.label === "hand2"));
        if (!ownPill && intersects(a.r, b.r, -6)) {
          throw new Error(
            `"${a.label}" and "${b.label}" overlap on phrase ${p} — ` +
              `[${a.r.x.toFixed(0)},${a.r.y.toFixed(0)} ${a.r.w.toFixed(0)}x${a.r.h.toFixed(0)}] ` +
              `vs [${b.r.x.toFixed(0)},${b.r.y.toFixed(0)} ${b.r.w.toFixed(0)}x${b.r.h.toFixed(0)}]`
          );
        }
      }
    }
  }

  const dashRamp = (from: number, to: number) =>
    interpolate(runProgress, [from, to], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <Skin3dContext.Provider value={Boolean(uiSkin3d)}>
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <div style={{ position: "absolute", inset: 0, filter: scene.worldCalm && !renderWorld ? `saturate(${1 - 0.55 * scene.worldCalm})` : undefined }}>
        {renderWorld ? renderWorld(scene, { frame, p, phraseStart, layout: L }) : <World kind={scene.world} />}
      </div>
      {/* a rendered 3D world keeps its own colour: the flat worlds' calming haze only greyed it */}
      {scene.worldCalm && !renderWorld ? (
        <AbsoluteFill style={{ background: scene.worldCalmTint ?? "rgba(10,70,90,0.5)", opacity: scene.worldCalm * 0.55 }} />
      ) : null}
      {scene.worldWash !== undefined && (
        <AbsoluteFill style={{ background: `rgba(255,255,255,${scene.worldWash})` }} />
      )}
      <BrandBadge portrait={L.portrait} dark={brandDark} />
      <PoweredBy portrait={L.portrait} dark={brandDark} />

      {/* HEADLINE band — a pill, so it reads on both bright and dark worlds */}
      {scene.headline && (
        <div
          style={{
            position: "absolute",
            top: 30,
            width: L.W,
            textAlign: "center",
            transform: `scale(${pulse(frame, FPS, 0.012, 3)})`,
          }}
        >
          {uiSkin3d ? (
            <div style={{ display: "inline-block", ...boardStyle(20), padding: "0 30px", maxWidth: L.portrait ? 640 : 1500, fontFamily: KID_FONT, fontWeight: 700, fontSize: L.portrait ? 40 : 58, color: "#4A2408", whiteSpace: "pre-line" }}>{scene.headline}</div>
          ) : (
          <HeadlinePill
            text={scene.headline}
            fill={world.pill}
            ink={world.pill === "#FFFFFF" ? world.ink : "#FFFFFF"}
            // Portrait: smaller pill (user call) that also clears the badge, now in the
            // top-right corner in both cuts — a centred 640px pill ends at x=860, the
            // scaled badge starts at ~880.
            size={
              L.portrait
                ? scene.headline.includes("\n")
                  ? 40
                  : 44
                : scene.headline.includes("\n")
                  ? 54
                  : 62
            }
            maxWidth={L.portrait ? 640 : 1500}
          />
          )}
        </div>
      )}

      {/* Centred, not top-right: at top-right it sat underneath the brand badge. */}
      {/* Below the pill when there is one. Both sat at ~30-52 and rendered as one card
          nested inside another; the headline band (0-200) has room for both stacked. */}
      {scene.counter && (
        <div
          style={{
            position: "absolute",
            top: scene.headline ? 128 : 52,
            left: 0,
            width: L.W,
            textAlign: "center",
          }}
        >
          <Chip label={scene.counter} color={world.accent} size={54} />
        </div>
      )}

      {/* STAGE */}
      {/* behind the abacus, and nothing else is */}
      {renderBehind?.(scene, ctx)}

      {scene.stage === "abacus" && !scene.closing && (
        <div
          style={{
            position: "absolute",
            left,
            top,
            // spring in on the reveal frame, then a small bounce on every new line
            transform: `scale(${reveal * linePop})`,
            transformOrigin: "center",
          }}
        >
          <Abacus
            depth3d={abacus3d}
            skin={abacusSkin}
            rods={rods}
            settle={scene.liveBeads || scene.rodRamp ? liveSettle : settle}
            highlight={scene.highlight}
            scale={scale}
            palette={palette}
            colorOnArrival={colorOnArrival}
            count={scene.count ?? null}
            countFrom={scene.countFrom}
            countRod={scene.countRod}
            countLimit={
              scene.countOnNumbers ? spokenCount(phrases[p], frame, FPS) : undefined
            }
            placeLabelHalo={placeLabelHalo?.(scene, L)}
            chipInk={chipInk}
            labelInk={labelInk}
            countInk={countInk}
            placeCard={placeCard}
            placeCompact={placeCard && L.portrait}
          />
        </div>
      )}

      {scene.stage !== "abacus" && renderProp && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: L.band.stageTop,
            width: L.W,
            height: L.band.stageBottom - L.band.stageTop,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            // Props are drawn at absolute sizes designed for a 1920 frame — E01's history
            // timeline is ~1400 px wide — so in portrait they are fitted rather than clipped.
            transform: L.propScale === 1 ? undefined : `scale(${L.propScale})`,
          }}
        >
          {/* flexShrink 0: flexbox SHRANK the 1460px prop to the 1080 container, so its inner
              drawing overflowed to the right from the left edge and propScale (which scales
              about the container centre) left it exactly half off-frame — the E01 timeline's
              calculator was cut at the right edge. Unshrunk, the child centres symmetrically
              and the scale pulls the whole prop inside the frame. */}
          <div style={{ flexShrink: 0 }}>{renderProp(scene.stage, scene, ctx)}</div>
        </div>
      )}

      {/* names the target rod, directly under it */}
      {/* Under the abacus at 16:9. ABOVE it in portrait, where the teaching card sits in the
          band below and its arrow travels up through exactly that space. */}
      {scene.centreNote && (
        <div
          style={{
            position: "absolute",
            left: Math.max(10, Math.min(L.W - 470, tRodX - 230)),
            top: L.portrait ? top - 74 : top + abacusH + 18,
            width: 460,
            textAlign: "center",
          }}
        >
          <Chip label={scene.centreNote} color={PLACE_COLORS[0]} size={34} />
        </div>
      )}

      {renderUnder?.(scene, ctx)}

      {/* which bead is about to move, and which way. Skipped when a hand is on screen: the
          hand draws its own arrow, and two would compete. */}
      {beadArrows && abacusOnStage && (
        <svg
          width={L.W}
          height={L.H}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          {/* Every rod whose value changed gets arrows, not just `targetRod`. Same blind spot as the
              hand: with one live rod the two were the same thing. E04's p48 sets three rods in one
              sentence, and each of them has to show which beads are about to move. */}
          {rods.map((r, i) =>
            (r.from ?? r.value) === r.value ? null : (
              <BeadArrow
                key={`ba${i}`}
                box={box}
                rod={i}
                from={r.from ?? 0}
                to={r.value}
                settle={settle}
              />
            )
          )}
        </svg>
      )}

      {/* The hand, over the rod it is actually touching. It used to be pinned to `onesCx`, which was
          invisibly correct for three episodes because nothing but the ones rod ever moved — and
          wrong the moment E04 pushed a bead on the tens rod: the finger stayed on the ones rod while
          a bead rose two columns away. `handAnchor` already took the hand's own rod for its y and
          its travel; only x was hard-coded. */}
      {/* One renderer, both hands. A line that moves the heaven bead AND the earth beads is one
          instruction with two techniques in it, so it needs two fingers on screen at once. */}
      {([scene.hand, scene.hand2].filter(Boolean) as NonNullable<Scene["hand"]>[]).map((h, k) => (
        <React.Fragment key={k}>
        {h && (
          <svg
            width={L.W}
            height={L.H}
            style={{ position: "absolute", inset: 0, overflow: "visible" }}
          >
            {(() => {
              const handS = handScaleFor(h);
              const { y, len } = handAnchor(
                box,
                h.heaven,
                h.direction,
                rods[h.rod]?.from ?? 0,
                rods[h.rod]?.value ?? 0,
                h.digit,
                handS
              );
              return (
                <FingerHand
                  digit={h.digit}
                  direction={h.direction}
                  scale={handS}
                  chipSide={chipSideFor(h)}
                  x={rodX(box, h.rod) + (h.dx ?? 0)}
                  y={y + (h.dy ?? 0)}
                  len={len}
                  neat={neatHands}
                  chipShiftX={-chipOverhang(rodX(box, h.rod), h.direction, h.rod) / handS}
                  // With `beadArrows` on, every arrow in the frame comes from BeadArrow — including
                  // the one on the bead this hand is touching. Otherwise the hand drew one arrow and
                  // the other moving beads got none.
                  showArrow={!beadArrows}
                  showChip={!h.noChip}
                />
              );
            })()}
          </svg>
        )}
        </React.Fragment>
      ))}

      {/* the whole-rod band */}
      {rodBand && abacusOnStage && (
        <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0 }}>
          <rect
            x={rodBand.x}
            y={rodBand.y}
            width={rodBand.w}
            height={rodBand.h}
            rx={18}
            fill={PLACE_COLORS[0]}
            opacity={0.15 * dashRamp(0, 0.25)}
          />
          <rect
            x={rodBand.x}
            y={rodBand.y}
            width={rodBand.w}
            height={rodBand.h}
            rx={18}
            fill="none"
            stroke={PLACE_COLORS[0]}
            strokeWidth={7}
            strokeDasharray="22 14"
            strokeDashoffset={-(frame % 36)}
            opacity={dashRamp(0, 0.25)}
          />
        </svg>
      )}

      {/* the whole-section band */}
      {bandRect && abacusOnStage && (
        <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0 }}>
          <rect x={bandRect.x} y={bandRect.y} width={bandRect.w} height={bandRect.h} rx={16}
            fill={world.accent} opacity={0.18 * dashRamp(0, 0.25)}
          />
          <rect x={bandRect.x} y={bandRect.y} width={bandRect.w} height={bandRect.h} rx={16}
            fill="none" stroke={world.accent} strokeWidth={7} strokeDasharray="24 15"
            strokeDashoffset={-(frame % 39)} opacity={dashRamp(0, 0.25)}
          />
        </svg>
      )}

      {/* the group box for the capacity lines */}
      {gbox && abacusOnStage && (
        <svg
          width={L.W}
          height={L.H}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <rect
            x={gbox.x}
            y={gbox.y}
            width={gbox.w}
            height={gbox.h}
            rx={22}
            fill="none"
            stroke={world.accent}
            strokeWidth={8}
            strokeDasharray="26 16"
            strokeDashoffset={-(frame % 42)}
            opacity={interpolate(beatProgress, [0, 0.2], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />
        </svg>
      )}

      {(scene.highlight || gbox || aboveRod || bandRect || rodBand) &&
        (scene.sideLabel || scene.beadWorth || card) &&
        (() => {
          const to = arrowTarget;
          if (!to) return null;
          // ALWAYS the centre of the card's top or bottom edge — top when the target is
          // above the card, bottom when below. The origin sits exactly ON that edge so the
          // stroke is flush; offsetting it outward left a visible gap, and there is no dot
          // to bridge it.
          const cardCx = panelX + panelW / 2;
          const cardCy = panelY + cardH / 2;
          const exitTop = to.y < cardCy;
          const from: Pt = { x: cardCx, y: exitTop ? panelY : panelY + cardH };
          const cardBox: Rect = { x: panelX, y: panelY, w: panelW, h: cardH };
          // Guard rather than eyeball: the arrow's origin must lie inside the card it comes
          // out of. Every positioning bug this series shipped was an origin computed from
          // one coordinate system while the card used another, and every one was found by a
          // human watching the video. This fails the render instead.
          const SLACK = 12;
          if (
            from.x < panelX - SLACK ||
            from.x > panelX + panelW + SLACK ||
            from.y < panelY - SLACK ||
            from.y > panelY + cardH + SLACK
          ) {
            throw new Error(
              `arrow origin (${from.x.toFixed(0)},${from.y.toFixed(0)}) is outside its card ` +
                `[${panelX.toFixed(0)},${panelY.toFixed(0)} ${panelW}x${cardH}] on line ${p}`
            );
          }
          // Bow AWAY from the card. PartArrow offsets the control point along (-dy, dx)/len,
          // so its y-component is dx/len; matching the bow's sign to dx pushes the arc out
          // of a bottom exit, and flipping it does the same upward for a top exit. Signing
          // it any other way curves the arc back across the card.
          const dir = (exitTop ? -1 : 1) * Math.sign(to.x - from.x || 1);
          // In the card band the card is centred under the abacus, so a bow scaled to the
          // card's width would swing right off the frame; the chord is near-vertical and
          // already clears the card.
          // A target roughly LEVEL with the card gives a nearly horizontal chord, so a
          // modest bow arcs out and straight back through the card — visible as an arrow
          // that appears cut off behind it. The swing has to clear the card's own half
          // width, so scale the bow to the card rather than using one constant.
          const base = aboveRod ? 70 : 120;
          // Separate flag from guardOverlap on purpose: E01 wants the overlap CHECK but not
          // this geometry change, which altered 18 of its 79 approved frames.
          const level = arrowClearance && !inCardBand && Math.abs(to.y - cardCy) < cardH;
          const naturalBow = dir * (level ? Math.max(base, panelW * 0.55 + 60) : base);

          // The path must not pass through the card it comes out of, or through anything
          // else on screen. Checked here rather than by eye: this is the failure the user
          // found at "four is as high as the lower beads can go".
          const clears = (b: number) => {
            for (const pt of samplePath(from, to, b).slice(3, -1)) {
              if (contains(cardBox, pt, -10)) return false;
              for (const g of guardBoxes) {
                if (g.label !== "card" && contains(g.r, pt, -6)) return false;
              }
            }
            return true;
          };

          // WIDEN THE ARC UNTIL IT IS CLEAR, rather than failing and waiting to be hand-tuned.
          //
          // The bow used to be one of two constants, so an arrow that had something in its way had
          // no way out: the guard threw and the frame had to be fixed by moving the card. In the 4:5
          // cut the card sits BELOW the abacus, so every arrow it sends up crosses the place-chip row
          // on its way in — that is geometry, not a bad card placement, and no amount of moving the
          // card avoids a row that spans the middle of the frame.
          //
          // So: keep the natural bow when it works, and only when it does not, search outward for the
          // SMALLEST arc that clears everything, trying the natural side first at each magnitude. A
          // frame that already passes is bit-for-bit unchanged — which is the whole reason this is a
          // search and not a bigger constant. `arrowClearance` exists because one such constant
          // altered 18 of E01's 79 approved frames.
          let bow = naturalBow;
          if (guardOverlap && !clears(bow)) {
            const side = Math.sign(naturalBow) || 1;
            const mag = Math.abs(naturalBow) || base;
            const tries: number[] = [];
            for (let k = 1; k <= 10; k++) {
              tries.push(side * (mag + k * 60), -side * (mag + k * 60));
            }
            const found = tries.find(clears);
            if (found === undefined) {
              throw new Error(
                `no arrow arc clears the frame on phrase ${p} (card ${panelW}x${cardH}, ` +
                  `from ${from.x.toFixed(0)},${from.y.toFixed(0)} to ${to.x.toFixed(0)},` +
                  `${to.y.toFixed(0)}) — move the card or the prop`
              );
            }
            bow = found;
          }

          return (
            <svg
              width={L.W}
              height={L.H}
              style={{ position: "absolute", inset: 0, overflow: "visible" }}
            >
              <PartArrow
                from={from}
                to={to}
                progress={runProgress}
                color={world.accent}
                bow={bow}
                frame={frame - phraseStart}
                fps={FPS}
              />
            </svg>
          );
        })()}

      {/* the teaching card for this line, when there is one */}
      {card && (
        <div style={{ position: "absolute", left: panelX, top: panelY, width: panelW }}>
          <SegPanel
            segs={card.segs}
            color={card.color}
            progress={runProgress}
            width={panelW}
          />
        </div>
      )}

      {scene.sumBreakdown && (
        <div
          style={{
            position: "absolute",
            left: inCardBand ? (L.W - 520) / 2 : panelX,
            top: inCardBand
              ? L.cardBand!.top + 6
              : L.band.stageTop + 20 + bob(frame, FPS, 6, 3.8),
            width: 520,
            textAlign: "center",
          }}
        >
          <SumBreakdown
            upper={scene.sumBreakdown.upper}
            lower={scene.sumBreakdown.lower}
            progress={beatProgress}
          />
        </div>
      )}

      {scene.beadWorth && !card && (
        <div
          style={{
            position: "absolute",
            left: bwLeft,
            top: inCardBand
              ? L.cardBand!.top + 30
              : L.band.stageTop + 150 + bob(frame, FPS, 7, 3.6),
            width: inCardBand ? L.W : bwW,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <BeadWorth
            which={scene.beadWorth.which}
            worth={scene.beadWorth.worth}
            progress={beatProgress}
          />
        </div>
      )}

      {scene.sideLabel && !card && (
        <StageLabel
          text={scene.sideLabel.text}
          color={scene.sideLabel.color}
          frame={frame}
          layout={L}
          inBand={inCardBand}
          limit={left}
          pos={aboveRod ? "aboveRod" : scene.labelPos ?? "side"}
          x={panelX}
          y={panelY}
          w={panelW}
        />
      )}

      {renderOver?.(scene, ctx)}

      {/* Celebration sits above the episode's own props but UNDER the caption, so a reward can
          never obscure the words it is rewarding. It throws from the abacus's centre. */}
      {scene.celebrate && (
        <Celebrate
          kind={scene.celebrate}
          progress={
            scene.celebrateFrom === undefined
              ? beatProgress
              : (frame - scene.celebrateFrom) / CELEBRATE_FRAMES
          }
          frame={frame}
          fps={FPS}
          W={L.W}
          H={L.H}
          cx={box.left + box.w / 2}
          cy={box.top + box.h / 2}
          rx={box.w / 2}
          ry={box.h / 2}
        />
      )}

      {!scene.noCaption && (
        <Caption
          track={track}
          frame={frame}
          ink={world.ink}
          accent={world.accent}
          layout={L}
          comingColors={captionComing}
          skin3d={uiSkin3d}
        />
      )}

      {/* SFX on every real event: a bead click where beads actually move, the app's chime
          on a reveal, its clap on praise. Kept quiet so nothing competes with narration —
          E01's first pass pushed the mix to 0.0 dB, i.e. clipping. */}
      {sfx.map((c, i) => (
        <Sequence key={i} from={c.frame} durationInFrames={c.len}>
          <Audio src={staticFile(`audio/sfx/${c.file}`)} volume={c.vol} />
        </Sequence>
      ))}

      {/* the soft bed: loops end to end, fades in at the start and out at the end of the video */}
      {music &&
        Array.from({ length: Math.ceil(videoDuration / music.loopFrames) }, (_, i) => (
          <Sequence key={`music${i}`} from={i * music.loopFrames} durationInFrames={music.loopFrames}>
            <Audio
              src={staticFile(music.file)}
              volume={(f) => {
                const abs = i * music.loopFrames + f;
                const fi = Math.min(1, abs / (music.fadeInFrames ?? 60));
                const fo = Math.min(1, Math.max(0, (videoDuration - abs) / (music.fadeOutFrames ?? 90)));
                return music.vol * fi * fo;
              }}
            />
          </Sequence>
        ))}

      {/* A wrong path here renders SILENT with no error — check every rename. */}
      <Audio src={staticFile(narration)} />
    </AbsoluteFill>
    </Skin3dContext.Provider>
  );
};
