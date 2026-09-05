/**
 * Page ground: paper grain over the sand, a single soft Lapis bloom in the
 * top corner and an Ember one low on the opposite side. Flat and quiet —
 * the typography is what carries the page, not the background.
 */
export function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -start-[15%] -top-[25%] size-[55vw] rounded-full opacity-[0.13] blur-[130px] dark:opacity-[0.22]"
        style={{ background: "var(--lapis)" }}
      />
      <div
        className="absolute -bottom-[30%] -end-[10%] size-[45vw] rounded-full opacity-[0.1] blur-[130px] dark:opacity-[0.16]"
        style={{ background: "var(--ember)" }}
      />
      {/* Paper grain — the texture that keeps a flat sand ground alive. */}
      <div className="grain absolute inset-0 opacity-[0.16] mix-blend-multiply dark:opacity-[0.1] dark:mix-blend-screen" />
    </div>
  );
}
