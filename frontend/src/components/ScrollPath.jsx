import { useEffect, useRef, useState } from 'react';

// A little paper plane that flies down an S-shaped path as the user scrolls.
//
// How the smoothness works:
//  - Scrolling only updates a TARGET progress value.
//  - A requestAnimationFrame loop runs every frame, eases the plane toward
//    that target, and places it with path.getPointAtLength() — so the plane
//    always sits exactly ON the curve, even when you scroll very fast.
//    (The old version used a CSS transition, which slid the dot in a straight
//    line between two far-apart points — that's why it cut across the S.)
export default function ScrollPath() {
  const pathRef = useRef(null);   // the bright "traveled" line (also used for measuring)
  const planeRef = useRef(null);  // the plane group, moved every frame by JS
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  const { w, h } = size;

  // The S shape, scaled to the window size.
  const d = `M ${w * 0.5} ${h * 0.04}
             C ${w * 0.92} ${h * 0.22}, ${w * 0.08} ${h * 0.42}, ${w * 0.5} ${h * 0.6}
             S ${w * 0.92} ${h * 0.86}, ${w * 0.5} ${h * 0.96}`;

  useEffect(() => {
    const path = pathRef.current;
    const plane = planeRef.current;
    if (!path || !plane) return;

    const total = path.getTotalLength();
    path.style.strokeDasharray = total;

    let target = 0;   // where the scroll wants the plane (0 = top, 1 = bottom)
    let current = 0;  // where the plane actually is right now
    let raf;

    function readScroll() {
      const scrollable = document.body.scrollHeight - window.innerHeight;
      target = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
    }

    function tick() {
      // Ease toward the target: cover a fraction of the remaining distance
      // each frame. A fast scroll becomes a smooth glide along the curve.
      current += (target - current) * 0.075;
      if (Math.abs(target - current) < 0.0004) current = target;

      const lenNow = total * current;
      const pos = path.getPointAtLength(lenNow);

      // Sample just behind and just ahead of the plane to get its direction,
      // so the nose always points where it's flying.
      const back = path.getPointAtLength(Math.max(0, lenNow - 1));
      const ahead = path.getPointAtLength(Math.min(total, lenNow + 1));
      const angle = (Math.atan2(ahead.y - back.y, ahead.x - back.x) * 180) / Math.PI;

      plane.setAttribute('transform', `translate(${pos.x}, ${pos.y}) rotate(${angle})`);
      path.style.strokeDashoffset = total * (1 - current);

      raf = requestAnimationFrame(tick);
    }

    function onResize() {
      setSize({ w: window.innerWidth, h: window.innerHeight });
    }

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', onResize);
    readScroll();
    current = target; // start exactly in place — no fly-in animation on load
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [w, h]); // re-measure whenever the window size changes

  return (
    <svg className="scroll-path" width={w} height={h}>
      {/* the faint full route */}
      <path d={d} className="path-track" />

      {/* the traveled part — revealed behind the plane as you scroll */}
      <path
        ref={pathRef}
        d={d}
        className="path-progress"
        style={{ strokeDasharray: 10000, strokeDashoffset: 10000 }}
      />

      {/* the paper plane (drawn pointing right; JS rotates it to face travel).
          Shape: nose at the right, two swept-back wings, notch at the tail. */}
      <g ref={planeRef} transform="translate(-100, -100)">
        <path className="plane" d="M 13 0 L -9 -8 L -4 0 L -9 8 Z" />
      </g>
    </svg>
  );
}
