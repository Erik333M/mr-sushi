// The two scroll scenes on the home page. Each takes (canvas context, box, p): p runs 0 to 1 with the scroll.
import { drawFish, still as restingFish } from './shoal-engine';

const INK = '#14301f';
const RICE = '#fffdf6';
const SHADE = '#dcd8c3';
const SALMON = '#f47a2c';
const RED = '#c4201c';
const WASABI = '#b7cf57';
const LEAF = '#8fae35';
const NORI = '#3f8a57';
const TAU = Math.PI * 2;

const clamp = (v) => Math.max(0, Math.min(1, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;

function at(c, x, y, angle, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  draw();
  c.restore();
}
function disc(c, x, y, rx, ry, fill, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}
function slab(c, x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}
function grains(c, R, r0, r1, n) {
  c.strokeStyle = SHADE;
  c.lineWidth = Math.max(1, R * 0.028);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4;
    const r = R * lerp(r0, r1, (i * 0.618) % 1);
    c.beginPath();
    c.ellipse(Math.cos(a) * r, Math.sin(a) * r, R * 0.085, R * 0.036, a * 1.7, 0, TAU);
    c.stroke();
  }
}

function face(c, R, kind) {
  const wrap = { salmon: SALMON, maki: NORI, sesame: RICE }[kind];
  disc(c, 0, 0, R, R, wrap);
  disc(c, 0, 0, R * 0.87, R * 0.87, RICE);
  grains(c, R, 0.55, 0.78, 16);
  if (kind === 'maki') {
    disc(c, 0, 0, R * 0.42, R * 0.42, RED);
    c.strokeStyle = '#ffb27d';
    c.lineWidth = R * 0.05;
    c.beginPath();
    c.moveTo(-R * 0.24, -R * 0.12);
    c.quadraticCurveTo(0, -R * 0.26, R * 0.24, -R * 0.1);
    c.moveTo(-R * 0.26, R * 0.1);
    c.quadraticCurveTo(0, -R * 0.04, R * 0.26, R * 0.12);
    c.stroke();
    return;
  }
  disc(c, 0, 0, R * 0.5, R * 0.5, INK);
  disc(c, 0, 0, R * 0.44, R * 0.44, RICE);
  slab(c, -R * 0.34, -R * 0.24, R * 0.36, R * 0.4, R * 0.08, kind === 'sesame' ? SALMON : RED);
  disc(c, R * 0.17, -R * 0.06, R * 0.15, R * 0.27, WASABI, 0.3);
  disc(c, R * 0.2, -R * 0.06, R * 0.06, R * 0.2, LEAF, 0.3);
  disc(c, -R * 0.02, R * 0.29, R * 0.24, R * 0.09, LEAF, -0.1);
}

// One slice of a roll. angle 0 shows its side, a quarter turn shows its face; between them it is a true cylinder.
function slice(c, R, width, angle, kind) {
  const half = (width / 2) * Math.cos(angle);
  const lens = Math.sin(angle);
  const rx = R * lens;
  c.save();
  c.beginPath();
  c.ellipse(-half, 0, rx, R, 0, Math.PI / 2, Math.PI * 1.5);
  c.lineTo(half, -R);
  c.ellipse(half, 0, rx, R, 0, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.fillStyle = { salmon: SALMON, maki: NORI, sesame: RICE }[kind];
  c.fill();
  c.clip();
  if (kind === 'salmon') {
    c.strokeStyle = '#ffd9bd';
    c.lineWidth = R * 0.075;
    c.beginPath();
    for (let i = -3; i <= 3; i++) {
      const x = ((i * width) / 2 + width / 4) * Math.cos(angle);
      c.moveTo(x - R * 0.3, -R);
      c.quadraticCurveTo(x + R * 0.12, 0, x - R * 0.3, R);
    }
    c.stroke();
  } else if (kind === 'sesame') {
    for (let i = 0; i < 14; i++) disc(c, (((i * 0.618) % 1) - 0.5) * (width + 2 * rx), (((i * 0.37) % 1) - 0.5) * 1.9 * R, R * 0.06, R * 0.032, i % 2 ? INK : SALMON, i);
  }
  c.fillStyle = '#14301f2e'; // light from above leaves the lower side in shade
  c.fillRect(-2 * R - width, R * 0.5, 4 * R + 2 * width, R);
  c.restore();
  if (lens > 0.02) {
    c.save();
    c.translate(half, 0);
    c.scale(lens, 1);
    face(c, R, kind);
    c.restore();
  }
}

function nigiri(c, R) {
  slab(c, -R * 0.98, -R * 0.42, R * 1.96, R * 1.0, R * 0.46, RICE);
  at(c, 0, R * 0.38, 0, () => { c.scale(1.35, 0.3); grains(c, R, 0.1, 0.62, 9); });
  c.save();
  c.beginPath();
  c.roundRect(-R * 1.12, -R * 0.62, R * 2.24, R * 0.92, [R * 0.5, R * 0.34, R * 0.4, R * 0.44]);
  c.fillStyle = SALMON;
  c.fill();
  c.clip();
  c.strokeStyle = '#ffd9bd';
  c.lineWidth = R * 0.075;
  c.beginPath();
  for (let i = -3; i <= 3; i++) {
    c.moveTo(i * R * 0.36 - R * 0.2, R * 0.5);
    c.quadraticCurveTo(i * R * 0.36 + R * 0.02, -R * 0.1, i * R * 0.36 + R * 0.34, -R * 0.7);
  }
  c.stroke();
  c.restore();
}

function heap(c, R) {
  c.beginPath();
  c.moveTo(-R * 0.8, R * 0.4);
  c.bezierCurveTo(-R, -R * 0.1, -R * 0.55, -R * 0.2, -R * 0.45, -R * 0.25);
  c.bezierCurveTo(-R * 0.4, -R * 0.75, R * 0.15, -R * 0.75, R * 0.22, -R * 0.42);
  c.bezierCurveTo(R * 0.7, -R * 0.45, R * 0.95, 0, R * 0.8, R * 0.4);
  c.bezierCurveTo(R * 0.5, R * 0.55, -R * 0.5, R * 0.55, -R * 0.8, R * 0.4);
  c.fillStyle = WASABI;
  c.fill();
  c.strokeStyle = '#6f8c22';
  c.lineWidth = R * 0.055;
  c.beginPath();
  for (const [x, y, d] of [[-0.45, 0.1, 1], [-0.15, -0.3, -1], [0.05, 0.1, 1], [0.35, -0.12, 1], [0.5, 0.2, -1], [-0.2, 0.32, -1]]) {
    c.moveTo(x * R - R * 0.07, y * R);
    c.lineTo(x * R + R * 0.07, y * R + d * R * 0.05);
  }
  c.stroke();
}

// A sushi knife, point down. (x, y) is its tip.
function knife(c, x, y, S) {
  at(c, x, y, 0, () => {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(S * 0.4, -S * 0.42, S * 0.4, -S * 1.1);
    c.lineTo(S * 0.4, -S * 3);
    c.lineTo(0, -S * 3);
    c.closePath();
    c.fillStyle = '#f4f5ea';
    c.fill();
    c.fillStyle = '#c3cbb4';
    c.fillRect(S * 0.27, -S * 3, S * 0.13, S * 2);
    slab(c, S * 0.02, -S * 3.22, S * 0.36, S * 0.26, S * 0.04, RED);
    slab(c, S * 0.03, -S * 5.1, S * 0.34, S * 1.92, S * 0.12, INK);
  });
}

function chopsticks(c, x, y, S, t) {
  if (t <= 0) return;
  at(c, x + (1 - ease(t)) * S * 9, y - (1 - ease(t)) * S * 4, -0.42, () => {
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, side * S * lerp(1.45, 1.0, ease(t)));
      c.lineTo(S * 14, side * S * 0.5 - S * 0.09);
      c.lineTo(S * 14, side * S * 0.5 + S * 0.09);
      c.closePath();
      c.strokeStyle = c.fillStyle = RED;
      c.lineWidth = S * 0.1;
      c.lineJoin = 'round';
      c.stroke();
      c.fill();
    }
  });
}

// Runs the knife along a row of cuts. Returns how far each cut has opened, and the knife's place.
function chop(p, from, to, cuts) {
  const u = span(p, from, to) * cuts;
  const i = Math.min(cuts - 1, Math.floor(u));
  const t = u - i;
  return {
    open: Array.from({ length: cuts }, (_, k) => ease(clamp((u - k - 0.42) / 0.35))),
    index: i,
    travel: ease(clamp(t / 0.25)),
    depth: t < 0.5 ? ease(span(t, 0.18, 0.5)) : 1 - ease(span(t, 0.5, 0.95)),
    busy: p > from - 0.04 && p < to,
  };
}
const knifeAt = (cut, x) => lerp(x(Math.max(0, cut.index - 1)), x(cut.index), cut.travel);

export function rollScene(c, { w, h, top }, p) {
  const narrow = w < 700;
  const cols = narrow ? 3 : 4;
  const n = cols * 2;
  const room = h - top;
  const R = Math.min(w * (narrow ? 0.135 : 0.1), room * 0.155);
  const W = R * 1.1;
  const cx = w / 2;
  const cy = top + room * 0.5;

  const boardW = Math.min(w - 24, R * (cols * 2.35 + 1.5));
  const boardH = R * 5.5;
  slab(c, cx - boardW / 2, cy - boardH / 2 + R * 0.16, boardW, boardH, R * 0.4, '#0d2115');
  slab(c, cx - boardW / 2, cy - boardH / 2, boardW, boardH, R * 0.4, '#1d5c36');

  const cut = chop(p, 0.06, 0.6, n - 1);
  const gap = Math.min(R * 0.16, (w - 16 - n * W) / (n - 1));
  const opened = (k) => cut.open.slice(0, k).reduce((a, b) => a + b, 0);
  const all = opened(n - 1);
  const rowX = (k) => cx + (k - (n - 1) / 2) * W + (opened(k) - all / 2) * gap;

  const moves = Array.from({ length: n }, (_, k) => ease(span(p, 0.6 + k * 0.022, 0.78 + k * 0.022)));
  const pinch = span(p, 0.93, 1);
  for (let k = 0; k < n; k++) {
    const m = moves[k];
    const x = lerp(rowX(k), cx + (Math.floor(k / 2) - (cols - 1) / 2) * R * 2.3, m);
    const y = lerp(cy, cy + (k % 2 ? 1 : -1) * R * 1.2, m) - Math.sin(m * Math.PI) * R * 0.5;
    const lift = k === n - 2 ? ease(span(pinch, 0.55, 1)) * R * 0.35 : 0;
    at(c, x, y, 0, () => {
      if (m > 0.02 || lift) disc(c, R * 0.06, R * 0.14 + lift, R * m, R * m, '#0d211580');
      c.translate(0, -lift);
      slice(c, R, W + (m ? 0 : 0.8), m * 1.32, 'salmon');
    });
    if (k === n - 2) chopsticks(c, x, y - lift, R, pinch);
  }
  if (cut.busy) {
    const enter = ease(span(p, 0.02, 0.06));
    const x = knifeAt(cut, (k) => (rowX(k) + rowX(k + 1)) / 2);
    knife(c, x, lerp(lerp(-R, cy - R * 1.6, enter), cy + R * 1.35, cut.depth), R * 1.15);
  } else if (p >= 0.6 && p < 0.7) {
    knife(c, (rowX(n - 2) + rowX(n - 1)) / 2, lerp(cy - R * 1.6, -R, ease(span(p, 0.6, 0.68))), R * 1.15);
  }
}

const SET = ['nigiri', 'salmon', 'maki', 'nigiri', 'sesame', 'heap']; // from the fish's head to its tail

export function fishScene(c, { w, h, top }, p) {
  const narrow = w < 700;
  const room = h - top;
  const L = Math.min(w * 0.84, room * 1.25, 860);
  const cx = w / 2;
  const cy = top + room * 0.47;
  const n = SET.length;
  const cut = chop(p, 0.24, 0.56, n - 1);

  // The tray waits below the edge until the pieces need it.
  const cols = narrow ? 2 : 3;
  const rows = n / cols;
  const R = Math.min((w * 0.88) / (cols * 2.9), (room * 0.8) / (rows * 2.6));
  const rise = ease(span(p, 0.5, 0.64));
  const trayW = R * (cols * 2.75 + 0.6);
  const trayH = R * (rows * 2.45 + 0.6);
  if (rise > 0) {
    const y = lerp(h + 20, cy - trayH / 2, rise);
    slab(c, cx - trayW / 2, y + R * 0.18, trayW, trayH, R * 0.4, '#7f1210');
    slab(c, cx - trayW / 2, y, trayW, trayH, R * 0.4, RED);
    slab(c, cx - trayW / 2 + R * 0.16, y + R * 0.16, trayW - R * 0.32, trayH - R * 0.32, R * 0.3, INK);
  }

  const swim = 1 - (1 - span(p, 0, 0.22)) ** 2;
  const x0 = lerp(-L * 0.55, cx, swim);
  const fish = restingFish(x0 + L / 2, cy, L, RICE, SALMON, swim * 17);
  const stripes = [0.5, 0.31, 0.16, 0.01, -0.14, -0.3, -0.5]; // nose to tail, in body lengths
  const gap = Math.min(L * 0.045, (w - L) / 7);

  const dashes = span(p, 0.19, 0.24) * (1 - span(p, 0.5, 0.56));
  for (let k = 0; k < n; k++) {
    const mid = x0 + ((stripes[k] + stripes[k + 1]) / 2) * L;
    // The knife starts at the tail, so pieces open from the tail forwards.
    const behind = cut.open.slice(0, n - 1 - k).reduce((a, b) => a + b, 0);
    const ahead = cut.open.slice(n - 1 - k).reduce((a, b) => a + b, 0);
    const from = mid + ((behind - ahead) / 2) * gap;
    const m = ease(span(p, 0.6 + k * 0.03, 0.78 + k * 0.03));
    const x = lerp(from, cx + ((cols - 1) / 2 - Math.floor(k / rows)) * R * 2.75, m);
    const y = lerp(cy, cy + ((k % rows) - (rows - 1) / 2) * R * 2.45, m) - Math.sin(m * Math.PI) * R * 1.1;
    // Each piece spins like a coin: fish on one side, sushi on the other.
    const spin = Math.cos(m * Math.PI);
    at(c, x, y, Math.sin(m * Math.PI) * 0.25 * (k % 2 ? 1 : -1), () => {
      if (spin > 0) {
        const wide = (stripes[k] - stripes[k + 1]) * L;
        const loose = k === 0 || k === n - 1 ? L * 0.1 : 0;
        c.scale(Math.max(0.01, spin), 1);
        c.beginPath();
        c.rect(-wide / 2 - (k === n - 1 ? loose : 0), -L, wide + loose, L * 2);
        c.clip();
        c.translate(-mid, -cy);
        drawFish(c, fish);
      } else {
        c.scale(Math.max(0.01, -spin), 1);
        if (SET[k] === 'nigiri') at(c, 0, 0, -0.18, () => nigiri(c, R));
        else if (SET[k] === 'heap') heap(c, R * 0.95);
        else slice(c, R * 0.92, R * 0.8, 1.3, SET[k]);
      }
    });
  }

  if (dashes > 0) {
    c.save();
    c.globalAlpha = dashes;
    c.strokeStyle = WASABI;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.setLineDash([3, 11]);
    c.beginPath();
    for (let k = 1; k < n; k++) {
      if (cut.open[n - 1 - k] > 0) continue;
      const done = cut.open.reduce((a, b) => a + b, 0);
      const x = x0 + stripes[k] * L + (done / 2) * gap;
      c.moveTo(x, cy - L * 0.3);
      c.lineTo(x, cy + L * 0.3);
    }
    c.stroke();
    c.restore();
  }
  if (p > 0.19 && p < 0.62) {
    const total = cut.open.reduce((a, b) => a + b, 0);
    const x = knifeAt(cut, (i) => {
      const k = n - 1 - i;
      const behind = cut.open.slice(0, i).reduce((a, b) => a + b, 0);
      return x0 + stripes[k] * L + (behind - (total - behind)) / 2 * gap;
    });
    const S = Math.min(L * 0.17, room * 0.2);
    const away = 1 - ease(span(p, 0.19, 0.25)) + ease(span(p, 0.56, 0.62));
    knife(c, x, lerp(lerp(cy - L * 0.3, cy + L * 0.27, cut.depth), -S, away), S);
  }
}
