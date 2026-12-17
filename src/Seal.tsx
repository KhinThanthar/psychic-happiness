import type { Emblem } from "./types/theme";
const paths = {
  keyhole: "M41 72L46 51A11 11 0 1 1 54 51L59 72Z",
  mask: "M18 35Q34 31 50 42Q66 31 82 35L76 56Q66 70 50 59Q34 70 24 56ZM29 44Q40 44 45 53Q32 56 29 44ZM71 44Q60 44 55 53Q68 56 71 44Z",
  diamond:
    "M22 43L35 29H65L78 43L50 74ZM22 43H78M35 29L50 74L65 29M38 43L50 29L62 43",
  eye: "M20 50Q50 15 80 50Q50 85 20 50ZM61 50A11 11 0 1 1 39 50A11 11 0 1 1 61 50M54 50A4 4 0 1 1 46 50A4 4 0 1 1 54 50",
  crown: "M24 36L39 48L50 29L61 48L76 36L68 61H32ZM32 67H68",
  shield:
    "M50 23Q60 32 72 32Q73 62 50 76Q27 62 28 32Q40 32 50 23ZM37 48L47 58L64 40",
};
export function Seal({ kind = "keyhole" }: { kind?: Emblem | "shield" }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".7"
    >
      {Array.from({ length: 48 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 7.5} 50 50)`}
          d={i % 3 ? "M50 9V15" : "M50 2L52 10L50 16L48 10Z"}
        />
      ))}
      <circle cx="50" cy="50" r="34" />
      <circle cx="50" cy="50" r="43" />
      <path
        d={paths[kind]}
        strokeWidth="2"
        fill={kind === "keyhole" || kind === "mask" ? "currentColor" : "none"}
        fillRule="evenodd"
      />
    </svg>
  );
}
