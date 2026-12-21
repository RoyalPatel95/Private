import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { CATEGORIES } from '../config';
import { categorySeo } from '../seo';
import ProductCard, { ProductSkeleton } from '../components/ProductCard.jsx';
import { Reveal, useDocTitle } from '../hooks.jsx';

export default function Category() {
  const { slug } = useParams();
  const cat = CATEGORIES.find(c => c.slug === slug);
  const [items, setItems] = useState(null);
  const seo = cat ? categorySeo(cat) : { title: 'Category not found' };
  useDocTitle(seo.title, seo.desc);

  useEffect(() => {
    if (!cat) return;
    let live = true;
    setItems(null);
    api.get('/products?category=' + encodeURIComponent(cat.name))
      .then(d => live && setItems(Array.isArray(d) ? d : []))
      .catch(() => live && setItems([]));
    return () => { live = false; };
  }, [cat]);

  if (!cat) return <div className="wrap section narrow center"><h1>Category not found</h1><Link className="btn" to="/">Back to home</Link></div>;
  return (<div className="wrap section">
    <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <span>{cat.name}</span></nav>
    <h1>{cat.name}</h1><p className="muted sub">{cat.desc}</p>
    {items === null ? <div className="grid4"><ProductSkeleton /></div>
      : items.length ? <div className="grid4">{items.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 70}><ProductCard p={p} /></Reveal>)}</div>
      : <p className="muted">No products in this category yet. <Link to="/contact"><u>Contact us</u></Link> for current availability.</p>}
  </div>);
}
