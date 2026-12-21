import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../config';
import Tilt from './Tilt.jsx';
import { prefersReduced } from '../hooks.jsx';

const ICONS = {
  'laminated-bags': (<><rect x="14" y="26" width="52" height="46" rx="6" fill="#fff" opacity=".95" /><path d="M26 26c0-22 28-22 28 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M20 34l18 34M34 30l24 38" stroke="#ffffff66" strokeWidth="6" /></>),
  'non-woven-bags': (<><rect x="14" y="26" width="52" height="46" rx="6" fill="#fff" opacity=".95" /><path d="M26 26c0-22 28-22 28 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M40 40c-9 0-14 7-14 14 9 0 14-6 14-14zM40 40c9 0 14 7 14 14-9 0-14-6-14-14z" fill="#1f5a3d" /></>),
  'sweet-box-bags': (<><path d="M14 38l26-14 26 14v32l-26 12-26-12z" fill="#fff" opacity=".95" /><path d="M14 38l26 14 26-14M40 52v30" stroke="#c9a06a" strokeWidth="4" fill="none" /><path d="M40 24c-10-10-20-2-10 4s10 4 10-4zm0 0c10-10 20-2 10 4s-10 4-10-4z" fill="#c9a06a" /></>),
  // 'laminated-fabrics': (<><ellipse cx="40" cy="30" rx="26" ry="10" fill="#fff" /><path d="M14 30v32c0 6 12 10 26 10s26-4 26-10V30" fill="#fff" opacity=".9" /><path d="M20 44c10 6 30 6 40 0M20 56c10 6 30 6 40 0" stroke="#ffffff00" fill="none" /><path d="M14 46c0 6 12 10 26 10s26-4 26-10" stroke="#1f5a3d33" strokeWidth="3" fill="none" /></>),
};
const THEMES = ['t-gold', 't-emerald', 't-sand', 't-forest'];

export default function CategorySlider() {
  const track = useRef(null);
  const [idx, setIdx] = useState(0);
  const paused = useRef(false);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });

  const step = () => {
    const t = track.current; if (!t) return 0;
    const c = t.children[0]; return c ? c.getBoundingClientRect().width + 20 : t.clientWidth;
  };
  const go = useCallback(dir => {
    const t = track.current; if (!t) return;
    const atEnd = t.scrollLeft + t.clientWidth >= t.scrollWidth - 6;
    const atStart = t.scrollLeft <= 6;
    if (dir > 0 && atEnd) t.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir < 0 && atStart) t.scrollTo({ left: t.scrollWidth, behavior: 'smooth' });
    else t.scrollBy({ left: dir * step(), behavior: 'smooth' });
  }, []);

  // keep the dots in sync with whatever the user does (swipe, drag, arrows, autoplay)
  useEffect(() => {
    const t = track.current;
    const onScroll = () => setIdx(Math.min(CATEGORIES.length - 1, Math.round(t.scrollLeft / (step() || 1))));
    t.addEventListener('scroll', onScroll, { passive: true });
    return () => t.removeEventListener('scroll', onScroll);
  }, []);

  // gentle autoplay (paused on hover/focus/drag, off for reduced-motion users)
  useEffect(() => {
    if (prefersReduced()) return;
    const id = setInterval(() => { if (!paused.current && !document.hidden) go(1); }, 4200);
    return () => clearInterval(id);
  }, [go]);

  const down = e => {
    if (e.pointerType !== 'mouse') return; // touch scrolls natively
    const t = track.current;
    drag.current = { on: true, x: e.clientX, left: t.scrollLeft, moved: false };
    t.classList.add('dragging');
  };
  const move = e => {
    const d = drag.current; if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    track.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    const d = drag.current; if (!d.on) return;
    d.on = false; track.current.classList.remove('dragging');
    const s = step();
    track.current.scrollTo({ left: Math.round(track.current.scrollLeft / s) * s, behavior: 'smooth' });
  };
  const stopClickAfterDrag = e => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } };

  return (
    <div className="slider" role="region" aria-roledescription="carousel" aria-label="Product categories"
      onMouseEnter={() => (paused.current = true)} onMouseLeave={() => { paused.current = false; up(); }}
      onFocus={() => (paused.current = true)} onBlur={() => (paused.current = false)}>
      <div className="slider-bar">
        <div className="dots" aria-hidden="true">{CATEGORIES.map((c, i) => <i key={c.slug} className={i === idx ? 'on' : ''} />)}</div>
        <div className="arrows">
          <button type="button" aria-label="Previous categories" onClick={() => go(-1)}>←</button>
          <button type="button" aria-label="Next categories" onClick={() => go(1)}>→</button>
        </div>
      </div>
      <div className="track" ref={track} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={stopClickAfterDrag}>
        {CATEGORIES.map((c, i) => (
          <Tilt as={Link} to={`/category/${c.slug}`} key={c.slug} className={`slide ${THEMES[i % THEMES.length]}`} max={8} draggable={false}>
            <svg className="slide-ic" viewBox="0 0 80 90" aria-hidden="true">{ICONS[c.slug]}</svg>
            <span className="slide-no">0{i + 1}</span>
            <h3>{c.name}</h3>
            <p>{c.desc}</p>
            <span className="slide-go">Explore <i aria-hidden="true">→</i></span>
          </Tilt>
        ))}
      </div>
    </div>
  );
}
