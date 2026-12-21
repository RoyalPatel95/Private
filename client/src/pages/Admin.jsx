import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { SITE } from '../config';
import { useDocTitle } from '../hooks.jsx';
import { ToastProvider, statusOf } from './admin/ui.jsx';
import Dashboard from './admin/Dashboard.jsx';
import Products from './admin/Products.jsx';
import Blogs from './admin/Blogs.jsx';
import Enquiries from './admin/Enquiries.jsx';

const arr = d => (Array.isArray(d) ? d : []);
const FETCH = { products: () => api.get('/products?limit=100'), blogs: () => api.get('/blogs'), enquiries: () => api.get('/enquiries') };
const TABS = [['dashboard', 'Dashboard', '▦'], ['products', 'Products', '▣'], ['blogs', 'Blogs', '✎'], ['enquiries', 'Enquiries', '✉']];

function Login({ notice, onDone }) {
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async e => {
    e.preventDefault(); if (busy) return;
    setBusy(true); setErr('');
    try { const { token } = await api.post('/auth/login', f); localStorage.setItem('token', token); onDone(); }
    catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <div className="adm-login"><form className="adm-login-card" onSubmit={submit}>
      <img src="/logo.png" alt="" width="64" height="60" style={{ justifySelf: 'center' }} />
      <div className="center"><h1>Admin login</h1><p className="muted" style={{ margin: 0 }}>{SITE.name}</p></div>
      <label>Email<input type="email" required autoComplete="username" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required autoComplete="current-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></label>
      {(err || notice) && <p className={`notice${err ? ' err' : ''}`} role="alert">{err || notice}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <a className="center muted" href="/">← Back to website</a>
    </form></div>
  );
}

function Shell({ onLogout }) {
  const [tab, setTab] = useState('dashboard');
  const [open, setOpen] = useState(null); // 'new' opens the add form of Products/Blogs
  const [data, setData] = useState({ products: null, blogs: null, enquiries: null });
  const [errs, setErrs] = useState({});

  const reload = useCallback(async keys => {
    await Promise.all((keys || Object.keys(FETCH)).map(async k => {
      try { const d = await FETCH[k](); setData(x => ({ ...x, [k]: arr(d) })); setErrs(x => ({ ...x, [k]: '' })); }
      catch (e) { setErrs(x => ({ ...x, [k]: e.message })); setData(x => ({ ...x, [k]: x[k] || [] })); }
    }));
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const go = (t, o = null) => { setTab(t); setOpen(o); window.scrollTo(0, 0); };
  const clearOpen = useCallback(() => setOpen(null), []);
  const fresh = (data.enquiries || []).filter(e => statusOf(e) === 'new').length;
  const failed = Object.entries(errs).filter(([, m]) => m);
  const title = TABS.find(t => t[0] === tab)[1];

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-brand"><img src="/logo.png" alt="" width="44" height="41" /><span>Admin</span></div>
        <div className="adm-nav" role="tablist" aria-label="Admin sections">
          {TABS.map(([k, label, ic]) => (
            <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}>
              <span aria-hidden="true">{ic}</span>{label}{k === 'enquiries' && fresh > 0 && <em>{fresh}</em>}
            </button>))}
        </div>
        <div className="adm-side-foot"><a href="/" target="_blank" rel="noreferrer">View website ↗</a><button type="button" onClick={onLogout}>Log out</button></div>
      </aside>
      <main className="adm-main">
        <header className="adm-top"><h1>{title}</h1><span className="muted">{SITE.name}</span></header>
        {failed.length > 0 && <p className="notice err" role="alert">Could not load {failed.map(([k]) => k).join(', ')}: {failed[0][1]} <button type="button" className="link-btn" onClick={() => reload(failed.map(([k]) => k))}>Retry</button></p>}
        {tab === 'dashboard' && <Dashboard data={data} go={go} />}
        {tab === 'products' && <Products items={data.products} reload={reload} open={open} clearOpen={clearOpen} />}
        {tab === 'blogs' && <Blogs items={data.blogs} reload={reload} open={open} clearOpen={clearOpen} />}
        {tab === 'enquiries' && <Enquiries items={data.enquiries} reload={reload} />}
      </main>
    </div>
  );
}

export default function Admin() {
  useDocTitle('Admin');
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [notice, setNotice] = useState('');

  useEffect(() => { // keep the admin out of search engines
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow';
    document.head.appendChild(m); return () => m.remove();
  }, []);
  useEffect(() => { // api.js fires this when the server rejects the token
    const out = () => { setAuthed(false); setNotice('Session expired. Please log in again.'); };
    window.addEventListener('auth:expired', out);
    return () => window.removeEventListener('auth:expired', out);
  }, []);

  if (!authed) return <Login notice={notice} onDone={() => { setNotice(''); setAuthed(true); }} />;
  return <ToastProvider><Shell onLogout={() => { localStorage.removeItem('token'); setNotice(''); setAuthed(false); }} /></ToastProvider>;
}
