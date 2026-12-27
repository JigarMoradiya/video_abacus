// The 3D pirate UI kit (opt-in via `skin3d`): wooden boards with parchment, and number tiles, ray-traced by
// tools/blender/abacus_sprites.py and stretched here with CSS border-image so one sprite serves every card size.
import React from "react";
import { Img, staticFile } from "remotion";

const SPRITES = ["board", "tile_red", "tile_wood"] as const;

/** Put once in the frame: Remotion then waits for the sprites before it takes a still (CSS images alone are not waited for). */
export const BoardPreload: React.FC = () => (
  <>
    {SPRITES.map((f) => (
      <Img key={f} src={staticFile(`worlds3d/abacus/${f}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
    ))}
  </>
);

/** A wooden frame `edge` px thick round parchment. Use with boxSizing border-box. */
export const boardStyle = (edge: number): React.CSSProperties => ({
  borderStyle: "solid",
  borderColor: "transparent",
  borderWidth: edge,
  borderImage: `url(${staticFile("worlds3d/abacus/board.png")}) 34 fill / ${edge}px stretch`,
  background: "transparent",
  filter: "drop-shadow(0 10px 8px rgba(30,12,0,0.38))",
});

/** A raised 3D tile. `edge` is its bevel width in px. */
export const tileStyle = (kind: "red" | "wood", edge: number): React.CSSProperties => ({
  borderStyle: "solid",
  borderColor: "transparent",
  borderWidth: edge,
  borderImage: `url(${staticFile(`worlds3d/abacus/tile_${kind}.png`)}) 48 fill / ${edge}px stretch`,
  background: "transparent",
  boxSizing: "border-box",
  filter: "drop-shadow(0 4px 3px rgba(30,12,0,0.4))",
});

export const INK_3D = "#4A2408";

/** true inside a stage drawn with the 3D UI kit: cards pick up the wooden boards without a prop on every call */
export const Skin3dContext = React.createContext(false);
export const useSkin3d = (own?: boolean) => {
  const stage = React.useContext(Skin3dContext);
  return own ?? stage;
};
export const RED_3D = "#8E1030";
