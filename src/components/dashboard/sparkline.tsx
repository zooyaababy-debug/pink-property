/**
 * Dependency-free area sparkline. Renders as inline SVG so it works in a
 * server component and adds nothing to the client bundle.
 */
export function Sparkline({
  data,
  variant = "brand",
  height = 72,
}: {
  data: number[];
  variant?: "brand" | "gold";
  height?: number;
}) {
  if (data.length < 2) return null;

  const width = 320;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = Math.max(1, max - min);
  const pad = 6;

  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * (width - pad * 2) + pad;
    const y = height - pad - ((value - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });

  const line = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  const area = `${line} L${width - pad},${height} L${pad},${height} Z`;
  const stroke = variant === "gold" ? "var(--gold)" : "var(--brand)";
  const id = `spark-${variant}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[4.5rem] w-full"
      role="img"
      aria-label={`Trend from ${min} to ${max}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={area} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r="3.2"
        fill={stroke}
      />
    </svg>
  );
}
