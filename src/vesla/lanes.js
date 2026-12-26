// Finds the empty stripes of the page: full-width bands with no words, prices or buttons in them.
// The fish swims only there, on every page, in every language and at every screen size.
const WORDS = 'main :is(h1, h2, h3, p, dt, dd, b, pre, .btn, .more, .plus, .counter, .pills li, .pickup, .lines li)';
// These sections cover the fish with their own colour.
const SOLID = 'main :is(.show, .lane, .big-set, .ribbon, .finish, .chips), footer';

const box = (el) => el.getBoundingClientRect();
const obstacles = () => [...document.querySelectorAll(`${WORDS}, ${SOLID}`)]
  .map((el) => { const r = box(el); return { el, top: r.top, bottom: r.bottom, size: r.width * r.height }; })
  .filter((o) => o.size > 0 && o.bottom > -innerHeight && o.top < innerHeight * 2);

export function findLanes(head, height) {
  const lanes = [];
  let above = null;
  let edge = box(document.querySelector('main')).top;
  for (const o of obstacles().sort((a, b) => a.top - b.top)) {
    if (o.top > edge) {
      const top = Math.max(edge, head);
      const bottom = Math.min(o.top, height);
      if (bottom - top > 0) lanes.push({ above, below: o.el, room: bottom - top, off: o.top - (top + bottom) / 2 });
    }
    if (o.bottom > edge) {
      edge = o.bottom;
      above = o.el;
    }
  }
  return lanes;
}

// Where the lane is right now. It is tied to the words below it, so it scrolls with the page.
export function placeOf(lane) {
  if (!lane.below.isConnected || (lane.above && !lane.above.isConnected)) return null;
  const bottom = box(lane.below).top;
  const top = lane.above ? box(lane.above).bottom : box(document.querySelector('main')).top;
  return { top, bottom, y: bottom - lane.off };
}

export const isFree = (top, bottom) => obstacles().every((o) => o.bottom <= top || o.top >= bottom);
