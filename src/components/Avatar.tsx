import type { CSSProperties } from "react";

const PALETTE: Record<string, string> = {
  k: "#17181d", // hair
  s: "#c98d61", // skin
  d: "#a86f48", // skin shade
  g: "#0b0e14", // sunglasses
  w: "#8fa3bd", // lens glint
  m: "#8a4f38", // mouth
};

const HEAD = [
  "....kkkkkkkk....",
  "...kkkkkkkkkk...",
  "..kkkkkkkkkkkk..",
  "..kkkkkkkkkkkk..",
  "..kkksskkssskk..",
  "..kssssssssssk..",
  "..kggggggggggk..",
  "..sgwggssgwggs..",
  "..ssgggssgggss..",
  "...ssssddssss...",
  "...ssssssssss...",
  "....ssmmmmss....",
];

/** Pixel portrait for the logo and the preloader. */
export default function Avatar({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      className={className}
      style={style}
      viewBox={`0 0 16 ${HEAD.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {HEAD.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETTE[c]} />
          ),
        ),
      )}
    </svg>
  );
}
