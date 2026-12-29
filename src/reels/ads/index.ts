// The paid-ad videos (9:16, 18 s, silent until the owner's voice-over).
// Render one: npx remotion render ad-3-make-seven out/shorts/NNNN_ad_make_seven.mp4
import type React from "react";
import type { ReelEntry } from "../index";
import { AD_FRAMES, AD_H, AD_W } from "./AdKit";
import { AD1_FRAMES, Ad1ScreenTime } from "./ad1_screen_time";
import { AD2_FRAMES, Ad2ClassCost } from "./ad2_class_cost";
import { AD3_FRAMES, Ad3MakeSeven } from "./ad3_make_seven";
import { AD4_FRAMES, Ad4MentalMath } from "./ad4_mental_math";
import { Ad5MathGames } from "./ad5_math_games";
import { Ad6FreeTrial } from "./ad6_free_trial";
import { REAL_FRAMES } from "./RealKit";
import { Ad7Challenge } from "./ad7_challenge";
import { Img1Challenge, Img2Certificate, Img3Fees, Img4ScreenTime, Img5Parents, Sq1Challenge, Sq1ChallengeV3, Sq1ChallengeV4, Sq2Certificate, Sq3Features, Sq3LearnPractice, Sq3Steps, Sq4Tiles, Sq4Real, Sq4Tiles2, Sq4Drawn, Sq5Report, Sq5Report2, Sq1Deep, Sq1Sky, Sq1Studio } from "./images";

const ad = (id: string, component: React.FC, frames = AD_FRAMES): ReelEntry => ({ id, component, durationInFrames: frames, width: AD_W, height: AD_H });

export const AD_REELS: ReelEntry[] = [
  ad("ad-1-screen-time", Ad1ScreenTime, AD1_FRAMES),
  ad("ad-2-class-cost", Ad2ClassCost, AD2_FRAMES),
  ad("ad-3-make-seven", Ad3MakeSeven, AD3_FRAMES),
  ad("ad-4-mental-math", Ad4MentalMath, AD4_FRAMES),
  ad("ad-5-math-games", Ad5MathGames),
  ad("ad-6-free-trial", Ad6FreeTrial),
  // the real-app ads (2026-12-18): portrait, real screen recordings, no trial, "Yearly plan 60% OFF"
  ad("ad-7-challenge", Ad7Challenge, REAL_FRAMES),
  // image ads (2026-12-18, owner: images instead of videos): one frame each, render with `remotion still`
  ad("img-1-challenge", Img1Challenge, 1),
  ad("img-2-certificate", Img2Certificate, 1),
  ad("img-3-fees", Img3Fees, 1),
  ad("img-4-screentime", Img4ScreenTime, 1),
  ad("img-5-parents", Img5Parents, 1),
  // square Feed versions (1080 x 1080)
  { id: "sq-1-challenge", component: Sq1Challenge, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-1-studio", component: Sq1Studio, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-1-deep", component: Sq1Deep, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-1-sky", component: Sq1Sky, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-1-v3", component: Sq1ChallengeV3, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-1-v4", component: Sq1ChallengeV4, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-2-certificate", component: Sq2Certificate, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-3-features", component: Sq3Features, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-3-learn-practice", component: Sq3LearnPractice, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-3-steps", component: Sq3Steps, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-4-tiles", component: Sq4Tiles, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-4-real", component: Sq4Real, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-4-tiles2", component: Sq4Tiles2, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-4-drawn", component: Sq4Drawn, durationInFrames: 1, width: 1080, height: 1080 },
  { id: "sq-5-report", component: Sq5Report2, durationInFrames: 1, width: 1080, height: 1080 },
];
