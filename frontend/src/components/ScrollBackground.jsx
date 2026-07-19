import { useState, useEffect } from 'react';

// Renders a stack of full-screen backgrounds that CROSSFADE as the user scrolls.
// `backgrounds` is an array of CSS background values (gradients OR images).
export default function ScrollBackground({ backgrounds }) {
  const [active, setActive] = useState(0); // which background is currently shown

  useEffect(() => {
    function onScroll() {
      // How far down the page are we? 0 = very top, 1 = very bottom.
      const scrollable = document.body.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;

      // Turn that progress into an index in our backgrounds array.
      const index = Math.min(
        backgrounds.length - 1,
        Math.floor(progress * backgrounds.length)
      );
      setActive(index);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once so the first background is correct on load
    return () => window.removeEventListener('scroll', onScroll); // cleanup
  }, [backgrounds.length]);

  return (
    <div className="bg-layers">
      {backgrounds.map((bg, i) => (
        <div
          key={i}
          className="bg-layer"
          style={{ background: bg, opacity: i === active ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
