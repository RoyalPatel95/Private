import { useState, createContext, useContext, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SITE, CATEGORIES } from '../config';
import { api } from '../api';

const EnquiryCtx = createContext(() => { });
export const useEnquiry = () => useContext(EnquiryCtx);

function EnquiryModal({ product, onClose }) {
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' });
  const [state, setState] = useState({ busy: false, msg: '' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setState({ busy: true, msg: '' });
    try { await api.post('/enquiries', { ...f, product }); setState({ busy: false, msg: 'Thanks! We will call you shortly.' }); }
    catch (err) { setState({ busy: false, msg: err.message }); }
  };
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={e => e.stopPropagation()} onSubmit={submit}>
        <h3>Send enquiry</h3>
        {product && <p className="muted">Product: {product}</p>}
        <input placeholder="Name" required value={f.name} onChange={set('name')} />
        <input placeholder="Email" type="email" value={f.email} onChange={set('email')} />
        <input placeholder="Phone" required value={f.phone} onChange={set('phone')} />
        <textarea placeholder="Message" rows="3" value={f.message} onChange={set('message')} />
        {state.msg && <p className="notice">{state.msg}</p>}
        <div className="row">
          <button className="btn" disabled={state.busy}>{state.busy ? 'Sending...' : 'Send enquiry'}</button>
          <button type="button" className="btn ghost" onClick={onClose}>Close</button>
        </div>
      </form>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [enq, setEnq] = useState(null);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  return (
    <EnquiryCtx.Provider value={name => setEnq({ product: name || '' })}>
      <div className="topbar"><div className="wrap row between">
        <span>{SITE.email}</span><a href={`tel:${SITE.phone}`}>{SITE.phone}</a>
      </div></div>
      <header className="nav"><div className="wrap row between">
        <Link to="/" className="brand">
          <img src="/logo.png" alt="Logo" className="brand-logo" />
        </Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>Menu</button>
        <nav className={open ? 'open' : ''}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About us</NavLink>
          <div className="dd">
            <span>Products</span>
            <div className="ddmenu">{CATEGORIES.map(c => <Link key={c.slug} to={`/category/${c.slug}`}>{c.name}</Link>)}</div>
          </div>
          <NavLink to="/infrastructure">Infrastructure</NavLink>
          <NavLink to="/blogs">Blogs</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <Link to="/contact" className="btn small">Get quote</Link>
        </nav>
      </div></header>
      <main><Outlet /></main>
      <footer className="footer"><div className="wrap grid4">
        <div><h4>{SITE.name}</h4><p>{SITE.tagline}</p></div>
        <div><h4>Quick links</h4><Link to="/">Home</Link><Link to="/infrastructure">Infrastructure</Link><Link to="/blogs">Blogs</Link><Link to="/contact">Contact</Link></div>
        <div><h4>Products</h4>{CATEGORIES.map(c => <Link key={c.slug} to={`/category/${c.slug}`}>{c.name}</Link>)}</div>
        <div><h4>Get in touch</h4><p>{SITE.address}</p><p>{SITE.phone}</p><p>{SITE.email}</p></div>
      </div>
        <div className="wrap copy">© {new Date().getFullYear()} {SITE.name}. All rights reserved.</div></footer>
      <a className="wa" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
      {enq && <EnquiryModal product={enq.product} onClose={() => setEnq(null)} />}
    </EnquiryCtx.Provider>
  );
}
