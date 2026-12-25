// A bank of rice grains along the bottom of a coloured band, drawn once as a repeating tile.
const W = 720;
const H = 120;

function tile() {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = (x) => 46 + 15 * Math.sin((x / W) * Math.PI * 2) + 8 * Math.sin((x / W) * Math.PI * 6 + 1);
  let bank = `M0 ${H}`;
  for (let x = 0; x <= W; x += 20) bank += `L${x} ${top(x).toFixed(1)}`;
  const grains = Array.from({ length: 180 }, () => {
    const x = rnd() * W;
    return { x, y: Math.min(107, top(x) - 5 + rnd() ** 2 * 62), a: Math.round(rnd() * 180) };
  }).sort((a, b) => a.y - b.y);
  const use = (x, g) => `<use href="#g" transform="translate(${x.toFixed(0)} ${g.y.toFixed(0)})rotate(${g.a})"/>`;
  const all = grains.map((g) => use(g.x, g) + (g.x < 16 ? use(g.x + W, g) : g.x > W - 16 ? use(g.x - W, g) : '')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><ellipse id="g" rx="12" ry="4.8" fill="#fffdf6" stroke="#dcd8c3" stroke-width="1.1"/></defs><path d="${bank}L${W} ${H}z" fill="#fffdf6"/>${all}</svg>`;
}

const image = `url("data:image/svg+xml,${encodeURIComponent(tile())}")`;

export const Rice = () => <div className="rice" aria-hidden="true" style={{ backgroundImage: image }} />;

// Grated wasabi: a low, rough heap lit from the left.
export const Wasabi = ({ className = '' }) => (
  <svg className={`wasabi ${className}`} viewBox="0 0 200 92" aria-hidden="true">
    <path d="M6 78c-6-12 6-20 16-22 0-14 14-18 24-18 4-14 20-16 30-12 8-14 30-14 38-2 14-4 28 4 30 16 14-2 26 6 26 16 14 0 28 10 24 22-4 14-182 14-188 0z" fill="#b7cf57" />
    <path d="M114 24c14-4 28 4 30 16 14-2 26 6 26 16 14 0 28 10 24 22-3 10-88 13-140 9 40-2 72-10 74-24 1-10-12-12-10-22 1-8 0-12-4-17z" fill="#93b13a" />
    <path d="M34 60l8-3M58 44l7-4M84 34l8 1M70 62l9-2M46 74l8 1M98 50l8 3M92 74l9-3M124 42l7 4M130 66l9 1M154 60l7 4M168 76l8-2" fill="none" stroke="#6f8c22" strokeWidth="3" strokeLinecap="round" />
    <g fill="#fffdf6" stroke="#dcd8c3" strokeWidth="1.2"><ellipse cx="40" cy="84" rx="12" ry="4.8" transform="rotate(-18 40 84)" /><ellipse cx="146" cy="85" rx="12" ry="4.8" transform="rotate(14 146 85)" /></g>
  </svg>
);
