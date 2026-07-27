// Landing.jsx — the site's front door.
//
// It shows the polished "Scroll Experience v3" page (the marketing landing)
// full-screen. That page is self-contained and runs on its own runtime
// (see public/experiences/), so we host it in an iframe rather than porting it.
export default function Landing() {
  return (
    <iframe
      className="landing-frame"
      src="/experiences/scroll-experience-v3.dc.html"
      title="Web_1 — landing"
    />
  );
}
