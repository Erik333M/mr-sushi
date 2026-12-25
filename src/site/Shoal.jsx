import { useEffect, useRef, useState } from 'react';
import { createShoal } from './shoal-engine';

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let restPreferred = false; // remembered while moving between pages

export default function Shoal({ colours, count, zone, hint }) {
  const canvas = useRef(null);
  const shoal = useRef(null);
  const [paused, setPaused] = useState(restPreferred);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    shoal.current = createShoal(canvas.current, { colours, count, zone });
    const eye = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    eye.observe(canvas.current);
    return () => { eye.disconnect(); shoal.current.destroy(); };
    // Each page mounts its own shoal; its settings never change while mounted.
  }, []);

  useEffect(() => {
    if (still || paused || !seen) shoal.current.stop();
    else shoal.current.start();
  }, [paused, seen]);

  const feed = (e) => {
    if (still || paused) return;
    const box = canvas.current.getBoundingClientRect();
    shoal.current.feed(e.clientX - box.left, e.clientY - box.top);
  };

  return (
    <>
      <canvas ref={canvas} className="shoal" aria-hidden="true" onClick={feed} />
      {!still && (
        <p className="shoal-note">
          {hint && !paused && <span>Tap to toss the fish some rice</span>}
          <button type="button" className="plain" onClick={() => { restPreferred = !paused; setPaused(!paused); }}>
            {paused ? 'Let the fish swim' : 'Pause the fish'}
          </button>
        </p>
      )}
    </>
  );
}
