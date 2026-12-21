import { lazy, Suspense } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Category from './pages/Category.jsx';
import { About, Infrastructure } from './pages/Static.jsx';
import { Blogs, BlogDetail } from './pages/Blogs.jsx';
import Contact from './pages/Contact.jsx';
import { useDocTitle } from './hooks.jsx';

const Admin = lazy(() => import('./pages/Admin.jsx')); // admin code is not shipped to normal visitors

function NotFound() {
  useDocTitle('Page not found');
  return (<div className="wrap section narrow center"><h1>Page not found</h1>
    <p className="muted">The page you are looking for does not exist or has moved.</p>
    <Link className="btn" to="/">Back to home</Link></div>);
}

export default function App() {
  return (
    <Routes>
      {/* admin has its own shell: no public header, footer or WhatsApp button */}
      <Route path="/admin" element={<Suspense fallback={<div className="adm-login"><p style={{ color: '#fff' }}>Loading…</p></div>}><Admin /></Suspense>} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/about" element={<About />} />
        <Route path="/infrastructure" element={<Infrastructure />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:slug" element={<BlogDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
