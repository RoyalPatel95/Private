import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Reveal, useDocTitle, useJsonLd } from '../hooks.jsx';
import { PAGES, abs } from '../seo';
import { SITE } from '../config';
import { ProductSkeleton } from '../components/ProductCard.jsx';
import RichText, { outline, plainText, readingTime } from '../components/RichText.jsx';

const fmt = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export function Blogs() {
  useDocTitle(PAGES['/blogs'].title, PAGES['/blogs'].desc);
  const [list, setList] = useState(null);
  useEffect(() => {
    let live = true;
    api.get('/blogs').then(d => live && setList(Array.isArray(d) ? d : [])).catch(() => live && setList([]));
    return () => { live = false; };
  }, []);
  return (<>
    <header className="page-hero"><div className="wrap">
      <span className="kicker">Insights</span>
      <h1>Packaging guides &amp; updates</h1>
      <p>Practical reading on non woven bags, laminated bags and packaging for your business.</p>
    </div></header>
    <div className="wrap section">
      {list === null ? <div className="grid3"><ProductSkeleton n={3} /></div>
        : list.length ? <div className="grid3">{list.map((b, i) => (
          <Reveal key={b._id} delay={(i % 3) * 80}><Link to={`/blogs/${b.slug}`} className="card lift blog-card">
            <div className="thumb">{b.image ? <img src={b.image} alt="" loading="lazy" decoding="async" /> : <span>RP Packaging</span>}</div>
            <div className="cbody"><p className="meta">{fmt(b.createdAt)}</p><h3>{b.title}</h3>
              {b.excerpt && <p className="excerpt">{b.excerpt}</p>}
              <span className="more">Read article <i aria-hidden="true">→</i></span></div>
          </Link></Reveal>))}</div> : <p className="muted">No blogs yet. Please check back soon.</p>}
    </div>
  </>);
}

export function BlogDetail() {
  const { slug } = useParams();
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');
  useDocTitle(b ? b.title : 'Blog', b ? b.excerpt || plainText(b.content).slice(0, 155) : undefined);
  useJsonLd(b && {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: b.title,
    description: b.excerpt || plainText(b.content).slice(0, 155),
    datePublished: b.createdAt, dateModified: b.updatedAt || b.createdAt,
    ...(b.image && { image: b.image }),
    mainEntityOfPage: abs(`/blogs/${b.slug}`),
    author: { '@type': 'Organization', name: SITE.name },
    publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: abs('/logo.png') } },
  });
  useEffect(() => {
    let live = true;
    setB(null); setErr('');
    api.get('/blogs/' + encodeURIComponent(slug)).then(d => live && setB(d)).catch(e => live && setErr(e.message));
    return () => { live = false; };
  }, [slug]);

  if (err) return <div className="wrap section narrow center"><h1>{err}</h1><Link className="btn" to="/blogs">All blogs</Link></div>;
  if (!b) return <div className="wrap section narrow"><div className="line shimmer w70 tall" /><div className="line shimmer" /><div className="line shimmer" /></div>;

  const toc = outline(b.content);
  const jump = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (<article>
    <header className="post-head"><div className="wrap narrow">
      <Link to="/blogs" className="crumbs">← All articles</Link>
      <h1>{b.title}</h1>
      <p className="meta">{fmt(b.createdAt)} · {readingTime(b.content)} min read</p>
    </div></header>
    <div className="wrap narrow post-body">
      {b.image && <img className="post-cover" src={b.image} alt="" />}
      {toc.length >= 3 && (<nav className="toc" aria-label="In this article"><b>In this article</b>
        <ol>{toc.map(h => <li key={h.id} className={h.l === 2 ? 'sub' : ''}><button type="button" onClick={() => jump(h.id)}>{h.x}</button></li>)}</ol></nav>)}
      <RichText text={b.content} />
      <aside className="post-cta"><div><h3>Need custom bags for your brand?</h3><p>Tell us your size, quantity and print and we will send a quote.</p></div>
        <Link className="btn gold" to="/contact">Get a quote</Link></aside>
    </div>
  </article>);
}
