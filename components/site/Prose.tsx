export function Prose({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`prose-x text-lg leading-9 text-ink/85 ${className}`}>
      {text
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}
