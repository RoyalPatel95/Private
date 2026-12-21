import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api';
import { CATEGORIES } from '../../config';
import { Confirm, Empty, Modal, useToast } from './ui.jsx';

const blank = { name: '', category: CATEGORIES[0].name, price: '', unit: 'Kg', style: '', pattern: '', size: '' };

function ProductForm({ initial, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!initial._id;
  const [f, setF] = useState(() => ({ ...blank, ...Object.fromEntries(Object.entries(initial).filter(([k]) => k in blank).map(([k, v]) => [k, v ?? ''])) }));
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial.image || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = e => {
    const x = e.target.files[0]; if (!x) return;
    if (x.size > 5 * 1024 * 1024) { setErr('Image must be under 5 MB'); e.target.value = ''; return; }
    setErr(''); setFile(x);
  };
  const submit = async e => {
    e.preventDefault(); if (busy) return;
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('image', file);
      await (editing ? api.put(`/products/${initial._id}`, fd) : api.post('/products', fd));
      toast(editing ? 'Product updated' : 'Product added');
      onSaved();
    } catch (x) { setErr(x.message); setBusy(false); }
  };

  return (
    <Modal title={editing ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form className="adm-form" onSubmit={submit}>
        <div className="adm-upload">
          <div className="adm-preview">{preview ? <img src={preview} alt="" /> : <span>No image</span>}</div>
          <label className="btn ghost small file-btn">{preview ? 'Change image' : 'Choose image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} hidden /></label>
          <small className="muted">JPG, PNG or WEBP, max 5 MB</small>
        </div>
        <div className="adm-fields">
          <label className="span2">Product name *<input required maxLength={120} value={f.name} onChange={set('name')} placeholder="e.g. D-Cut Non Woven Bag" /></label>
          <label>Category *<select value={f.category} onChange={set('category')}>{CATEGORIES.map(c => <option key={c.slug}>{c.name}</option>)}</select></label>
          <div className="duo"><label>Price (₹)<input type="number" min="0" step="any" value={f.price} onChange={set('price')} /></label>
            <label>Unit<input list="units" maxLength={10} value={f.unit} onChange={set('unit')} /><datalist id="units"><option>Kg</option><option>Pc</option><option>Bundle</option></datalist></label></div>
          <label>Bag style<input maxLength={80} value={f.style} onChange={set('style')} placeholder="D-Cut, Loop Handle…" /></label>
          <label>Pattern<input maxLength={80} value={f.pattern} onChange={set('pattern')} placeholder="Printed, Plain…" /></label>
          <label className="span2">Size<input maxLength={60} value={f.size} onChange={set('size')} placeholder="12x14x5 inch" /></label>
        </div>
        {err && <p className="notice err span-all" role="alert">{err}</p>}
        <div className="row end span-all"><button type="button" className="btn ghost small" onClick={onClose}>Cancel</button>
          <button className="btn small" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}</button></div>
      </form>
    </Modal>
  );
}

export default function Products({ items, reload, open, clearOpen }) {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (open === 'new') { setForm({}); clearOpen(); } }, [open, clearOpen]);

  const list = useMemo(() => (items || []).filter(p =>
    (cat === 'all' || p.category === cat) &&
    [p.name, p.style, p.pattern, p.size].join(' ').toLowerCase().includes(q.trim().toLowerCase())), [items, q, cat]);

  const remove = async () => {
    setBusy(true);
    try { await api.del(`/products/${del._id}`); toast('Product deleted'); setDel(null); reload(['products']); }
    catch (e) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  return (<>
    <div className="adm-toolbar">
      <input type="search" placeholder="Search products…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search products" />
      <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{CATEGORIES.map(c => <option key={c.slug}>{c.name}</option>)}</select>
      <button type="button" className="btn small" onClick={() => setForm({})}>+ Add product</button>
    </div>
    {!items ? <Empty>Loading products…</Empty> : !list.length ? <Empty>{items.length ? 'No product matches your search.' : 'No products yet. Add your first product.'}</Empty> : (
      <div className="tablewrap adm-card flush"><table className="adm-table">
        <thead><tr><th>Image</th><th>Product</th><th>Price</th><th>Details</th><th /></tr></thead>
        <tbody>{list.map(p => (
          <tr key={p._id}>
            <td><div className="adm-thumb">{p.image ? <img src={p.image} alt="" loading="lazy" /> : <span>–</span>}</div></td>
            <td><b>{p.name}</b><small className="block muted">{p.category}</small></td>
            <td>{p.price != null ? `₹ ${p.price}/${p.unit || 'Kg'}` : '–'}</td>
            <td className="muted">{[p.style, p.pattern, p.size].filter(Boolean).join(' · ') || '–'}</td>
            <td className="acts"><button type="button" className="btn ghost mini" onClick={() => setForm(p)}>Edit</button>
              <button type="button" className="btn danger-o mini" onClick={() => setDel(p)}>Delete</button></td>
          </tr>))}</tbody></table></div>)}
    {form && <ProductForm initial={form} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(['products']); }} />}
    {del && <Confirm title="Delete product?" text={`"${del.name}" will be removed permanently, including its image.`} busy={busy} onYes={remove} onNo={() => setDel(null)} />}
  </>);
}
