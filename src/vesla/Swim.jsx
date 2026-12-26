import { useEffect, useRef, useState } from 'react';
import { createFish, createPainter, settle, swim } from './betta';
import { findLanes, isFree, placeOf } from './lanes';

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Half of the height the fish needs, with fins, tail beat and shadow, as a part of its length.
const HALF = 0.72;
const SMALLEST = 100;

export default function Swim({ paused, calm }) {
  const canvas = useRef(null);
  const rest = useRef(paused || calm);
  rest.current = paused || calm;
  // Phones may drop the graphics context of a page in the background: start again on a fresh canvas.
  const [life, setLife] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    const painter = createPainter(el);
    if (!painter) return undefined;
    const revive = () => setLife((n) => n + 1);
    el.addEventListener('webglcontextlost', revive);
    let w = 0, h = 0, frame = 0, last = 0, checked = 0, seen = window.scrollY, rush = 0, wait = 0, clock = 0;
    let fish = null, lane = null, way = -1, y = 0, slack = 0, fresh = true, drawn = false;

    const size = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      painter.resize(w, h, Math.min(devicePixelRatio || 1, 2));
      fish = null;
      fresh = true;
    };
    // Choose a lane and let the fish in from one side. On a new page it is already on its way.
    const enter = () => {
      const biggest = Math.max(250, Math.min(600, w * 0.36));
      const head = document.querySelector('.top').getBoundingClientRect().bottom;
      const lanes = findLanes(head, h).map((l) => ({ ...l, length: Math.min(biggest, l.room / (HALF * 2)) })).filter((l) => l.length >= SMALLEST);
      if (!lanes.length) return;
      const best = Math.max(...lanes.map((l) => l.length));
      const good = lanes.filter((l) => l.length > best * (fresh ? 0.99 : 0.65));
      lane = good[Math.floor(Math.random() * good.length)];
      const { length } = lane;
      y = placeOf(lane).y;
      slack = Math.min(length * 0.3, lane.room / 2 - length * HALF);
      way = fresh ? -1 : -way;
      const x = fresh ? w * (w < 700 ? 0.5 : 0.66) : way > 0 ? 0 : w;
      fish = createFish(length, x, y, way > 0 ? 0 : Math.PI);
      fresh = false;
      clock = 0;
    };
    const leave = (pause) => {
      fish = null;
      wait = pause;
      if (drawn) painter.clear();
      drawn = false;
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
      last = now;
      // Its entrance waits until the photo is here, so nobody misses it.
      if (!painter.ready()) return;
      const moved = Math.abs(window.scrollY - seen);
      seen = window.scrollY;
      rush += (Math.min(1, moved / dt / 1800) - rush) * Math.min(1, dt * 3);
      if (!fish) {
        wait -= dt;
        if (wait > 0) return;
        enter();
        if (!fish) { wait = 0.3; return; }
      }
      const place = placeOf(lane);
      if (!place) {
        // Another page opened.
        fresh = true;
        leave(0.05);
        return;
      }
      const half = fish.length * HALF + slack;
      const top = place.y - half;
      const bottom = place.y + half;
      const blocked = top < place.top - 1 || bottom > place.bottom + 1 || (now - checked > 400 && !isFree(top + 1, bottom - 1));
      if (now - checked > 400) checked = now;
      if (blocked || bottom < 0 || top > h) {
        if (rest.current) fresh = true;
        leave(0.25);
        return;
      }
      // The fish stays with its lane while the page scrolls.
      const shift = place.y - y;
      y = place.y;
      fish.y += shift;
      for (const p of fish.spine) p.y += shift;
      if (rest.current) {
        settle(fish);
        if (drawn && !shift) return;
      } else {
        clock += dt;
        const aim = y + Math.sin(clock * 0.8) * slack;
        const pace = Math.max(1, Math.min(2.2, (w + fish.length * 2) / (fish.length * 0.35 * 13)));
        swim(fish, fish.x + way * fish.length * 1.4, aim, pace + rush, dt);
        fish.y = Math.max(y - slack, Math.min(y + slack, fish.y));
        settle(fish);
      }
      painter.draw(fish, place.top, place.bottom);
      drawn = true;
      const tail = fish.spine[fish.spine.length - 1].x;
      if (way > 0 ? tail > w + fish.length * 0.1 : tail < -fish.length * 0.1) leave(0.5);
    };
    const watch = new ResizeObserver(size);
    watch.observe(el);
    size();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      el.removeEventListener('webglcontextlost', revive);
    };
  }, [life]);

  return <canvas key={life} ref={canvas} className="swim" aria-hidden="true" />;
}
