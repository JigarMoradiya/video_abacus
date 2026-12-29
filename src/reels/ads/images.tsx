// IMAGE ADS (2026-12-18): owner chose still images over videos ("we make multiple images for ads"). Portrait 1080 x 1920,
// the premium look (bright gradient, real app screenshots on a 3D phone, heavy text with yellow markers, the app's bear).
// Every image ends with the same brand band: Abacus Kids, Level 1 is free, Yearly plan 60% OFF (no price, no trial).
// Render all: npx remotion still img-1-challenge out/ads_images/1_challenge.png  (etc.)
// Landing links: abacus.vedaavi.com/go/?ad=<challenge|certificate|fees|screentime|parents>
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
import { MenuTile, type TileKind } from "./MenuTiles";

import { Bear, BigText, BrandBand, HEAVY, KID_FONT as KID, PhoneStill, PremiumBg, THEMES, type Theme } from "./PremiumKit";

const BAND_Y = 1440;

const Frame: React.FC<{ theme: Theme; children: React.ReactNode }> = ({ theme, children }) => (
  <AbsoluteFill>
    <PremiumBg frame={40} theme={theme} />
    {children}
    <BrandBand y={BAND_Y} theme={theme} />
  </AbsoluteFill>
);

const Sticker: React.FC<{ x: number; y: number; text: string; bg?: string; ink?: string; rot?: number; size?: number }> = ({ x, y, text, bg = "#FFFFFF", ink = "#2A0A55", rot = -4, size = 46 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, background: bg, color: ink, borderRadius: 999, padding: "16px 34px",
    fontFamily: HEAVY, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 12px 0 rgba(40,0,80,0.25)" }}>{text}</div>
);

// ---------------------------------------------------------------- 1 challenge
export const Img1Challenge: React.FC = () => (
  <Frame theme={THEMES.sunset}>
    <BigText y={130} size={84} text={"Can your child\nadd these\n[in their head?]"} />
    {/* the sum card */}
    <div style={{ position: "absolute", left: 90, top: 520, transform: "rotate(-5deg) scale(0.8)", transformOrigin: "top left", background: "#FFFFFF", borderRadius: 56, padding: "30px 80px 34px",
      boxShadow: "0 30px 70px rgba(60,0,90,0.45), 0 14px 0 rgba(120,30,140,0.35)", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
      {["37", "+ 56", "+ 26"].map((n) => (
        <div key={n} style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 120, lineHeight: 1.02, color: "#2A0A55", letterSpacing: -3 }}>{n}</div>
      ))}
      <div style={{ alignSelf: "stretch", height: 10, borderRadius: 8, background: "linear-gradient(90deg,#FF7A45,#FF3D7F)", margin: "10px 0 12px" }} />
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 130, lineHeight: 1, color: "#16A34A", letterSpacing: -3 }}>119</div>
    </div>
    <Sticker x={540} y={640} text="Abacus kids can! ✓" bg="#22C55E" ink="#FFFFFF" rot={6} size={44} />
    <PhoneStill image="mental_119.png" cx={560} cy={1200} width={920} rotY={14} rotX={8} rotZ={2} />
    <Sticker x={560} y={880} text="📱 Real app"  size={34} rot={-3} />
  </Frame>
);

// ---------------------------------------------------------------- 2 certificate
export const Img2Certificate: React.FC = () => (
  <Frame theme={THEMES.candy}>
    <BigText y={170} size={96} text={"Their first\n[math certificate]"} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: HEAVY, fontWeight: 800, fontSize: 52, color: "#FFFFFF",
      textShadow: "0 6px 20px rgba(40,0,80,0.4)" }}>earned at home 🏠</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "absolute", width: 900, height: 700, borderRadius: 999, background: "#FFE66D", filter: "blur(90px)", opacity: 0.6, top: 0 }} />
      <Img src={staticFile("images/ads/real/cert.png")} style={{ position: "relative", width: 930, transform: "rotate(-4deg)", borderRadius: 18,
        border: "10px solid #FFFFFF", boxShadow: "0 40px 80px rgba(60,0,90,0.5)" }} />
    </div>
    <Bear frame={999} fps={30} at={0} x={700} y={1060} size={330} />
    <Sticker x={70} y={1250} text="Grade 1 → Grade 10" size={48} rot={-5} />
  </Frame>
);

// ---------------------------------------------------------------- 3 class fees
const FeeCard: React.FC<{ x: number; title: string; lines: string[]; big: string; sub: string; good: boolean }> = ({ x, title, lines, big, sub, good }) => (
  <div style={{ position: "absolute", left: x, top: 560, width: 450, transform: `rotate(${good ? 3 : -3}deg)`, background: "#FFFFFF", borderRadius: 44, overflow: "hidden",
    boxShadow: good ? "0 30px 70px rgba(0,80,40,0.45), 0 0 0 8px #22C55E" : "0 30px 70px rgba(60,0,90,0.4)" }}>
    <div style={{ background: good ? "#22C55E" : "#9CA3AF", color: "#FFFFFF", fontFamily: HEAVY, fontWeight: 900, fontSize: 44, padding: "22px 0", textAlign: "center" }}>{title}</div>
    <div style={{ padding: "26px 30px 34px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: good ? 92 : 56, color: good ? "#E8213C" : "#374151", whiteSpace: "nowrap", letterSpacing: -2, lineHeight: 1 }}>{big}</div>
      <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 30, color: "#6B7280" }}>{sub}</div>
      <div style={{ height: 2, alignSelf: "stretch", background: "#E5E7EB", margin: "8px 0" }} />
      {lines.map((l) => (
        <div key={l} style={{ alignSelf: "stretch", fontFamily: HEAVY, fontWeight: 700, fontSize: 32, color: "#1F2937", display: "flex", gap: 12 }}>
          <span style={{ color: good ? "#16A34A" : "#DC2626" }}>{good ? "✓" : "✗"}</span>{l}
        </div>
      ))}
    </div>
  </div>
);
export const Img3Fees: React.FC = () => (
  <Frame theme={THEMES.mint}>
    <BigText y={170} size={96} text={"Abacus class\nor [abacus app?]"} />
    <FeeCard x={50} good={false} title="Abacus class" big="₹1,000–3,600" sub="every month*" lines={["Fixed class time", "Travel every week", "Pay level by level"]} />
    <FeeCard x={580} good title="Abacus Kids" big="60% OFF" sub="yearly plan" lines={["Any time, at home", "10 min a day", "Level 1 is free"]} />
    <div style={{ position: "absolute", left: 470, top: 820, width: 140, height: 140, borderRadius: 999, background: "#2A0A55", color: "#FFE14D", border: "8px solid #FFFFFF",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 56, boxShadow: "0 14px 0 rgba(0,0,0,0.25)" }}>VS</div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 1330, textAlign: "center", fontFamily: HEAVY, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.9)" }}>
      *Typical monthly fees on public abacus centre pages in India, December 2026
    </div>
  </Frame>
);

// ---------------------------------------------------------------- 4 screen time
const FeedScreen: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#1F2937", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, padding: 12 }}>
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} style={{ borderRadius: 12, background: `hsl(${(i * 47) % 360} 35% 45%)`, display: "flex", alignItems: "center", justifyContent: "center", filter: "blur(1.5px)" }}>
        <div style={{ width: 0, height: 0, borderLeft: "26px solid rgba(255,255,255,0.85)", borderTop: "16px solid transparent", borderBottom: "16px solid transparent" }} />
      </div>
    ))}
  </div>
);
const MiniPhone: React.FC<{ x: number; y: number; rot: number; children: React.ReactNode; label: string; good: boolean }> = ({ x, y, rot, children, label, good }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 470, transform: `rotate(${rot}deg)` }}>
    <div style={{ width: 470, height: 230, borderRadius: 36, background: "#111118", padding: 12, boxShadow: "0 30px 60px rgba(30,0,60,0.5)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 26, overflow: "hidden", filter: good ? undefined : "grayscale(0.6)" }}>{children}</div>
    </div>
    <div style={{ marginTop: 26, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 44, color: "#FFFFFF", textShadow: "0 6px 20px rgba(40,0,80,0.45)" }}>{label}</div>
  </div>
);
export const Img4ScreenTime: React.FC = () => (
  <Frame theme={THEMES.ocean}>
    <BigText y={170} size={96} text={"Same screen time.\n[Different result.]"} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 64, color: "#FFFFFF" }}>⏱ 10 minutes</div>
    <MiniPhone x={40} y={700} rot={-4} label="😴 Endless videos" good={false}><FeedScreen /></MiniPhone>
    <MiniPhone x={570} y={700} rot={4} label="🧠 Abacus practice" good>
      <Img src={staticFile("images/ads/real/home.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </MiniPhone>
    <Bear frame={999} fps={30} at={0} x={385} y={1100} size={310} />
  </Frame>
);

// ---------------------------------------------------------------- 5 parents
export const Img5Parents: React.FC = () => (
  <Frame theme={THEMES.candy}>
    <BigText y={170} size={94} text={"Know what they\npractised [this week]"} />
    <PhoneStill image="reports.png" cx={540} cy={820} width={930} rotY={-12} rotX={8} rotZ={-2} crop={{ x: 0, y: 0.05, zoom: 1.25 }} />
    <Sticker x={80} y={1070} text="✓ 17 of 20 right" bg="#22C55E" ink="#FFFFFF" rot={-5} size={48} />
    <Sticker x={560} y={1170} text="📊 Weekly report" size={46} rot={5} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 1320, textAlign: "center", fontFamily: HEAVY, fontWeight: 800, fontSize: 44, color: "#FFFFFF",
      textShadow: "0 6px 20px rgba(40,0,80,0.45)" }}>No guessing, no asking. It's all in the app.</div>
  </Frame>
);

// ================================================================ SQUARE image ads (1080 x 1080, Feed), 2026-12-18
// Owner on image 1: square for Feed; the phone screen must read clearly (rebuilt crisp, headline in the screen's empty
// left side, bigger question card, proper keypad); a cleaner yellow highlight; banner without "Level 1 is free" (a parent
// tagline instead) and WITH the India price. The % is worked out from the two prices so it is always true.
export const OFFER_INR = 499; // the yearly .offer price on Play India (owner: "~499", not final)
export const REGULAR_INR = 1200; // the regular yearly price on Play India (2026-12-17)
const offPercent = Math.floor((1 - OFFER_INR / REGULAR_INR) * 100);
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Yellow highlight behind words: a clean rounded block, no tilt. */
const Hi: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#FFE14D" }) => (
  <span style={{ display: "inline-block", background: bg, borderRadius: "0.2em", padding: "0.07em 0.2em 0.01em", lineHeight: 1.04, marginTop: "0.08em" }}>{children}</span>
);

/** A landscape phone; the children draw its screen (w x h). */
const PhoneFrame: React.FC<{ x: number; y: number; width: number; rot?: number; children: (w: number, h: number) => React.ReactNode }> = ({ x, y, width, rot = 0, children }) => {
  const bezel = 20;
  const w = width - bezel * 2;
  const h = Math.round(w / 2.2);
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: h + bezel * 2, transform: `rotate(${rot}deg)`, borderRadius: 64,
      background: "linear-gradient(145deg,#3A3A44,#0E0E14 40%,#22222C)", boxShadow: "0 40px 70px rgba(30,0,60,0.55), inset 0 0 0 3px rgba(255,255,255,0.14)" }}>
      <div style={{ position: "absolute", left: bezel, top: bezel, width: w, height: h, borderRadius: 46, overflow: "hidden" }}>{children(w, h)}</div>
      <div style={{ position: "absolute", left: 6, top: (h + bezel * 2) / 2 - 5, width: 10, height: 10, borderRadius: 999, background: "#05050A" }} />
    </div>
  );
};

/** The app's Mental sums screen, rebuilt big and sharp: headline on the left, the sum card, the keypad. */
const MentalScreen: React.FC<{ w: number; h: number; sky?: boolean }> = ({ w, h, sky }) => {
  const navy = "#1E2A6B";
  const key = (label: string, kind: "num" | "del" | "ok" = "num") => (
    <div key={label + kind} style={{ borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: KID, fontWeight: 700, fontSize: 40,
      background: kind === "del" ? "#F25555" : kind === "ok" ? "#E9E4FF" : "#FFFFFF", color: kind === "del" ? "#FFFFFF" : kind === "ok" ? "#8B7FD6" : navy,
      boxShadow: kind === "del" ? "0 5px 0 #C73A3A" : "0 5px 0 #D5DCEB" }}>{label}</div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#CFE8FF 0%,#E6F3FF 70%,#D4EAFF 100%)" }}>
      {sky ? <AppSky w={w} h={h} /> : <div style={{ position: "absolute", left: -60, bottom: -40, width: 420, height: 120, borderRadius: 999, background: "rgba(255,255,255,0.75)" }} />}
      {/* headline in the empty left side */}
      <div style={{ position: "absolute", left: 58, top: 0, bottom: 0, width: 350, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
        <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 42, lineHeight: 1.2, color: navy, letterSpacing: -0.8 }}>
          Can your child<br />add these<br /><span style={{ whiteSpace: "nowrap" }}><Hi>in their head?</Hi></span>
        </div>
        <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 24, color: "#5B6BA8" }}>No abacus. No paper. 🧠</div>
      </div>
      {/* the sum card */}
      <div style={{ position: "absolute", left: 414, top: 22, width: 226, height: h - 44, borderRadius: 30, background: "#FFF7FA", border: "5px solid #F4B8CC",
        boxShadow: "0 8px 0 #F0C9D7", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
        {["37", "56", "26"].map((n) => (
          <div key={n} style={{ alignSelf: "stretch", textAlign: "right", paddingRight: 48, fontFamily: KID, fontWeight: 700, fontSize: 82, lineHeight: 1.02, color: navy }}>{n}</div>
        ))}
        <div style={{ width: 150, height: 6, borderRadius: 4, background: "#E05587", margin: "6px 0 12px" }} />
        <div style={{ width: 150, height: 84, borderRadius: 20, border: "5px solid #F4B8CC", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: KID, fontWeight: 700, fontSize: 64, color: "#B9B2D9" }}>?</div>
      </div>
      {/* the keypad */}
      <div style={{ position: "absolute", left: 660, top: 22, right: 22, bottom: 22, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ height: 66, borderRadius: 999, background: "#FFFFFF", border: "4px solid #E2E8F5", display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: KID, fontWeight: 700, fontSize: 44, color: "#B9B2D9" }}>?</div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(4, 1fr)", gap: 12 }}>
          {["7", "8", "9", "4", "5", "6", "1", "2", "3"].map((d) => key(d))}
          {key("⌫", "del")}
          {key("0")}
          {key("✓", "ok")}
        </div>
      </div>
    </div>
  );
};

/** The square banner: icon, name, a parent tagline; the price block (regular struck, offer big, % off). */
const SquareBand: React.FC<{ y: number; tagline: string; right?: React.ReactNode; taglineColor?: string }> = ({ y, tagline, right, taglineColor = "#7C3AED" }) => (
  <div style={{ position: "absolute", left: 36, right: 36, top: y, height: 190, display: "flex", alignItems: "center", justifyContent: "space-between",
    background: "rgba(255,255,255,0.97)", borderRadius: 44, padding: "0 26px 0 26px", boxShadow: "0 18px 40px rgba(40,0,80,0.35)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <Img src={staticFile("brand/app_icon.png")} style={{ width: 128, height: 128, borderRadius: 30 }} />
      <div>
        <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 50, color: "#2A0A55", letterSpacing: -1, lineHeight: 1.02 }}>Abacus Kids</div>
        <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 27, color: taglineColor, marginTop: 4 }}>{tagline}</div>
        {/* owner 2026-12-18: both store badges in every image, under the subtext */}
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <Img src={staticFile("brand/playstore.png")} style={{ height: 44, width: "auto" }} />
          <Img src={staticFile("brand/appstore.png")} style={{ height: 44, width: "auto" }} />
        </div>
      </div>
    </div>
    {right ?? <div style={{ position: "relative", background: "linear-gradient(180deg,#FFF27A,#FFC21A)", borderRadius: 30, padding: "10px 24px 12px", textAlign: "center",
      boxShadow: "0 9px 0 #C98A00", transform: "rotate(-3deg)" }}>
      <div style={{ height: 8 }} />
      <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 22, color: "#5A2D00", letterSpacing: 1 }}>YEARLY PLAN</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, justifyContent: "center" }}>
        <span style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 30, color: "#8A6A3A", textDecoration: "line-through", textDecorationThickness: 3 }}>{inr(REGULAR_INR)}</span>
        <span style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 70, lineHeight: 1, color: "#E8213C", letterSpacing: -2 }}>{inr(OFFER_INR)}</span>
      </div>
      <div style={{ position: "absolute", left: -34, top: -30, background: "#E8213C", color: "#FFFFFF", borderRadius: 999, padding: "6px 16px",
        fontFamily: HEAVY, fontWeight: 900, fontSize: 26, transform: "rotate(-8deg)", boxShadow: "0 5px 0 #A3122A" }}>{offPercent}% OFF</div>
    </div>}
  </div>
);

export const Sq1Challenge: React.FC = () => (
  <AbsoluteFill>
    <PremiumBg frame={40} theme={THEMES.sunset} />
    {/* top: the hook pill + the bear peeking over the phone */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#2A0A55", color: "#FFE14D", borderRadius: 999, padding: "14px 40px", fontFamily: HEAVY, fontWeight: 900, fontSize: 44, letterSpacing: 1,
        boxShadow: "0 10px 0 rgba(0,0,0,0.25)", transform: "rotate(-2deg)" }}>🧠 MENTAL MATH CHALLENGE</div>
    </div>
    <PhoneFrame x={20} y={170} width={1040}>{(w, h) => <MentalScreen w={w} h={h} />}</PhoneFrame>
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#FFFFFF", color: "#2A0A55", borderRadius: 999, padding: "14px 36px", fontFamily: HEAVY, fontWeight: 800, fontSize: 38,
        boxShadow: "0 10px 0 rgba(40,0,80,0.25)", transform: "rotate(1.5deg)" }}>⚡ Abacus kids answer in seconds</div>
    </div>
    <SquareBand y={826} tagline="Faster mental math · Sharper focus" />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- v2 (owner: "device not look like real", "background not look good")

/** A real-looking landscape phone: aluminium rim with light, thin black bezel, punch-hole camera in the screen, buttons on
 *  the top edge, glass glare, a soft floor shadow. The children draw the screen (w x h). */
const RealPhone: React.FC<{ x: number; y: number; width: number; children: (w: number, h: number) => React.ReactNode }> = ({ x, y, width, children }) => {
  const rim = 7;
  const bezel = 11;
  const w = width - (rim + bezel) * 2;
  const h = Math.round(w / 2.2);
  const H = h + (rim + bezel) * 2;
  const R = 78;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: H }}>
      {/* floor shadow */}
      <div style={{ position: "absolute", left: width * 0.08, right: width * 0.08, bottom: -46, height: 60, borderRadius: 999, background: "rgba(10,10,40,0.45)", filter: "blur(28px)" }} />
      {/* buttons on the top edge (landscape) */}
      <div style={{ position: "absolute", left: width * 0.62, top: -5, width: 120, height: 10, borderRadius: 6, background: "linear-gradient(180deg,#E4E6EC,#9EA3AE)" }} />
      <div style={{ position: "absolute", left: width * 0.78, top: -5, width: 64, height: 10, borderRadius: 6, background: "linear-gradient(180deg,#E4E6EC,#9EA3AE)" }} />
      {/* aluminium rim */}
      <div style={{ position: "absolute", inset: 0, borderRadius: R, background: "linear-gradient(160deg,#F4F5F8 0%,#B8BCC6 18%,#6F7480 45%,#C9CCD4 70%,#8A8F9A 100%)",
        boxShadow: "0 30px 60px rgba(10,10,40,0.35), 0 8px 18px rgba(10,10,40,0.25)" }} />
      {/* black glass front */}
      <div style={{ position: "absolute", inset: rim, borderRadius: R - rim, background: "#08080C" }} />
      {/* screen */}
      <div style={{ position: "absolute", left: rim + bezel, top: rim + bezel, width: w, height: h, borderRadius: R - rim - bezel + 4, overflow: "hidden" }}>
        {children(w, h)}
        {/* punch-hole camera */}
        <div style={{ position: "absolute", left: 18, top: h / 2 - 11, width: 22, height: 22, borderRadius: 999, background: "radial-gradient(circle at 40% 40%,#2B3550 0%,#05060A 55%)",
          boxShadow: "0 0 0 2px rgba(0,0,0,0.6)" }} />
        {/* glass glare */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.18) 40%, rgba(255,255,255,0.04) 52%, rgba(255,255,255,0) 60%)" }} />
      </div>
      {/* rim highlight line */}
      <div style={{ position: "absolute", inset: 1, borderRadius: R - 1, border: "1.5px solid rgba(255,255,255,0.55)", pointerEvents: "none" }} />
    </div>
  );
};

export type SqBg = "studio" | "deep" | "sky";
const SqBackground: React.FC<{ kind: SqBg }> = ({ kind }) => {
  if (kind === "studio") return (
    <AbsoluteFill style={{ background: "linear-gradient(165deg,#FFF7EC 0%,#FFE6EF 55%,#EFE6FF 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 999, left: -200, top: -220, background: "#FFC98B", opacity: 0.45, filter: "blur(120px)" }} />
      <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 999, right: -260, bottom: -200, background: "#C7A6FF", opacity: 0.5, filter: "blur(130px)" }} />
      <div style={{ position: "absolute", width: 900, height: 420, borderRadius: 999, left: 90, top: 200, background: "#FFFFFF", opacity: 0.8, filter: "blur(80px)" }} />
    </AbsoluteFill>
  );
  if (kind === "deep") return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #4C6BFF 0%, #2238C9 38%, #101C6E 75%, #0A1248 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1000, height: 420, borderRadius: 999, left: 40, top: 230, background: "#8FA4FF", opacity: 0.35, filter: "blur(90px)" }} />
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0 2px, rgba(255,255,255,0) 2px 26px)" }} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#7EC4FF 0%,#B9E0FF 55%,#E3F3FF 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 420, height: 420, borderRadius: 999, right: -80, top: -120, background: "#FFF3B0", opacity: 0.9, filter: "blur(70px)" }} />
      {[[-80, 120, 360], [700, 60, 300], [-60, 760, 460], [640, 820, 520]].map(([l, t, s], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t, width: s, height: s * 0.36, borderRadius: 999, background: "#FFFFFF", opacity: 0.85, filter: "blur(6px)" }} />
      ))}
    </AbsoluteFill>
  );
};

const sqInk = (kind: SqBg) => (kind === "deep" ? { pillBg: "#FFE14D", pillInk: "#1E2A6B", subBg: "rgba(255,255,255,0.14)", subInk: "#FFFFFF", subBorder: "2px solid rgba(255,255,255,0.4)" }
  : { pillBg: "#1E2A6B", pillInk: "#FFE14D", subBg: "#FFFFFF", subInk: "#1E2A6B", subBorder: "none" });

export const Sq1ChallengeV2: React.FC<{ bg: SqBg }> = ({ bg }) => {
  const ink = sqInk(bg);
  return (
    <AbsoluteFill>
      <SqBackground kind={bg} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center" }}>
        <div style={{ background: ink.pillBg, color: ink.pillInk, borderRadius: 999, padding: "14px 40px", fontFamily: HEAVY, fontWeight: 900, fontSize: 42, letterSpacing: 1,
          boxShadow: "0 10px 24px rgba(10,10,40,0.25)" }}>🧠 MENTAL MATH CHALLENGE</div>
      </div>
      <RealPhone x={22} y={175} width={1036}>{(w, h) => <MentalScreen w={w} h={h} />}</RealPhone>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
        <div style={{ background: ink.subBg, color: ink.subInk, border: ink.subBorder, borderRadius: 999, padding: "14px 36px", fontFamily: HEAVY, fontWeight: 800, fontSize: 38,
          boxShadow: "0 10px 24px rgba(10,10,40,0.18)" }}>⚡ Abacus kids answer in seconds</div>
      </div>
      <SquareBand y={826} tagline="Faster mental math · Sharper focus" />
    </AbsoluteFill>
  );
};
export const Sq1Studio: React.FC = () => <Sq1ChallengeV2 bg="studio" />;
export const Sq1Deep: React.FC = () => <Sq1ChallengeV2 bg="deep" />;
export const Sq1Sky: React.FC = () => <Sq1ChallengeV2 bg="sky" />;

// ---------------------------------------------------------------- v3 (owner: "device background also not look good"; "add some light abacus
// beads, numbers, shape" to the image background)

/** The app's sky behind its screens: soft gradient, real cloud shapes, gentle blue hills at the bottom. */
const AppSky: React.FC<{ w: number; h: number; clouds?: boolean }> = ({ w, h, clouds = true }) => {
  const cloud = (x: number, y: number, s: number, o = 0.95) => (
    <div style={{ position: "absolute", left: x, top: y, width: 120 * s, height: 50 * s, opacity: o }}>
      {[[0, 18, 46], [26, 0, 62], [64, 10, 52], [90, 22, 30]].map(([l, t, d], i) => (
        <div key={i} style={{ position: "absolute", left: l * s, top: t * s, width: d * s, height: d * s, borderRadius: 999, background: "#FFFFFF" }} />
      ))}
      <div style={{ position: "absolute", left: 10 * s, top: 30 * s, width: 104 * s, height: 22 * s, borderRadius: 999, background: "#FFFFFF" }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#A9D8FF 0%,#D3EBFF 55%,#EAF6FF 100%)", overflow: "hidden" }}>
      {clouds && cloud(60, 40, 1.1)}
      <div style={{ position: "absolute", left: -w * 0.2, bottom: -h * 0.42, width: w * 0.9, height: h * 0.7, borderRadius: "50%", background: "#C4E2FF" }} />
      <div style={{ position: "absolute", right: -w * 0.25, bottom: -h * 0.48, width: w * 1.0, height: h * 0.72, borderRadius: "50%", background: "#B3D8FB" }} />
    </div>
  );
};

/** A small abacus outline (frame, 3 rods, beads), for the background pattern. */
const MiniAbacus: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size * 1.1} viewBox="0 0 100 110">
    <rect x="4" y="4" width="92" height="102" rx="12" fill="none" stroke={color} strokeWidth="6" />
    <line x1="4" y1="36" x2="96" y2="36" stroke={color} strokeWidth="5" />
    {[28, 50, 72].map((x, i) => (
      <g key={x}>
        <line x1={x} y1="8" x2={x} y2="102" stroke={color} strokeWidth="3" />
        <rect x={x - 11} y={i === 1 ? 24 : 12} width="22" height="10" rx="5" fill={color} />
        {[0, 1, 2].map((k) => <rect key={k} x={x - 11} y={(i === 2 ? 50 : 44) + k * 13 + (k >= i ? 14 : 0)} width="22" height="10" rx="5" fill={color} />)}
      </g>
    ))}
  </svg>
);

/** Deep blue with a spotlight, and a light pattern where it shows (top, the gap under the phone, the bottom, the sides):
 *  glossy beads, numbers and signs, small abacuses, stars, rings. */
const BEAD_C = [["#6F86FF", "#5A72F2"], ["#8A7BFF", "#7464F0"], ["#6F86FF", "#5A72F2"], ["#8A7BFF", "#7464F0"], ["#6F86FF", "#5A72F2"]];
const PBead: React.FC<{ w: number; c: string[] }> = ({ w, c }) => (
  <svg width={w} height={w * 0.56} viewBox="0 0 100 56" >
    <polygon points="22,2 78,2 98,28 78,54 22,54 2,28" fill={c[1]} />
    <polygon points="22,2 78,2 98,28 2,28" fill={c[0]} />
    <ellipse cx="36" cy="13" rx="16" ry="5" fill="rgba(255,255,255,0.18)" />
  </svg>
);
type Item = [x: number, y: number, rot: number, opacity: number, el: React.ReactNode];
const BG_TONES = {
  blue: { bg: "radial-gradient(ellipse at 50% 40%, #4C6BFF 0%, #2238C9 40%, #121F7A 78%, #0A1248 100%)", glow: "#8FA4FF", piece: "#6F86FF", bead: [["#6F86FF", "#5A72F2"], ["#8A7BFF", "#7464F0"]] },
  purple: { bg: "radial-gradient(ellipse at 50% 40%, #9B6BFF 0%, #6D35E0 40%, #45179E 78%, #2C0D6B 100%)", glow: "#C4A8FF", piece: "#A47BFF", bead: [["#A47BFF", "#8E62F5"], ["#B98BFF", "#A06FF2"]] },
  pink: { bg: "radial-gradient(ellipse at 50% 38%, #FF9CCB 0%, #F25C9E 42%, #D23A7E 78%, #A9215E 100%)", glow: "#FFD6EA", piece: "#FFA3CF", bead: [["#FFA9D2", "#FF93C4"], ["#FFBCDB", "#FFA6CE"]] },
  teal: { bg: "radial-gradient(ellipse at 50% 38%, #5FE3C8 0%, #17B79B 42%, #0E8E78 78%, #0A6B5B 100%)", glow: "#C8FFF0", piece: "#62E6CB", bead: [["#6CEBD2", "#55DDC2"], ["#82F0DA", "#69E4CB"]] },
  orange: { bg: "radial-gradient(ellipse at 50% 38%, #FFB45C 0%, #F7862B 42%, #E2621A 78%, #C24E10 100%)", glow: "#FFE2B8", piece: "#FFB46E", bead: [["#FFB873", "#FFA458"], ["#FFC890", "#FFB272"]] },
};
const PatternBg: React.FC<{ tone?: keyof typeof BG_TONES }> = ({ tone = "blue" }) => {
  const T = BG_TONES[tone];
  const d = (t: string, size: number) => <span style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: size, color: T.piece }}>{t}</span>;
  // owner 2026-12-18: fewer pieces (was ~22): a few beads, one number, the two small abacuses
  const items: Item[] = [
    [18, 20, -14, 0.45, <PBead w={84} c={T.bead[0]} />], [880, 14, 12, 0.45, <PBead w={74} c={T.bead[1]} />],
    [26, 700, 14, 0.45, <PBead w={92} c={T.bead[1]} />], [930, 690, -12, 0.45, <PBead w={90} c={T.bead[0]} />],
    [420, 1030, 12, 0.45, <PBead w={64} c={T.bead[0]} />], [120, 96, 10, 0.4, d("7", 64)],
    [-30, 330, -12, 0.4, <MiniAbacus size={110} color={T.piece} />], [1000, 300, 12, 0.4, <MiniAbacus size={110} color={T.piece} />],
  ];
  return (
    <AbsoluteFill style={{ background: T.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1000, height: 440, borderRadius: 999, left: 40, top: 220, background: T.glow, opacity: 0.3, filter: "blur(90px)" }} />
      {items.map(([x, y, r, o, el], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, opacity: o, transform: `rotate(${r}deg)`, filter: "blur(1.5px)" }}>{el}</div>
      ))}
    </AbsoluteFill>
  );
};

export const Sq1ChallengeV3: React.FC = () => (
  <AbsoluteFill>
    <PatternBg />
    <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#FFE14D", color: "#1E2A6B", borderRadius: 999, padding: "14px 40px", fontFamily: HEAVY, fontWeight: 900, fontSize: 42, letterSpacing: 1,
        boxShadow: "0 10px 24px rgba(10,10,40,0.3)" }}>🧠 MENTAL MATH CHALLENGE</div>
    </div>
    <RealPhone x={22} y={175} width={1036}>{(w, h) => <MentalScreen w={w} h={h} sky />}</RealPhone>
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(255,255,255,0.16)", color: "#FFFFFF", border: "2px solid rgba(255,255,255,0.45)", borderRadius: 999, padding: "14px 36px",
        fontFamily: HEAVY, fontWeight: 800, fontSize: 38 }}>⚡ Abacus kids answer in seconds</div>
    </div>
    <SquareBand y={826} tagline="Faster mental math · Sharper focus" />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- v4 (owner: "show timer, counts, some title related to grade")

/** The Grade Test's Mental sums screen with the app's top bar: pause, "Grade 6 · Mental sums", progress dots, 6 / 10, timer. */
const GradeTestScreen: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const navy = "#1E2A6B";
  const TOP = 84; // below the bar
  const pill = (children: React.ReactNode, extra: React.CSSProperties = {}) => (
    <div style={{ height: 50, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 4px 0 #D5DCEB", display: "flex", alignItems: "center", gap: 10, padding: "0 18px",
      fontFamily: KID, fontWeight: 700, fontSize: 24, color: navy, whiteSpace: "nowrap", ...extra }}>{children}</div>
  );
  const key = (label: string, kind: "num" | "del" | "ok" = "num") => (
    <div key={label + kind} style={{ borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: KID, fontWeight: 700, fontSize: 36,
      background: kind === "del" ? "#F25555" : kind === "ok" ? "#E9E4FF" : "#FFFFFF", color: kind === "del" ? "#FFFFFF" : kind === "ok" ? "#8B7FD6" : navy,
      boxShadow: kind === "del" ? "0 5px 0 #C73A3A" : "0 5px 0 #D5DCEB" }}>{label}</div>
  );
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <AppSky w={w} h={h} clouds={false} />
      {/* the app's top bar */}
      <div style={{ position: "absolute", left: 56, right: 18, top: 16, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 54, height: 54, borderRadius: 999, background: "linear-gradient(180deg,#4F7BFF,#2F55E0)", boxShadow: "0 4px 0 #1F3FB0", display: "flex",
          alignItems: "center", justifyContent: "center", gap: 6 }}>
          <div style={{ width: 7, height: 20, borderRadius: 3, background: "#FFFFFF" }} /><div style={{ width: 7, height: 20, borderRadius: 3, background: "#FFFFFF" }} />
        </div>
        <div style={{ flex: 1 }} />
        {pill(<>{Array.from({ length: 10 }, (_, i) => (
          <span key={i} style={{ width: 13, height: 13, borderRadius: 999, background: i < 5 ? "#F25587" : "#FFFFFF", border: i === 5 ? "3px solid #1E2A6B" : i < 5 ? "none" : "2px solid #C9CFE3",
            boxSizing: "border-box" }} />
        ))}</>, { gap: 5 })}
        {pill(<>6 / 10</>)}
        {pill(<><span style={{ fontSize: 22 }}>⏱</span>0:48</>)}
      </div>
      {/* headline in the empty left side */}
      <div style={{ position: "absolute", left: 86, top: 40, bottom: 70, width: 320, display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
        <div style={{ position: "relative", width: 150, height: 86 }}>
          <span style={{ position: "absolute", left: 0, bottom: 0, fontSize: 74, lineHeight: 1 }}>🤔</span>
          <span style={{ position: "absolute", left: 80, top: 46, width: 10, height: 10, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 2px 6px rgba(30,42,107,0.2)" }} />
          <span style={{ position: "absolute", left: 92, top: 26, width: 16, height: 16, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 2px 6px rgba(30,42,107,0.2)" }} />
          <span style={{ position: "absolute", left: 106, top: -14, width: 56, height: 50, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 3px 8px rgba(30,42,107,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>🧠</span>
        </div>
        <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 40, lineHeight: 1.2, color: navy, letterSpacing: -0.8 }}>
          Can your child<br />add these<br /><span style={{ whiteSpace: "nowrap" }}><Hi>in their head?</Hi></span>
        </div>
        <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 22, color: "#5B6BA8" }}>No abacus. No paper. 🧠</div>
      </div>
      {/* the sum card */}
      <div style={{ position: "absolute", left: 414, top: TOP, width: 226, bottom: 16, borderRadius: 28, background: "#FFF7FA", border: "5px solid #F4B8CC",
        boxShadow: "0 7px 0 #F0C9D7", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {["37", "56", "26"].map((n) => (
          <div key={n} style={{ alignSelf: "stretch", textAlign: "right", paddingRight: 52, fontFamily: KID, fontWeight: 700, fontSize: 64, lineHeight: 1.02, color: navy }}>{n}</div>
        ))}
        <div style={{ width: 140, height: 6, borderRadius: 4, background: "#E05587", margin: "6px 0 10px" }} />
        <div style={{ width: 140, height: 66, borderRadius: 18, border: "5px solid #F4B8CC", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: KID, fontWeight: 700, fontSize: 50, color: "#B9B2D9" }}>?</div>
      </div>
      {/* the keypad */}
      <div style={{ position: "absolute", left: 704, top: TOP, right: 24, bottom: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ height: 52, borderRadius: 999, background: "#FFFFFF", border: "4px solid #E2E8F5", display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: KID, fontWeight: 700, fontSize: 36, color: "#B9B2D9" }}>?</div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(4, 1fr)", gap: "10px 14px" }}>
          {["7", "8", "9", "4", "5", "6", "1", "2", "3"].map((d) => key(d))}
          {key("⌫", "del")}
          {key("0")}
          {key("✓", "ok")}
        </div>
      </div>
    </div>
  );
};


// ---------------------------------------------------------------- one header for every square image (owner 2026-12-18: same top padding, same header,
// same gap under it, same bottom padding in all images). Pill: top 40, 64 high. Title: top 120, 72 high. Content starts 36 below the header:
// CONTENT_TOP (with a title) or PILL_CONTENT_TOP (pill only). The banner (SquareBand) sits at SQ_BAND_Y, 40 from the bottom.
export const CONTENT_TOP = 228, PILL_CONTENT_TOP = 140, SQ_BAND_Y = 850;
const HL: React.FC<{ bg: string; ink: string; children: React.ReactNode }> = ({ bg, ink, children }) => (
  <span style={{ display: "inline-block", background: bg, color: ink, borderRadius: 14, padding: "0 14px", lineHeight: "66px", textShadow: "none" }}>{children}</span>
);
const AdHeader: React.FC<{ pill: string; pillBg: string; pillInk: string; shade: string; children?: React.ReactNode }> = ({ pill, pillBg, pillInk, shade, children }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 40, height: 64, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, boxSizing: "border-box", display: "flex", alignItems: "center", background: pillBg, color: pillInk, borderRadius: 999, padding: "0 36px",
        fontFamily: HEAVY, fontWeight: 900, fontSize: 32, letterSpacing: 1, boxShadow: `0 10px 24px ${shade}` }}>{pill}</div>
    </div>
    {children && (
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 72, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: HEAVY,
        fontWeight: 900, fontSize: 56, color: "#FFFFFF", letterSpacing: -1, whiteSpace: "nowrap", textShadow: `0 4px 14px ${shade}` }}>{children}</div>
    )}
  </>
);

export const Sq1ChallengeV4: React.FC = () => (
  <AbsoluteFill>
    <PatternBg />
    <AdHeader pill="🏅 GRADE 6 · MENTAL MATH TEST" pillBg="#FFE14D" pillInk="#1E2A6B" shade="rgba(10,10,40,0.3)" />
    <RealPhone x={22} y={PILL_CONTENT_TOP} width={1036}>{(w, h) => <GradeTestScreen w={w} h={h} />}</RealPhone>
    <div style={{ position: "absolute", left: 0, right: 0, top: 705, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(255,255,255,0.16)", color: "#FFFFFF", border: "2px solid rgba(255,255,255,0.45)", borderRadius: 999, padding: "14px 36px",
        fontFamily: HEAVY, fontWeight: 800, fontSize: 38 }}>⚡ Abacus kids answer in seconds</div>
    </div>
    <SquareBand y={SQ_BAND_Y} tagline="Faster mental math" />
  </AbsoluteFill>
);


// ---------------------------------------------------------------- square 2: certificate (owner: previous "not proper"; no plan on every image:
// this one's banner card says "Safe for Kids" — the app's own words are "No ads, safe for kids")

const SafeCard: React.FC = () => (
  <div style={{ background: "linear-gradient(180deg,#34D399,#16A34A)", borderRadius: 30, padding: "16px 26px", boxShadow: "0 9px 0 #0F7A37", transform: "rotate(-3deg)",
    display: "flex", alignItems: "center", gap: 14 }}>
    <svg width="58" height="64" viewBox="0 0 58 64"><path d="M29 2 L54 11 V30 C54 46 43 57 29 62 C15 57 4 46 4 30 V11 Z" fill="#FFFFFF" />
      <path d="M17 32 L26 41 L42 23" fill="none" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <div>
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: "#FFFFFF", lineHeight: 1.05, whiteSpace: "nowrap" }}>Safe for Kids</div>
      <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 24, color: "#DCFCE7", whiteSpace: "nowrap" }}>No ads in the app</div>
    </div>
  </div>
);

export const Sq2Certificate: React.FC = () => (
  <AbsoluteFill>
    <PatternBg tone="purple" />
    <AdHeader pill="🏅 GRADE TEST · GRADE 1 TO 10" pillBg="#FFE14D" pillInk="#1E2A6B" shade="rgba(40,10,90,0.28)">
      Their first <HL bg="#FFE14D" ink="#2A0A55">math certificate</HL>
    </AdHeader>
    {/* the certificate, framed, with a soft gold glow */}
    <div style={{ position: "absolute", left: 0, right: 0, top: CONTENT_TOP, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "absolute", top: 40, width: 720, height: 440, borderRadius: 999, background: "#FFD54A", opacity: 0.35, filter: "blur(80px)" }} />
      <div style={{ position: "relative", transform: "rotate(-2deg)", background: "#FFFFFF", borderRadius: 22, padding: 12, boxShadow: "0 34px 60px rgba(5,10,50,0.55)" }}>
        <Img src={staticFile("images/ads/real/cert_aarvi.png")} style={{ display: "block", width: 724, borderRadius: 12 }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 60, top: 752, transform: "rotate(-4deg)", background: "#FFFFFF", color: "#1E2A6B", borderRadius: 999, padding: "12px 30px",
      fontFamily: HEAVY, fontWeight: 800, fontSize: 30, boxShadow: "0 10px 24px rgba(10,10,40,0.3)" }}>🏠 Earned at home</div>
    <div style={{ position: "absolute", right: 60, top: 752, transform: "rotate(3deg)", background: "#FFFFFF", color: "#1E2A6B", borderRadius: 999, padding: "12px 30px",
      fontFamily: HEAVY, fontWeight: 800, fontSize: 30, boxShadow: "0 10px 24px rgba(10,10,40,0.3)" }}>📲 Save & share</div>
    <SquareBand y={SQ_BAND_Y} tagline="Learn & test at home" right={<SafeCard />} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- square 3: the app's features (owner's list, 2026-12-18). Icons are the app's own
// Home tile icons (public/images/ads/icons, cut from the store screenshot and the phone capture); Custom Challenge has no capture yet, so a 🎯 in
// its tile gold. Subtitles from the app's strings where it has one. No plan on this image: the banner card is "Made in India" (the Home tag).

const FEATURES: { icon?: string; emoji?: string; tint?: string; title: string; sub: string }[] = [
  { icon: "freemode", title: "Learning Path", sub: "Bead Basics → Speed & Anzan" },
  { icon: "practice", title: "Abacus Practice", sub: "8 levels, step by step" },
  { icon: "exercise", title: "Abacus Exercise", sub: "Boost speed and accuracy" },
  { icon: "worksheets", title: "Worksheets", sub: "Print and practise at home" },
  { icon: "gradetest", title: "Grade Test 1–10", sub: "Pass grades, earn certificates" },
  { icon: "exam", title: "Math Exam", sub: "Be ready, be confident" },
  { emoji: "🎯", tint: "linear-gradient(160deg,#FFE27A,#F2A91C)", title: "Custom Challenge Mode", sub: "Your rules, your challenge!" },
  { icon: "games", title: "Math Activity Games", sub: "Focus and logic, the fun way" },
];

const FeatureCard: React.FC<{ f: (typeof FEATURES)[number]; x: number; y: number; w: number; h: number }> = ({ f, x, y, w, h }) => {
  const d = h - 20;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30, background: "#FFFFFF", boxShadow: "0 12px 26px rgba(10,10,50,0.28)",
      display: "flex", alignItems: "center", gap: 18, padding: "0 18px 0 10px" }}>
      <div style={{ width: d, height: d, flex: "none", borderRadius: 999, overflow: "hidden", background: f.tint, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "inset 0 0 0 4px rgba(255,255,255,0.9)" }}>
        {f.icon ? <Img src={staticFile(`images/ads/icons/${f.icon}.png`)} style={{ width: d, height: d }} /> : <span style={{ fontSize: d * 0.56, lineHeight: 1 }}>{f.emoji}</span>}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: f.title.length > 19 ? 27 : 31, color: "#1E2A6B", lineHeight: 1.1, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{f.title}</div>
        <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 21, color: "#5B6BA8", marginTop: 4, whiteSpace: "nowrap" }}>{f.sub}</div>
      </div>
    </div>
  );
};

const IndiaCard: React.FC = () => (
  <div style={{ background: "#FFFFFF", border: "4px solid #FF9933", borderRadius: 30, padding: "14px 24px", boxShadow: "0 9px 0 #138808", transform: "rotate(-3deg)",
    display: "flex", alignItems: "center", gap: 14 }}>
    <span style={{ fontSize: 54, lineHeight: 1 }}>🇮🇳</span>
    <div>
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 38, color: "#1E2A6B", lineHeight: 1.05, whiteSpace: "nowrap" }}>Made in India</div>
      <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 22, color: "#138808", whiteSpace: "nowrap" }}>for Indian kids</div>
    </div>
  </div>
);

export const Sq3Features: React.FC = () => {
  const W = 488, H = 122, GX = 24, GY = 14, X0 = (1080 - 2 * W - GX) / 2, Y0 = 262;
  return (
    <AbsoluteFill>
      <PatternBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#FFE14D", color: "#1E2A6B", borderRadius: 999, padding: "12px 36px", fontFamily: HEAVY, fontWeight: 900, fontSize: 34, letterSpacing: 1,
          boxShadow: "0 10px 24px rgba(10,10,40,0.3)" }}>✨ ALL-IN-ONE ABACUS APP</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 118, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 52, color: "#FFFFFF", letterSpacing: -1,
        lineHeight: 1.12, textShadow: "0 4px 14px rgba(10,10,60,0.25)" }}>
        Everything your child needs<br />to <span style={{ display: "inline-block", background: "#FFE14D", color: "#1E2A6B", borderRadius: 14, padding: "0 14px", textShadow: "none" }}>master the abacus</span>
      </div>
      {FEATURES.map((f, i) => (
        <FeatureCard key={f.title} f={f} x={X0 + (i % 2) * (W + GX)} y={Y0 + Math.floor(i / 2) * (H + GY)} w={W} h={H} />
      ))}
      <SquareBand y={826} tagline="Learn · Practise · Test · Play" right={<IndiaCard />} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- square 3 v2 (owner: "feature showing too much"): only the Learning Path
// (the 4 Home level cards, their colours) and Abacus Practice (its 3 modes: Step By Step Answer, Final Answer, Formal Exam; timer; Display
// Bead Direction). Banner card: the age group, "Ages 4–14" (the website's "kids aged 4–14").

const LEVELS = [
  { n: 1, name: "Bead\nBasics", c: ["#5BD08A", "#22A35A"] },
  { n: 2, name: "Add &\nSubtract", c: ["#5AA8FF", "#2F6FE0"] },
  { n: 3, name: "Speed &\nAnzan", c: ["#B58BFF", "#7E4FE0"] },
  { n: 4, name: "Times\nTables", c: ["#FFA65A", "#F06A1A"] },
];

const Panel2: React.FC<{ y: number; h: number; icon: string; title: string; tag: string; children: React.ReactNode }> = ({ y, h, icon, title, tag, children }) => (
  <div style={{ position: "absolute", left: 36, right: 36, top: y, height: h, borderRadius: 36, background: "#FFFFFF", boxShadow: "0 14px 30px rgba(10,10,50,0.3)",
    padding: "18px 24px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Img src={staticFile(`images/ads/icons/${icon}.png`)} style={{ width: 68, height: 68, borderRadius: 999, boxShadow: "inset 0 0 0 3px #FFFFFF" }} />
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: "#1E2A6B", letterSpacing: -0.5 }}>{title}</div>
      <div style={{ flex: 1 }} />
      <div style={{ background: "#EEF2FF", color: "#3B4FC4", borderRadius: 999, padding: "8px 18px", fontFamily: HEAVY, fontWeight: 800, fontSize: 24 }}>{tag}</div>
    </div>
    {children}
  </div>
);

const AgeCard: React.FC = () => (
  <div style={{ background: "linear-gradient(180deg,#FF8FB8,#F0508A)", borderRadius: 30, padding: "14px 26px", boxShadow: "0 9px 0 #B8326A", transform: "rotate(-3deg)",
    display: "flex", alignItems: "center", gap: 14 }}>
    <span style={{ fontSize: 54, lineHeight: 1 }}>🧒</span>
    <div>
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 44, color: "#FFFFFF", lineHeight: 1.02, whiteSpace: "nowrap" }}>Ages 4–14</div>
      <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 22, color: "#FFE4EF", whiteSpace: "nowrap" }}>Kids learn at their pace</div>
    </div>
  </div>
);

export const Sq3LearnPractice: React.FC = () => (
  <AbsoluteFill>
    <PatternBg />
    <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#FFE14D", color: "#1E2A6B", borderRadius: 999, padding: "12px 36px", fontFamily: HEAVY, fontWeight: 900, fontSize: 34, letterSpacing: 1,
        boxShadow: "0 10px 24px rgba(10,10,40,0.3)" }}>🧮 LEARN ABACUS AT HOME</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 122, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 56, color: "#FFFFFF", letterSpacing: -1,
      textShadow: "0 4px 14px rgba(10,10,60,0.25)" }}>
      From first bead to <span style={{ display: "inline-block", background: "#FFE14D", color: "#1E2A6B", borderRadius: 14, padding: "0 14px", textShadow: "none" }}>mental math</span>
    </div>

    {/* the learning path: the 4 level cards */}
    <Panel2 y={222} h={290} icon="freemode" title="Abacus Learning Path" tag="4 levels">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {LEVELS.map((l, i) => (
          <React.Fragment key={l.n}>
            <div style={{ width: 200, height: 160, borderRadius: 26, background: `linear-gradient(160deg,${l.c[0]},${l.c[1]})`, boxShadow: `0 7px 0 ${l.c[1]}AA`,
              padding: "14px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 20, color: "rgba(255,255,255,0.9)", letterSpacing: 2 }}>LEVEL {l.n}</div>
              <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 32, lineHeight: 1.08, color: "#FFFFFF", whiteSpace: "pre-line" }}>{l.name}</div>
            </div>
            {i < LEVELS.length - 1 && <span style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: "#B4BEE6" }}>›</span>}
          </React.Fragment>
        ))}
      </div>
    </Panel2>

    {/* practice: 3 modes + timer + bead direction */}
    <Panel2 y={532} h={270} icon="practice" title="Abacus Practice" tag="8 levels">
      <div style={{ display: "flex", gap: 14 }}>
        {[["👣", "Step by Step"], ["✅", "Final Answer"], ["📝", "Formal Exam"]].map(([e, t]) => (
          <div key={t} style={{ flex: 1, height: 78, borderRadius: 22, background: "#F1F4FF", border: "3px solid #DCE3FF", display: "flex", alignItems: "center", justifyContent: "center",
            gap: 10, fontFamily: HEAVY, fontWeight: 800, fontSize: 28, color: "#1E2A6B", whiteSpace: "nowrap" }}><span style={{ fontSize: 30 }}>{e}</span>{t}</div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {[["⏱", "Timer"], ["⬆️", "Bead direction"]].map(([e, t]) => (
          <div key={t} style={{ flex: 1, height: 64, borderRadius: 999, background: "#FFF6D6", border: "3px solid #FFE08A", display: "flex", alignItems: "center", justifyContent: "center",
            gap: 10, fontFamily: HEAVY, fontWeight: 800, fontSize: 25, color: "#7A4A00", whiteSpace: "nowrap" }}><span style={{ fontSize: 28 }}>{e}</span>{t}</div>
        ))}
      </div>
    </Panel2>

    <SquareBand y={826} tagline="Learn · Practise · Grow" right={<AgeCard />} />
  </AbsoluteFill>
);


// ---------------------------------------------------------------- square 3 v3 (owner: orange background; "not all things in white card"):
// the level tiles climb as steps straight on the orange, the practice modes are navy pills; only the brand banner stays white.

export const Sq3Steps: React.FC = () => {
  const TW = 228, TH = 156, X = [48, 294, 540, 786], Y = [440, 390, 340, 290];
  const label = (text: string, y: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#FFFFFF", color: "#B4400C", borderRadius: 14, padding: "6px 22px", fontFamily: HEAVY, fontWeight: 900, fontSize: 28, letterSpacing: 2.5,
        boxShadow: "0 6px 0 rgba(150,50,0,0.35)" }}>{text}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <PatternBg tone="orange" />
      <AdHeader pill="🧮 LEARN ABACUS AT HOME" pillBg="#1E2A6B" pillInk="#FFE14D" shade="rgba(120,40,0,0.28)">
        From first bead to <HL bg="#FFFFFF" ink="#E2501A">mental math</HL>
      </AdHeader>
      {label("ABACUS LEARNING PATH", CONTENT_TOP)}
      {/* the dotted path through the steps */}
      <svg width={1080} height={1080} style={{ position: "absolute", inset: 0 }}>
        <polyline points={X.map((x, i) => `${x + TW / 2},${Y[i] + TH / 2}`).join(" ")} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={7} strokeDasharray="2 16" strokeLinecap="round" />
      </svg>
      {LEVELS.map((l, i) => (
        <div key={l.n} style={{ position: "absolute", left: X[i], top: Y[i], width: TW, height: TH, borderRadius: 28, background: l.n === 4 ? "linear-gradient(160deg,#FF6A3D,#C9300F)" : `linear-gradient(160deg,${l.c[0]},${l.c[1]})`,
          border: "5px solid #FFFFFF", boxShadow: "0 14px 26px rgba(90,30,0,0.35)", padding: "14px 18px 18px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 20, color: "rgba(255,255,255,0.92)", letterSpacing: 2 }}>LEVEL {l.n}</div>
          <div>
            <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 32, lineHeight: 1.08, color: "#FFFFFF", whiteSpace: "pre-line" }}>{l.name}</div>
            {/* owner 2026-12-18: Level 2 also teaches the formulas (Small Friend, Big Friend, Family: chapters 5-10) */}
            {l.n === 2 && <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 19, lineHeight: 1.1, color: "#FFE98A", marginTop: 3 }}>with formulas</div>}
          </div>
        </div>
      ))}
      <Bear frame={999} fps={30} at={0} x={830} y={446} size={146} />
      {label("ABACUS PRACTICE · 8 LEVELS", 612)}
      <div style={{ position: "absolute", left: 40, right: 40, top: 674, display: "flex", gap: 14 }}>
        {[["👣", "Step by Step", "#2DD4BF", "#0F9488", "#0B6E66"], ["✅", "Final Answer", "#60A5FA", "#2563EB", "#1A47B0"], ["📝", "Formal Exam", "#A78BFA", "#7C3AED", "#5B21B6"]].map(([e, t, c1, c2, sh]) => (
          <div key={t} style={{ flex: 1, height: 74, borderRadius: 999, background: `linear-gradient(180deg,${c1},${c2})`, boxShadow: `0 8px 0 ${sh}`, display: "flex", alignItems: "center",
            justifyContent: "center", gap: 10, fontFamily: HEAVY, fontWeight: 800, fontSize: 29, color: "#FFFFFF", whiteSpace: "nowrap" }}><span style={{ fontSize: 30 }}>{e}</span>{t}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 762, display: "flex", justifyContent: "center", gap: 16 }}>
        {[["⏱", "Timer"], ["⬆️", "Bead direction"]].map(([e, t]) => (
          <div key={t} style={{ height: 54, borderRadius: 999, background: "#FFE14D", boxShadow: "0 6px 0 #C99A00", padding: "0 28px", display: "flex",
            alignItems: "center", gap: 10, fontFamily: HEAVY, fontWeight: 900, fontSize: 27, color: "#1E2A6B", whiteSpace: "nowrap" }}><span style={{ fontSize: 26 }}>{e}</span>{t}</div>
        ))}
      </div>
      <SquareBand y={SQ_BAND_Y} tagline="Learn · Practise · Grow" right={<AgeCard />} />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- square 4 (owner 2026-12-18, pink): 7 features as the app's own Home tiles
// (round icon + coloured name label). Real tile icons; Learning Path has no tile, so a drawn icon (4 rising steps in the level colours + a flag);
// Custom Challenge: 🎯 in its tile gold. Banner card: "Made in India".

const LearningPathIcon: React.FC<{ d: number }> = ({ d }) => (
  <svg width={d} height={d} viewBox="0 0 100 100">
    <defs><linearGradient id="lpbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7DE3D3" /><stop offset="1" stopColor="#14A38E" /></linearGradient></defs>
    <circle cx="50" cy="50" r="50" fill="url(#lpbg)" />
    {[["#5BD08A", 22, 62, 16], ["#5AA8FF", 36, 52, 26], ["#B58BFF", 50, 42, 36], ["#FF8A4C", 64, 32, 46]].map(([c, x, y, h], i) => (
      <rect key={i} x={x as number} y={y as number} width="13" height={h as number} rx="3" fill={c as string} stroke="#FFFFFF" strokeWidth="2" />
    ))}
    <line x1="73" y1="32" x2="73" y2="14" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M73 14 L86 18 L73 23 Z" fill="#FFE14D" stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

const TILES: { icon?: string; draw?: "path" | "ccm"; name: string; c: string; sh: string }[] = [
  { icon: "freemode", name: "Abacus Free Mode", c: "#F08A2A", sh: "#B8621A" },
  { draw: "path", name: "Learning Path", c: "#14A38E", sh: "#0C7566" },
  { icon: "practice", name: "Abacus Practice", c: "#2FA65A", sh: "#1F7A40" },
  { icon: "exercise", name: "Abacus Exercise", c: "#2F7DE0", sh: "#1F58A8" },
  { icon: "exam", name: "Math Exam", c: "#8A4FD8", sh: "#6234A6" },
  { icon: "gradetest", name: "Grade Test", c: "#D946EF", sh: "#A21CAF" },
  { draw: "ccm", name: "Custom Challenge\nMode", c: "#E89A10", sh: "#B0730A" },
  { icon: "games", name: "Math Activities", c: "#1E2A6B", sh: "#11184A" },
];

const HomeTile: React.FC<{ t: (typeof TILES)[number]; cx: number; cy: number; d: number }> = ({ t, cx, cy, d }) => (
  <div style={{ position: "absolute", left: cx - 130, top: cy - d / 2, width: 260, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: d, height: d, borderRadius: 999, overflow: "hidden", border: "6px solid #FFFFFF", boxShadow: "0 14px 26px rgba(110,10,60,0.35)",
      background: t.draw === "ccm" ? "linear-gradient(160deg,#FFE27A,#F2A91C)" : undefined, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {t.icon && <Img src={staticFile(`images/ads/icons/${t.icon}.png`)} style={{ width: d, height: d }} />}
      {t.draw === "path" && <LearningPathIcon d={d} />}
      {t.draw === "ccm" && <span style={{ fontSize: d * 0.55, lineHeight: 1 }}>🎯</span>}
    </div>
    <div style={{ marginTop: -18, background: t.c, border: "4px solid #FFFFFF", borderRadius: 18, padding: "8px 16px", boxShadow: `0 6px 0 ${t.sh}`,
      fontFamily: HEAVY, fontWeight: 900, fontSize: t.name.length > 18 ? 22 : 24, lineHeight: 1.1, color: "#FFFFFF", whiteSpace: "pre", textAlign: "center" }}>{t.name}</div>
  </div>
);

export const Sq4Tiles: React.FC = () => {
  const D = 176;
  const row1 = [150, 410, 670, 930], row2 = [150, 410, 670, 930];
  return (
    <AbsoluteFill>
      <PatternBg tone="pink" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 36, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#1E2A6B", color: "#FFE14D", borderRadius: 999, padding: "12px 36px", fontFamily: HEAVY, fontWeight: 900, fontSize: 32, letterSpacing: 1,
          boxShadow: "0 10px 24px rgba(90,0,40,0.3)" }}>✨ ALL-IN-ONE ABACUS APP</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 112, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 58, color: "#FFFFFF", letterSpacing: -1,
        textShadow: "0 4px 14px rgba(110,10,60,0.25)" }}>
        One app. <span style={{ display: "inline-block", background: "#FFFFFF", color: "#D23A7E", borderRadius: 14, padding: "0 14px", textShadow: "none" }}>Every way to learn.</span>
      </div>
      {TILES.slice(0, 4).map((t, i) => <HomeTile key={t.name} t={t} cx={row1[i]} cy={356} d={D} />)}
      {TILES.slice(4).map((t, i) => <HomeTile key={t.name} t={t} cx={row2[i]} cy={634} d={D} />)}
      <SquareBand y={826} tagline="✓ Safe for kids · No ads" taglineColor="#16A34A" right={<IndiaCard />} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- square 4 v2 (owner: "icons is not same, check in app"): the WHOLE Home tiles
// and the 4 level cards, cut out of the app's own Home on the phone (public/images/ads/tiles, background removed). Nothing redrawn.

const RealTile: React.FC<{ name: string; cx: number; bottom: number; scale: number }> = ({ name, cx, bottom, scale }) => (
  <Img src={staticFile(`images/ads/tiles/${name}.png`)} style={{ position: "absolute", left: cx, bottom: 1080 - bottom, transform: `translateX(-50%) scale(${scale})`,
    transformOrigin: "bottom center", filter: "drop-shadow(0 12px 18px rgba(110,10,60,0.3))" }} />
);

export const Sq4Real: React.FC = () => {
  const S = 0.52, LS = 0.69, LW = 671 * LS, LH = 148 * LS;
  const lx = [540 - LW - 10, 550], ly = [150, 150 + LH + 10];
  return (
    <AbsoluteFill>
      <PatternBg tone="pink" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 54, color: "#FFFFFF", letterSpacing: -1,
        textShadow: "0 4px 14px rgba(110,10,60,0.25)" }}>
        One app. <span style={{ display: "inline-block", background: "#FFFFFF", color: "#D23A7E", borderRadius: 14, padding: "0 14px", textShadow: "none" }}>Every way to learn.</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 100, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#1E2A6B", color: "#FFFFFF", borderRadius: 14, padding: "5px 22px", fontFamily: HEAVY, fontWeight: 900, fontSize: 26, letterSpacing: 2.5,
          boxShadow: "0 6px 0 rgba(20,20,70,0.35)" }}>LEARNING PATH · 4 LEVELS</div>
      </div>
      {["level1", "level2", "level3", "level4"].map((l, i) => (
        <Img key={l} src={staticFile(`images/ads/tiles/${l}.png`)} style={{ position: "absolute", left: lx[i % 2], top: ly[Math.floor(i / 2)], width: LW, height: LH,
          filter: "drop-shadow(0 10px 14px rgba(110,10,60,0.3))" }} />
      ))}
      {["freemode", "practice", "exercise", "exam"].map((t, i) => <RealTile key={t} name={t} cx={150 + i * 260} bottom={600} scale={S} />)}
      {["gradetest", "challenge", "games"].map((t, i) => <RealTile key={t} name={t} cx={280 + i * 260} bottom={820} scale={S} />)}
      <SquareBand y={842} tagline="✓ Safe for kids · No ads" taglineColor="#16A34A" right={<IndiaCard />} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- square 4 v3 (owner: icons were cut by the transparency; Learning Path must be ONE tile
// like the others; no "Beginner" tag). Tiles cut with the exact tile shape (circle r185 + rim + name card, tiles2 in the scratchpad: cut_tiles2.py).
// The app has no Learning Path tile, so it is drawn here in the same tile style and size (428 x 454 px, like the cut tiles).

const { fontFamily: BALOO } = loadBaloo("normal", { weights: ["600", "800"] });

const LearningPathTile: React.FC = () => {
  // same geometry as the cut tiles (no white ring, no white card border): disc centre (216, 219) r 171; card 23..407 x 343..431, r 20
  const W = 428, H = 454, CX = 216, CY = 219, R = 171;
  const steps = [["#7BE39E", "#2FA65A"], ["#7FC1FF", "#2F7DE0"], ["#C5A3FF", "#8A4FD8"], ["#FFB36B", "#F06A1A"]];
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <div style={{ position: "absolute", left: CX - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: 999,
        background: "linear-gradient(180deg,#A8F0E4 0%,#5ED3C0 45%,#25AE98 100%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 34, top: 12, width: 210, height: 100, borderRadius: 999, background: "rgba(255,255,255,0.28)", transform: "rotate(-18deg)" }} />
      </div>
      {[[92, 118, 22, "#FFE14D"], [330, 96, 26, "#FFE14D"], [300, 300, 16, "#FFFFFF"], [104, 286, 14, "#FFFFFF"]].map(([x, y, sz, c], i) => (
        <svg key={i} width={sz as number} height={sz as number} viewBox="-10 -10 20 20" style={{ position: "absolute", left: (x as number) - (sz as number) / 2, top: (y as number) - (sz as number) / 2 }}>
          <path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" fill={c as string} />
        </svg>
      ))}
      <svg width={260} height={230} viewBox="0 0 260 230" style={{ position: "absolute", left: CX - 130, top: CY - 128 }}>
        <defs>
          {steps.map((c, i) => (
            <linearGradient key={i} id={`lps${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>
          ))}
          <linearGradient id="lpstar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1A6" /><stop offset="1" stopColor="#F5B417" /></linearGradient>
        </defs>
        <ellipse cx="130" cy="214" rx="112" ry="12" fill="rgba(10,80,70,0.25)" />
        {steps.map((_, i) => {
          const x = 18 + i * 56, top = 150 - i * 40, hgt = 60 + i * 40;
          return (
            <g key={i}>
              <rect x={x} y={top} width="50" height={hgt} rx="10" fill={`url(#lps${i})`} stroke="#FFFFFF" strokeWidth="4" />
              <rect x={x + 8} y={top + 7} width="14" height={hgt - 20} rx="6" fill="rgba(255,255,255,0.35)" />
              <text x={x + 25} y={top + hgt - 14} textAnchor="middle" fontFamily={BALOO} fontWeight={800} fontSize="26" fill="#FFFFFF">{i + 1}</text>
            </g>
          );
        })}
        <path transform="translate(211 14) scale(1.5)" d="M0 -14 L4.1 -4.6 L14 -4.3 L6.3 2.1 L8.7 12 L0 6.4 L-8.7 12 L-6.3 2.1 L-14 -4.3 L-4.1 -4.6 Z" fill="url(#lpstar)" stroke="#C98A00" strokeWidth="1.5" />
      </svg>
      <div style={{ position: "absolute", left: 23, top: 343, width: 384, height: 88, borderRadius: 20, background: "linear-gradient(180deg,#4FD0BB,#1C9C88)",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 42, lineHeight: 1, color: "#FFFFFF" }}>Learning Path</div>
        <div style={{ fontFamily: BALOO, fontWeight: 600, fontSize: 24, lineHeight: 1.2, color: "#FFFFFF", marginTop: 3 }}>Bead Basics to Times Tables</div>
      </div>
    </div>
  );
};

/** A 428 x 454 tile placed by its visible top (the coloured disc starts 48 px into the cut). */
const TileAt: React.FC<{ cx: number; visTop: number; scale: number; children: React.ReactNode }> = ({ cx, visTop, scale, children }) => (
  <div style={{ position: "absolute", left: cx - 214, top: visTop - 48 * scale, width: 428, height: 454, transform: `scale(${scale})`, transformOrigin: "top center",
    filter: "drop-shadow(0 14px 18px rgba(110,10,60,0.3))" }}>{children}</div>
);
const CutTile: React.FC<{ name: string }> = ({ name }) => <Img src={staticFile(`images/ads/tiles/${name}.png`)} style={{ width: 428, height: 454 }} />;

export const Sq4Tiles2: React.FC = () => {
  const S = 0.64, X = [150, 410, 670, 930];
  const row1: React.ReactNode[] = [<CutTile key="f" name="freemode" />, <LearningPathTile key="lp" />, <CutTile key="p" name="practice" />, <CutTile key="e" name="exercise" />];
  const row2: React.ReactNode[] = [<CutTile key="x" name="exam" />, <CutTile key="g" name="gradetest" />, <CutTile key="c" name="challenge" />, <CutTile key="z" name="games" />];
  return (
    <AbsoluteFill>
      <PatternBg tone="pink" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#1E2A6B", color: "#FFE14D", borderRadius: 999, padding: "12px 36px", fontFamily: HEAVY, fontWeight: 900, fontSize: 32, letterSpacing: 1,
          boxShadow: "0 10px 24px rgba(90,0,40,0.3)" }}>✨ ALL-IN-ONE ABACUS APP</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 122, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 58, color: "#FFFFFF", letterSpacing: -1,
        textShadow: "0 4px 14px rgba(110,10,60,0.25)" }}>
        One app. <span style={{ display: "inline-block", background: "#FFFFFF", color: "#D23A7E", borderRadius: 14, padding: "0 14px", textShadow: "none" }}>Every way to learn.</span>
      </div>
      {row1.map((t, i) => <TileAt key={i} cx={X[i]} visTop={234} scale={S}>{t}</TileAt>)}
      {row2.map((t, i) => <TileAt key={i} cx={X[i]} visTop={514} scale={S}>{t}</TileAt>)}
      <SquareBand y={798} tagline="✓ Safe for kids · No ads" taglineColor="#D23A7E" right={<IndiaCard />} />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- square 4 v4 (owner: "draw icon proper again, don't cut out from app"):
// every tile DRAWN with MenuTiles.tsx (the app's own icon drawings, ported), no white ring / border. Even spacing.
export const Sq4Drawn: React.FC = () => {
  const SZ = 262, X = [150, 410, 670, 930];
  const rows: TileKind[][] = [["freemode", "path", "practice", "exercise"], ["exam", "gradetest", "challenge", "games"]];
  return (
    <AbsoluteFill>
      <PatternBg tone="pink" />
      <AdHeader pill="✨ ALL-IN-ONE ABACUS APP" pillBg="#1E2A6B" pillInk="#FFE14D" shade="rgba(110,10,60,0.28)">
        One app. <HL bg="#FFFFFF" ink="#D23A7E">Every way to learn.</HL>
      </AdHeader>
      {rows.map((row, ri) => row.map((k, i) => (
        <div key={k} style={{ position: "absolute", left: X[i] - SZ / 2, top: [CONTENT_TOP, CONTENT_TOP + 311][ri], filter: "drop-shadow(0 12px 16px rgba(110,10,60,0.28))" }}>
          <MenuTile kind={k} size={SZ} />
        </div>
      )))}
      <SquareBand y={SQ_BAND_Y} tagline="✓ Safe for kids · No ads" taglineColor="#D23A7E" right={<IndiaCard />} />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- square 5 (owner 2026-12-18): the detailed parent report, DRAWN in the app's layout
// (History > Report: ReportTotalsRow, the "Questions answered" chart, "Needs practice" = topics under 80%). Sample numbers, marked "Sample report".

const RCard: React.FC<{ x: number; y: number; w: number; h: number; edge: string; children: React.ReactNode }> = ({ x, y, w, h, edge, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", left: 0, top: 7, width: w, height: h, borderRadius: 26, background: edge }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "#FFFFFF", border: `3px solid ${edge}`, padding: "14px 16px", boxSizing: "border-box" }}>{children}</div>
  </div>
);
/** Owner: the card icons in red. A red round badge with a white symbol. */
const GLYPH: Record<string, React.ReactNode> = {
  calendar: <><rect x="5" y="7" width="22" height="20" rx="4" fill="none" stroke="#fff" strokeWidth="3" /><line x1="5" y1="13" x2="27" y2="13" stroke="#fff" strokeWidth="3" /><line x1="11" y1="4" x2="11" y2="9" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><line x1="21" y1="4" x2="21" y2="9" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
  question: <><path d="M11 11 a5 5 0 1 1 7 4.5 c-1.6 .8 -2 1.8 -2 3.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /><circle cx="16" cy="25" r="2.2" fill="#fff" /></>,
  target: <><circle cx="16" cy="16" r="11" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="16" cy="16" r="5.5" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="16" cy="16" r="1.8" fill="#fff" /></>,
  timer: <><circle cx="16" cy="18" r="10" fill="none" stroke="#fff" strokeWidth="3" /><line x1="16" y1="18" x2="16" y2="12" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><line x1="13" y1="4" x2="19" y2="4" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
  chart: <><rect x="6" y="16" width="5" height="10" rx="1.5" fill="#fff" /><rect x="13.5" y="10" width="5" height="16" rx="1.5" fill="#fff" /><rect x="21" y="5" width="5" height="21" rx="1.5" fill="#fff" /></>,
  bulb: <><path d="M16 4 a8 8 0 0 1 5 14 v3 h-10 v-3 a8 8 0 0 1 5 -14 z" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" /><line x1="12" y1="25" x2="20" y2="25" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
};
const RBadge: React.FC<{ g: keyof typeof GLYPH; size?: number }> = ({ g, size = 46 }) => (
  <div style={{ width: size, height: size, borderRadius: 999, background: "linear-gradient(180deg,#FF6B6B,#E02D3C)", display: "flex", alignItems: "center", justifyContent: "center",
    flex: "none", boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.18)" }}>
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 32 32">{GLYPH[g]}</svg>
  </div>
);

/** Image 5's banner card: the report (the app's paywall line "Full report history"). */
const HistoryCard: React.FC = () => (
  <div style={{ background: "linear-gradient(180deg,#34D3B4,#0E8E78)", borderRadius: 30, padding: "16px 26px", boxShadow: "0 9px 0 #0A6656", transform: "rotate(-3deg)",
    display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ width: 60, height: 60, borderRadius: 16, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
      <svg width="40" height="40" viewBox="0 0 32 32"><rect x="5" y="16" width="5" height="10" rx="1.5" fill="#E02D3C" /><rect x="13.5" y="10" width="5" height="16" rx="1.5" fill="#F5A04A" /><rect x="22" y="5" width="5" height="21" rx="1.5" fill="#2FBF6A" /></svg>
    </div>
    <div>
      <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 34, color: "#FFFFFF", lineHeight: 1.05, whiteSpace: "nowrap" }}>Full report history</div>
      <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 22, color: "#D7FFF5", whiteSpace: "nowrap" }}>Every test, every result</div>
    </div>
  </div>
);

export const Sq5Report: React.FC = () => {
  const navy = "#1E2A6B";
  const totals = [
    { g: "calendar" as const, edge: "#7C9CF5", v: "12", l: "Days practised", d: "this month" },
    { g: "question" as const, edge: "#A985F0", v: "920", l: "Questions", d: "answered" },
    { g: "target" as const, edge: "#4CC37A", v: "84%", l: "Right answers", d: "776 of 920" },
    { g: "timer" as const, edge: "#F5A04A", v: "6 h 40 m", l: "Practice time", d: "in the app" },
  ];
  const bars = [[96, 14], [120, 18], [80, 10], [140, 22], [110, 16], [130, 20], [100, 26]];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const topics = [["Practice Level 4", 68, "#2FA65A"], ["Exam: Intermediate", 72, "#8A4FD8"], ["Exercise: Subtraction", 74, "#2F7DE0"], ["Times Tables · 7", 76, "#F06A1A"]] as const;
  const maxB = 200;
  return (
    <AbsoluteFill>
      <PatternBg tone="teal" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
        <div style={{ background: navy, color: "#FFE14D", borderRadius: 999, padding: "12px 36px", fontFamily: HEAVY, fontWeight: 900, fontSize: 32, letterSpacing: 1,
          boxShadow: "0 10px 24px rgba(0,60,50,0.3)" }}>📊 DETAILED PARENT REPORT</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 112, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: 56, color: "#FFFFFF", letterSpacing: -1,
        textShadow: "0 4px 14px rgba(0,60,50,0.25)" }}>
        See their progress, <span style={{ display: "inline-block", background: "#FFFFFF", color: "#0E8E78", borderRadius: 14, padding: "0 14px", textShadow: "none" }}>every day</span>
      </div>

      {/* the 4 totals */}
      {totals.map((t, i) => (
        <RCard key={t.l} x={40 + i * 254} y={204} w={238} h={156} edge={t.edge}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <RBadge g={t.g} />
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: t.v.length > 5 ? 34 : 42, lineHeight: 1, color: navy, whiteSpace: "nowrap" }}>{t.v}</div>
          </div>
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 25, lineHeight: 1.1, color: "#5B6BA8", marginTop: 10, whiteSpace: "nowrap" }}>{t.l}</div>
          <div style={{ fontFamily: BALOO, fontWeight: 600, fontSize: 20, lineHeight: 1.1, color: "#8A94BF", marginTop: 2, whiteSpace: "nowrap" }}>{t.d}</div>
        </RCard>
      ))}

      {/* questions answered chart */}
      <RCard x={40} y={386} w={560} h={438} edge="#A985F0">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <RBadge g="chart" size={42} />
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 28, color: navy }}>Questions answered (920)</div>
        </div>
        <div style={{ position: "absolute", left: 30, right: 24, top: 86, height: 262 }}>
          {[0, 0.5, 1].map((f) => (
            <div key={f} style={{ position: "absolute", left: 0, right: 0, bottom: f * maxB + 22, borderTop: "2px dashed #E3E6F2" }} />
          ))}
          {bars.map(([r, w], i) => (
            <div key={i} style={{ position: "absolute", bottom: 22, left: 14 + i * 70, width: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{ width: 40, height: (w / maxB) * maxB * 0.95, borderRadius: 10, background: "#F25555" }} />
              <div style={{ width: 40, height: (r / maxB) * maxB * 0.95, borderRadius: 10, background: "#2FBF6A" }} />
            </div>
          ))}
          {days.map((d, i) => (
            <div key={d} style={{ position: "absolute", bottom: -10, left: 14 + i * 70 - 10, width: 60, textAlign: "center", fontFamily: BALOO, fontWeight: 600, fontSize: 19, color: "#8A94BF" }}>{d}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 18, display: "flex", gap: 26, fontFamily: BALOO, fontWeight: 800, fontSize: 22, color: navy }}>
          <span><span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 5, background: "#2FBF6A", marginRight: 8 }} />Right (776)</span>
          <span><span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 5, background: "#F25555", marginRight: 8 }} />Wrong (144)</span>
        </div>
      </RCard>

      {/* needs practice */}
      <RCard x={620} y={386} w={420} h={438} edge="#F2C230">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <RBadge g="bulb" size={42} />
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 28, color: navy }}>Needs practice</div>
        </div>
        <div style={{ fontFamily: BALOO, fontWeight: 600, fontSize: 18, color: "#8A94BF", marginTop: 4 }}>Topics under 80% right</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 17, marginTop: 16 }}>
          {topics.map(([name, pct, c]) => (
            <div key={name}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: BALOO, fontWeight: 800, fontSize: 23, color: navy }}><span>{name}</span><span>{pct}%</span></div>
              <div style={{ height: 14, borderRadius: 999, background: "#EEF1F8", marginTop: 6 }}>
                <div style={{ width: `${pct}%`, height: 14, borderRadius: 999, background: c }} />
              </div>
            </div>
          ))}
        </div>
      </RCard>
      
      <SquareBand y={864} tagline="Every answer, every day" taglineColor="#0E8E78" right={<HistoryCard />} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- square 5 v2 (owner: "check in app": icons in the app's colours, not all red; each
// "needs practice" row with its activity icon). App sources: ReportCards.kt (ReportTotalsRow, ReportCardShell, ReportNeedsPracticeCard),
// ReportNames.kt (activity tone + icon), AbSetup.kt AbHeroBadge, AbTokens.kt colours. Icons are the Material Rounded/Filled shapes the app uses.
const MI: Record<string, string> = {
  calendar: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z",
  help: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z",
  track: "M19.07 4.93l-1.41 1.41C19.1 7.79 20 9.79 20 12c0 4.42-3.58 8-8 8s-8-3.58-8-8c0-4.08 3.05-7.44 7-7.93v2.02C8.16 6.57 6 9.03 6 12c0 3.31 2.69 6 6 6s6-2.69 6-6c0-1.66-.67-3.16-1.76-4.24l-1.41 1.41C15.55 9.9 16 10.9 16 12c0 2.21-1.79 4-4 4s-4-1.79-4-4c0-1.86 1.28-3.41 3-3.86v2.14c-.6.35-1 .98-1 1.72 0 1.1.9 2 2 2s2-.9 2-2c0-.74-.4-1.38-1-1.72V2h-1C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-2.76-1.12-5.26-2.93-7.07z",
  timer: "M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z",
  bar: "M6 20c-1.1 0-2-.9-2-2v-7c0-1.1.9-2 2-2s2 .9 2 2v7c0 1.1-.9 2-2 2zm12 0c-1.1 0-2-.9-2-2v-3c0-1.1.9-2 2-2s2 .9 2 2v3c0 1.1-.9 2-2 2zm-6 0c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2s2 .9 2 2v12c0 1.1-.9 2-2 2z",
  bulb: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z",
  school: "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z",
  clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm3.3 14.71L11 12.41V7h2v4.59l3.71 3.71-1.42 1.41z",
  bolt: "M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C12.97 17.55 11 21 11 21z",
  close: "M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12 5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 1 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4z",
};
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (h: string, k: number) => `rgb(${hexRgb(h).map((v) => Math.round(v * (1 - k))).join(",")})`;
const tint = (h: string, k: number) => `rgb(${hexRgb(h).map((v) => Math.round(v + (255 - v) * k)).join(",")})`;
const alpha = (h: string, a: number) => `rgba(${hexRgb(h).join(",")},${a})`;

/** AbHeroBadge: darker edge 6% lower, glossy face (light from the upper left), white rim, white symbol with a hard shadow. */
const HeroBadge: React.FC<{ icon: keyof typeof MI; tone: string; size: number }> = ({ icon, tone, size }) => {
  const g = `hb${icon}${size}${tone.slice(1)}`;
  const ring = Math.max(2.5, size * 0.045);
  return (
    <div style={{ position: "relative", width: size, height: size * 1.06, flex: "none" }}>
      <svg width={size} height={size * 1.06} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id={g} cx={0.35} cy={0.2} r={1}><stop offset="0" stopColor={tint(tone, 0.25)} /><stop offset="1" stopColor={tone} /></radialGradient></defs>
        <circle cx={size / 2} cy={size / 2 + size * 0.06} r={size / 2} fill={shade(tone, 0.3)} />
        <circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${g})`} />
        <circle cx={size / 2} cy={size / 2} r={size / 2 - ring / 2} fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth={ring} />
      </svg>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" style={{ position: "absolute", left: size * 0.225, top: size * 0.225 + size * 0.02 }}><path d={MI[icon]} fill="rgba(0,0,0,0.2)" /></svg>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" style={{ position: "absolute", left: size * 0.225, top: size * 0.225 }}><path d={MI[icon]} fill="#FFFFFF" /></svg>
    </div>
  );
};

/** ReportCardShell / total tile frame: white face (tone-tinted for totals), tone border at 45%, a darker edge at 55%. */
const AppCard: React.FC<{ x: number; y: number; w: number; h: number; tone: string; tinted?: boolean; r?: number; children: React.ReactNode }> = ({ x, y, w, h, tone, tinted, r = 26, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", left: 0, top: 7, width: w, height: h, borderRadius: r, background: alpha("#000000", 0), boxShadow: `0 0 0 0 transparent`, backgroundColor: shade(tone, 0.25).replace("rgb", "rgba").replace(")", ",0.55)") }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: r, background: tinted ? `linear-gradient(${alpha(tone, 0.08)},${alpha(tone, 0.08)}), #FFFFFF` : "#FFFFFF",
      border: `4px solid ${alpha(tone, 0.45)}`, padding: "14px 16px", boxSizing: "border-box" }}>{children}</div>
  </div>
);

export const Sq5Report2: React.FC = () => {
  const navy = "#1E2A6B", sub = "#5B6BA8", faint = "#8A94BF";
  const C = { blue: "#42A5F5", purple: "#7E5CF0", green: "#2FC48D", orange: "#FB8C00", yellow: "#E6B137", teal: "#00796B" };
  const totals = [
    { i: "calendar" as const, t: C.blue, v: "12", l: "Days practised", d: "" },
    { i: "help" as const, t: C.purple, v: "920", l: "Questions", d: "" },
    { i: "track" as const, t: C.green, v: "84%", l: "Right answers", d: "776 of 920" },
    { i: "timer" as const, t: C.orange, v: "6 h 40 m", l: "Practice time", d: "" },
  ];
  const bars = [[96, 14], [120, 18], [80, 10], [140, 22], [110, 16], [130, 20], [100, 26]];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const topics = [
    { i: "school" as const, t: C.purple, n: "Practice Level 4", p: 68, k: "Abacus Practice · 40 questions" },
    { i: "clock" as const, t: C.teal, n: "Intermediate", p: 72, k: "Exam · 50 questions" },
    { i: "bolt" as const, t: C.green, n: "Subtraction", p: 74, k: "Abacus Exercise · 35 questions" },
    { i: "close" as const, t: C.orange, n: "Table of 7", p: 76, k: "Times Tables · 25 questions" },
  ];
  const maxB = 220;
  return (
    <AbsoluteFill>
      <PatternBg tone="teal" />
      <AdHeader pill="📊 DETAILED PARENT REPORT" pillBg="#1E2A6B" pillInk="#FFE14D" shade="rgba(0,60,50,0.28)">
        See their progress, <HL bg="#FFFFFF" ink="#0E8E78">every day</HL>
      </AdHeader>

      {totals.map((t, i) => (
        <AppCard key={t.l} x={40 + i * 254} y={CONTENT_TOP} w={238} h={112} tone={t.t} tinted r={22}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, height: "100%" }}>
            <HeroBadge icon={t.i} tone={t.t} size={46} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 5, whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: BALOO, fontWeight: 800, fontSize: t.v.length > 5 ? 32 : 40, lineHeight: 1, color: navy }}>{t.v}</span>
                {t.d && <span style={{ fontFamily: BALOO, fontWeight: 700, fontSize: 15, color: faint }}>{t.d}</span>}
              </div>
              <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 22, lineHeight: 1.1, color: sub, marginTop: 4, whiteSpace: "nowrap" }}>{t.l}</div>
            </div>
          </div>
        </AppCard>
      ))}

      <AppCard x={40} y={372} w={560} h={442} tone={C.green}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <HeroBadge icon="bar" tone={C.green} size={44} />
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 28, color: navy }}>Questions answered (920)</div>
        </div>
        <div style={{ position: "absolute", left: 30, right: 24, top: 86, height: 266 }}>
          {[0, 0.5, 1].map((f) => <div key={f} style={{ position: "absolute", left: 0, right: 0, bottom: f * maxB + 22, borderTop: "2px dashed #E3E6F2" }} />)}
          {bars.map(([r, w], i) => (
            <div key={i} style={{ position: "absolute", bottom: 22, left: 14 + i * 70, width: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{ width: 40, height: w * 1.05, borderRadius: 10, background: "#F25555" }} />
              <div style={{ width: 40, height: r * 1.05, borderRadius: 10, background: "#2FBF6A" }} />
            </div>
          ))}
          {days.map((d, i) => <div key={d} style={{ position: "absolute", bottom: -10, left: 14 + i * 70 - 10, width: 60, textAlign: "center", fontFamily: BALOO, fontWeight: 600, fontSize: 19, color: faint }}>{d}</div>)}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 18, display: "flex", gap: 26, fontFamily: BALOO, fontWeight: 800, fontSize: 22, color: navy }}>
          <span><span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 5, background: "#2FBF6A", marginRight: 8 }} />Right (776)</span>
          <span><span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 5, background: "#F25555", marginRight: 8 }} />Wrong (144)</span>
        </div>
      </AppCard>

      <AppCard x={620} y={372} w={420} h={442} tone={C.yellow}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <HeroBadge icon="bulb" tone={C.yellow} size={44} />
          <div>
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 28, lineHeight: 1.05, color: navy }}>Needs practice</div>
            <div style={{ fontFamily: BALOO, fontWeight: 600, fontSize: 17, color: faint }}>Topics under 80% right</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, marginTop: 24 }}>
          {topics.map((t) => (
            <div key={t.n} style={{ display: "flex", gap: 10 }}>
              <HeroBadge icon={t.i} tone={t.t} size={36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: BALOO, fontWeight: 800, fontSize: 22, lineHeight: 1.1, color: navy }}><span>{t.n}</span><span>{t.p}%</span></div>
                <div style={{ height: 10, borderRadius: 999, background: "#EEF1F8", marginTop: 4 }}><div style={{ width: `${t.p}%`, height: 10, borderRadius: 999, background: t.t }} /></div>
                <div style={{ fontFamily: BALOO, fontWeight: 600, fontSize: 16, lineHeight: 1.2, color: faint, marginTop: 3, whiteSpace: "nowrap" }}>{t.k}</div>
              </div>
            </div>
          ))}
        </div>
      </AppCard>

      <SquareBand y={SQ_BAND_Y} tagline="Every answer, every day" taglineColor="#0E8E78" right={<HistoryCard />} />
    </AbsoluteFill>
  );
};
