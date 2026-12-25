import { createWater } from './water';
import { Koi } from './koi';
import { Lily } from './lily';

// x and y are fractions of the window.
const SHOAL = [
  { x: 0.7, y: 0.4, angle: -2.5, size: 1.4, breed: 'kohaku' },
  { x: 0.83, y: 0.68, angle: -1.2, size: 1.12, breed: 'ogon' },
  { x: 0.52, y: 0.24, angle: 0.5, size: 0.95, breed: 'tancho' },
  { x: 0.9, y: 0.28, angle: 2.2, size: 1.05, breed: 'sanke' },
  { x: 0.6, y: 0.78, angle: 0.2, size: 1, breed: 'hi' },
  { x: 0.22, y: 0.2, angle: 0.1, size: 0.82, breed: 'asagi' },
  { x: 0.42, y: 0.52, angle: -0.6, size: 0.78, breed: 'kohaku' },
  { x: 0.75, y: 0.14, angle: 3, size: 0.72, breed: 'hi' },
  { x: 0.1, y: 0.42, angle: -0.4, size: 0.68, breed: 'ogon' },
];
const SMALL_SHOAL = [
  { x: 0.62, y: 0.3, angle: -2.3, size: 1.15, breed: 'kohaku' },
  { x: 0.24, y: 0.2, angle: 0.4, size: 0.9, breed: 'hi' },
  { x: 0.8, y: 0.48, angle: -2, size: 0.95, breed: 'ogon' },
  { x: 0.3, y: 0.44, angle: 0.3, size: 0.75, breed: 'sanke' },
  { x: 0.6, y: 0.14, angle: 2.6, size: 0.65, breed: 'tancho' },
];

export function createPond(waterCanvas, koiCanvas) {
  const water = createWater(waterCanvas);
  if (!water) waterCanvas.style.display = 'none';
  const ctx = koiCanvas.getContext('2d');
  const world = { w: 0, h: 0, fish: [], food: [], calm: null };
  let lilies = [];
  let drops = [];
  let dpr = 1;
  let time = 0;
  let last = 0;
  let frame = 0;
  let running = false;

  function resize() {
    const w = koiCanvas.clientWidth;
    const h = koiCanvas.clientHeight;
    if (!w || !h || (w === world.w && h === world.h)) return;
    const small = w < 700;
    dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
    koiCanvas.width = Math.round(w * dpr);
    koiCanvas.height = Math.round(h * dpr);
    water?.resize(w, h);
    const oldWidth = world.w;
    world.w = w;
    world.h = h;
    // Phones change height as their toolbar hides; only a new width restocks the pond.
    if (w !== oldWidth) {
      const unit = small ? 132 : Math.max(150, Math.min(215, w * 0.135));
      world.fish = (small ? SMALL_SHOAL : SHOAL).map(
        (k, i) => new Koi({ ...k, x: k.x * w, y: k.y * h, length: unit * k.size, seed: ((i * 0.618) % 1) + 0.05 }),
      );
      world.food = [];
    }
    lilies = (small
      ? [
          { x: w * 1.0, y: h * 0.13, r: 66, turn: 2.4, bloom: true },
          { x: w * 0.0, y: h * 0.33, r: 44, turn: 0.4 },
        ]
      : [
          { x: w * 0.965, y: h * 0.9, r: 128, turn: 3.7, bloom: true },
          { x: w * 0.845, y: h * 0.98, r: 78, turn: 5.2 },
          { x: w * 0.985, y: h * 0.62, r: 50, turn: 2.6 },
          { x: w * 0.4, y: h * 0.02, r: 74, turn: 1.2 },
          { x: w * 0.465, y: h * 0.1, r: 38, turn: 0.2 },
        ]
    ).map((l) => new Lily(l, dpr));
    if (!running) draw();
  }

  function draw() {
    water?.draw(time, drops);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, world.w, world.h);
    ctx.fillStyle = 'rgb(20,92,112)';
    ctx.globalAlpha = 0.24;
    for (const k of world.fish) k.drawShadow(ctx);
    for (const l of lilies) l.draw(ctx, time, l.shade, 26, 0.24);
    ctx.globalAlpha = 1;
    for (const k of world.fish) k.draw(ctx);
    for (const f of world.food) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.turn);
      ctx.fillStyle = 'rgba(20,92,112,.3)';
      ctx.fillRect(-3, 1, 9, 5);
      ctx.fillStyle = '#fffdf6';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.6, 2.8, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    for (const l of lilies) l.draw(ctx, time, l.image);
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    for (const k of world.fish) k.update(dt, time, world);
    for (const f of world.food) {
      if (f.eaten) ripple(f.x, f.y);
    }
    world.food = world.food.filter((f) => !f.eaten && time - f.born < 14);
    drops = drops.filter((d) => time - d.born < 5);
    draw();
    frame = requestAnimationFrame(tick);
  }

  function ripple(x, y) {
    drops = [...drops.slice(-7), { x, y, born: time }];
  }

  return {
    resize,
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    setCalm(rect) {
      world.calm = rect;
    },
    feed(x, y) {
      if (!running) return;
      ripple(x, y);
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4 + x;
        const r = i ? 14 + i * 7 : 0;
        world.food.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, turn: a, born: time });
      }
      world.food = world.food.slice(-30);
    },
  };
}
