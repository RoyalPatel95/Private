import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../config';
import { useEnquiry } from './Layout.jsx';
import Tilt from './Tilt.jsx';
import { prefersReduced } from '../hooks.jsx';

const slugOf = name => CATEGORIES.find(c => c.name === name)?.slug;

/** Turn API products (or, when the catalogue is empty, the categories) into one shape. */
function normalise(products) {
  if (products.length) {
    return products.map(p => ({
      key: p._id, title: p.name, tag: p.category, image: p.image,
      price: p.price != null ? `₹ ${p.price} / ${p.unit || 'Kg'}` : null,
      specs: [['Bag style', p.style], ['Pattern', p.pattern], ['Size', p.size]].filter(s => s[1]),
      enquiry: p.name, href: slugOf(p.category) ? `/category/${slugOf(p.category)}` : '/contact', cta: 'View category',
    }));
  }
  return CATEGORIES.map(c => ({
    key: c.slug, title: c.name, tag: 'Category', image: null, price: null, desc: c.desc,
    specs: [], enquiry: c.name, href: `/category/${c.slug}`, cta: 'Browse products',
  }));
}

export default function ProductCarousel3D({ products, loading }) {
  const items = normalise(products || []);
  const n = items.length;
  const [active, setActive] = useState(0);
  const paused = useRef(false);
  const drag = useRef({ x: null });
  const enquire = useEnquiry();

  useEffect(() => { if (active >= n) setActive(0); }, [n, active]);
  const go = useCallback(d => setActive(a => (a + d + n) % n), [n]);

  useEffect(() => {
    if (prefersReduced() || n < 2) return;
    const id = setInterval(() => { if (!paused.current && !document.hidden) go(1); }, 4800);
    return () => clearInterval(id);
  }, [go, n]);

  // signed shortest distance from the active card, so the ring wraps around
  const offset = i => { let d = i - active; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };

  const onKey = e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } };
  const pd = e => { drag.current.x = e.clientX; };
  const pu = e => {
    const x = drag.current.x; drag.current.x = null;
    if (x == null) return;
    const dx = e.clientX - x;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
  };

  if (loading) return <div className="c3d-skel shimmer" aria-hidden="true" />;
  const cur = items[active];

  return (
    <div className="c3d" role="region" aria-roledescription="carousel" aria-label="Featured products" tabIndex={0} onKeyDown={onKey}
      onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)} onBlur={() => (paused.current = false)}>
      <div className="c3d-stage" onPointerDown={pd} onPointerUp={pu} onPointerCancel={() => (drag.current.x = null)}>
        <div className="c3d-ring">
          {items.map((it, i) => {
            const d = offset(i), a = Math.abs(d);
            return (
              <div key={it.key} className={`c3d-item${d === 0 ? ' on' : ''}${a >= 2 ? ' far' : ''}`} style={{ '--d': d, '--a': a, visibility: a > 3 ? 'hidden' : 'visible' }}
                aria-hidden={d !== 0} onClick={() => d !== 0 && setActive(i)}>
                <Tilt className="c3d-face" max={d === 0 ? 10 : 0} glare={d === 0}>
                  <div className="c3d-img">
                    {it.image ? <img src={it.image} alt={d === 0 ? it.title : ''} loading="lazy" decoding="async" draggable={false} />
                      : <div className="c3d-ph"><svg viewBox="0 0 80 90" aria-hidden="true"><rect x="14" y="26" width="52" height="46" rx="6" fill="#f3e6cc" /><path d="M26 26c0-22 28-22 28 0" fill="none" stroke="#c9a06a" strokeWidth="5" strokeLinecap="round" /><path d="M40 42c-9 0-14 7-14 14 9 0 14-6 14-14zM40 42c9 0 14 7 14 14-9 0-14-6-14-14z" fill="#1f5a3d" /></svg></div>}
                    {it.price && <span className="c3d-price">{it.price}</span>}
                  </div>
                  <div className="c3d-cap"><small>{it.tag}</small><b>{it.title}</b></div>
                </Tilt>
                <span className="c3d-shadow" aria-hidden="true" />
              </div>
            );
          })}
        </div>
        {n > 1 && <>
          <button type="button" className="c3d-nav prev" aria-label="Previous product" onClick={() => go(-1)}>←</button>
          <button type="button" className="c3d-nav next" aria-label="Next product" onClick={() => go(1)}>→</button>
        </>}
      </div>

      <div className="c3d-info" key={cur.key} aria-live="polite">
        <div className="c3d-head"><span className="pill">{cur.tag}</span><span className="c3d-count">{String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span></div>
        <h3>{cur.title}</h3>
        {cur.price && <p className="c3d-big">{cur.price}</p>}
        {cur.desc && <p className="c3d-desc">{cur.desc}</p>}
        {cur.specs.length > 0 && <dl className="c3d-specs">{cur.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        <div className="row">
          <button type="button" className="btn gold" onClick={() => enquire(cur.enquiry)}>Send enquiry</button>
          <Link className="btn ghost light" to={cur.href}>{cur.cta}</Link>
        </div>
      </div>

      {n > 1 && <div className="c3d-dots" role="tablist" aria-label="Choose product">
        {items.map((it, i) => <button key={it.key} type="button" role="tab" aria-selected={i === active} aria-label={it.title} className={i === active ? 'on' : ''} onClick={() => setActive(i)} />)}
      </div>}
    </div>
  );
}
