import { useEffect, useRef } from 'react';

// Landing.jsx — the site's front door.
//
// It shows the polished "Scroll Experience v3" page (the marketing landing)
// full-screen. That page is self-contained and runs on its own runtime
// (see public/experiences/), so we host it in an iframe rather than porting it.
//
// The page's final "Get started" CTA posts { type: 'w1-enter-app' } up to us
// (see the backToTop handler in scroll-experience-v3.dc.html); if an onEnter
// handler is provided we call it. As the app's final page there's nothing
// after it, so onEnter is optional.
export default function Landing({ onEnter }) {
  const ref = useRef(null);

  useEffect(() => {
    function onMsg(e) {
      // Only accept our handshake, and only from THIS iframe (same-origin).
      if (e.source !== ref.current?.contentWindow) return;
      if (e.data && e.data.type === 'w1-enter-app') onEnter?.();
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [onEnter]);

  return (
    <iframe
      ref={ref}
      className="landing-frame"
      src="/experiences/scroll-experience-v3.dc.html"
      title="Web_1 — landing"
    />
  );
}
