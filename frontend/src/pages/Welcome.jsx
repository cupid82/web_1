import ScrollBackground from '../components/ScrollBackground.jsx';
import ScrollPath from '../components/ScrollPath.jsx';

// Black theme for now — each section is black with a very subtle glow
// coming from a different direction, so the crossfade is still alive.
//
// 👉 To use REAL PHOTOS later: drop image files into the `public/` folder
//    (e.g. public/bg1.jpg) and replace a line below with:
//        'url(/bg1.jpg) center / cover no-repeat',
const backgrounds = [
  'radial-gradient(ellipse at 50% 0%, #1c1c1c 0%, #000 65%)',
  'radial-gradient(ellipse at 85% 50%, #171717 0%, #000 60%)',
  'radial-gradient(ellipse at 15% 50%, #171717 0%, #000 60%)',
  'radial-gradient(ellipse at 50% 100%, #1c1c1c 0%, #000 65%)',
];

// The full welcome experience shown once a username is saved.
export default function Welcome({ username, onReset }) {
  return (
    <>
      {/* The changing backgrounds sit behind everything */}
      <ScrollBackground backgrounds={backgrounds} />

      {/* The S-shaped path with the glowing cursor that follows your scroll */}
      <ScrollPath />

      {/* Small always-visible reset button in the corner */}
      <button className="corner-btn" onClick={onReset}>Reset</button>

      {/* Section 1 — the welcome panel you asked for */}
      <section className="hero">
        <div className="panel">
          <h1>hey, {username} 👋</h1>
          <p>It's our honor to have you here.</p>
          <p>If you're using this service, you're truly one of the top individuals out there.</p>
          <p className="hint">Scroll down ↓</p>
        </div>
      </section>

      {/* Section 2 */}
      <section className="hero">
        <div className="panel">
          <h2>You're one of the few.</h2>
          <p>This isn't for everyone — and that's exactly the point.</p>
        </div>
      </section>

      {/* Section 3 */}
      <section className="hero">
        <div className="panel">
          <h2>Built for people who move fast.</h2>
          <p>Everything here is designed to get out of your way.</p>
        </div>
      </section>

      {/* Section 4 — final glassy oval call-to-action */}
      <section className="hero">
        <button
          className="cta-oval"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <span className="cta-oval-text">Get started</span>
        </button>
      </section>
    </>
  );
}
