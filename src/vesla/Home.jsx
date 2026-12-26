import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wave, useTitle } from './Layout';
import { Counter, photo } from './Dish';
import { Word } from './Logo';
import { cats, dishes, items } from './store';
import { SITE, amd, useText } from './text';

// How far a tall section has been scrolled through, from 0 to 1.
function useScrolled(ref, onChange) {
  const report = useRef(onChange);
  report.current = onChange;
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = ref.current.getBoundingClientRect();
      report.current(Math.max(0, Math.min(1, -box.top / (box.height - innerHeight))));
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
    };
  }, [ref]);
}

const SHOW = [
  ['roll-drakon', 'green', { hy: 'Դրակոն', en: 'Dragon' }],
  ['roll-kaliforniya-s-krevetkoi', 'red', { hy: 'Կալիֆորնիա', en: 'California' }],
  ['roll-unagi-omori', 'beige', { hy: 'Ունագի', en: 'Unagi' }],
  ['sup-tom-yam-s-moreproduktami', 'blue', { hy: 'Տոմ յամ', en: 'Tom yam' }],
];

function Showcase() {
  const { t, lang, name, size } = useText();
  const box = useRef(null);
  const [at, setAt] = useState(0);
  useScrolled(box, (p) => setAt(Math.min(SHOW.length - 1, Math.floor(p * SHOW.length))));
  return (
    <section ref={box} className="show" style={{ '--n': SHOW.length }}>
      <div className={`stage ${SHOW[at][1]}`}>
        {SHOW.map(([id, , word], i) => {
          const dish = dishes[id];
          return (
            <article key={id} className={i === at ? 'on' : i < at ? 'gone' : 'next'} inert={i === at ? undefined : ''}>
              <span className="ghost" aria-hidden="true">{word[lang]}</span>
              <span className="sun" />
              <img src={photo(id, true)} alt="" loading="lazy" />
              <div className="show-text">
                <h2>{name(dish)}</h2>
                <p>{size(dish)}</p>
                <b className="price">{amd(dish.price)}</b>
                <div className="row"><Counter dish={dish} wide /><Link className="more" to={`/menu/${id}`}>{t.seeDish}</Link></div>
              </div>
            </article>
          );
        })}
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

const FACE = {
  'top-mix': 'tori', sets: 'onigiri-set', rolls: 'roll-klassicheskaya-filadelfiya', 'hot-rolls': 'zapechennii-roll-kaliforniya-s-krevetkoi', soups: 'sup-miso-shiro-s-nezhnim-lososem',
  onigiri: 'onigiri-filadelfiya', wok: 'vok-vega', donburi: 'donburi-s-kuritsei-teriyaki', poke: 'salmon-poke', sushi: 'sushi-losos', tempura: 'krevetki-v-tempure', desserts: 'roll-slivochnaya-klubnika', drinks: 'limonad-sanraiz',
};

export default function Home() {
  const { t, name } = useText();
  useTitle('');
  return (
    <>
      <section className="hero blue">
        <Word className="giant" />
        <span className="sun hero-sun" />
        <img className="hero-roll" src={photo('roll-klassicheskaya-filadelfiya', true)} alt="" fetchpriority="high" />
        <div className="wrap hero-text">
          <h1>{t.relax}</h1>
          <p className="over">{t.heroText}</p>
          <div className="row over">
            <Link className="btn" to="/menu">{t.seeMenu}</Link>
            <Link className="btn line" to="/menu#sets">{t.seeSets}</Link>
          </div>
        </div>
      </section>
      <Showcase />
      <Gather />
      <section className="wrap whole">
        <h2>{t.whole}</h2>
        <ul className="tiles over">
          {cats.map((c) => (
            <li key={c.id}>
              <Link to={`/menu#${c.id}`}>
                <h3>{name(c)}</h3>
                <span>{t.dishes(items.filter((d) => d.cat === c.id).length)}</span>
                <img src={photo(FACE[c.id])} alt="" width="560" height="560" loading="lazy" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="facts blue">
        <Wave className="from-white top-wave" />
        <div className="wrap">
          <h2>{t.delivery}</h2>
          <dl className="over">{t.facts.map(([big, small]) => <div key={small}><dt>{small}</dt><dd>{big}</dd></div>)}</dl>
          <a className="pickup over" href={SITE} target="_blank" rel="noreferrer">{t.pickup}</a>
        </div>
      </section>
    </>
  );
}
