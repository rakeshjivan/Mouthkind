// A plain line chart of a person's own readings over time. It shows the points and nothing
// else: no colour bands, zones, targets or words about what a value means. Interpretation
// stays with the health professional.

/** series: [{ name, points: [{ ts, v }], dash? }]; y: { min, max, step, fmt } */
export function TrendChart({ series, y, fmt, height = 190, label }) {
  const W = 340, H = height, L = 34, R = 12, T = 14, B = 30;
  const all = series.flatMap((s) => s.points);
  if (all.length < 2) return null;
  const t0 = Math.min(...all.map((p) => p.ts)), t1 = Math.max(...all.map((p) => p.ts));
  const x = (ts) => L + ((ts - t0) / Math.max(1, t1 - t0)) * (W - L - R);
  const yy = (v) => T + (1 - (v - y.min) / (y.max - y.min)) * (H - T - B);
  const ticks = []; for (let v = y.min; v <= y.max + 1e-9; v += y.step) ticks.push(+v.toFixed(2));
  const xt = [t0, t0 + (t1 - t0) / 2, t1];
  const single = series.length === 1;
  return (
    <figure className="trend" aria-label={label}>
      {!single && <figcaption className="trend-key">{series.map((s, i) => <span key={s.name} className={`k k${i}`}><i />{s.name}</span>)}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {ticks.map((v) => <g key={v}><line x1={L} x2={W - R} y1={yy(v)} y2={yy(v)} className="trend-grid" /><text x={L - 6} y={yy(v) + 4} className="trend-y">{y.fmt ? y.fmt(v) : v}</text></g>)}
        {xt.map((ts, i) => <text key={i} x={x(ts)} y={H - 8} className="trend-x" textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"}>{fmt(ts)}</text>)}
        {series.map((s, i) => {
          const pts = [...s.points].sort((a, b) => a.ts - b.ts);
          return (
            <g key={s.name} className={`trend-s s${i}`}>
              <polyline points={pts.map((p) => `${x(p.ts)},${yy(p.v)}`).join(" ")} />
              {pts.map((p, j) => <circle key={j} cx={x(p.ts)} cy={yy(p.v)} r={single ? 4.5 : 3} />)}
              {single && pts.map((p, j) => (j === 0 || j === pts.length - 1) && (
                <text key={`l${j}`} x={x(p.ts)} y={yy(p.v) - 10} className="trend-lab" textAnchor={j === 0 ? "start" : "end"}>{y.fmt ? y.fmt(p.v) : p.v}</text>
              ))}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
