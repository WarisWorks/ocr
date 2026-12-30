import "./idirak-launch.css";

// Match the app icon on the OS launch screen in either orientation.
const sizes = [
  [320, 568, 2],
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [420, 912, 3],
  [440, 956, 3],
  [360, 780, 3],
] as const;

export function LaunchLinks() {
  return (
    <>
      <link rel="apple-touch-icon" sizes="180x180" href="/idirak-launch/apple.png" />
      {sizes.flatMap(([width, height, ratio]) =>
        (["portrait", "landscape"] as const).map(orientation => {
          const [w, h] = orientation === "portrait" ? [width, height] : [height, width];
          const file = (w * ratio) + "x" + (h * ratio) + ".png";
          return (
            <link
              key={file}
              rel="apple-touch-startup-image"
              href={"/idirak-launch/ios/" + file}
              media={'(device-width: ' + width + 'px) and (device-height: ' + height + 'px) and (-webkit-device-pixel-ratio: ' + ratio + ') and (orientation: ' + orientation + ')'}
            />
          );
        })
      )}
    </>
  );
}

// The script runs before hydration, independently of the main application bundle.
const startLaunch = String.raw`(() => {
  const installed = navigator.standalone ||
    matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches ||
    matchMedia('(display-mode: minimal-ui)').matches;
  if (!installed || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Start only on the app's entry page. Keep shares, shortcuts and back/forward instant.
  const page = location.pathname.replace(/\/+$/, '') || '/';
  if (!["/"].includes(page) || (location.hash && location.hash !== '#/')) return;
  const navigation = performance.getEntriesByType('navigation')[0];
  if ((navigation && navigation.type !== 'navigate') || document.referrer.startsWith(location.origin + '/')) return;
  if ([...new URLSearchParams(location.search).keys()].some(key =>
    !['source', 'pwa', 'lang', 'locale', 'standalone'].includes(key) && !key.startsWith('utm_')
  )) return;

  const screen = document.getElementById('idirak-launch');
  if (!screen) return;
  const dismiss = () => {
    screen.hidden = true;
    window.removeEventListener('pagehide', dismiss);
    document.removeEventListener('keydown', dismiss);
  };
  screen.addEventListener('animationend', event => {
    if (event.target === screen) dismiss();
  });
  screen.addEventListener('click', dismiss, { once: true });
  window.addEventListener('pagehide', dismiss, { once: true });
  document.addEventListener('keydown', dismiss, { once: true });
  // A cancelled animation or a slow app bundle must never block the user.
  setTimeout(dismiss, 2300);
  screen.hidden = false;
})();`;

export function IdirakLaunch() {
  return (
    <>
      <div id="idirak-launch" dir="ltr" aria-hidden="true" hidden suppressHydrationWarning>
        <span className="il-scene">
          <span className="il-field"></span>
          <span className="il-ring"></span>
          <span className="il-mark"></span>
          <span className="il-title" lang="en" dir="ltr">UyghurAI OCR<span className="il-pulse"><i /><i /><i /><i /><i /></span></span>
        </span>
        <span className="il-brand">idirak</span>
      </div>
      <script id="idirak-launch-start" dangerouslySetInnerHTML={{ __html: startLaunch }} />
    </>
  );
}
