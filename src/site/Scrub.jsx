import { useEffect, useRef } from 'react';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Plays a drawing with the scroll. Visitors who prefer less motion get the finished picture, with no long scroll.
export default function Scrub({ tone, draw, title, hint }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const text = useRef(null);

  useEffect(() => {
    const c = canvas.current.getContext('2d');
    const box = { w: 0, h: 0, top: 0 };
    let shown = calm ? 1 : -1;
    let frame = 0;

    const target = () => {
      const { top, height } = section.current.getBoundingClientRect();
      return Math.max(0, Math.min(1, -top / Math.max(1, height - box.h)));
    };
    const paint = () => {
      c.clearRect(0, 0, box.w, box.h);
      draw(c, box, shown);
    };
    // Ease towards the scroll position so a mouse wheel's jumps look smooth; stop once there.
    const follow = () => {
      frame = 0;
      const goal = target();
      if (shown === goal) return;
      shown = shown < 0 || Math.abs(goal - shown) < 0.0008 ? goal : shown + (goal - shown) * 0.2;
      paint();
      if (shown !== goal) frame = requestAnimationFrame(follow);
    };
    const wake = () => { if (!calm && !frame) frame = requestAnimationFrame(follow); };

    const watch = new ResizeObserver(() => {
      const size = canvas.current.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);
      box.w = size.width;
      box.h = size.height;
      box.top = text.current.offsetTop + text.current.offsetHeight;
      canvas.current.width = Math.round(box.w * ratio);
      canvas.current.height = Math.round(box.h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (shown < 0) shown = target();
      paint();
    });
    watch.observe(canvas.current);
    watch.observe(text.current);
    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener('scroll', wake);
    };
  }, [draw]);

  return (
    <section ref={section} className={`scrub ${tone} ${calm ? 'at-rest' : ''}`}>
      <div className="stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={text}>
          <h2>{title}</h2>
          {!calm && <p>{hint}</p>}
        </div>
      </div>
    </section>
  );
}
