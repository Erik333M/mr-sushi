import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { photo } from './Dish';
import { PRIZES, SLICES, setPrize, today } from './store';
import { useText } from './text';

const STEP = 360 / SLICES.length;
const FILL = ['#ff0032', '#fedcbf', '#8ed8f7', '#b2f0a0'];
const SPIN = 4800;
const slice = (() => {
  const a = (STEP / 2) * (Math.PI / 180);
  const x = 97 * Math.sin(a);
  const y = -97 * Math.cos(a);
  return `M0 0L${-x} ${y}A97 97 0 0 1 ${x} ${y}Z`;
})();

function Face({ plain, ...props }) {
  const { t } = useText();
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" {...props}>
      <circle r="100" fill="#fff" />
      {SLICES.map((id, i) => (
        <g key={i} transform={`rotate(${i * STEP})`}>
          <path d={slice} fill={FILL[i % FILL.length]} stroke="#fff" strokeWidth="2" />
          {!plain && PRIZES[id].off && <text y="-64" fontSize="18" fill={i % FILL.length ? '#2a0b14' : '#fff'}>−{PRIZES[id].off}%</text>}
          {!plain && PRIZES[id].dish && (
            <>
              <text y="-79" fontSize="9" fill="#2a0b14">{t.prizes[id]}</text>
              <image href={photo(PRIZES[id].dish)} x="-23" y="-75" width="46" height="46" />
            </>
          )}
        </g>
      ))}
      <circle r={plain ? 22 : 15} fill="#fff" />
    </svg>
  );
}

export default function Wheel({ calm }) {
  const { t } = useText();
  const prize = useSelector((s) => s.prize);
  const dispatch = useDispatch();
  const box = useRef(null);
  const timer = useRef(0);
  const [angle, setAngle] = useState(() => (prize ? -SLICES.indexOf(prize.id) * STEP : 0));
  const [spinning, setSpinning] = useState(false);
  const won = prize?.day === today() ? prize.id : null;
  useEffect(() => () => clearTimeout(timer.current), []);

  const spin = () => {
    if (won || spinning) return;
    // Every slice has the same chance. The prize is saved at once, so closing the window does not lose it.
    const i = Math.floor(Math.random() * SLICES.length);
    const rest = -i * STEP + (Math.random() - 0.5) * STEP * 0.7;
    const turns = (Math.ceil(angle / 360) + 6) * 360;
    setAngle(turns + rest);
    dispatch(setPrize({ id: SLICES[i], day: today() }));
    if (calm) return;
    setSpinning(true);
    timer.current = setTimeout(() => setSpinning(false), SPIN);
  };

  return (
    <>
      <button type="button" className="wheel-open" onClick={() => box.current.showModal()} aria-label={t.wheel} title={t.wheel}><Face plain /></button>
      <dialog ref={box} className="wheel" aria-labelledby="wheel-title" onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
        <div className="wheel-in">
          <button type="button" className="wheel-close" aria-label={t.close} onClick={() => box.current.close()}>×</button>
          <h2 id="wheel-title">{t.wheel}</h2>
          <div className="wheel-face">
            <Face style={{ transform: `rotate(${angle}deg)`, transition: spinning ? `transform ${SPIN}ms cubic-bezier(0.12, 0.7, 0.08, 1)` : 'none' }} />
            <span className="pin" />
          </div>
          <div role="status">
            {won && !spinning ? <><p className="won">{t.won(t.prizeNames[won])}</p><p>{t.wonText}</p></> : <p>{t.wheelText}</p>}
          </div>
          {won && !spinning
            ? <Link className="btn" to="/order" onClick={() => box.current.close()}>{t.review}</Link>
            : <button type="button" className="btn" aria-disabled={spinning} onClick={spin}>{t.spin}</button>}
        </div>
      </dialog>
    </>
  );
}
