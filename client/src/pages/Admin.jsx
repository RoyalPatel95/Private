import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { CATEGORIES } from '../config';

const emptyP = {
  name: '',
  category: CATEGORIES?.[0]?.name || '',
  price: '',
  unit: 'Kg',
  style: '',
  pattern: '',
  size: '',
};

const emptyB = { title: '', content: '' };

// API response ko safely array mein convert karta hai
const toArray = (res, key) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.[key])) return res[key];
  if (Array.isArray(res?.data?.[key])) return res.data[key];
  return [];
};

// Login response se token nikalta hai (chahe response ka shape koi bhi ho)
const extractToken = (res) => {
  if (!res) return null;
  if (typeof res === 'string') return res;
  return (
    res.token ||
    res.accessToken ||
    res.data?.token ||
    res.data?.accessToken ||
    null
  );
};

const isAuthError = (err) => {
  const msg = err?.message || '';
  const status = err?.status || err?.response?.status;
  return status === 401 || status === 403 || /log in|unauthorized|token/i.test(msg);
};

export default function Admin() {
  const [authed, setAuthed] = useState(() => {
    const t = localStorage.getItem('token');
    return !!t && t !== 'undefined' && t !== 'null';
  });

  const [login, setLogin] = useState({ email: '', password: '' });
  const [tab, setTab] = useState('products');

  const [products, setProducts] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [enq, setEnq] = useState([]);

  const [p, setP] = useState(emptyP);
  const [b, setB] = useState(emptyB);
  const [file, setFile] = useState(null);

  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setAuthed(false);
    setProducts([]);
    setBlogs([]);
    setEnq([]);
    setMsg('');
  }, []);

  const resetForms = useCallback(() => {
    setP(emptyP);
    setB(emptyB);
    setFile(null);
    document.querySelectorAll('input[type=file]').forEach((i) => {
      i.value = '';
    });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, blogRes, enqRes] = await Promise.allSettled([
        api.get('/products'),
        api.get('/blogs'),
        api.get('/enquiries'),
      ]);

      if (prodRes.status === 'fulfilled') {
        setProducts(toArray(prodRes.value, 'products'));
      } else {
        console.error('Products load error:', prodRes.reason);
      }

      if (blogRes.status === 'fulfilled') {
        setBlogs(toArray(blogRes.value, 'blogs'));
      } else {
        console.error('Blogs load error:', blogRes.reason);
      }

      if (enqRes.status === 'fulfilled') {
        setEnq(toArray(enqRes.value, 'enquiries'));
      } else {
        console.error('Enquiries load error:', enqRes.reason);
        if (isAuthError(enqRes.reason)) {
          logout();
        }
      }
    } catch (err) {
      console.error('Load error:', err);
      if (isAuthError(err)) logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (authed) load();
  }, [authed, load]);

  const doLogin = async (e) => {
    e.preventDefault();
    setMsg('');
    setLoginLoading(true);
    try {
      const res = await api.post('/auth/login', login);
      const token = extractToken(res);
      if (!token) {
        throw new Error('Login successful, but token not found in response');
      }
      localStorage.setItem('token', token);
      setAuthed(true);
    } catch (err) {
      console.error('Login error:', err);
      setMsg(err?.message || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const save = async (path, data) => {
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, v);
        }
      });
      if (file) fd.append('image', file);

      await api.post(path, fd);
      setMsg('Saved successfully');
      resetForms();
      await load();
    } catch (err) {
      console.error('Save error:', err);
      if (isAuthError(err)) logout();
      else setMsg(err?.message || 'Save failed');
    }
  };

  const del = async (path, id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.del(`${path}/${id}`);
      await load();
    } catch (err) {
      console.error('Delete error:', err);
      if (isAuthError(err)) logout();
      else setMsg(err?.message || 'Delete failed');
    }
  };

  // ---------- LOGIN SCREEN ----------
  if (!authed) {
    return (
      <div className="wrap section narrow">
        <h1>Admin login</h1>
        <form className="formbox" onSubmit={doLogin}>
          <input
            placeholder="Email"
            type="email"
            required
            value={login.email}
            onChange={(e) => setLogin({ ...login, email: e.target.value })}
          />
          <input
            placeholder="Password"
            type="password"
            required
            value={login.password}
            onChange={(e) => setLogin({ ...login, password: e.target.value })}
          />
          {msg && <p className="notice">{msg}</p>}
          <button className="btn" disabled={loginLoading}>
            {loginLoading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </div>
    );
  }

  // ---------- ADMIN PANEL ----------
  return (
    <div className="wrap section">
      <div className="row between">
        <h1>Admin</h1>
        <button className="btn ghost" onClick={logout}>
          Log out
        </button>
      </div>

      <div className="tabs">
        {['products', 'blogs', 'enquiries'].map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? 'on' : ''}
            onClick={() => {
              setTab(t);
              setMsg('');
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {msg && <p className="notice">{msg}</p>}
      {loading && <p className="notice">Loading...</p>}

      {tab === 'products' && (
        <>
          <form
            className="formbox"
            onSubmit={(e) => {
              e.preventDefault();
              save('/products', p);
            }}
          >
            <input
              placeholder="Product name"
              required
              value={p.name}
              onChange={(e) => setP({ ...p, name: e.target.value })}
            />
            <select
              value={p.category}
              onChange={(e) => setP({ ...p, category: e.target.value })}
            >
              {(CATEGORIES || []).map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="row">
              <input
                type="number"
                placeholder="Price"
                value={p.price}
                onChange={(e) => setP({ ...p, price: e.target.value })}
              />
              <input
                placeholder="Unit (Kg/Pc)"
                value={p.unit}
                onChange={(e) => setP({ ...p, unit: e.target.value })}
              />
            </div>
            <input
              placeholder="Bag style (D-Cut, Loop Handle...)"
              value={p.style}
              onChange={(e) => setP({ ...p, style: e.target.value })}
            />
            <input
              placeholder="Pattern (Printed, Plain...)"
              value={p.pattern}
              onChange={(e) => setP({ ...p, pattern: e.target.value })}
            />
            <input
              placeholder="Size (12x14x5)"
              value={p.size}
              onChange={(e) => setP({ ...p, size: e.target.value })}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <button className="btn" type="submit">
              Add product
            </button>
          </form>

          <table>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="4">No products found</td>
                </tr>
              ) : (
                products.map((x) => (
                  <tr key={x._id}>
                    <td>
                      {x.image && (
                        <img src={x.image} alt={x.name || ''} width="48" />
                      )}
                    </td>
                    <td>{x.name}</td>
                    <td>{x.category}</td>
                    <td>
                      <button
                        className="link"
                        type="button"
                        onClick={() => del('/products', x._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </>
      )}

      {tab === 'blogs' && (
        <>
          <form
            className="formbox"
            onSubmit={(e) => {
              e.preventDefault();
              save('/blogs', b);
            }}
          >
            <input
              placeholder="Title"
              required
              value={b.title}
              onChange={(e) => setB({ ...b, title: e.target.value })}
            />
            <textarea
              placeholder="Content (new line = new paragraph)"
              rows="6"
              value={b.content}
              onChange={(e) => setB({ ...b, content: e.target.value })}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <button className="btn" type="submit">
              Publish blog
            </button>
          </form>

          <table>
            <tbody>
              {blogs.length === 0 ? (
                <tr>
                  <td colSpan="2">No blogs found</td>
                </tr>
              ) : (
                blogs.map((x) => (
                  <tr key={x._id}>
                    <td>{x.title}</td>
                    <td>
                      <button
                        className="link"
                        type="button"
                        onClick={() => del('/blogs', x._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </>
      )}

      {tab === 'enquiries' && (
        <table>
          <tbody>
            {enq.length === 0 ? (
              <tr>
                <td colSpan="4">No enquiries found</td>
              </tr>
            ) : (
              enq.map((x) => (
                <tr key={x._id}>
                  <td>
                    {x.createdAt
                      ? new Date(x.createdAt).toLocaleDateString('en-IN')
                      : '-'}
                  </td>
                  <td>
                    {x.name}
                    <br />
                    {x.phone}
                  </td>
                  <td>{x.product}</td>
                  <td>{x.message}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
