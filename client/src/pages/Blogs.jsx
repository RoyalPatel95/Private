import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
export function Blogs() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get('/blogs').then(setList).catch(() => {}); }, []);
  return (<div className="wrap section"><h1>Blogs</h1>
    {list.length ? <div className="grid3">{list.map(b => (
      <Link key={b._id} to={`/blogs/${b.slug}`} className="card">
        <div className="thumb">{b.image ? <img src={b.image} alt={b.title} loading="lazy" /> : <span>No image</span>}</div>
        <div className="cbody"><h3>{b.title}</h3><p className="muted">{new Date(b.createdAt).toLocaleDateString('en-IN')}</p></div>
      </Link>))}</div> : <p className="muted">No blogs yet.</p>}
  </div>);
}
export function BlogDetail() {
  const { slug } = useParams();
  const [b, setB] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { api.get('/blogs/' + slug).then(setB).catch(e => setErr(e.message)); }, [slug]);
  if (err) return <div className="wrap section"><h1>{err}</h1></div>;
  if (!b) return <div className="wrap section"><p className="muted">Loading...</p></div>;
  return (<article className="wrap section narrow"><h1>{b.title}</h1>
    {b.image && <img className="full" src={b.image} alt={b.title} />}
    {(b.content || '').split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</article>);
}
