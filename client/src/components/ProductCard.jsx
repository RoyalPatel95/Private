import { useEnquiry } from './Layout.jsx';
import Tilt from './Tilt.jsx';

export function ProductSkeleton({ n = 4 }) {
  return Array.from({ length: n }, (_, i) => (
    <div className="card sk" key={i} aria-hidden="true">
      <div className="thumb shimmer" />
      <div className="cbody"><div className="line shimmer w70" /><div className="line shimmer w40" /><div className="line shimmer" /></div>
    </div>
  ));
}

export default function ProductCard({ p }) {
  const enquire = useEnquiry();
  return (
    <Tilt as="article" className="card" max={7}>
      <div className="thumb">
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" decoding="async" /> : <span>No image</span>}
      </div>
      <div className="cbody">
        <h3>{p.name}</h3>
        {p.price != null && <p className="price">₹ {p.price}/{p.unit || 'Kg'}</p>}
        <ul>
          {p.style && <li>Bag style<b>{p.style}</b></li>}
          {p.pattern && <li>Pattern<b>{p.pattern}</b></li>}
          {p.size && <li>Size<b>{p.size}</b></li>}
        </ul>
        <button className="btn small" onClick={() => enquire(p.name)}>Send enquiry</button>
      </div>
    </Tilt>
  );
}
