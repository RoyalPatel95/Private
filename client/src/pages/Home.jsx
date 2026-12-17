import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { SITE, CATEGORIES } from '../config';
import ProductCard from '../components/ProductCard.jsx';
const STATS = [['1500+', 'Custom orders'], ['1200+', 'Happy customers'], ['120+', 'Team members'], ['16', 'Years of experience']];
const WHY = ['High-quality manufacturing with modern machines', 'Strong distribution network across India', 'Customization for every business need', 'Wide stock availability for quick dispatch'];
export default function Home() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/products?limit=8').then(setItems).catch(() => {}); }, []);
  return (<>
    <section className="hero"><div className="wrap">
      <h1>Non woven bags, made to your brand.</h1>
      <p>Custom eco-friendly bags at factory prices, delivered across India.</p>
      <div className="row"><Link className="btn" to="/contact">Get a quote</Link><Link className="btn ghost light" to="/category/non-woven-bags">See products</Link></div>
    </div></section>
    <section className="wrap section"><h2>Our product categories</h2>
      <div className="grid4">{CATEGORIES.map(c => <Link key={c.slug} to={`/category/${c.slug}`} className="cat">{c.name}</Link>)}</div>
    </section>
    <section className="wrap section two">
      <div className="ph">Add a factory photo in Home.jsx</div>
      <div><h2>{SITE.tagline}</h2>
        <p>We design, develop and produce BOPP laminated bags and non woven bags for retail, sweet shops, garment stores and industrial use. Replace this paragraph with your own company story.</p>
        <Link className="btn" to="/about">Read more</Link></div>
    </section>
    <section className="band"><div className="wrap section"><h2>Our products</h2>
      {items.length ? <div className="grid4">{items.map(p => <ProductCard key={p._id} p={p} />)}</div>
        : <p className="muted">No products yet. Add some from /admin.</p>}
    </div></section>
    <section className="wrap section"><h2>Why choose us</h2>
      <div className="two"><ul className="ticks">{WHY.map(w => <li key={w}>{w}</li>)}</ul>
        <div className="stats">{STATS.map(([n, l]) => <div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div></div>
    </section>
    <section className="cta"><div className="wrap row between">
      <div><h2>Need custom packaging for your brand?</h2><p>Share your requirement and we will send the best quote.</p></div>
      <Link className="btn light" to="/contact">Get a quote</Link>
    </div></section>
  </>);
}
