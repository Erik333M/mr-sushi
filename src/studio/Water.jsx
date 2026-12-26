import { useEffect, useRef, useState } from 'react';
import { KOI } from './media';
import { createRipples } from './ripples';

/** Koi footage that ripples under the pointer. Without WebGL 2 it is simply the footage. */
export default function Water({ paused, still }) {
  const ref = useRef(null);
  const water = useRef(null);
  const plain = useRef(null);
  const [visible, setVisible] = useState(true);
  const [basic, setBasic] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    seen.observe(canvas.parentElement);
    const w = createRipples(canvas, KOI, still);
    if (!w) {
      setBasic(true);
      return () => seen.disconnect();
    }
    water.current = w;
    w.load();
    const sizes = new ResizeObserver(() => w.resize());
    w.resize();
    sizes.observe(canvas);

    const area = canvas.parentElement;
    let last = null;
    const at = (e) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const move = (e) => {
      if (e.pointerType === 'touch') return;
      const [x, y] = at(e);
      if (last && Math.hypot(x - last[0], y - last[1]) < 14) return;
      last = [x, y];
      w.touch(x, y, 15, 0.075);
    };
    const press = (e) => {
      if (!e.target.closest('a, button')) w.touch(...at(e), 24, 0.75);
    };
    area.addEventListener('pointermove', move);
    area.addEventListener('click', press);
    return () => {
      w.destroy();
      water.current = null;
      sizes.disconnect();
      seen.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('click', press);
    };
  }, [still]);

  useEffect(() => {
    const go = !paused && visible;
    water.current?.[go ? 'start' : 'stop']();
    if (plain.current) plain.current[go ? 'play' : 'pause']()?.catch?.(() => {});
  }, [paused, visible, basic]);

  return (
    <div className="water" aria-hidden="true">
      <canvas ref={ref} hidden={basic} />
      {basic && <video ref={plain} src={KOI.large} muted loop playsInline />}
    </div>
  );
}
