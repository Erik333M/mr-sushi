import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import own from '@/assets/sushi-set.jpg';
import { INSTAGRAM, dishes, sets } from '@/content';
import Counter from '@/sections/Counter';
import Order from '@/sections/Order';
import { selectOrder } from '@/store';
import { photos } from './media';
import Water from './Water';

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Photo = ({ id, sizes }) => <img {...photos[id]} sizes={sizes} loading="lazy" />;

export default function Studio() {
  const { count, total } = useSelector(selectOrder);
  const [paused, setPaused] = useState(false);
  const [atOrder, setAtOrder] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setAtOrder(e.isIntersecting), { rootMargin: '0px 0px -35% 0px' });
    seen.observe(document.getElementById('order'));
    return () => seen.disconnect();
  }, []);

  return (
    <>
      <main>
        <section id="top" className="hero">
          <Water paused={paused} still={still} />
          <header className="top">
            <a className="logo" href="#top">Mr. Sushi</a>
            <nav aria-label="Main">
              <a href="#menu">Menu</a>
              <a href="#sets">Sets</a>
              <a href="#order">Order</a>
            </nav>
          </header>
          <div className="intro">
            <h1>Mr. Sushi</h1>
            <p>Signature rolls, nigiri sets and hot plates in Yerevan.</p>
            <div className="actions">
              <a className="btn" href="#menu">See the menu</a>
              <a className="btn line" href={INSTAGRAM.url} target="_blank" rel="noreferrer">Instagram</a>
            </div>
          </div>
          {!still && (
            <button type="button" className="plain pause" onClick={() => setPaused((p) => !p)}>
              {paused ? 'Play film' : 'Pause film'}
            </button>
          )}
        </section>

        <section id="menu" className="menu wrap">
          <h2>Signature rolls</h2>
          <div className="dishes">
            {dishes.map((d) => (
              <article key={d.id}>
                <div className="photo"><Photo id={d.id} sizes="(max-width: 760px) 92vw, 56vw" /></div>
                <div className="line-one">
                  <h3>{d.name}</h3>
                  <b>${d.price}</b>
                </div>
                <div className="line-two">
                  <p>{d.text}</p>
                  <Counter item={d} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="sets" className="sets">
          <div className="wrap sets-grid">
            <img src={own} width="550" height="356" loading="lazy" alt="Four rows of rolls: tempura rolls with sauce, salmon rolls and sesame rolls" />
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

        <Order>
          <div className="photo nigiri"><Photo id="nigiri" sizes="(max-width: 820px) 92vw, 45vw" /></div>
        </Order>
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
