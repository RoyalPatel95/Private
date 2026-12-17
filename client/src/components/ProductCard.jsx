import { useEnquiry } from './Layout.jsx';
export default function ProductCard({ p }) {
  const enquire = useEnquiry();
  return (
    <article className="card">
      <div className="thumb">{p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <span>No image</span>}</div>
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
    </article>
  );
}
