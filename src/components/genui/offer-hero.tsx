import { money, moneyShort, toNumber } from "./shared";

type Props = {
  company: string;
  role: string;
  base: number;
  bonus: number;
  equity: number;
  location?: string | null;
  level?: string | null;
  signOn?: number | null;
};

export function OfferHero({ company, role, base, bonus, equity, location, level, signOn }: Props) {
  const annual = toNumber(base) + toNumber(bonus) + toNumber(equity);
  const meta = [location, level].filter(Boolean).join(" · ");

  return (
    <section className="or-hero">
      <header className="or-hero-head">
        <div>
          <div className="or-eyebrow">{company}</div>
          <h2 className="or-role">{role}</h2>
        </div>
        {meta ? <span className="or-chip">{meta}</span> : null}
      </header>

      <div className="or-hero-total">
        <span className="or-amount">{money(annual)}</span>
        <span className="or-per">recurring / year</span>
      </div>

      <dl className="or-hero-grid">
        <div>
          <dt>Base</dt>
          <dd>{moneyShort(base)}</dd>
        </div>
        <div>
          <dt>Bonus</dt>
          <dd>{moneyShort(bonus)}</dd>
        </div>
        <div>
          <dt>Equity / yr</dt>
          <dd>{moneyShort(equity)}</dd>
        </div>
        <div>
          <dt>Sign-on</dt>
          <dd>{signOn ? moneyShort(signOn) : "–"}</dd>
        </div>
      </dl>
    </section>
  );
}
