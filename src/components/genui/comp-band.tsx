import { money, moneyShort, toNumber } from "./shared";

type Props = {
  role: string;
  offer: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  location?: string | null;
};

const POINTS: Array<{ key: "p25" | "p50" | "p75" | "p90"; p: number; label: string }> = [
  { key: "p25", p: 25, label: "p25" },
  { key: "p50", p: 50, label: "median" },
  { key: "p75", p: 75, label: "p75" },
  { key: "p90", p: 90, label: "p90" },
];

/** Piecewise-linear percentile of an offer against p25/p50/p75/p90, extrapolated at the tails. */
function percentileOf(offer: number, values: number[]): number {
  const pts = [25, 50, 75, 90].map((p, i) => ({ p, v: values[i] })).filter((pt) => pt.v > 0);
  if (!pts.length) return 50;
  if (offer <= pts[0].v) {
    const span = pts[1] ? pts[1].v - pts[0].v : pts[0].v * 0.4;
    return Math.max(1, 25 - ((pts[0].v - offer) / (span || 1)) * 25);
  }
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (offer <= b.v) return a.p + ((offer - a.v) / (b.v - a.v || 1)) * (b.p - a.p);
  }
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2] ?? { p: 25, v: last.v * 0.7 };
  return Math.min(99, 90 + ((offer - last.v) / (last.v - prev.v || 1)) * 10);
}

export function CompBand({ role, offer, p25, p50, p75, p90, location }: Props) {
  const values = [toNumber(p25), toNumber(p50), toNumber(p75), toNumber(p90)];
  const offerValue = toNumber(offer);
  const lo = Math.max(0, Math.min(...values.filter(Boolean), offerValue) * 0.88);
  const hi = Math.max(...values, offerValue) * 1.08;
  const pos = (v: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo || 1)) * 100));
  const percentile = Math.round(percentileOf(offerValue, values));
  const median = values[1];

  return (
    <section className="or-band">
      <header className="or-band-head">
        <span className="or-label">Market position</span>
        <span className="or-band-pct">{percentile}th percentile</span>
      </header>

      <div className="or-band-track" role="img" aria-label={`Offer ${money(offerValue)} is at the ${percentile}th percentile`}>
        <div className="or-band-fill" style={{ width: `${pos(offerValue)}%` }} />
        {values.map((v, i) =>
          v > 0 ? <span key={i} className="or-band-tick" style={{ left: `${pos(v)}%` }} /> : null,
        )}
        <span className="or-band-pin" style={{ left: `${pos(offerValue)}%` }}>
          <span className="or-band-pin-value">{moneyShort(offerValue)}</span>
        </span>
      </div>

      <div className="or-band-scale">
        {POINTS.map((pt, i) => (
          <span key={pt.key} className={i % 2 ? "or-band-scale-alt" : undefined} style={{ left: `${pos(values[i])}%` }}>
            <b>{pt.label}</b>
            {values[i] > 0 ? moneyShort(values[i]) : "–"}
          </span>
        ))}
      </div>

      <footer className="or-band-foot">
        {role}
        {location ? ` · ${location}` : ""}
        {median > 0 ? ` · market median ${money(median)}` : ""}
      </footer>
    </section>
  );
}
