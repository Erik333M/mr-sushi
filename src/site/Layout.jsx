import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { INSTAGRAM } from '@/content';
import { selectOrder } from '@/store';
import { Rice } from './Rice';
import Shoal from './Shoal';

const RICE = '#fffdf6';
const FISH = {
  orange: [RICE, '#14301f', RICE, '#a81714', '#d9ea8a'],
  green: ['#ff8a3d', RICE, '#b7cf57'],
  red: [RICE, '#ffb27d', '#d9ea8a'],
  wasabi: ['#1d5c36', '#c4201c', RICE],
};

const pages = [['/menu', 'Menu'], ['/sets', 'Sets'], ['/order', 'Order']];

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} | Mr. Sushi` : 'Mr. Sushi, Yerevan'; }, [title]);
}

function Header() {
  const { count } = useSelector(selectOrder);
  return (
    <header className="top">
      <Link className="logo" to="/">Mr. Sushi</Link>
      <nav aria-label="Main">
        {pages.map(([to, name]) => (
          <NavLink key={to} to={to}>
            {name}
            {to === '/order' && count > 0 && <span className="badge" aria-label={`, ${count} in your order`}>{count}</span>}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

const upperRight = (w, h) => (w < 700
  ? { x0: w * 0.15, x1: w * 0.85, y0: h * 0.24, y1: h * 0.46 }
  : { x0: w * 0.45, x1: w * 0.92, y0: h * 0.25, y1: h * 0.72 });

// The coloured top of every page: header, title, fish and the bank of rice.
export function Band({ tone, hero = false, count = 4, zone = upperRight, art, children }) {
  return (
    <section className={`band ${tone} ${hero ? 'hero' : ''}`}>
      <Shoal colours={FISH[tone]} count={count} zone={zone} hint={hero} />
      <Header />
      <div className="band-text">{children}</div>
      <Rice />
      {art}
    </section>
  );
}

export default function Layout() {
  const { count, total } = useSelector(selectOrder);
  const { pathname } = useLocation();
  return (
    <>
      <main><Outlet /></main>
      <footer className="green">
        <div className="wrap">
          <Link className="logo" to="/">Mr. Sushi</Link>
          <nav aria-label="Footer">{pages.map(([to, name]) => <Link key={to} to={to}>{name}</Link>)}</nav>
          <span>Yerevan, Armenia</span>
          <a href={INSTAGRAM.url} target="_blank" rel="noreferrer">{INSTAGRAM.handle}</a>
        </div>
      </footer>
      {count > 0 && pathname.replace(/\/$/, '') !== '/order' && (
        <Link className="bar" to="/order">
          <span>{count} {count === 1 ? 'item' : 'items'}, ${total}</span>
          <b>Review order</b>
        </Link>
      )}
      {/* Fresh loads all share the key "default", so tell them apart by address. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  );
}
