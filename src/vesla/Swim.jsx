import { useEffect, useRef, useState } from 'react';
import { createFish, createPainter, middleOf, settle, swim } from './betta';

// Places the fish visits, as parts of the window. Some lie outside, so it leaves and comes back.
const ROUTE = [[0.62, 0.3], [0.16, 0.42], [-0.2, 0.75], [0.3, 0.72], [0.8, 0.6], [1.22, 0.32], [0.75, 0.2], [0.35, 0.5], [0.6, 0.85], [1.1, 0.7]];
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Swim({ paused, calm }) {
  const canvas = useRef(null);
  const engine = useRef(null);
  // Phones may drop the graphics context of a page in the background: start again on a fresh canvas.
  const [life, setLife] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    const painter = createPainter(el, () => fish && painter.draw(fish));
    if (!painter) return undefined;
    const revive = () => setLife((n) => n + 1);
    el.addEventListener('webglcontextlost', revive);
    let w = 0, h = 0, frame = 0, last = 0, stop = 0, since = 0, rush = 0, away = 0, seen = window.scrollY, fish;

    const size = () => {
      const { clientWidth, clientHeight } = el;
      if (clientWidth === w && clientHeight === h) return;
      w = clientWidth;
      h = clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      painter.resize(w, h, ratio);
      const length = Math.max(250, Math.min(600, w * 0.36));
      if (!fish) fish = calm ? createFish(length, w * 0.6, h * 0.24, -0.5) : createFish(length, w * 0.72, h * 0.3, Math.PI * 0.9);
      fish.length = length;
      fish.gap = length / (fish.spine.length - 1);
      settle(fish);
      painter.draw(fish);
    };
    const tick = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
      last = now;
      // Its entrance waits until the photo is here, so nobody misses it.
      if (!painter.ready()) {
        seen = window.scrollY;
        frame = requestAnimationFrame(tick);
        return;
      }
      // Scrolling drags the fish a little, like water, and makes it hurry.
      const moved = Math.max(-h, Math.min(h, window.scrollY - seen));
      seen = window.scrollY;
      rush += (Math.min(1.7, Math.abs(moved) / dt / 1400) - rush) * Math.min(1, dt * 3);
      fish.y -= moved * 0.22;
      for (const p of fish.spine) p.y -= moved * 0.22;
      const tail = middleOf(fish);
      const lost = fish.y < -h * 0.6 || fish.y > h * 1.6;
      const [px, py] = ROUTE[stop];
      since += dt;
      // Never gone for long: after a moment out of sight it heads back in.
      const out = fish.x < 0 || fish.x > w || fish.y < 0 || fish.y > h;
      away = out ? away + dt : 0;
      if (away > 1.2 && (px < 0 || px > 1)) stop = (stop + 1) % ROUTE.length;
      if (since > 11 || Math.hypot(px * w - fish.x, py * h - fish.y) < fish.length * 0.45) {
        stop = (stop + 1) % ROUTE.length;
        since = 0;
      }
      swim(fish, px * w, py * h, 1 + rush + (lost || away > 1.2 ? 1.4 : 0), dt);
      const reach = fish.length;
      const visible = tail.x > -reach && tail.x < w + reach && tail.y > -reach && tail.y < h + reach;
      if (visible) painter.draw(fish);
      else painter.clear();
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
      engine.current = null;
      el.removeEventListener('webglcontextlost', revive);
    };
  }, [calm, life]);

  useEffect(() => {
    if (calm || !engine.current) return;
    if (paused) engine.current.stop();
    else engine.current.start();
  }, [paused, calm, life]);

  return <canvas key={life} ref={canvas} className={`swim ${calm ? 'calm' : ''}`} aria-hidden="true" />;
}
