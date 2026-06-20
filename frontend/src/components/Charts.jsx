/* ─── SVG Chart Components ─── */

/** Mini sparkline for KPI cards */
export function Sparkline({ data = [], color = "#0F6E56", height = 36 }) {
  if (data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80, h = height;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  });
  const path = "M" + pts.join(" L");
  const area = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={height} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${color.replace("#","")})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Vertical bar chart */
export function BarChart({ data = [], height = 140, color = "#0F6E56", showLabels = true }) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value), 1);
  const barW = Math.floor(100 / data.length);
  return (
    <div style={{ width: "100%", height }}>
      <svg viewBox={`0 0 100 ${showLabels ? 115 : 100}`} preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
        {data.map((d, i) => {
          const pct = (d.value / max) * 85;
          const x = i * barW + barW * 0.15;
          const bw = barW * 0.7;
          return (
            <g key={i}>
              <rect x={x} y={85 - pct} width={bw} height={pct || 1} fill={d.color || color} rx="1.5" opacity="0.9" />
              {showLabels && (
                <text x={x + bw / 2} y={100} textAnchor="middle" fontSize="5.5" fill="var(--color-text-tertiary)" fontFamily="Inter,sans-serif">
                  {d.label?.length > 6 ? d.label.slice(0, 5) + "…" : d.label}
                </text>
              )}
              <text x={x + bw / 2} y={83 - pct} textAnchor="middle" fontSize="5" fill={d.color || color} fontFamily="Inter,sans-serif" fontWeight="600">
                {d.value > 0 ? d.value : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Donut / pie chart */
export function DonutChart({ data = [], size = 140, label = "" }) {
  const total = data.reduce((a, d) => a + (d.value || 0), 0);
  if (!total) return null;
  const r = 38, cx = 60, cy = 60;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {data.map((d, i) => {
        const pct = d.value / total;
        const dash = pct * circ;
        const gap  = circ - dash;
        const rot  = -90 + offset * 360;
        offset += pct;
        return (
          <circle key={i} cx={cx} cy={cy} r={r}
            fill="none" stroke={d.color} strokeWidth="14"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={0}
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        );
      })}
      {/* Center text */}
      <circle cx={cx} cy={cy} r={26} fill="var(--color-background-primary)" />
      <text x={cx} y={cy - 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--color-text-primary)" fontFamily="Inter,sans-serif">{total}</text>
      <text x={cx} y={cy + 9} textAnchor="middle" fontSize="7" fill="var(--color-text-tertiary)" fontFamily="Inter,sans-serif">{label}</text>
    </svg>
  );
}

/** Horizontal progress bar with label */
export function ProgressRow({ label, value, max, color = "#0F6E56", unit = "" }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 12 }}>
        <span style={{ color: "var(--color-text-secondary)" }}>{label}</span>
        <span style={{ fontWeight: 600, color }}>{pct}%{unit}</span>
      </div>
      <div style={{ height: 6, background: "var(--color-border-tertiary)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

/** Legend for DonutChart */
export function ChartLegend({ data }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
          <span style={{ color: "var(--color-text-secondary)", flex: 1 }}>{d.label}</span>
          <span style={{ fontWeight: 600 }}>{d.value}</span>
        </div>
      ))}
    </div>
  );
}
