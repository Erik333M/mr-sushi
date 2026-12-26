import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTitle } from './Layout';
import Water from './Water';
import { Card, Counter, photo } from './Dish';
import { cats, clear, dishes, items, selectOrder } from './store';
import { HY, PHONE, SITE, amd, useText } from './text';

export function Menu() {
  const { t, name } = useText();
  const { hash } = useLocation();
  const [now, setNow] = useState(cats[0].id);
  useTitle(t.menu);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (list) => list.forEach((e) => { if (e.isIntersecting) setNow(e.target.id); }),
      { rootMargin: '-25% 0px -70% 0px' },
    );
    cats.forEach((c) => seen.observe(document.getElementById(c.id)));
    return () => seen.disconnect();
  }, []);
  // Keep the current section's chip in view without moving the page itself.
  useEffect(() => {
    const chip = document.querySelector('.chips [aria-current]');
    const row = chip.parentElement;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2 });
  }, [now]);
  return (
    <>
      <section className="band blue"><Water /><div className="wrap"><h1>{t.menu}</h1></div></section>
      <nav className="chips" aria-label={t.menu}>
        {cats.map((c) => <Link key={c.id} to={{ hash: c.id }} aria-current={c.id === now ? 'true' : undefined}>{name(c)}</Link>)}
      </nav>
      <div className="wrap over">
        {cats.map((c) => (
          <section key={c.id} id={c.id} className="cat">
            <h2>{name(c)}</h2>
            <ul className="cards">{items.filter((d) => d.cat === c.id).map((d) => <Card key={d.id} dish={d} eager={c === cats[0] || hash === `#${c.id}`} />)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}

export function DishPage() {
  const { id } = useParams();
  return Object.hasOwn(dishes, id) ? <Dish dish={dishes[id]} /> : <NotFound />;
}

function Dish({ dish }) {
  const { t, lang, name, size } = useText();
  useTitle(name(dish));
  const section = items.filter((d) => d.cat === dish.cat);
  const i = section.indexOf(dish);
  const alike = [1, 2, 3, 4].map((k) => section[(i + k) % section.length]).filter((d, k, all) => d !== dish && all.indexOf(d) === k);
  return (
    <>
      <section className="blue dish">
        <Water />
        <div className="wrap dish-grid">
          <div className="plate"><span className="sun" /><img src={photo(dish.page ?? dish.id)} alt={name(dish)} width="560" height="560" /></div>
          <div className="over">
            <Link className="more" to={`/menu#${dish.cat}`}>{name(cats.find((c) => c.id === dish.cat))}</Link>
            <h1>{name(dish)}</h1>
            <p>{size(dish)}</p>
            <div className="row"><b className="price">{amd(dish.price)}</b><Counter dish={dish} wide /></div>
            <h2 className="small">{t.ingredients}</h2>
            <p className="ingredients" >{dish.text[lang]}</p>
            <a className="more" href={`${SITE}/${dish.page ?? dish.id}`} target="_blank" rel="noreferrer">{t.onSite}</a>
          </div>
        </div>
      </section>
      {alike.length > 0 && (
        <section className="wrap over cat"><h2>{t.alike}</h2><ul className="cards">{alike.map((d) => <Card key={d.id} dish={d} />)}</ul></section>
      )}
    </>
  );
}

export function OrderPage() {
  const { t, name } = useText();
  const order = useSelector(selectOrder);
  const dispatch = useDispatch();
  const [status, setStatus] = useState('');
  useTitle(t.order);
  // The restaurant works from its own Armenian names, so the list always carries them.
  const list = [...order.lines.map((l) => `${l.count} × ${l.hy}: ${amd(l.count * l.price)}`), `Ուտեստներ: ${amd(order.total)}`, order.prize && `Նվեր կայքի անիվից: ${HY.prizeNames[order.prize.id]}`, order.saved > 0 && `Զեղչից հետո: ${amd(order.total - order.saved)}`].filter(Boolean).join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(list);
      setStatus('copied');
    } catch {
      setStatus('noCopy');
    }
  };
  return (
    <>
      <section className="band blue"><Water /><div className="wrap"><h1>{t.yourOrder}</h1></div></section>
      <div className="wrap over order">
        {order.count === 0 ? (
          <div>{order.prize && <p><b>{t.prize}: {t.prizeNames[order.prize.id]}</b></p>}<p>{t.empty}</p><Link className="btn" to="/menu">{t.seeMenu}</Link></div>
        ) : (
          <>
            <div>
              <ul className="lines">
                {order.lines.map((l) => (
                  <li key={l.id}>
                    <img src={photo(l.page ?? l.id)} alt="" width="560" height="560" />
                    <Link to={`/menu/${l.id}`}>{name(l)}</Link>
                    <Counter dish={l} />
                    <b>{amd(l.count * l.price)}</b>
                  </li>
                ))}
              </ul>
              <dl className="sums">
                <div><dt>{t.food}</dt><dd>{amd(order.total)}</dd></div>
                {order.saved > 0 && <div><dt>{t.off}, {order.prize.off}%</dt><dd>−{amd(order.saved)}</dd></div>}
                {order.prize?.dish && <div><dt>{t.prize}: {name(dishes[order.prize.dish])}</dt><dd>{amd(0)}</dd></div>}
                <div><dt>{t.deliveryLine}</dt><dd>{order.delivery ? amd(order.delivery) : t.free}</dd></div>
                <div className="sum"><dt>{t.total}</dt><dd>{amd(order.total - order.saved + order.delivery)}</dd></div>
              </dl>
              <button type="button" className="more" onClick={() => { dispatch(clear()); setStatus(''); }}>{t.clear}</button>
            </div>
            <div className="finish">
              <h2>{t.finish}</h2>
              <p>{t.finishText}</p>
              <button type="button" className="btn" onClick={copy}>{t.copy}</button>
              <a className="btn line" href={SITE} target="_blank" rel="noreferrer">{t.openSite}</a>
              <a className="btn line" href={`tel:${PHONE.replace(/ /g, '')}`}>{t.call}: {PHONE}</a>
              <p role="status">{status && t[status]}</p>
              {status === 'noCopy' && <pre>{list}</pre>}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export function NotFound() {
  const { t } = useText();
  useTitle(t.lost);
  return (
    <section className="band blue tall"><Water /><div className="wrap"><h1>{t.lost}</h1><p>{t.lostText}</p><Link className="btn over" to="/menu">{t.seeMenu}</Link></div></section>
  );
}
