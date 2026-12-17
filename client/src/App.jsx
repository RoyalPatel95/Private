import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Category from './pages/Category.jsx';
import { About, Infrastructure } from './pages/Static.jsx';
import { Blogs, BlogDetail } from './pages/Blogs.jsx';
import Contact from './pages/Contact.jsx';
import Admin from './pages/Admin.jsx';
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/about" element={<About />} />
        <Route path="/infrastructure" element={<Infrastructure />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:slug" element={<BlogDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<div className="wrap section"><h1>Page not found</h1></div>} />
      </Route>
    </Routes>
  );
}
