import { Badge, Empty, fmtDate, statusOf } from './ui.jsx';

export default function Dashboard({ data, go }) {
  const { products, blogs, enquiries } = data;
  const wk = Date.now() - 7 * 864e5;
  const fresh = (enquiries || []).filter(e => statusOf(e) === 'new').length;
  const week = (enquiries || []).filter(e => new Date(e.createdAt).getTime() > wk).length;
  const cards = [
    ['Products', products?.length, 'products'], ['Blog posts', blogs?.length, 'blogs'],
    ['New enquiries', fresh, 'enquiries'], ['Enquiries (7 days)', week, 'enquiries'],
  ];
  return (<>
    <div className="adm-stats">{cards.map(([l, n, t]) => (
      <button type="button" key={l} className="adm-stat" onClick={() => go(t)}><span>{l}</span><strong>{n ?? '–'}</strong></button>))}</div>

    <div className="adm-grid2">
      <section className="adm-card"><div className="row between"><h3>Latest enquiries</h3><button type="button" className="link-btn" onClick={() => go('enquiries')}>View all</button></div>
        {!enquiries?.length ? <Empty>No enquiries yet.</Empty> : (
          <ul className="adm-list">{enquiries.slice(0, 6).map(e => (
            <li key={e._id}><div><b>{e.name}</b><small>{e.product || 'General enquiry'} · {fmtDate(e.createdAt)}</small></div>
              <Badge kind={statusOf(e)}>{statusOf(e)}</Badge></li>))}</ul>)}
      </section>
      <section className="adm-card"><h3>Quick actions</h3>
        <div className="adm-actions">
          <button type="button" className="btn small" onClick={() => go('products', 'new')}>+ Add product</button>
          <button type="button" className="btn small" onClick={() => go('blogs', 'new')}>+ Write blog</button>
          <button type="button" className="btn ghost small" onClick={() => go('enquiries')}>Open enquiries</button>
          <a className="btn ghost small" href="/" target="_blank" rel="noreferrer">View website ↗</a>
        </div>
        <p className="muted small-note">Tip: products with a clear photo, price and size get the most enquiries. Use headings and bullet points in blogs so they are easy to read.</p>
      </section>
    </div>
  </>);
}
