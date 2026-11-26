// Lignes de fond : un tracé de circuit inventé, répété à plusieurs échelles.
const CIRCUIT =
  "M-210 -60 C-200 -150 -90 -170 -20 -130 C40 -96 80 -170 160 -140 C250 -106 230 -10 150 0 C90 8 90 60 170 80 C240 100 200 175 110 160 C30 146 20 80 -50 100 C-130 124 -140 170 -200 130 C-260 88 -170 40 -185 10 C-195 -12 -215 -28 -210 -60 Z";

export default function Traces({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-500 -350 1000 700"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`}
      aria-hidden="true"
    >
      {[0.55, 0.95, 1.4, 1.95, 2.6, 3.35].map((echelle) => (
        <path
          key={echelle}
          d={CIRCUIT}
          transform={`scale(${echelle})`}
          fill="none"
          stroke="var(--trace)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
