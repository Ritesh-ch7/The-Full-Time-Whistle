/**
 * Endless editorial marquee strip. Content is duplicated once and the track
 * animates -50%, so the loop is seamless. CSS-only animation.
 */
export default function Marquee({
  items,
  className = "",
  reverse = false,
  duration = 28,
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
  duration?: number;
}) {
  const strip = (
    <>
      {items.map((item, i) => (
        <span key={i} className="flex items-center shrink-0">
          <span className="px-6 sm:px-10">{item}</span>
          <span className="text-[var(--color-gold)] opacity-60">•</span>
        </span>
      ))}
    </>
  );

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`} aria-hidden="true">
      <div
        className={`marquee-track ${reverse ? "reverse" : ""}`}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {strip}
        {strip}
      </div>
    </div>
  );
}
