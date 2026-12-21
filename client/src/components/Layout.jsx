import { useState, createContext, useContext, useEffect, useCallback } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SITE, CATEGORIES } from '../config';
import EnquiryForm from './EnquiryForm.jsx';

const EnquiryCtx = createContext(() => { });
export const useEnquiry = () => useContext(EnquiryCtx);

function EnquiryModal({ product, onClose }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="enq-title" onClick={e => e.stopPropagation()}>
        <div className="row between"><h3 id="enq-title">Send enquiry</h3>
          <button type="button" className="x" aria-label="Close" onClick={onClose}>×</button></div>
        {product && <p className="muted">Product: {product}</p>}
        <EnquiryForm product={product} rows={3} />
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const [enq, setEnq] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); setDd(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const openEnquiry = useCallback(name => setEnq({ product: name || '' }), []);
  const closeEnquiry = useCallback(() => setEnq(null), []);

  return (
    <EnquiryCtx.Provider value={openEnquiry}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="topbar">
        <div className="wrap row between">
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>

          <div className="phone-group">
            <a href={`tel:${SITE.phone}`}>{SITE.phone}</a>
            <a href={`tel:${SITE.phone2}`}>{SITE.phone2}</a>
          </div>
        </div>
      </div>
      <header className={`nav${scrolled ? ' scrolled' : ''}`}><div className="wrap row between">
        <Link to="/" className="brand">
          <img src="/logo.png" alt={`${SITE.name} logo`} className="brand-logo" width="75" height="70" />
          <h4> R.P Packaging</h4>
        </Link>
        <button className="burger" aria-label="Menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <nav id="site-nav" aria-label="Main" className={open ? 'open' : ''}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About us</NavLink>
          <div className={`dd${dd ? ' open' : ''}`} onMouseLeave={() => setDd(false)}>
            <button type="button" className="ddbtn" aria-haspopup="true" aria-expanded={dd} onClick={() => setDd(!dd)} onMouseEnter={() => setDd(true)}>Products <span aria-hidden="true">▾</span></button>
            <div className="ddmenu">{CATEGORIES.map(c => <Link key={c.slug} to={`/category/${c.slug}`}>{c.name}</Link>)}</div>
          </div>
          <NavLink to="/infrastructure">Infrastructure</NavLink>
          <NavLink to="/blogs">Blogs</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <Link to="/contact" className="btn small">Get quote</Link>
        </nav>
      </div></header>
      <main id="main" key={pathname} className="page"><Outlet /></main>
      <footer className="footer"><div className="wrap grid4">
        <div><h4>{SITE.name}</h4><p>{SITE.tagline}</p></div>
        <div><h4>Quick links</h4><Link to="/">Home</Link><Link to="/about">About us</Link><Link to="/infrastructure">Infrastructure</Link><Link to="/blogs">Blogs</Link><Link to="/contact">Contact</Link></div>
        <div><h4>Products</h4>{CATEGORIES.map(c => <Link key={c.slug} to={`/category/${c.slug}`}>{c.name}</Link>)}</div>
        <div><h4>Get in touch</h4><p>{SITE.address}</p><p><a href={`tel:${SITE.phone}`}>{SITE.phone}</a></p><p><a href={`tel:${SITE.phone2}`}>{SITE.phone2}</a></p><p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p></div>
      </div>
        <div className="wrap copy">© {new Date().getFullYear()} {SITE.name}. All rights reserved.</div></footer>
      <a className="wa" href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hello, I would like a quote for bags.')}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">WhatsApp</a>
      {enq && <EnquiryModal product={enq.product} onClose={closeEnquiry} />}
    </EnquiryCtx.Provider>
  );
}
