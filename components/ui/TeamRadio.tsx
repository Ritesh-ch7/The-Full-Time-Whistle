/** Heights of the voice trace, in percent. */
const TRACE = [
  14, 20, 16, 28, 24, 36, 30, 42, 34, 26, 44, 38, 30, 52, 60, 48, 40, 56, 72, 100, 86, 66, 92, 76,
  54, 68, 48, 40, 52, 42, 34, 46, 36, 28, 40, 30, 24, 32, 22, 26, 18, 22, 14, 16,
];

/* ─── Team radio, the way the broadcast shows it ────────────────────────── */
export default function TeamRadio({ className = "" }: { className?: string }) {
  return (
    <figure
      aria-label="Team radio"
      className={`border-l-4 border-accent-gold bg-[rgba(8,8,10,0.88)] px-5 py-4 ${className}`}
    >
      <div aria-hidden="true" className="flex items-end gap-4">
        <span className="poster -skew-x-[8deg] text-6xl text-accent-gold">7</span>
        <div className="flex h-10 flex-1 items-end gap-[2px] border-b-2 border-accent-gold">
          {TRACE.map((h, i) => (
            <span
              key={i}
              className="voice-bar flex-1 bg-accent-gold"
              style={{ height: `${h}%`, animationDelay: `${-((i * 7) % 12) / 10}s` }}
            />
          ))}
        </div>
        <span className="poster -skew-x-[8deg] text-right text-2xl leading-[0.95] text-chalk">
          Ritesh
          <span className="block text-accent-gold">Radio</span>
        </span>
      </div>
      <blockquote className="mt-4 font-display text-xl font-bold leading-[1.15] text-accent-gold text-balance sm:text-2xl">
        &ldquo;Life is a race. Being in an F1 car just makes it more interesting.&rdquo;
      </blockquote>
      <div className="radio-reply mt-3">
        <p className="text-sm text-[rgba(240,237,230,0.72)]">Pit wall</p>
        <blockquote className="font-display text-xl font-bold leading-[1.15] text-chalk">
          &ldquo;Copy that. Lights out soon.&rdquo;
        </blockquote>
      </div>
    </figure>
  );
}
