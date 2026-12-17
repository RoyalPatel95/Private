import { useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES } from '../config';
const emptyP = { name: '', category: CATEGORIES[0].name, price: '', unit: 'Kg', style: '', pattern: '', size: '' };
export default function Admin() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [login, setLogin] = useState({ email: '', password: '' });
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]), [blogs, setBlogs] = useState([]), [enq, setEnq] = useState([]);
  const [p, setP] = useState(emptyP), [b, setB] = useState({ title: '', content: '' });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');
  const arr = d => (Array.isArray(d) ? d : []);
const load = () => {
  api.get('/products').then(d => setProducts(arr(d))).catch(() => {});
  api.get('/blogs').then(d => setBlogs(arr(d))).catch(() => {});
  api.get('/enquiries').then(d => setEnq(arr(d))).catch(e => {
    if (/log in/i.test(e.message)) { localStorage.removeItem('token'); setAuthed(false); }
  });
};

  useEffect(() => { if (authed) load(); }, [authed]);
  const doLogin = async e => {
    e.preventDefault();
    try { const { token } = await api.post('/auth/login', login); localStorage.setItem('token', token); setAuthed(true); setMsg(''); }
    catch (err) { setMsg(err.message); }
  };
  const save = async (path, data) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => v !== '' && fd.append(k, v));
    if (file) fd.append('image', file);
    try { await api.post(path, fd); setMsg('Saved'); setFile(null); e_reset(); load(); }
    catch (err) { setMsg(err.message); }
  };
  const e_reset = () => { setP(emptyP); setB({ title: '', content: '' }); document.querySelectorAll('input[type=file]').forEach(i => (i.value = '')); };
  const del = async (path, id) => { if (confirm('Delete this item?')) { await api.del(`${path}/${id}`); load(); } };

  if (!authed) return (<div className="wrap section narrow"><h1>Admin login</h1>
    <form className="formbox" onSubmit={doLogin}>
      <input placeholder="Email" value={login.email} onChange={e => setLogin({ ...login, email: e.target.value })} />
      <input placeholder="Password" type="password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} />
      {msg && <p className="notice">{msg}</p>}<button className="btn">Log in</button></form></div>);

  return (<div className="wrap section"><div className="row between"><h1>Admin</h1>
    <button className="btn ghost" onClick={() => { localStorage.removeItem('token'); setAuthed(false); }}>Log out</button></div>
    <div className="tabs">{['products', 'blogs', 'enquiries'].map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setMsg(''); }}>{t}</button>)}</div>
    {msg && <p className="notice">{msg}</p>}
    {tab === 'products' && (<>
      <form className="formbox" onSubmit={e => { e.preventDefault(); save('/products', p); }}>
        <input placeholder="Product name" required value={p.name} onChange={e => setP({ ...p, name: e.target.value })} />
        <select value={p.category} onChange={e => setP({ ...p, category: e.target.value })}>{CATEGORIES.map(c => <option key={c.slug}>{c.name}</option>)}</select>
        <div className="row"><input type="number" placeholder="Price" value={p.price} onChange={e => setP({ ...p, price: e.target.value })} />
          <input placeholder="Unit (Kg/Pc)" value={p.unit} onChange={e => setP({ ...p, unit: e.target.value })} /></div>
        <input placeholder="Bag style (D-Cut, Loop Handle...)" value={p.style} onChange={e => setP({ ...p, style: e.target.value })} />
        <input placeholder="Pattern (Printed, Plain...)" value={p.pattern} onChange={e => setP({ ...p, pattern: e.target.value })} />
        <input placeholder="Size (12x14x5)" value={p.size} onChange={e => setP({ ...p, size: e.target.value })} />
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
        <button className="btn">Add product</button></form>
      <table><tbody>{products.map(x => <tr key={x._id}><td>{x.image && <img src={x.image} alt="" width="48" />}</td><td>{x.name}</td><td>{x.category}</td><td><button className="link" onClick={() => del('/products', x._id)}>Delete</button></td></tr>)}</tbody></table></>)}
    {tab === 'blogs' && (<>
      <form className="formbox" onSubmit={e => { e.preventDefault(); save('/blogs', b); }}>
        <input placeholder="Title" required value={b.title} onChange={e => setB({ ...b, title: e.target.value })} />
        <textarea placeholder="Content (new line = new paragraph)" rows="6" value={b.content} onChange={e => setB({ ...b, content: e.target.value })} />
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
        <button className="btn">Publish blog</button></form>
      <table><tbody>{blogs.map(x => <tr key={x._id}><td>{x.title}</td><td><button className="link" onClick={() => del('/blogs', x._id)}>Delete</button></td></tr>)}</tbody></table></>)}
    {tab === 'enquiries' && (<table><tbody>{enq.map(x => <tr key={x._id}><td>{new Date(x.createdAt).toLocaleDateString('en-IN')}</td><td>{x.name}<br />{x.phone}</td><td>{x.product}</td><td>{x.message}</td></tr>)}</tbody></table>)}
  </div>);
}
