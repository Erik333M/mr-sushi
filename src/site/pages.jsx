import { Link, useParams } from 'react-router-dom';
import own from '@/assets/sushi-set.jpg';
import { INSTAGRAM, dishes, sets } from '@/content';
import Counter from '@/sections/Counter';
import OrderTicket from '@/sections/Order';
import { photos } from '@/studio/media';
import { Band, useTitle } from './Layout';
import { fishScene, rollScene } from './cutting';
import { Wasabi } from './Rice';
import Scrub from './Scrub';

const tones = ['orange', 'green', 'red', 'wasabi'];

const Photo = ({ id, sizes, eager }) => <img {...photos[id]} sizes={sizes} loading={eager ? 'eager' : 'lazy'} />;

const Dish = ({ dish, sizes }) => (
  <article className="dish">
    <Link className="photo" to={`/menu/${dish.id}`} tabIndex={-1} aria-hidden="true"><Photo id={dish.id} sizes={sizes} /></Link>
    <div className="line-one">
      <h3><Link to={`/menu/${dish.id}`}>{dish.name}</Link></h3>
      <b>${dish.price}</b>
    </div>
    <div className="line-two">
      <p>{dish.text}</p>
      <Counter item={dish} />
    </div>
  </article>
);

const OwnPhoto = () => (
  <img className="own" src={own} width="550" height="356" alt="Four rows of rolls: tempura rolls with sauce, salmon rolls and sesame rolls" />
);

const openWater = (w, h) => (w < 700
  ? { x0: w * 0.12, x1: w * 0.88, y0: h * 0.24, y1: h * 0.4 }
  : { x0: w * 0.1, x1: w * 0.92, y0: h * 0.17, y1: h * 0.38 });

export function Home() {
  useTitle();
  return (
    <>
      <Band tone="orange" hero count={8} zone={openWater} art={<Wasabi className="on-rice" />}>
        <h1>Mr. Sushi</h1>
        <p>Signature rolls, nigiri sets and hot plates in Yerevan.</p>
        <div className="actions">
          <Link className="btn wasabi" to="/menu">See the menu</Link>
          <a className="btn line" href={INSTAGRAM.url} target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </Band>

      <Scrub tone="wasabi" draw={rollScene} title="From one roll to a full plate" hint="Keep scrolling to cut it" />

      <section className="wrap section">
        <h2>Signature rolls</h2>
        <div className="feature">
          {dishes.map((d, i) => <Dish key={d.id} dish={d} sizes={i ? '(max-width: 760px) 92vw, 31vw' : '(max-width: 760px) 92vw, 62vw'} />)}
        </div>
      </section>

      <Scrub tone="green" draw={fishScene} title="From one fish to a full set" hint="Keep scrolling and watch it change" />

      <section className="green">
        <div className="wrap section split">
          <OwnPhoto />
          <div>
            <h2>Sets for the table</h2>
            <p>Six sets, $30 each, for when one roll is not enough.</p>
            <Link className="btn orange" to="/sets">See the sets</Link>
          </div>
        </div>
      </section>

      <section className="red">
        <div className="wrap section split even">
          <h2>Order in our Instagram chat</h2>
          <div>
            <p>Choose your rolls here, copy the list and paste it to {INSTAGRAM.handle}. We reply there to agree on delivery or pickup.</p>
            <Link className="btn wasabi" to="/order">Go to your order</Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function Menu() {
  useTitle('Menu');
  return (
    <>
      <Band tone="green">
        <h1>Menu</h1>
        <p>Four signature rolls and plates. Open one to see it up close.</p>
      </Band>
      <section className="wrap section">
        <h2 className="sr">Dishes</h2>
        <div className="pairs">
          {dishes.map((d) => <Dish key={d.id} dish={d} sizes="(max-width: 760px) 92vw, 46vw" />)}
        </div>
        <p className="onward">Ordering for a few people? <Link to="/sets">See the sets</Link></p>
      </section>
    </>
  );
}

export function DishPage() {
  const { id } = useParams();
  const at = dishes.findIndex((d) => d.id === id);
  if (at < 0) return <NotFound />;
  return <DishView key={id} dish={dishes[at]} tone={tones[at % tones.length]} />;
}

function DishView({ dish, tone }) {
  useTitle(dish.name);
  return (
    <>
      <Band
        tone={tone}
        count={3}
        zone={(w, h) => (w < 820 ? { x0: w * 0.15, x1: w * 0.85, y0: h * 0.1, y1: h * 0.2 } : { x0: w * 0.08, x1: w * 0.42, y0: h * 0.18, y1: h * 0.36 })}
        art={<div className="photo plate"><Photo id={dish.id} sizes="(max-width: 820px) 100vw, 50vw" eager /></div>}
      >
        <Link className="back" to="/menu">Back to the menu</Link>
        <h1>{dish.name}</h1>
        <p>{dish.text}</p>
        <div className="buy"><b>${dish.price}</b><Counter item={dish} /></div>
      </Band>
      <section className="wrap section">
        <h2>More from the menu</h2>
        <div className="thirds">
          {dishes.filter((d) => d !== dish).map((d) => <Dish key={d.id} dish={d} sizes="(max-width: 760px) 92vw, 31vw" />)}
        </div>
      </section>
    </>
  );
}

export function Sets() {
  useTitle('Sets');
  return (
    <>
      <Band tone="red">
        <h1>Sets</h1>
        <p>Six sets, $30 each. Message us on Instagram to ask what is in them today.</p>
      </Band>
      <section className="wrap section split">
        <OwnPhoto />
        <div>
          <h2>Pick a set</h2>
          <ul className="set-list">
            {sets.map((s) => <li key={s.id}><span>{s.name}</span><b>${s.price}</b><Counter item={s} /></li>)}
          </ul>
        </div>
      </section>
    </>
  );
}

export function OrderPage() {
  useTitle('Your order');
  return (
    <>
      <Band tone="wasabi" count={3}>
        <h1>Your order</h1>
      </Band>
      <OrderTicket menuLink={<Link className="btn orange" to="/menu">Choose from the menu</Link>}>
        <div className="photo nigiri"><Photo id="nigiri" sizes="(max-width: 820px) 92vw, 45vw" /></div>
      </OrderTicket>
    </>
  );
}

export function NotFound() {
  useTitle('Page not found');
  return (
    <Band tone="orange" hero count={3} art={<Wasabi className="on-rice" />}>
      <h1>No fish here</h1>
      <p>This page does not exist. The menu does.</p>
      <div className="actions"><Link className="btn wasabi" to="/menu">See the menu</Link></div>
    </Band>
  );
}
