import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wave, useTitle } from './Layout';
import { Counter, photo } from './Dish';
import { Mark, Word } from './Logo';
import Water from './Water';
import { useScrolled } from './scroll';
import { cats, dishes, items } from './store';
import { SITE, amd, useText } from './text';

const SHOW = [
  ['roll-drakon', 'green', { hy: 'Դրակոն', ru: 'Дракон', en: 'Dragon' }, ['roll-klassicheskaya-filadelfiya', 'sushi-ugor', 'roll-savayaki']],
  ['roll-kaliforniya-s-krevetkoi', 'red', { hy: 'Կալիֆորնիա', ru: 'Калифорния', en: 'California' }, ['roll-voshodyashee-solntse', 'onigiri-krevetka', 'sushi-krevetka']],
  ['roll-unagi-omori', 'beige', { hy: 'Ունագի', ru: 'Унаги', en: 'Unagi' }, ['roll-tempura-grin', 'sushi-chuka', 'onigiri-filadelfiya']],
  ['sup-tom-yam-s-moreproduktami', 'blue', { hy: 'Տոմ յամ', ru: 'Том ям', en: 'Tom yam' }, ['sushi-krevetka', 'onigiri-chiken', 'roll-kaliforniya-s-krevetkoi']],
];

function Showcase() {
  const { t, lang, name, size } = useText();
  const box = useRef(null);
  const [at, setAt] = useState(0);
  useScrolled(box, (p) => setAt(Math.min(SHOW.length - 1, Math.floor(p * SHOW.length))));
  return (
    <section ref={box} className="show" style={{ '--n': SHOW.length }}>
      <div className={`stage ${SHOW[at][1]}`}>
        {SHOW.map(([id, tone, word, floats], i) => {
          const dish = dishes[id];
          return (
            <article key={id} className={i === at ? 'on' : i < at ? 'gone' : 'next'} inert={i === at ? undefined : ''}>
              <span className="ghost" aria-hidden="true">{word[lang]}</span>
              <span className="sun" />
              {tone === 'green' && <img className="leaf" src="/leaf.webp" alt="" width="886" height="965" />}
              <img className="plate-main" src={photo(id, true)} alt="" loading="lazy" />
              {floats.map((f, k) => <img key={f} className={`bit bit-${k}`} src={photo(f)} alt="" width="560" height="560" loading="lazy" />)}
              <div className="show-text">
                <h2>{name(dish)}</h2>
                <p>{size(dish)}</p>
                <b className="price">{amd(dish.price)}</b>
                <div className="row"><Counter dish={dish} wide /><Link className="more" to={`/menu/${id}`}>{t.seeDish}</Link></div>
              </div>
            </article>
          );
        })}
        <div className="dots" aria-hidden="true">{SHOW.map(([id], i) => <i key={id} className={i === at ? 'on' : ''} />)}</div>
      </div>
    </section>
  );
}

const PIECES = ['roll-klassicheskaya-filadelfiya', 'roll-okinava', 'roll-voshodyashee-solntse', 'roll-vega', 'roll-unagi-omori', 'roll-savayaki', 'roll-klassicheskaya-kaliforniya', 'roll-shiitake-sir', 'roll-kaliforniya-s-lososem', 'roll-sinai', 'roll-drakon', 'roll-krispi-krevetka'];
// Where each piece floats before it is gathered: x and y in window units, then a turn in degrees.
const LOOSE = [[-46, -34, -80], [-14, -48, 60], [20, -42, -50], [48, -30, 95], [-56, 0, 70], [-26, 30, -110], [30, 34, 80], [58, 4, -70], [-42, 36, 120], [-6, 50, -60], [16, 46, 90], [46, 34, -100]];

function Gather() {
  const { t } = useText();
  const box = useRef(null);
  const board = useRef(null);
  useScrolled(box, (p) => {
    [...board.current.children].forEach((el, i) => {
      const s = Math.max(0, Math.min(1, (p * 1.5 - i * 0.03) / 0.95));
      const away = 1 - s * s * (3 - 2 * s);
      const [x, y, turn] = LOOSE[i];
      el.style.transform = `translate(${(x * 0.6 - 9) * away}vw, ${y * away}vh) rotate(${turn * away}deg) scale(${1 + away * 0.35})`;
    });
  });
  return (
    <section ref={box} className="gather">
      <div className="gather-stage">
        <div ref={board} className="board" aria-hidden="true">
          {PIECES.map((id) => <img key={id} src={photo(id)} alt="" width="560" height="560" loading="lazy" />)}
        </div>
        <div className="gather-text">
          <h2>{t.gather}</h2>
          <p>{t.gatherText}</p>
          <Link className="btn over" to="/menu#rolls">{t.seeRolls}</Link>
        </div>
      </div>
    </section>
  );
}

const LANE = [
  ['sets', 'set-severo-amerikanskii', 'red'], ['rolls', 'roll-voshodyashee-solntse', 'beige'], ['hot-rolls', 'zapechennii-roll-yami', 'green'], ['sushi', 'sushi-losos', 'blue'],
  ['wok', 'vok-krevetka-hit', 'beige'], ['poke', 'salmon-poke', 'green'], ['drinks', 'limonad-zemlyanichnii-pirog', 'red'],
];

// Scrolling down moves this row of panels sideways.
function Lane() {
  const { t, name } = useText();
  const box = useRef(null);
  const row = useRef(null);
  useScrolled(box, (p) => {
    const el = row.current;
    el.style.transform = `translateX(${-p * (el.scrollWidth - innerWidth)}px)`;
    [...el.children].forEach((panel, i) => panel.style.setProperty('--off', (i - p * (LANE.length - 1)).toFixed(3)));
  });
  return (
    <section ref={box} className="lane" style={{ '--n': LANE.length }} aria-label={t.swipe}>
      <div className="lane-view">
        <div ref={row} className="lane-row">
          {LANE.map(([id, dish, tone]) => {
            const cat = cats.find((c) => c.id === id);
            return (
              <Link key={id} className={`panel ${tone}`} to={`/menu#${id}`}>
                <span className="panel-word">{name(cat)}</span>
                <span className="sun" />
                <img src={photo(dish)} alt="" width="560" height="560" loading="lazy" />
                <b>{t.dishes(items.filter((d) => d.cat === id).length)}</b>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Numbers() {
  const { t } = useText();
  const box = useRef(null);
  const [go, setGo] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) setGo(true); }, { threshold: 0.3 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);
  return (
    <section ref={box} className={`wrap numbers ${go ? 'go' : ''}`}>
      <dl>{t.numbers.map(([n, what], i) => <div key={n} style={{ '--i': i }}><dt>{what}</dt><dd><span>{n}</span></dd></div>)}</dl>
    </section>
  );
}

function BigSet() {
  const { t, name } = useText();
  const box = useRef(null);
  const art = useRef(null);
  const dish = dishes['set-sushivesla'];
  useScrolled(box, (_, rect) => {
    const p = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight));
    art.current.style.transform = `rotate(${p * 26}deg) scale(${1.08 - Math.abs(p) * 0.25})`;
  });
  return (
    <section ref={box} className="big-set red">
      <Wave className="from-white top-wave" />
      <div className="big-art"><span className="sun" /><img ref={art} src="/menu/large/set-sushivesla.webp" alt="" width="1000" height="560" loading="lazy" /></div>
      <div className="wrap big-text">
        <h2>{t.big}</h2>
        <p>{t.bigText}</p>
        <b className="price">{amd(dish.price)}</b>
        <div className="row"><Counter dish={dish} wide /><Link className="more" to={`/menu/${dish.id}`}>{name(dish)}</Link></div>
      </div>
      <Wave className="bottom-wave from-blue" />
    </section>
  );
}

const Ribbon = ({ words }) => (
  <div className="ribbon" aria-hidden="true">
    <div>{[0, 1].map((k) => <p key={k}>{Array.from({ length: 7 }, (_, i) => <span key={i}>{words}<Mark /></span>)}</p>)}</div>
  </div>
);

export default function Home() {
  const { t, name } = useText();
  const hero = useRef(null);
  useTitle('');
  // Layers of the opening screen drift apart as it scrolls away.
  useScrolled(hero, (_, rect) => hero.current.style.setProperty('--y', `${Math.max(0, 68 - rect.top)}px`));
  return (
    <>
      <section ref={hero} className="hero blue">
        <Water />
        <Word className="giant" />
        <span className="sun hero-sun" />
        <img className="hero-roll" src={photo('roll-klassicheskaya-filadelfiya', true)} alt="" fetchpriority="high" />
        <img className="hero-bit one" src={photo('roll-voshodyashee-solntse')} alt="" width="560" height="560" />
        <img className="hero-bit two" src={photo('onigiri-losos-s-tryufelem')} alt="" width="560" height="560" />
        <img className="hero-bit three" src={photo('sushi-losos')} alt="" width="560" height="560" />
        <div className="wrap hero-text">
          <h1>{t.relax}</h1>
          <p className="over">{t.heroText}</p>
          <div className="row over">
            <Link className="btn" to="/menu">{t.seeMenu}</Link>
            <Link className="btn line" to="/menu#sets">{t.seeSets}</Link>
          </div>
        </div>
      </section>
      <Ribbon words={t.relax} />
      <Showcase />
      <Gather />
      <Numbers />
      <Lane />
      <section className="wrap whole">
        <h2>{t.whole}</h2>
        <ul className="pills over">
          {cats.map((c) => <li key={c.id}><Link to={`/menu#${c.id}`}>{name(c)} <span>{items.filter((d) => d.cat === c.id).length}</span></Link></li>)}
        </ul>
      </section>
      <BigSet />
      <section className="facts blue">
        <Water />
        <div className="wrap">
          <h2>{t.delivery}</h2>
          <dl className="over">{t.facts.map(([big, small]) => <div key={small}><dt>{small}</dt><dd>{big}</dd></div>)}</dl>
          <a className="pickup over" href={SITE} target="_blank" rel="noreferrer">{t.pickup}</a>
        </div>
      </section>
    </>
  );
}
