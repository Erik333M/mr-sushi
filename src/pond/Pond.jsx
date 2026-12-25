import { useEffect, useRef, useState } from 'react';
import { createPond } from './scene';

/** The pond sits behind the whole page and shows through every element marked data-pond. */
export default function Pond({ paused }) {
  const waterRef = useRef(null);
  const koiRef = useRef(null);
  const pondRef = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const pond = createPond(waterRef.current, koiRef.current);
    pondRef.current = pond;
    const calm = document.querySelector('[data-calm]');
    const measure = () => {
      const r = calm?.getBoundingClientRect();
      pond.setCalm(r && r.bottom > 0 ? { left: r.left - 60, right: r.right + 30, top: r.top - 50, bottom: r.bottom + 40 } : null);
    };
    const resizes = new ResizeObserver(() => {
      pond.resize();
      measure();
    });
    resizes.observe(koiRef.current);

    const showing = new Set();
    const windows = new IntersectionObserver((entries) => {
      for (const e of entries) showing[e.isIntersecting ? 'add' : 'delete'](e.target);
      setVisible(showing.size > 0);
    });
    document.querySelectorAll('[data-pond]').forEach((el) => windows.observe(el));

    const feed = (e) => {
      if (e.target.closest('[data-pond]') && !e.target.closest('a, button')) pond.feed(e.clientX, e.clientY);
    };
    window.addEventListener('click', feed);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      pond.stop();
      resizes.disconnect();
      windows.disconnect();
      window.removeEventListener('click', feed);
      window.removeEventListener('scroll', measure);
    };
  }, []);

  useEffect(() => {
    if (paused || !visible) pondRef.current.stop();
    else pondRef.current.start();
  }, [paused, visible]);

  return (
    <div className="pond" aria-hidden="true">
      <canvas ref={waterRef} />
      <canvas ref={koiRef} />
    </div>
  );
}
