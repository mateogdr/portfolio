/**
 * MG in one line: the right stem of the M is the back of the G.
 * The bar of the G carries the accent. Same drawing as app/icon.svg.
 */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" fill="none" strokeWidth="3.4" className={className} aria-hidden="true">
      <path d="M3 25V3.6L11.5 14.6L20 3.6V25H37V14.4" stroke="currentColor" strokeLinejoin="round" />
      <path d="M20 3.6H37" stroke="currentColor" />
      <path d="M38.7 14.4H28" stroke="var(--accent)" />
    </svg>
  );
}
