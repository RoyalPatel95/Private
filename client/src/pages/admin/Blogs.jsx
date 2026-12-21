import { useEffect, useRef, useState } from 'react';
import { api } from '../../api';
import RichText from '../../components/RichText.jsx';
import { Confirm, Empty, Modal, fmtDate, useToast } from './ui.jsx';

const TOOLS = [
  ['H2', 'Heading', l => `\n# ${l || 'Heading'}\n`, 'line'], ['H3', 'Sub heading', l => `\n## ${l || 'Sub heading'}\n`, 'line'],
  ['B', 'Bold', s => `**${s || 'bold text'}**`, 'wrap'], ['I', 'Italic', s => `*${s || 'italic text'}*`, 'wrap'],
  ['•', 'Bullet list', l => `\n- ${l || 'Point one'}\n- Point two\n`, 'line'], ['1.', 'Numbered list', l => `\n1. ${l || 'Step one'}\n2. Step two\n`, 'line'],
  ['❝', 'Quote', l => `\n> ${l || 'Quote'}\n`, 'line'], ['🔗', 'Link', s => `[${s || 'link text'}](https://)`, 'wrap'],
];

function BlogForm({ initial, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!initial._id;
  const [f, setF] = useState({ title: initial.title || '', content: '' });
  const [loading, setLoading] = useState(editing);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial.image || '');
  const [view, setView] = useState('write');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const area = useRef(null);

  // the list API leaves out the body, so fetch the full post when editing
  useEffect(() => {
    if (!editing) return;
    api.get(`/blogs/${initial.slug}`).then(d => setF({ title: d.title, content: d.content || '' })).catch(e => setErr(e.message)).finally(() => setLoading(false));
  }, [editing, initial.slug]);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const insert = (fn, mode) => {
    const el = area.current; if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const sel = value.slice(a, b);
    const text = fn(sel);
    const next = value.slice(0, a) + text + value.slice(b);
    setF(p => ({ ...p, content: next }));
    requestAnimationFrame(() => { el.focus(); const pos = a + text.length; el.setSelectionRange(mode === 'wrap' ? a : pos, pos); });
  };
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
      fd.append('title', f.title); fd.append('content', f.content);
      if (file) fd.append('image', file);
      await (editing ? api.put(`/blogs/${initial._id}`, fd) : api.post('/blogs', fd));
      toast(editing ? 'Blog updated' : 'Blog published');
      onSaved();
    } catch (x) { setErr(x.message); setBusy(false); }
  };

  return (
    <Modal title={editing ? 'Edit blog' : 'Write blog'} onClose={onClose} wide>
      {loading ? <Empty>Loading…</Empty> : (
        <form className="adm-form blog" onSubmit={submit}>
          <label className="span-all">Title *<input required maxLength={160} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Blog title" /></label>
          <div className="adm-upload row-up span-all">
            <div className="adm-preview wide">{preview ? <img src={preview} alt="" /> : <span>No cover image</span>}</div>
            <div><label className="btn ghost small file-btn">{preview ? 'Change cover' : 'Add cover image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} hidden /></label>
              <small className="muted block">JPG, PNG or WEBP, max 5 MB</small></div>
          </div>
          <div className="span-all">
            <div className="editor-bar">
              <div className="tools" role="toolbar" aria-label="Formatting">{TOOLS.map(([ic, label, fn, mode]) => <button type="button" key={label} title={label} aria-label={label} onClick={() => insert(fn, mode)} disabled={view !== 'write'}>{ic}</button>)}</div>
              <div className="seg"><button type="button" className={view === 'write' ? 'on' : ''} onClick={() => setView('write')}>Write</button>
                <button type="button" className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')}>Preview</button></div>
            </div>
            {view === 'write'
              ? <textarea ref={area} className="editor" rows={14} maxLength={20000} value={f.content} onChange={e => setF({ ...f, content: e.target.value })}
                  placeholder={'# Main heading\nWrite your paragraph here.\n\n## Sub heading\n- Point one\n- Point two\n\n> A highlighted quote'} />
              : <div className="editor preview">{f.content.trim() ? <RichText text={f.content} /> : <p className="muted">Nothing to preview yet.</p>}</div>}
            <small className="muted block">Each new line is a new paragraph. Use the toolbar for headings, bold, lists and links. {f.content.length}/20000</small>
          </div>
          {err && <p className="notice err span-all" role="alert">{err}</p>}
          <div className="row end span-all"><button type="button" className="btn ghost small" onClick={onClose}>Cancel</button>
            <button className="btn small" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish'}</button></div>
        </form>)}
    </Modal>
  );
}

export default function Blogs({ items, reload, open, clearOpen }) {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open === 'new') { setForm({}); clearOpen(); } }, [open, clearOpen]);

  const remove = async () => {
    setBusy(true);
    try { await api.del(`/blogs/${del._id}`); toast('Blog deleted'); setDel(null); reload(['blogs']); }
    catch (e) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  return (<>
    <div className="adm-toolbar"><span className="muted grow">{items ? `${items.length} post${items.length === 1 ? '' : 's'}` : ''}</span>
      <button type="button" className="btn small" onClick={() => setForm({})}>+ Write blog</button></div>
    {!items ? <Empty>Loading blogs…</Empty> : !items.length ? <Empty>No blogs yet. Write your first article.</Empty> : (
      <div className="adm-card flush"><ul className="adm-rows">{items.map(b => (
        <li key={b._id}>
          <div className="adm-thumb wide">{b.image ? <img src={b.image} alt="" loading="lazy" /> : <span>–</span>}</div>
          <div className="grow"><b>{b.title}</b><small className="block muted">{fmtDate(b.createdAt)}</small>{b.excerpt && <small className="block muted clamp">{b.excerpt}</small>}</div>
          <div className="acts"><a className="btn ghost mini" href={`/blogs/${b.slug}`} target="_blank" rel="noreferrer">View</a>
            <button type="button" className="btn ghost mini" onClick={() => setForm(b)}>Edit</button>
            <button type="button" className="btn danger-o mini" onClick={() => setDel(b)}>Delete</button></div>
        </li>))}</ul></div>)}
    {form && <BlogForm initial={form} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(['blogs']); }} />}
    {del && <Confirm title="Delete blog?" text={`"${del.title}" will be removed permanently.`} busy={busy} onYes={remove} onNo={() => setDel(null)} />}
  </>);
}
