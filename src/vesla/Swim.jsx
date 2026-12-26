import { useEffect, useRef } from 'react';
import { createFish, drawFish, middle, settle, swim } from './betta';

// Places the fish visits, as parts of the window. Some lie outside, so it leaves and comes back.
const ROUTE = [[0.62, 0.3], [0.16, 0.42], [-0.2, 0.75], [0.3, 0.72], [0.8, 0.6], [1.22, 0.32], [0.75, 0.2], [0.35, 0.5], [0.6, 0.85], [1.1, 0.7]];
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Swim({ paused, calm }) {
  const canvas = useRef(null);
  const engine = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const c = el.getContext('2d');
    let w = 0, h = 0, frame = 0, last = 0, stop = 0, since = 0, rush = 0, seen = window.scrollY, fish;

    const paint = () => {
      c.clearRect(0, 0, w, h);
      drawFish(c, fish);
    };
    const size = () => {
      const { clientWidth, clientHeight } = el;
      if (clientWidth === w && clientHeight === h) return;
      w = clientWidth;
      h = clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      el.width = w * ratio;
      el.height = h * ratio;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      const length = Math.max(230, Math.min(520, w * 0.34));
      if (!fish) fish = calm ? createFish(length, w * 0.6, h * 0.24, -0.5) : createFish(length, w * 0.86, h * 0.2, Math.PI * 0.92);
      fish.length = length;
      fish.gap = (length * 0.42) / (fish.spine.length - 1);
      settle(fish);
      paint();
    };
    const tick = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
      last = now;
      // Scrolling drags the fish a little, like water, and makes it hurry.
      const moved = Math.max(-h, Math.min(h, window.scrollY - seen));
      seen = window.scrollY;
      rush += (Math.min(1.7, Math.abs(moved) / dt / 1400) - rush) * Math.min(1, dt * 3);
      fish.y -= moved * 0.22;
      for (const p of fish.spine) p.y -= moved * 0.22;
      const tail = middle(fish);
      const lost = fish.y < -h * 0.6 || fish.y > h * 1.6;
      const [px, py] = ROUTE[stop];
      since += dt;
      if (since > 9 || Math.hypot(px * w - fish.x, py * h - fish.y) < fish.length * 0.45) {
        stop = (stop + 1) % ROUTE.length;
        since = 0;
      }
      swim(fish, px * w, py * h, 1 + rush + (lost ? 1.4 : 0), dt);
      const reach = fish.length;
      const visible = tail.x > -reach && tail.x < w + reach && tail.y > -reach && tail.y < h + reach;
      if (visible) paint();
      else c.clearRect(0, 0, w, h);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      seen = window.scrollY;
      frame = requestAnimationFrame(tick);
    };
    engine.current = { start, stop: () => cancelAnimationFrame(frame) };
    const watch = new ResizeObserver(size);
    watch.observe(el);
    size();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [calm]);

  useEffect(() => {
    if (calm) return;
    if (paused) engine.current.stop();
    else engine.current.start();
  }, [paused, calm]);

  return <canvas ref={canvas} className={`swim ${calm ? 'calm' : ''}`} aria-hidden="true" />;
}
