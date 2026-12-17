import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { CATEGORIES } from '../config';
import ProductCard from '../components/ProductCard.jsx';
export default function Category() {
  const { slug } = useParams();
  const cat = CATEGORIES.find(c => c.slug === slug);
  const [items, setItems] = useState(null);
  useEffect(() => {
    setItems(null);
    if (cat) api.get('/products?category=' + encodeURIComponent(cat.name)).then(setItems).catch(() => setItems([]));
  }, [slug]);
  if (!cat) return <div className="wrap section"><h1>Category not found</h1></div>;
  return (<div className="wrap section"><h1>{cat.name}</h1>
    {items === null ? <p className="muted">Loading...</p>
      : items.length ? <div className="grid4">{items.map(p => <ProductCard key={p._id} p={p} />)}</div>
      : <p className="muted">No products in this category yet.</p>}
  </div>);
}
