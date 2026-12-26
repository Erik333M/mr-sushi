// Sushi rolls drawn as cut pieces, seen from a little above.
const range = (n) => Array.from({ length: n }, (_, i) => i);
// Repeatable scatter, so grains and seeds never jump between renders.
const rnd = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
const polar = (a, r) => [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];

const Grains = ({ seed }) =>
  range(92).map((i) => {
    const a = i * 2.39996;
    const [x, y] = polar(a, 33 + 37 * Math.sqrt((i + 0.5) / 92));
    return <ellipse key={i} cx={x} cy={y} rx="5" ry="2.5" transform={`rotate(${rnd(i + seed) * 180} ${x} ${y})`} fill={i % 3 ? '#ffffff' : '#efe9dc'} />;
  });

const Specks = ({ count, seed, colours, from = 80, to = 95, rx = 3.2, ry = 1.8 }) =>
  range(count).map((i) => {
    const [x, y] = polar(i * 2.39996 + rnd(i + seed) * 0.6, from + (to - from) * rnd(i * 3 + seed));
    return <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={colours[i % colours.length]} transform={`rotate(${rnd(i + 9 + seed) * 180} ${x} ${y})`} />;
  });

const KINDS = {
  salmon: {
    side: '#d9552f',
    rim: '#ff8350',
    outer: (
      <>
        {range(16).map((i) => {
          const a = (i / 16) * Math.PI * 2;
          const [x1, y1] = polar(a, 77);
          const [x2, y2] = polar(a + 0.24, 98);
          const [cx, cy] = polar(a + 0.02, 90);
          return <path key={i} d={`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`} stroke="#ffc7a8" strokeWidth="4" fill="none" />;
        })}
        {[3.5, 3.95, 4.4, 4.85].map((a) => {
          const [x, y] = polar(a, 90);
          return <ellipse key={a} cx={x} cy={y} rx="9" ry="3" fill="#7a2c16" opacity=".6" transform={`rotate(${(a * 180) / Math.PI + 70} ${x} ${y})`} />;
        })}
      </>
    ),
    filling: (
      <>
        <path d="M72 88q14-20 34-14 8 12-4 24-18 10-30-10Z" fill="#8fbf4d" />
        <path d="M77 88q12-14 26-10 4 8-4 15-13 6-22-5Z" fill="#d9e58c" />
        <path d="M104 80q22 0 24 20-4 18-20 16-10-16-4-36Z" fill="#ff7a45" />
        <path d="M108 86q12 4 12 24M114 84q10 6 11 16" stroke="#ffd0b5" strokeWidth="2.5" fill="none" />
        <path d="M76 104q14 8 30 4 2 16-14 20-16-4-16-24Z" fill="#fff6d8" />
      </>
    ),
  },
  dragon: {
    side: '#241611',
    rim: '#4c2a1c',
    outer: (
      <>
        <path d="M22 72a83 83 0 0 1 74-60" stroke="#a8643a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <Specks count={64} seed={3} colours={['#0f0b0a', '#0f0b0a', '#f3e6c8']} />
      </>
    ),
    filling: (
      <>
        <path d="M73 82q18-16 36-10l2 26q-20 12-38 2Z" fill="#8a4a27" />
        <path d="M78 86q14-9 28-6M77 94q16-7 31-5" stroke="#c98350" strokeWidth="3" fill="none" />
        <path d="M112 76q16 6 16 24-4 18-20 24l-8-20Z" fill="#cfe59a" />
        <path d="M118 78q10 8 10 22-4 18-20 24" stroke="#4d9150" strokeWidth="5" fill="none" />
        <path d="M76 106l22 0 6 20q-22 4-28-20Z" fill="#fff6d8" />
      </>
    ),
  },
  tuna: {
    side: '#c97a22',
    rim: '#efa53d',
    outer: <Specks count={120} seed={7} colours={['#ffcf6b', '#d9822b', '#ffe3a0', '#f2b14a']} from={77} to={101} rx={5.5} ry={3} />,
    filling: (
      <>
        <path d="M72 92q4-22 30-20 26 2 26 28-4 26-30 26-26-4-26-34Z" fill="#c9203a" />
        <path d="M82 86l12 14 18-16M84 110l16-6 16 10" stroke="#ef6072" strokeWidth="5" fill="none" strokeLinejoin="round" />
        <circle cx="90" cy="116" r="6" fill="none" stroke="#58a35a" strokeWidth="4" />
        <circle cx="114" cy="98" r="6" fill="none" stroke="#58a35a" strokeWidth="4" />
        <circle cx="94" cy="78" r="4.5" fill="none" stroke="#8ccb7a" strokeWidth="3.5" />
      </>
    ),
  },
};

export default function Roll({ kind }) {
  const k = KINDS[kind];
  return (
    <svg className="roll" viewBox="-4 -4 244 252" aria-hidden="true">
      <path d="M104 160 142 202" stroke="#0c2733" strokeOpacity=".22" strokeWidth="190" strokeLinecap="round" transform="translate(-8 -46)" />
      <path d="M100 100 122 138" stroke={k.side} strokeWidth="198" strokeLinecap="round" />
      <circle cx="100" cy="100" r="99" fill={k.rim} />
      <g className="roll-face">
        {k.outer}
        <circle cx="100" cy="100" r="77" fill="#14251f" />
        <circle cx="100" cy="100" r="72.5" fill="#fbf7ee" />
        <Grains seed={kind.length} />
        <g transform="translate(-42 -42) scale(1.42)">{k.filling}</g>
      </g>
      <path d="M12 82a90 90 0 0 1 62-68" stroke="#fff" strokeOpacity=".45" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
