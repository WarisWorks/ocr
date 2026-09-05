/**
 * Decorative page background: three slow-drifting aurora blobs in the brand
 * colours over a faint ikat-style lattice. Purely presentational — it sits
 * behind everything and never takes pointer events.
 */
export function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="aurora-blob bg-lapis"
        style={{ inset: "-12% auto auto -8%", width: "46vw", height: "46vw" }}
      />
      <div
        className="aurora-blob bg-saffron"
        style={{
          inset: "auto -10% -14% auto",
          width: "40vw",
          height: "40vw",
          animationDelay: "-9s",
        }}
      />
      <div
        className="aurora-blob bg-ember"
        style={{
          inset: "38% 12% auto auto",
          width: "26vw",
          height: "26vw",
          opacity: 0.28,
          animationDelay: "-17s",
        }}
      />

      {/* Ikat lattice — diagonal threads, barely there. */}
      <div
        className="absolute inset-0 opacity-[0.05] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 14px)",
          maskImage: "radial-gradient(120% 80% at 50% 0%, #000 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(120% 80% at 50% 0%, #000 20%, transparent 75%)",
        }}
      />
    </div>
  );
}
