export function Spinner({
  size = "md",
  className = "",
  label = "Loading",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const dim =
    size === "sm" ? "h-4 w-4 border-2" : size === "lg" ? "h-9 w-9 border-[3px]" : "h-6 w-6 border-2";

  return (
    <span
      role="status"
      aria-label={label}
      className={`spinner inline-block shrink-0 rounded-full border-leaf/25 border-t-leaf ${dim} ${className}`}
    />
  );
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-muted">
      <Spinner size="lg" label={label} />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function InlineLoader({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-muted">
      <Spinner size="sm" label={label || "Loading"} />
      {label}
    </span>
  );
}
