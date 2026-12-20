import { money, pct, toNumber } from "./shared";

type Props = { current: number; target: number };

export function CounterDelta({ current, target }: Props) {
  const from = toNumber(current);
  const to = toNumber(target);
  const delta = to - from;
  const share = from > 0 ? (delta / from) * 100 : 0;
  const width = Math.min(100, Math.abs(share) * 4);

  return (
    <div className={`or-delta ${delta >= 0 ? "or-delta-up" : "or-delta-down"}`}>
      <div className="or-delta-row">
        <span className="or-delta-amount">{delta >= 0 ? "+" : ""}{money(delta)}</span>
        <span className="or-delta-pct">{pct(share, 1)}</span>
      </div>
      <div className="or-delta-bar">
        <span style={{ width: `${width}%` }} />
      </div>
      <div className="or-delta-note">
        {money(to)} target · {money(from)} current
      </div>
    </div>
  );
}
