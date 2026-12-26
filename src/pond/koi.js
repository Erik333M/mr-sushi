// One koi seen from above: a head that steers and a chain of joints that follows it.
const JOINTS = 16;
const PROFILE = [0.42, 0.7, 0.88, 0.98, 1, 0.99, 0.94, 0.86, 0.76, 0.65, 0.54, 0.43, 0.33, 0.25, 0.19, 0.16];
const TAU = Math.PI * 2;
const INK = '#17303a';
const RED = '#e8432a';
const WHITE = '#fffaf2';

// Patches: [joint, sideways offset (-1..1), length, width, colour]
export const BREEDS = {
  kohaku: { base: WHITE, fin: '#fff3ea', patches: [[1.6, 0.1, 1.7, 0.95, RED], [6, -0.3, 2, 1, RED], [7.4, 0.4, 1.2, 0.7, RED], [11.6, 0.1, 1.6, 1.3, RED]] },
  tancho: { base: WHITE, fin: '#fffaf5', patches: [[1.7, 0, 1.15, 0.72, RED]] },
  ogon: { base: '#ff9a5c', fin: '#ffc79f', patches: [[2, 0, 1.4, 0.7, '#ffb27e'], [7, 0, 5, 0.42, '#f27a3c']] },
  sanke: { base: WHITE, fin: '#fff3ea', patches: [[1.8, 0, 1.6, 0.9, RED], [5.6, 0.35, 1.9, 1, RED], [10, -0.2, 2, 1.2, RED], [4.4, -0.6, 0.7, 0.4, INK], [7.9, -0.2, 0.9, 0.42, INK], [12, 0.5, 0.7, 0.5, INK]] },
  asagi: { base: '#5d8ca3', fin: '#f58b69', patches: [[1.2, 0, 1.5, 0.9, '#d6e6e8'], [6, -1, 5, 0.4, RED], [6, 1, 5, 0.4, RED]] },
  hi: { base: RED, fin: '#ff9d80', patches: [[2, 0, 1.2, 0.6, '#f2603f'], [13, 0, 2.2, 1.6, WHITE]] },
};

const turn = (from, to) => {
  const d = (to - from) % TAU;
  return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d;
};

export class Koi {
  constructor({ x, y, angle, length, breed, seed }) {
    Object.assign(this, { x, y, angle, length, seed });
    this.breed = BREEDS[breed];
    this.step = length / (JOINTS + 2.5);
    this.cruise = 26 + length * 0.09 + seed * 9;
    this.speed = this.cruise;
    this.phase = seed * 9;
    this.bend = 0;
    this.chain = Array.from({ length: JOINTS }, (_, i) => ({
      x: x - Math.cos(angle) * i * this.step,
      y: y - Math.sin(angle) * i * this.step,
    }));
    this.pose();
  }

  update(dt, time, world) {
    let sx = Math.cos(this.angle);
    let sy = Math.sin(this.angle);
    const wander = Math.sin(time * 0.31 + this.seed * 20) + Math.sin(time * 0.17 + this.seed * 47);
    sx += -Math.sin(this.angle) * wander * 0.5;
    sy += Math.cos(this.angle) * wander * 0.5;
    let target = this.cruise;

    // Food within smelling distance wins over everything else.
    let meal = null;
    let best = 620;
    for (const f of world.food) {
      const d = Math.hypot(f.x - this.x, f.y - this.y);
      if (d < best) [best, meal] = [d, f];
    }
    if (meal) {
      sx += ((meal.x - this.x) / best) * 4;
      sy += ((meal.y - this.y) / best) * 4;
      target = this.cruise * (best < 70 ? 1.7 : 3.2);
      if (best < 13) meal.eaten = true;
    }

    // Stay in the pond, but let bodies slide past the edge.
    const m = 70;
    if (this.x < m) sx += (m - this.x) / 45;
    if (this.x > world.w - m) sx -= (this.x - world.w + m) / 45;
    if (this.y < m) sy += (m - this.y) / 45;
    if (this.y > world.h - m) sy -= (this.y - world.h + m) / 45;

    // Keep clear of the headline so it stays easy to read.
    const c = world.calm;
    if (c && !meal && this.x > c.left && this.x < c.right && this.y > c.top && this.y < c.bottom) {
      const dx = this.x - (c.left + c.right) / 2;
      const dy = this.y - (c.top + c.bottom) / 2;
      const d = Math.hypot(dx, dy) || 1;
      sx += (dx / d) * 1.6;
      sy += (dy / d) * 1.6;
    }

    for (const other of world.fish) {
      if (other === this) continue;
      const dx = this.x - other.x;
      const dy = this.y - other.y;
      const d = Math.hypot(dx, dy) || 1;
      const room = (this.length + other.length) * (meal ? 0.2 : 0.42);
      if (d < room) {
        const push = (1 - d / room) * 1.8;
        sx += (dx / d) * push;
        sy += (dy / d) * push;
      }
    }

    const rate = 1.1 + (this.speed / this.cruise) * 0.65;
    const delta = turn(this.angle, Math.atan2(sy, sx));
    const change = Math.max(-rate, Math.min(rate, delta * 1.9)) * dt;
    this.angle += change;
    this.bend += (change / Math.max(dt, 0.001) - this.bend) * Math.min(1, dt * 4);
    this.speed += (target - this.speed) * Math.min(1, dt * 1.8);
    this.phase += dt * (2.1 + this.speed * 0.052);
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;

    const chain = this.chain;
    chain[0].x = this.x;
    chain[0].y = this.y;
    let previous = this.angle + Math.PI;
    for (let i = 1; i < JOINTS; i++) {
      let a = Math.atan2(chain[i].y - chain[i - 1].y, chain[i].x - chain[i - 1].x);
      a = previous + Math.max(-0.2, Math.min(0.2, turn(previous, a)));
      chain[i].x = chain[i - 1].x + Math.cos(a) * this.step;
      chain[i].y = chain[i - 1].y + Math.sin(a) * this.step;
      previous = a;
    }
    this.pose();
  }

  // Adds the swimming wave to the chain and stores what drawing needs.
  pose() {
    const effort = Math.min(1.6, 0.75 + (this.speed / this.cruise) * 0.25);
    const half = this.length * 0.098;
    const pts = this.chain.map((p, i) => {
      const a = this.chain[Math.max(0, i - 1)];
      const b = this.chain[Math.min(JOINTS - 1, i + 1)];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const nx = -(a.y - b.y) / d;
      const ny = (a.x - b.x) / d;
      const k = i / (JOINTS - 1);
      const sway = Math.sin(this.phase - i * 0.36) * this.length * 0.055 * effort * (0.12 + k ** 1.6);
      return { x: p.x + nx * sway, y: p.y + ny * sway, w: PROFILE[i] * half };
    });
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(JOINTS - 1, i + 1)];
      p.a = Math.atan2(a.y - b.y, a.x - b.x);
      p.nx = -Math.sin(p.a);
      p.ny = Math.cos(p.a);
    });
    this.pts = pts;
    this.body = this.outline();
    this.fins = this.finPaths();
  }

  outline() {
    const { pts } = this;
    const path = new Path2D();
    const head = pts[0];
    const nose = { x: head.x + Math.cos(head.a) * this.step * 1.05, y: head.y + Math.sin(head.a) * this.step * 1.05 };
    const left = pts.map((p) => ({ x: p.x + p.nx * p.w, y: p.y + p.ny * p.w }));
    const right = pts.map((p) => ({ x: p.x - p.nx * p.w, y: p.y - p.ny * p.w }));
    const loop = [...left, ...right.reverse()];
    path.moveTo(nose.x, nose.y);
    const corner = (s) => [head.x + Math.cos(head.a) * this.step * 0.95 + s * head.nx * head.w * 0.72, head.y + Math.sin(head.a) * this.step * 0.95 + s * head.ny * head.w * 0.72];
    path.quadraticCurveTo(...corner(1), loop[0].x, loop[0].y);
    for (let i = 1; i < loop.length - 1; i++) {
      path.quadraticCurveTo(loop[i].x, loop[i].y, (loop[i].x + loop[i + 1].x) / 2, (loop[i].y + loop[i + 1].y) / 2);
    }
    const end = loop[loop.length - 1];
    path.lineTo(end.x, end.y);
    path.quadraticCurveTo(...corner(-1), nose.x, nose.y);
    path.closePath();
    return path;
  }

  finPaths() {
    const { pts, length } = this;
    const fan = new Path2D();
    const rays = new Path2D();
    const add = (joint, side, size, spread, sweep) => {
      const p = pts[joint];
      const ox = p.x + p.nx * p.w * 0.8 * side;
      const oy = p.y + p.ny * p.w * 0.8 * side;
      const a = p.a + side * sweep;
      const at = (angle, r) => [ox + Math.cos(angle) * r, oy + Math.sin(angle) * r];
      fan.moveTo(ox, oy);
      fan.quadraticCurveTo(...at(a - side * spread * 0.9, size * 0.7), ...at(a - side * spread * 0.45, size));
      fan.quadraticCurveTo(...at(a + side * spread * 0.2, size * 1.12), ...at(a + side * spread * 0.62, size * 0.74));
      fan.quadraticCurveTo(...at(a + side * spread * 0.8, size * 0.4), ox, oy);
      for (const r of [-0.28, 0.05, 0.36]) {
        rays.moveTo(...at(a + side * spread * r, size * 0.22));
        rays.lineTo(...at(a + side * spread * r, size * 0.86));
      }
    };
    const flap = Math.sin(this.phase * 0.55) * 0.2;
    for (const side of [1, -1]) {
      add(4, side, length * 0.17, 1.0, 1.95 + flap * side + this.bend * 0.16 * side);
      add(9, side, length * 0.085, 0.9, 2.35 - flap * 0.6);
    }

    // The tail trails a little behind the wave.
    const t = pts[JOINTS - 1];
    const lag = Math.sin(this.phase - JOINTS * 0.36 - 0.9) * 0.42 - this.bend * 0.12;
    const back = t.a + Math.PI + lag;
    const at = (angle, r) => [t.x + Math.cos(back + angle) * length * r, t.y + Math.sin(back + angle) * length * r];
    fan.moveTo(t.x + t.nx * t.w, t.y + t.ny * t.w);
    fan.bezierCurveTo(...at(-0.5, 0.08), ...at(-0.62, 0.17), ...at(-0.46, 0.27));
    fan.quadraticCurveTo(...at(-0.2, 0.2), ...at(0, 0.135));
    fan.quadraticCurveTo(...at(0.2, 0.2), ...at(0.46, 0.27));
    fan.bezierCurveTo(...at(0.62, 0.17), ...at(0.5, 0.08), t.x - t.nx * t.w, t.y - t.ny * t.w);
    fan.closePath();
    for (const r of [-0.4, -0.24, 0.24, 0.4]) {
      rays.moveTo(...at(r * 0.7, 0.05));
      rays.lineTo(...at(r, 0.2));
    }
    return { fan, rays };
  }

  drawShadow(ctx) {
    ctx.save();
    ctx.translate(this.length * 0.1, this.length * 0.17);
    ctx.fill(this.body);
    ctx.fill(this.fins.fan);
    ctx.restore();
  }

  draw(ctx) {
    const { pts, breed, length } = this;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = breed.fin;
    ctx.fill(this.fins.fan);
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#8a3b2a';
    ctx.lineWidth = Math.max(0.7, length * 0.005);
    ctx.stroke(this.fins.rays);
    ctx.globalAlpha = 1;
    ctx.fillStyle = breed.base;
    ctx.fill(this.body);

    ctx.save();
    ctx.clip(this.body);
    for (const [joint, side, long, wide, colour] of breed.patches) {
      const p = pts[Math.min(JOINTS - 1, Math.floor(joint))];
      const cx = p.x + p.nx * side * p.w;
      const cy = p.y + p.ny * side * p.w;
      const rx = long * this.step;
      const ry = wide * length * 0.098;
      ctx.fillStyle = colour;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * TAU;
        const wob = 1 + 0.13 * Math.sin(a * 3 + joint * 2) + 0.08 * Math.sin(a * 5 + joint);
        const lx = Math.cos(a) * rx * wob;
        const ly = Math.sin(a) * ry * wob;
        ctx.lineTo(cx + Math.cos(p.a) * lx + p.nx * ly, cy + Math.sin(p.a) * lx + p.ny * ly);
      }
      ctx.fill();
    }
    // Light falls from the top left: a cool plane on the far flank, a bright edge on the near one.
    ctx.lineWidth = length * 0.05;
    ctx.strokeStyle = 'rgba(16,58,78,.2)';
    ctx.translate(-length * 0.012, -length * 0.016);
    ctx.stroke(this.body);
    ctx.translate(length * 0.024, length * 0.032);
    ctx.lineWidth = length * 0.016;
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.stroke(this.body);
    ctx.restore();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(pts[5].x, pts[5].y);
    for (let i = 6; i <= 10; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineWidth = length * 0.018;
    ctx.strokeStyle = breed.fin;
    ctx.stroke();
    ctx.lineWidth = length * 0.005;
    ctx.strokeStyle = 'rgba(80,30,20,.35)';
    ctx.stroke();

    // Eyes and whiskers
    const h = pts[0];
    for (const side of [1, -1]) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(h.x + h.nx * h.w * 0.92 * side, h.y + h.ny * h.w * 0.92 * side, length * 0.0115, 0, TAU);
      ctx.fill();
      const fx = h.x + Math.cos(h.a) * this.step * 0.85;
      const fy = h.y + Math.sin(h.a) * this.step * 0.85;
      ctx.beginPath();
      ctx.moveTo(fx + h.nx * h.w * 0.4 * side, fy + h.ny * h.w * 0.4 * side);
      ctx.quadraticCurveTo(
        fx + Math.cos(h.a) * length * 0.03 + h.nx * h.w * 0.8 * side,
        fy + Math.sin(h.a) * length * 0.03 + h.ny * h.w * 0.8 * side,
        fx + h.nx * h.w * 1.25 * side,
        fy + h.ny * h.w * 1.25 * side,
      );
      ctx.lineWidth = length * 0.006;
      ctx.strokeStyle = breed.fin;
      ctx.stroke();
    }
  }
}
