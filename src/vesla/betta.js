// The brandbook's betta fish, painted ray by ray so it stays sharp at any size and every fin can flow.
// Seen from above. A chain of joints follows the head; fins hang from the chain and lag behind it.
const TAU = Math.PI * 2;
const JOINTS = 12;
const STEPS = 7;
export const turn = (from, to) => ((((to - from + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Half the body's width from snout (0) to tail root (1), in body lengths.
const GIRTH = [[0, 0.022], [0.012, 0.045], [0.04, 0.07], [0.09, 0.092], [0.16, 0.108], [0.3, 0.13], [0.48, 0.12], [0.75, 0.08], [1, 0.05]];
function girth(t) {
  let i = 1;
  while (i < GIRTH.length - 1 && GIRTH[i][0] < t) i++;
  const [a, wa] = GIRTH[i - 1];
  const [b, wb] = GIRTH[i];
  const m = clamp((t - a) / (b - a), 0, 1);
  return wa + (wb - wa) * (m * m * (3 - 2 * m));
}

const VIOLET = [[0, '#a3123f'], [0.22, '#7a2f9c'], [0.5, '#5b46c4'], [0.7, '#58b8f0'], [0.9, '#c6f0ff'], [1, '#e8f8ff00']];
const PINK = [[0, '#b3123f'], [0.3, '#d62e86'], [0.62, '#ef7dbb'], [0.82, '#8fd0f8'], [0.94, '#e4f6ff'], [1, '#ffffff00']];
const CRIMSON = [[0, '#7d0d30'], [0.38, '#c90f36'], [0.66, '#e8285a'], [0.84, '#58b4ef'], [0.95, '#c9ecff'], [1, '#e8f8ff00']];
const WINE = [[0, '#5e0b2c'], [0.45, '#8c1140'], [0.7, '#a83a8e'], [0.86, '#4fa6ea'], [1, '#c9ecff00']];
const PALE = [[0, '#8fa4e6'], [0.3, '#b9d4fb'], [0.75, '#e6f3ff'], [1, '#ffffff00']];

function fin(name, n, pick, long) {
  return {
    name,
    rays: Array.from({ length: n }, (_, i) => {
      const u = n > 1 ? i / (n - 1) : 0.5;
      return { u, stops: pick(u, i), reach: long(u) * (0.8 + rnd() * 0.3), streak: i % 3 === 1, sway: rnd() * 0.5 };
    }),
  };
}
const FINS = [
  fin('tail', 44, (u, i) => (Math.abs(u - 0.5) > 0.33 ? (i % 3 ? PINK : CRIMSON) : i % 4 ? VIOLET : i % 8 ? PINK : WINE), (u) => 0.5 * (0.8 + 0.2 * Math.sin(Math.PI * u))),
  fin('skirtL', 24, (u, i) => (i % 5 === 2 ? PINK : i % 3 ? CRIMSON : WINE), (u) => 0.3 + 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.2))),
  fin('skirtR', 18, (u, i) => (i % 4 === 1 ? PINK : i % 2 ? CRIMSON : WINE), (u) => 0.22 + 0.09 * Math.sin(Math.PI * u)),
  fin('armL', 15, () => PALE, (u) => 0.23 - 0.06 * u),
  fin('armR', 13, (u) => (u < 0.4 ? PALE : WINE), (u) => 0.19 - 0.04 * u),
  fin('back', 12, (u, i) => (i % 2 ? VIOLET : WINE), (u) => 0.24 - 0.05 * u),
];

export function createFish(length, x, y, angle) {
  const gap = (length * 0.42) / (JOINTS - 1);
  return {
    length, gap, x, y, angle, speed: length * 0.4, phase: 0, trail: angle, spin: 0,
    spine: Array.from({ length: JOINTS }, (_, i) => ({ x: x - Math.cos(angle) * gap * i, y: y - Math.sin(angle) * gap * i })),
  };
}

// Swim towards (tx, ty). hurry scales the pace: 1 cruises, 2 to 3 darts.
export function swim(f, tx, ty, hurry, dt) {
  const want = turn(f.angle, Math.atan2(ty - f.y, tx - f.x));
  const grip = 1.15 + hurry * 0.75;
  const steer = clamp(want * 1.6, -grip, grip);
  f.spin += (steer - f.spin) * Math.min(1, dt * 3.5);
  f.angle += f.spin * dt;
  // Betta fish push and glide: each beat of the tail gives a small surge.
  const surge = 1 + 0.28 * Math.sin(f.phase * 2 + 0.6);
  f.speed += (f.length * 0.42 * hurry * surge - f.speed) * Math.min(1, dt * 2.2);
  f.phase += dt * (2.6 + (f.speed / f.length) * 7.5);
  f.x += Math.cos(f.angle) * f.speed * dt;
  f.y += Math.sin(f.angle) * f.speed * dt;
  settle(f);
  const end = f.spine[JOINTS - 1];
  const prev = f.spine[JOINTS - 3];
  f.trail += turn(f.trail, Math.atan2(prev.y - end.y, prev.x - end.x)) * Math.min(1, dt * 3.2);
}

export function settle(f) {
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

export const middle = (f) => f.spine[JOINTS - 1];

export function drawFish(c, f) {
  const L = f.length;
  const B = L * 0.42;
  const back = f.spine.map((p, i) => {
    const a = f.spine[Math.max(0, i - 1)];
    const b = f.spine[Math.min(JOINTS - 1, i + 1)];
    const dir = Math.atan2(a.y - b.y, a.x - b.x);
    const s = i / (JOINTS - 1);
    const sway = Math.sin(f.phase - s * 2.3) * B * (0.012 + 0.085 * s * s);
    return { x: p.x - Math.sin(dir) * sway, y: p.y + Math.cos(dir) * sway };
  });
  for (let i = 0; i < JOINTS; i++) {
    const a = back[Math.max(0, i - 1)];
    const b = back[Math.min(JOINTS - 1, i + 1)];
    back[i].dir = Math.atan2(a.y - b.y, a.x - b.x);
  }
  const spot = (t, side = 0) => {
    const k = Math.min(JOINTS - 1.001, Math.max(0, t) * (JOINTS - 1));
    const i = Math.floor(k);
    const p = back[i];
    const q = back[i + 1];
    const m = k - i;
    const dir = p.dir + turn(p.dir, q.dir) * m;
    const out = side * girth(t) * B;
    return { x: p.x + (q.x - p.x) * m - Math.sin(dir) * out, y: p.y + (q.y - p.y) * m + Math.cos(dir) * out, dir };
  };

  const beat = f.phase;
  const drag = clamp(turn(back[JOINTS - 1].dir, f.trail), -1.1, 1.1);
  const paddle = Math.sin(beat * 0.5);

  // Where a ray starts, the way it points, and how much it bends along its length.
  const place = {
    tail: (r) => ({ ...spot(1, (0.5 - r.u) * 1.5), turn: (r.u - 0.5) * 1.95 + Math.sin(beat - 2.1) * 0.24, bend: 0.62, lag: 2.7, pull: 1 }),
    skirtL: (r) => ({ ...spot(0.5 + r.u * 0.46, 0.75), turn: -(0.98 - r.u * 0.62), bend: 0.4, lag: 2 + r.u * 0.7, pull: 0.8 }),
    skirtR: (r) => ({ ...spot(0.55 + r.u * 0.4, -0.75), turn: 0.86 - r.u * 0.54, bend: 0.4, lag: 2 + r.u * 0.7, pull: 0.8 }),
    armL: (r) => ({ ...spot(0.27 + r.u * 0.07, 0.85), turn: -(1.62 - r.u * 1.25) + paddle * 0.26, bend: 0.3 + 0.2 * r.u, lag: 1.4, pull: 0.5 }),
    armR: (r) => ({ ...spot(0.27 + r.u * 0.07, -0.85), turn: 1.5 - r.u * 1.15 + paddle * 0.24, bend: 0.3 + 0.2 * r.u, lag: 1.4, pull: 0.5 }),
    back: (r) => ({ ...spot(0.56 + r.u * 0.36, 0), turn: (r.u - 0.5) * 0.3 + Math.sin(beat - 1.5) * 0.12, bend: 0.36, lag: 2.3, pull: 0.8 }),
  };

  const paintFin = (part) => {
    const lines = part.rays.map((r) => {
      const o = place[part.name](r);
      const reach = r.reach * L;
      const root = o.dir + Math.PI + o.turn;
      let { x, y } = o;
      const points = [[x, y]];
      for (let k = 1; k <= STEPS; k++) {
        const s = k / STEPS;
        const a = root + s * (o.bend * Math.sin(beat - o.lag - s * 2.1 - r.sway * 0.4) + 0.1 * Math.sin(beat * 0.6 + r.u * 7 - s * 3)) + drag * s * o.pull;
        x += (Math.cos(a) * reach) / STEPS;
        y += (Math.sin(a) * reach) / STEPS;
        points.push([x, y]);
      }
      return points;
    });
    const trace = (p) => {
      c.moveTo(p[0][0], p[0][1]);
      for (let k = 1; k < STEPS; k++) c.quadraticCurveTo(p[k][0], p[k][1], (p[k][0] + p[k + 1][0]) / 2, (p[k][1] + p[k + 1][1]) / 2);
      c.lineTo(p[STEPS][0], p[STEPS][1]);
    };
    const shade = (p, stops) => {
      const g = c.createLinearGradient(p[0][0], p[0][1], p[STEPS][0], p[STEPS][1]);
      for (const [at, colour] of stops) g.addColorStop(at, colour);
      return g;
    };
    // Thin skin between neighbouring rays, stopping short of the tips so the edge stays ragged.
    const pale = part.name === 'armL';
    for (let i = 0; i < lines.length - 1; i++) {
      const a = lines[i];
      const b = lines[i + 1];
      c.beginPath();
      c.moveTo(a[0][0], a[0][1]);
      for (let k = 1; k < STEPS; k++) c.lineTo(a[k][0], a[k][1]);
      c.lineTo((a[STEPS][0] + b[STEPS - 1][0]) / 2, (a[STEPS][1] + b[STEPS - 1][1]) / 2);
      for (let k = STEPS - 1; k >= 0; k--) c.lineTo(b[k][0], b[k][1]);
      c.closePath();
      c.globalAlpha = pale ? 0.62 : 0.82;
      c.fillStyle = shade(a, part.rays[i].stops);
      c.fill();
    }
    lines.forEach((p, i) => {
      const r = part.rays[i];
      c.beginPath();
      trace(p);
      c.strokeStyle = shade(p, r.stops);
      c.globalAlpha = pale ? 0.7 : 0.95;
      c.lineWidth = L * (part.name === 'tail' ? 0.0085 : 0.0065);
      c.stroke();
      c.globalAlpha = pale ? 0.4 : r.streak ? 0.55 : 0.3;
      c.strokeStyle = r.streak || pale ? '#ffe3f1' : '#4a0a35';
      c.lineWidth = L * 0.0018;
      c.stroke();
    });
    c.globalAlpha = 1;
  };

  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const name of ['armL', 'armR', 'skirtL', 'skirtR', 'tail']) paintFin(FINS.find((x) => x.name === name));

  // Body
  const nose = spot(0);
  const root = spot(1);
  const outline = (scale, from = 0, to = 1) => {
    const n = 44;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const p = spot(from + ((to - from) * i) / n, scale);
      if (i) c.lineTo(p.x, p.y);
      else c.moveTo(p.x, p.y);
    }
    for (let i = n; i >= 0; i--) {
      const p = spot(from + ((to - from) * i) / n, -scale);
      c.lineTo(p.x, p.y);
    }
    c.closePath();
  };
  // Eyes sit on the sides of the head, just under the skin.
  for (const side of [-1, 1]) {
    const e = spot(0.075, side * 0.86);
    c.beginPath();
    c.ellipse(e.x, e.y, B * 0.034, B * 0.025, e.dir, 0, TAU);
    c.fillStyle = '#d3122a';
    c.fill();
    c.beginPath();
    c.ellipse(e.x, e.y, B * 0.017, B * 0.013, e.dir, 0, TAU);
    c.fillStyle = '#16060c';
    c.fill();
  }
  const along = c.createLinearGradient(nose.x, nose.y, root.x, root.y);
  [[0, '#ff2a2a'], [0.2, '#f2102e'], [0.4, '#d3163f'], [0.6, '#96286f'], [0.82, '#6340a8'], [1, '#8a1d62']].forEach(([t, k]) => along.addColorStop(t, k));
  outline(1);
  c.fillStyle = along;
  c.fill();
  c.save();
  c.clip();
  // Rounded shading: the flanks fall into shade.
  c.strokeStyle = '#3d0630';
  for (const [w, a] of [[0.075, 0.2], [0.04, 0.24], [0.016, 0.3]]) {
    c.globalAlpha = a;
    c.lineWidth = B * w * 1.6;
    c.stroke();
  }
  // Scales, laid in offset rows.
  const scale = (dark) => {
    c.beginPath();
    for (let i = 0; i < 27; i++) {
      const t = 0.25 + i * 0.0285;
      const across = 5;
      for (let j = -across; j <= across; j++) {
        const side = (j + (i % 2) / 2) / (across + 0.6);
        if (Math.abs(side) > 1) continue;
        const p = spot(t, side);
        const r = B * 0.0195 * (0.8 + girth(t) * 2.4);
        const shift = dark ? 0 : -r * 0.32;
        const px = p.x - Math.cos(p.dir) * shift;
        const py = p.y - Math.sin(p.dir) * shift;
        c.moveTo(px + Math.cos(p.dir + Math.PI - 1.25) * r, py + Math.sin(p.dir + Math.PI - 1.25) * r);
        c.arc(px, py, r, p.dir + Math.PI - 1.25, p.dir + Math.PI + 1.25);
      }
    }
    c.globalAlpha = dark ? 0.34 : 0.26;
    c.strokeStyle = dark ? '#2b0a45' : '#c9a6ff';
    c.lineWidth = Math.max(0.6, B * (dark ? 0.0062 : 0.0045));
    c.stroke();
  };
  scale(true);
  scale(false);
  // Head plates and the wet shine along the back.
  c.globalAlpha = 0.35;
  c.strokeStyle = '#8c0820';
  c.lineWidth = B * 0.008;
  c.beginPath();
  for (const side of [-1, 1]) {
    const a = spot(0.14, side * 0.2);
    const b = spot(0.23, side * 0.62);
    const d = spot(0.26, side * 1);
    c.moveTo(a.x, a.y);
    c.quadraticCurveTo(b.x, b.y, d.x, d.y);
  }
  c.stroke();
  c.strokeStyle = '#ffffff';
  for (const [w, a] of [[0.05, 0.1], [0.026, 0.16], [0.01, 0.34]]) {
    c.globalAlpha = a;
    c.lineWidth = B * w;
    c.beginPath();
    for (let i = 0; i <= 10; i++) {
      const p = spot(0.05 + i * 0.03, 0.34);
      if (i) c.lineTo(p.x, p.y);
      else c.moveTo(p.x, p.y);
    }
    c.stroke();
  }
  c.restore();
  c.globalAlpha = 1;
  paintFin(FINS.find((x) => x.name === 'back'));
}
