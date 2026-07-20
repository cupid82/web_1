// Gallery.jsx — a hub that showcases the design experiences that were built
// in the omelette / DC design tool and shipped as self-contained pages.
//
// WHY these open as separate pages (not React components):
// Each experience is a standalone HTML page that carries its OWN runtime
// (public/experiences/support.js) plus GSAP / a starfield canvas / custom
// <image-slot> elements. They render themselves faithfully with zero porting.
// The files live in `public/experiences/`, so Vite serves them at
// `/experiences/<name>` in dev and copies them into the build untouched.
// We just link to them — clicking a card opens that immersive page.

// One entry per experience. `href` is a real URL under /experiences/.
// `theme` drives the little CSS-gradient preview tile so the gallery stays
// light (no big screenshot assets shipped).
const EXPERIENCES = [
  {
    slug: 'website-frontend',
    href: '/experiences/website-frontend.dc.html',
    title: 'Website Frontend',
    tag: 'Onboarding',
    blurb:
      'The sign-in → welcome journey: a username gate, then a scroll story with a paper plane that flies an S-curve as you read. (The design reference for this very app.)',
    theme:
      'radial-gradient(ellipse at 50% 20%, #2a2a2a 0%, #000 70%), linear-gradient(120deg,#e8dcc0,#8f8163)',
    accent: '#e8dcc0',
  },
  {
    slug: 'scroll-experience',
    href: '/experiences/scroll-experience.dc.html',
    title: 'Scroll Experience',
    tag: 'W.1 · v1',
    blurb:
      'The first studio landing cut: a wire-frame monogram that draws itself, a pinned 3D work carousel, and a light "vision" interlude. GSAP-driven.',
    theme:
      'radial-gradient(ellipse at 50% 40%, #141414 0%, #000 72%), linear-gradient(140deg,#cdbf9e,#4a4436)',
    accent: '#cdbf9e',
  },
  {
    slug: 'scroll-experience-v2',
    href: '/experiences/scroll-experience-v2.dc.html',
    title: 'Scroll Experience v2',
    tag: 'W.1 · v2',
    blurb:
      'Colour arrives: a floating glass prism, drifting orbs, and a "WEBONE" title that shimmers letter by letter over a violet backdrop.',
    theme:
      'radial-gradient(ellipse at 50% 40%, #1a1030 0%, #000 74%), linear-gradient(135deg,#f0abfc,#7c3aed)',
    accent: '#f0abfc',
  },
  {
    slug: 'scroll-experience-v3',
    href: '/experiences/scroll-experience-v3.dc.html',
    title: 'Scroll Experience v3',
    tag: 'W.1 · v3',
    blurb:
      'The most polished cut: a real-time starfield that warps as you scroll, an Anton marquee, and mouse-reactive parallax throughout.',
    theme:
      'radial-gradient(ellipse at 50% 30%, #120a1c 0%, #000 70%), radial-gradient(circle at 30% 60%, rgba(240,171,252,.5), transparent 55%)',
    accent: '#f0abfc',
    featured: true,
  },
  {
    slug: 'stellar-scroll-standalone',
    href: '/experiences/stellar-scroll-standalone.html',
    title: 'Stellar Scroll',
    tag: 'Exported bundle',
    blurb:
      'The v3 experience exported as one self-contained file — fonts, scripts and all inlined. Opens and runs with no network. Great for sharing offline.',
    theme:
      'radial-gradient(ellipse at 50% 50%, #0d0714 0%, #000 75%), radial-gradient(circle at 70% 30%, rgba(167,139,250,.4), transparent 50%)',
    accent: '#a78bfa',
  },
];

export default function Gallery({ onBack }) {
  return (
    <div className="gallery">
      <button className="corner-btn left" onClick={onBack}>← Back</button>

      <header className="gallery-head">
        <p className="gallery-kicker">Web_1 · front-end work</p>
        <h1>Design experiences</h1>
        <p className="gallery-sub">
          Five immersive pages built alongside this app. Each opens in a new tab
          and runs on its own.
        </p>
      </header>

      <div className="gallery-grid">
        {EXPERIENCES.map((xp) => (
          <a
            key={xp.slug}
            className={'xp-card' + (xp.featured ? ' featured' : '')}
            href={xp.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="xp-thumb" style={{ background: xp.theme }}>
              {xp.featured && <span className="xp-badge">Latest</span>}
              <span className="xp-thumb-mono" style={{ color: xp.accent }}>W.1</span>
            </div>
            <div className="xp-body">
              <div className="xp-row">
                <h2>{xp.title}</h2>
                <span className="xp-tag" style={{ color: xp.accent }}>{xp.tag}</span>
              </div>
              <p>{xp.blurb}</p>
              <span className="xp-open" style={{ color: xp.accent }}>Open experience ↗</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
