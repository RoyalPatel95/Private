import { useEffect, useRef, useState } from 'react';
import { SITE } from './config';
import { fullTitle } from './seo';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has scrolled into view (fires once). */
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced() || !('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

/** Fade + slide up when scrolled into view. `delay` (ms) staggers siblings. */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} className={`reveal${seen ? ' in' : ''} ${className}`.trim()} style={{ '--d': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

/** Counts up to values like "1500+" when visible. */
export function CountUp({ value, duration = 1400 }) {
  const m = String(value).match(/^(\d+)(.*)$/);
  const target = m ? Number(m[1]) : 0;
  const suffix = m ? m[2] : '';
  const [ref, seen] = useInView(0.4);
  const [n, setN] = useState(prefersReduced() ? target : 0);
  useEffect(() => {
    if (!seen) return;
    if (prefersReduced()) { setN(target); return; }
    let raf, start;
    const tick = t => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, target, duration]);
  return <span ref={ref}>{n.toLocaleString('en-IN')}{suffix}</span>;
}

/** Create-or-update a <meta>/<link> in <head> */
function upsert(selector, tag, attrs, key, value) {
  let el = document.head.querySelector(selector);
  if (!el) { el = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); document.head.appendChild(el); }
  el.setAttribute(key, value);
}

/** Per-page title, description, Open Graph and canonical URL (important for SEO in an SPA). */
export function useDocTitle(title, description) {
  useEffect(() => {
    const t = fullTitle(title);
    document.title = t;
    upsert('meta[property="og:title"]', 'meta', { property: 'og:title' }, 'content', t);
    if (description) {
      upsert('meta[name="description"]', 'meta', { name: 'description' }, 'content', description);
      upsert('meta[property="og:description"]', 'meta', { property: 'og:description' }, 'content', description);
    }
    if (SITE.url) {
      const url = SITE.url + window.location.pathname;
      upsert('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', url);
      upsert('meta[property="og:url"]', 'meta', { property: 'og:url' }, 'content', url);
    }
  }, [title, description]);
}

/** Adds a JSON-LD structured-data block while the page is mounted. Pass null to add nothing. */
export function useJsonLd(data) {
  const json = data ? JSON.stringify(data) : '';
  useEffect(() => {
    if (!json) return;
    const el = document.createElement('script');
    el.type = 'application/ld+json'; el.dataset.ld = '1'; el.textContent = json;
    document.head.appendChild(el);
    return () => el.remove();
  }, [json]);
}

/** true on devices with a real mouse and when the user hasn't asked for less motion */
export const canHover = () =>
  typeof window !== 'undefined' && !prefersReduced() && window.matchMedia('(hover:hover) and (pointer:fine)').matches;

export { prefersReduced };
