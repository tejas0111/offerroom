type Props = { source: string; detail?: string | null };

export function SourceLine({ source, detail }: Props) {
  const sample = /sample/i.test(source) || /sample/i.test(detail ?? "");
  return (
    <p className={`or-source ${sample ? "or-source-sample" : ""}`}>
      <span className="or-source-dot" aria-hidden />
      <span>
        {source}
        {detail ? ` · ${detail}` : ""}
      </span>
    </p>
  );
}
