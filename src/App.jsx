import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import photo from '@/assets/sushi-set.jpg';
import { INSTAGRAM, dishes, sets } from '@/content';
import Pond from '@/pond/Pond';
import Counter from '@/sections/Counter';
import Order from '@/sections/Order';
import Roll from '@/sections/Roll';
import { selectOrder } from '@/store';

const calmByDefault = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const [paused, setPaused] = useState(calmByDefault);
  const [atOrder, setAtOrder] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setAtOrder(e.isIntersecting), { rootMargin: '0px 0px -35% 0px' });
    seen.observe(document.getElementById('order'));
    return () => seen.disconnect();
  }, []);
  const pause = (
    <button type="button" className="pause" onClick={() => setPaused((p) => !p)}>
      {paused ? 'Let the koi swim' : 'Pause the koi'}
    </button>
  );
  const { count, total } = useSelector(selectOrder);
  return (
    <>
      <Pond paused={paused} />
      <header className="top">
        <a className="logo" href="#top">Mr. Sushi</a>
        <nav aria-label="Main">
          <a href="#menu">Menu</a>
          <a href="#sets">Sets</a>
          <a href="#order">Order</a>
        </nav>
      </header>

      <main>
        <section id="top" className="hero" data-pond>
          <div data-calm>
            <h1>Mr. Sushi</h1>
            <p>Signature rolls, nigiri sets and hot plates in Yerevan.</p>
            <div className="actions">
              <a className="btn" href="#menu">Build your order</a>
              <a className="btn line" href={INSTAGRAM.url} target="_blank" rel="noreferrer">Instagram</a>
            </div>
          </div>
          <div className="pondside">
            {pause}
            {!paused && <p>Tap the water to feed the koi</p>}
          </div>
        </section>

        <section id="menu" className="menu">
          <div className="wrap head">
            <h2>Four to start with</h2>
          </div>
          <div className="dishes">
            {dishes.map((d) => (
              <article key={d.id} className={`dish ${d.field}`}>
                <div className="plate" data-many={d.rolls.length > 1 || undefined}>
                  {d.rolls.map((r) => <Roll key={r} kind={r} />)}
                </div>
                <h3>{d.name}</h3>
                <p>{d.text}</p>
                <div className="buy"><b>${d.price}</b><Counter item={d} /></div>
              </article>
            ))}
          </div>
        </section>

        <section className="gap" data-pond aria-label="Koi pond"><div className="pondside">{pause}</div></section>

        <section id="sets" className="sets">
          <div className="wrap sets-grid">
            <figure>
              <img src={photo} width="550" height="356" loading="lazy" alt="Four rows of rolls on a black tray: tempura rolls with sauce, salmon rolls and sesame rolls" />
            </figure>
            <div>
              <h2>Sets for the table</h2>
              <p>Six sets, $30 each. Message us on Instagram to ask what is in them today.</p>
              <ul>
                {sets.map((s) => (
                  <li key={s.id}><span>{s.name}</span><b>${s.price}</b><Counter item={s} /></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="gap short" data-pond aria-label="Koi pond"><div className="pondside">{pause}</div></section>
        <Order
          banner={
            <div className="noren" aria-hidden="true">
              {['MR', 'SU', 'SHI'].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          }
        />
      </main>

      <footer>
        <div className="wrap">
          <span className="logo">Mr. Sushi</span>
          <span>Yerevan, Armenia</span>
          <a href={INSTAGRAM.url} target="_blank" rel="noreferrer">{INSTAGRAM.handle}</a>
        </div>
      </footer>

      {count > 0 && !atOrder && (
        <a className="bar" href="#order">
          <span>{count} {count === 1 ? 'item' : 'items'}, ${total}</span>
          <b>Review order</b>
        </a>
      )}
    </>
  );
}
