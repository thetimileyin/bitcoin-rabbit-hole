/**
 * The wordmark's glyph: a hole seen from above, a set of
 * concentric openings falling away off-centre. One simple geometric mark.
 */
export function RabbitMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.5" cy="17.5" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="19" cy="19" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="2.2" fill="var(--accent)" />
    </svg>
  );
}
