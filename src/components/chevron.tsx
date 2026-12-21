const PATHS = { r: "M9 5l7 7-7 7", l: "M15 5l-7 7 7 7", u: "M5 15l7-7 7 7" };

/** Inline chevron sized to the surrounding text (1em). */
export function Chevron({ dir = "r", className }: { dir?: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      style={{ display: "inline-block", verticalAlign: "-0.125em", flexShrink: 0 }}
    >
      <path d={PATHS[dir]} />
    </svg>
  );
}
