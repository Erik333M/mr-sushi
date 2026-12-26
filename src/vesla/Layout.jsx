import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { Logo, Mark } from './Logo';
import Wheel from './Wheel';
import Swim, { still } from './Swim';
import { selectOrder, setLang } from './store';
import { LANGS, MAP, PHONE, SITE, amd, useText } from './text';

export function useTitle(title) {
  const { t } = useText();
  useEffect(() => { document.title = title ? `${title} | ${t.brand}` : t.city; }, [title, t]);
}

export const Wave = ({ className = '' }) => (
  <svg className={`wave ${className}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 74C190 8 398 0 640 46s480 72 800-22v97H0z" />
  </svg>
);

function Header({ paused, setPaused, calm }) {
  const { t, lang } = useText();
  const { count } = useSelector(selectOrder);
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  return (
    <header className="top">
      <Link className="logo" to="/" aria-label={`${t.brand}, ${t.home}`}><Logo /><Mark /></Link>
      <nav aria-label={t.main}>
        <NavLink to="/menu" end={pathname === '/menu'}>{t.menu}</NavLink>
        <NavLink to="/order">
          {t.order}
          {count > 0 && <span className="badge" aria-label={t.inOrder(count)}>{count}</span>}
        </NavLink>
      </nav>
      {/* A real select, so phones show their own list. */}
      <label className="lang">
        <span aria-hidden="true">{LANGS.find(([id]) => id === lang)[1]}</span>
        <select aria-label={t.language} value={lang} onChange={(e) => dispatch(setLang(e.target.value))}>
          {LANGS.map(([id, , full]) => <option key={id} value={id} lang={id}>{full}</option>)}
        </select>
      </label>
      {!calm && (
        <button type="button" className="pause" onClick={() => setPaused(!paused)} aria-label={paused ? t.play : t.pause} title={paused ? t.play : t.pause}>
          <svg viewBox="0 0 20 20" aria-hidden="true">{paused ? <path d="M6 3.5v13l11-6.5z" /> : <path d="M5 3.5h3.6v13H5zM11.4 3.5H15v13h-3.6z" />}</svg>
        </button>
      )}
      <Wheel calm={calm} />
    </header>
  );
}

function Footer() {
  const { t } = useText();
  return (
    <footer className="red">
      <Wave className="from-red" />
      <div className="wrap visit">
        <div>
          <h2>{t.visit}</h2>
          <p>{t.address}<br />{t.hours}</p>
          <a className="btn white" href={MAP} target="_blank" rel="noreferrer">{t.map}</a>
        </div>
        <Logo className="foot-logo" />
      </div>
      <div className="wrap foot-line">
        <Link to="/menu">{t.menu}</Link>
        <Link to="/order">{t.order}</Link>
        <a href={SITE} target="_blank" rel="noreferrer">sushivesla.org</a>
        <a href={`tel:${PHONE.replace(/ /g, '')}`}>{PHONE}</a>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { t, lang } = useText();
  const { count, total } = useSelector(selectOrder);
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);
  const [calm] = useState(still);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.querySelector('meta[name=description]').content = t.about;
  }, [lang, t]);
  return (
    <>
      <a className="skip" href="#content">{t.skip}</a>
      <Header paused={paused} setPaused={setPaused} calm={calm} />
      <Swim paused={paused} calm={calm} />
      <main id="content"><Outlet /></main>
      <Footer />
      {count > 0 && pathname.replace(/\/$/, '') !== '/order' && (
        <Link className="bar" to="/order"><span>{count} · {amd(total)}</span><b>{t.review}</b></Link>
      )}
      {/* Fresh loads all share the key "default", so tell them apart by address. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname + l.hash : l.key)} />
    </>
  );
}
