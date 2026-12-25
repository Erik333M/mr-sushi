// Stick fish: one line for the body and tail, sticks for fins, a dot for an eye. Seen from the side.
const JOINTS = 10;
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const turn = (from, to) => ((to - from + Math.PI * 3) % TAU) - Math.PI;

function makeFish(zone, length, colour) {
  const x = rand(zone.x0, zone.x1);
  const y = rand(zone.y0, zone.y1);
  const angle = Math.random() < 0.5 ? rand(-0.4, 0.4) : Math.PI + rand(-0.4, 0.4);
  const gap = length / JOINTS;
  return {
    x, y, angle, length, gap, colour,
    roll: Math.cos(angle) < 0 ? -1 : 1, // -1 swims left, 1 swims right; passes through 0 in a turn
    pace: rand(0.45, 0.62), speed: length * 0.4, phase: rand(0, TAU), mood: rand(0, 100),
    spine: Array.from({ length: JOINTS }, (_, i) => ({ x: x - Math.cos(angle) * gap * i, y: y - Math.sin(angle) * gap * i })),
  };
}

function swim(f, zone, rice, dt) {
  f.mood += dt;
  let want = f.angle + Math.sin(f.mood * 0.6) * 0.35 + Math.sin(f.mood * 1.7) * 0.2;
  let pace = f.pace;
  let grip = 0.75; // turning rate; kept low against speed so bodies curve and never fold

  let meal = null;
  let near = 420;
  for (const g of rice) {
    const d = Math.hypot(g.x - f.x, g.y - f.y);
    if (d < near) { near = d; meal = g; }
  }
  if (meal) {
    want = Math.atan2(meal.y - f.y, meal.x - f.x);
    pace = 1.15;
    grip = 2.1;
    if (near < f.length * 0.24) meal.eaten = true;
  } else if (f.x < zone.x0 || f.x > zone.x1 || f.y < zone.y0 || f.y > zone.y1) {
    want = Math.atan2(((zone.y0 + zone.y1) / 2 - f.y) * 0.6, (zone.x0 + zone.x1) / 2 - f.x);
    grip = 0.95;
  } else {
    // Mostly level swimming reads better than fish pointing straight up or down.
    want -= Math.sin(f.angle * 2) * 0.9;
  }
  f.angle += Math.max(-grip * dt, Math.min(grip * dt, turn(f.angle, want)));
  const facing = Math.cos(f.angle) < 0 ? -1 : 1;
  f.roll += Math.max(-5 * dt, Math.min(5 * dt, facing - f.roll));
  f.speed += (f.length * pace - f.speed) * Math.min(1, dt * 2.5);
  f.phase += dt * (3 + (f.speed / f.length) * 7);
  f.x += Math.cos(f.angle) * f.speed * dt;
  f.y += Math.sin(f.angle) * f.speed * dt;

  f.spine[0].x = f.x;
  f.spine[0].y = f.y;
  for (let i = 1; i < JOINTS; i++) {
    const a = f.spine[i - 1];
    const b = f.spine[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    b.x = a.x + ((b.x - a.x) / d) * f.gap;
    b.y = a.y + ((b.y - a.y) / d) * f.gap;
  }
}

// A fish laid straight, nose at (x, y), for scenes that move it themselves.
export function still(x, y, length, colour, fill, phase) {
  const gap = length / JOINTS;
  return { length, colour, fill, phase, line: length * 0.017, roll: 1, spine: Array.from({ length: JOINTS }, (_, i) => ({ x: x - gap * i, y })) };
}

export function drawFish(c, f) {
  const L = f.length;
  // Bend the body into a swimming wave that grows towards the tail.
  const back = f.spine.map((p, i) => {
    const a = f.spine[Math.max(0, i - 1)];
    const b = f.spine[Math.min(JOINTS - 1, i + 1)];
    const dir = Math.atan2(a.y - b.y, a.x - b.x);
    const sway = Math.sin(f.phase - i * 0.6) * L * 0.045 * (i / JOINTS) ** 1.2;
    return { x: p.x - Math.sin(dir) * sway, y: p.y + Math.cos(dir) * sway, dir };
  });
  // A point t of the way from nose to tail, "up" from the backbone (fractions of the length).
  const at = (t, up) => {
    const k = Math.min(JOINTS - 1.001, t * (JOINTS - 1));
    const i = Math.floor(k);
    const p = back[i];
    const q = back[i + 1];
    const m = k - i;
    const dir = p.dir + turn(p.dir, q.dir) * m;
    const rise = up * L * f.roll;
    return [p.x + (q.x - p.x) * m + Math.sin(dir) * rise, p.y + (q.y - p.y) * m - Math.cos(dir) * rise];
  };
  const line = (...points) => points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  // The outline is one stroke that crosses itself before the tail, like a fish drawn on a napkin.
  const girth = (t) => (t < 0.8 ? 0.17 * Math.sin(Math.PI * (t / 0.8) ** 0.72) : -0.62 * (t - 0.8));
  const side = (sign) => Array.from({ length: 49 }, (_, i) => at(i / 48, sign * girth(i / 48)));
  const flick = Math.sin(f.phase * 0.8) * 0.02;

  c.lineCap = c.lineJoin = 'round';
  if (f.fill) {
    c.beginPath();
    line(...side(1).slice(0, 39), ...side(-1).slice(0, 39).reverse());
    c.fillStyle = f.fill;
    c.fill();
  }
  c.strokeStyle = c.fillStyle = f.colour;
  c.lineWidth = f.line ?? Math.max(3, L * 0.03);
  c.beginPath();
  line(...side(1));
  line(...side(-1));
  line(at(0.3, 0.165), at(0.44, 0.27), at(0.52, 0.145));
  line(at(0.4, -0.155), at(0.52, -0.24 + flick));
  line(at(0.36, 0.0), at(0.48, -0.06 + flick));
  line(at(0.25, 0.09), at(0.29, 0), at(0.25, -0.09));
  c.stroke();
  c.beginPath();
  c.arc(...at(0.14, 0.035), Math.max(2.4, L * 0.021), 0, TAU);
  c.fill();
}

export function createShoal(canvas, { colours, count, zone: zoneOf }) {
  const c = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let zone;
  let fish = [];
  let rice = [];
  let frame = 0;
  let last = 0;

  const draw = () => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#fffdf6';
    for (const g of rice) {
      c.globalAlpha = Math.min(1, g.life);
      c.beginPath();
      c.ellipse(g.x, g.y, 9, 3.6, g.angle, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    for (const f of fish) drawFish(c, f);
  };

  const step = (dt) => {
    for (const g of rice) {
      g.life -= dt;
      g.x += g.vx * dt;
      g.y += (g.vy + 7) * dt;
      g.vx *= 0.95;
      g.vy *= 0.95;
    }
    for (const f of fish) {
      swim(f, zone, rice, dt);
      for (const o of fish) {
        // Drift apart instead of crossing over each other.
        const reach = (f.length + o.length) * 0.45;
        const dx = f.spine[4].x - o.spine[4].x;
        const dy = f.spine[4].y - o.spine[4].y;
        const d = Math.hypot(dx, dy);
        if (o !== f && d < reach) f.y += (dy < 0 ? -1 : 1) * (1 - d / reach) * f.length * 0.5 * dt;
      }
    }
    rice = rice.filter((g) => g.life > 0 && !g.eaten);
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const grown = !fish.length || Math.abs(box.width - w) > 40;
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    zone = zoneOf(w, h);
    if (grown) {
      const base = Math.max(76, Math.min(170, w * 0.115));
      const n = w < 700 ? Math.ceil(count * 0.6) : count;
      fish = Array.from({ length: n }, (_, i) => makeFish(zone, base * rand(0.72, 1.15), colours[i % colours.length]));
      // Let bodies settle into natural curves before the first frame.
      for (let i = 0; i < 240; i++) step(1 / 60);
    }
    draw();
  };

  const loop = (now) => {
    step(Math.min(0.05, (now - last) / 1000));
    last = now;
    draw();
    frame = requestAnimationFrame(loop);
  };
  const watch = new ResizeObserver(resize);
  watch.observe(canvas);

  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  return {
    start() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } },
    stop,
    feed(x, y) {
      for (let i = 0; i < 9; i++) rice.push({ x, y, vx: rand(-90, 90), vy: rand(-90, 60), angle: rand(0, TAU), life: rand(6, 9) });
      rice = rice.slice(-60);
    },
    destroy() { stop(); watch.disconnect(); },
  };
}
