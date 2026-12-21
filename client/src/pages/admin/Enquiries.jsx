import { useMemo, useState } from 'react';
import { api } from '../../api';
import { SITE } from '../../config';
import { Confirm, Empty, fmtDate, statusOf, useToast } from './ui.jsx';

const STATUSES = ['new', 'contacted', 'closed'];
const digits = p => String(p || '').replace(/\D/g, '');

// Prefix risky cells so spreadsheets never run them as formulas
const csvCell = v => { let s = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };

export default function Enquiries({ items, reload }) {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('all');
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const list = useMemo(() => (items || []).filter(e =>
    (st === 'all' || statusOf(e) === st) &&
    [e.name, e.phone, e.email, e.product, e.message].join(' ').toLowerCase().includes(q.trim().toLowerCase())), [items, q, st]);
  const count = s => (items || []).filter(e => s === 'all' || statusOf(e) === s).length;

  const setStatus = async (e, status) => {
    try { await api.patch(`/enquiries/${e._id}`, { status }); reload(['enquiries']); }
    catch (x) { toast(x.message, 'err'); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.del(`/enquiries/${del._id}`); toast('Enquiry deleted'); setDel(null); reload(['enquiries']); }
    catch (e) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };
  const exportCsv = () => {
    const head = ['Date', 'Name', 'Phone', 'Email', 'Product', 'Message', 'Status'];
    const rows = list.map(e => [fmtDate(e.createdAt), e.name, e.phone, e.email, e.product, e.message, statusOf(e)]);
    const csv = '\uFEFF' + [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (<>
    <div className="adm-toolbar">
      <input type="search" placeholder="Search name, phone, product…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search enquiries" />
      <div className="seg">{['all', ...STATUSES].map(s => <button type="button" key={s} className={st === s ? 'on' : ''} onClick={() => setSt(s)}>{s} ({count(s)})</button>)}</div>
      <button type="button" className="btn ghost small" onClick={exportCsv} disabled={!list.length}>Export CSV</button>
    </div>
    {!items ? <Empty>Loading enquiries…</Empty> : !list.length ? <Empty>{items.length ? 'No enquiry matches your filter.' : 'No enquiries yet. They will appear here when customers submit the form.'}</Empty> : (
      <div className="tablewrap adm-card flush"><table className="adm-table">
        <thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Message</th><th>Status</th><th /></tr></thead>
        <tbody>{list.map(e => (
          <tr key={e._id}>
            <td className="nowrap">{fmtDate(e.createdAt)}</td>
            <td><b>{e.name}</b>
              <small className="block"><a href={`tel:${e.phone}`}>{e.phone}</a> · <a href={`https://wa.me/${digits(e.phone).length === 10 ? '91' + digits(e.phone) : digits(e.phone)}?text=${encodeURIComponent(`Hello ${e.name}, this is ${SITE.name}. Regarding your enquiry`)}`} target="_blank" rel="noreferrer">WhatsApp</a></small>
              {e.email && <small className="block"><a href={`mailto:${e.email}`}>{e.email}</a></small>}</td>
            <td>{e.product || <span className="muted">General</span>}</td>
            <td className="msg">{e.message || <span className="muted">–</span>}</td>
            <td><select className={`st b-${statusOf(e)}`} value={statusOf(e)} onChange={ev => setStatus(e, ev.target.value)} aria-label={`Status for ${e.name}`}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></td>
            <td className="acts"><button type="button" className="btn danger-o mini" onClick={() => setDel(e)}>Delete</button></td>
          </tr>))}</tbody></table></div>)}
    {del && <Confirm title="Delete enquiry?" text={`The enquiry from ${del.name} will be removed permanently.`} busy={busy} onYes={remove} onNo={() => setDel(null)} />}
  </>);
}
