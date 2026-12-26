const PALETTE: Record<string, string> = {
  k: "#17181d", // hair
  s: "#c98d61", // skin
  d: "#a86f48", // skin shade
  g: "#0b0e14", // sunglasses
  w: "#8fa3bd", // lens glint
  m: "#8a4f38", // mouth
  b: "#54433a", // shirt
  n: "#392c25", // shirt shade
  p: "#f1ead9", // trousers
  q: "#cbc1a8", // trousers shade
  o: "#1c2431", // shoes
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

const BODY = [
  "......dddd......",
  "...bbbnssnbbb...",
  "..bbbbbnnbbbbb..",
  "..bbbbbbnbbbbb..",
  "..bnbbbbnbnnnb..",
  "..bnbbbbnbbbnb..",
  "..snbbbbnbbbns..",
  "..s.bbbbbbbb.s..",
  "....pppppppp....",
  "....pppqqppp....",
];

const LEGS = {
  stand: ["....ppp..ppp....", "....ppp..ppp....", "....ooo..ooo...."],
  left: ["....ppp..ppp....", "....ooo..ppp....", ".........ooo...."],
  right: ["....ppp..ppp....", "....ppp..ooo....", "....ooo........."],
};

export type Pose = keyof typeof LEGS;

/** Pixel portrait. `headOnly` is the small version used next to the logo. */
export default function Avatar({
  pose = "stand",
  headOnly = false,
  className,
}: {
  pose?: Pose;
  headOnly?: boolean;
  className?: string;
}) {
  const rows = headOnly ? HEAD : [...HEAD, ...BODY, ...LEGS[pose]];
  return (
    <svg
      className={className}
      viewBox={`0 0 16 ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETTE[c]} />
          ),
        ),
      )}
    </svg>
  );
}
