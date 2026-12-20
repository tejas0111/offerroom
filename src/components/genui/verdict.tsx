type Props = { grade: string; headline: string; detail?: string | null };

function tone(grade: string): "good" | "mid" | "bad" {
  const first = grade.trim().charAt(0).toUpperCase();
  if (first === "A" || first === "B") return "good";
  if (first === "C") return "mid";
  return "bad";
}

export function Verdict({ grade, headline, detail }: Props) {
  return (
    <section className={`or-verdict or-verdict-${tone(grade)}`}>
      <div className="or-grade" aria-label={`Grade ${grade}`}>
        {grade}
      </div>
      <div className="or-verdict-copy">
        <div className="or-verdict-headline">{headline}</div>
        {detail ? <div className="or-verdict-detail">{detail}</div> : null}
      </div>
    </section>
  );
}
