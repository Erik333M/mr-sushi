// Lily pads are drawn once to an offscreen canvas, then only moved and turned.
const TAU = Math.PI * 2;

function padPath(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(r * 0.08, 0);
  for (let i = 0; i <= 60; i++) {
    const a = 0.2 + (i / 60) * (TAU - 0.4);
    const rr = r * (0.94 + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9));
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
}

function flower(ctx, r) {
  for (const [count, reach, colour, offset] of [[9, 0.62, '#ff9d8c', 0], [8, 0.48, '#ffc4b6', 0.35], [6, 0.3, '#fff1ea', 0.1]]) {
    ctx.fillStyle = colour;
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate(offset + (i / count) * TAU);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * reach * 0.55, -r * 0.19, r * reach, 0);
      ctx.quadraticCurveTo(r * reach * 0.55, r * 0.19, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = '#ffc23d';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.09, 0, TAU);
  ctx.fill();
}

export class Lily {
  constructor({ x, y, r, turn = 0, bloom = false }, dpr) {
    Object.assign(this, { x, y, r, turn, bloom });
    const size = Math.ceil(r * 2 * dpr);
    const make = (paint) => {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.translate(r, r);
      paint(ctx);
      return c;
    };
    this.shade = make((ctx) => {
      padPath(ctx, r);
      ctx.fillStyle = 'rgb(20,92,112)';
      ctx.fill();
    });
    this.image = make((ctx) => {
      padPath(ctx, r);
      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, '#4fa57c');
      g.addColorStop(1, '#23735f');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(210,240,205,.38)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 11; i++) {
        const a = 0.42 + (i / 10) * (TAU - 0.84);
        ctx.lineWidth = r * 0.016;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
        ctx.lineTo(Math.cos(a + 0.12) * r * 0.86, Math.sin(a + 0.12) * r * 0.86);
        ctx.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
        ctx.lineTo(Math.cos(a - 0.12) * r * 0.86, Math.sin(a - 0.12) * r * 0.86);
        ctx.stroke();
      }
      ctx.restore();
      ctx.lineWidth = r * 0.025;
      ctx.strokeStyle = 'rgba(214,240,190,.75)';
      ctx.stroke();
      if (bloom) {
        ctx.translate(-r * 0.22, r * 0.1);
        flower(ctx, r);
      }
    });
  }

  draw(ctx, time, image, offset = 0, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.x + Math.sin(time * 0.23 + this.r) * 7 + offset * 0.6, this.y + Math.cos(time * 0.19 + this.r) * 6 + offset);
    ctx.rotate(this.turn + Math.sin(time * 0.13 + this.x) * 0.07);
    ctx.drawImage(image, -this.r, -this.r, this.r * 2, this.r * 2);
    ctx.restore();
  }
}
