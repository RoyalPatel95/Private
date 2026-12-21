import { Link } from 'react-router-dom';
import { SITE } from '../config';
import { PAGES } from '../seo';
import { Reveal, useDocTitle } from '../hooks.jsx';

export const About = () => {
  useDocTitle(PAGES['/about'].title, PAGES['/about'].desc);
  return (<div className="wrap section narrow"><Reveal as="h1">About us</Reveal>
    <Reveal delay={80}><p>{SITE.name} manufactures non woven, BOPP laminated and sweet box bags, along with laminated fabrics, for retailers, sweet shops, garment stores and industry across India. With 16 years of experience and a team of 120+, we focus on dependable quality and on-time delivery.</p></Reveal>
    <Reveal as="h2">What we do</Reveal>
    <Reveal><p>Design, printing, lamination and stitching under one roof, with custom sizes and prints.</p></Reveal>
    <Reveal as="h2">Our promise</Reveal>
    <Reveal as="ul" className="ticks">
      <li>Consistent quality, batch after batch</li><li>Custom sizes, colours and prints for your brand</li>
      <li>Fair factory pricing with no middlemen</li><li>Quick dispatch from ready stock</li></Reveal>
    <Reveal><Link className="btn" to="/contact">Talk to our team</Link></Reveal>
  </div>);
};

const LINE = [
  ['Design & artwork', 'Artwork preparation and approval before any printing starts.'],
  ['Printing', 'Multi-colour printing with consistent colour matching.'],
  ['Lamination', 'BOPP and fabric lamination for durability and a clean finish.'],
  ['Cutting & stitching', 'Precise cutting and stitching for handles and bag styles of your choice.'],
  ['Quality control', 'Inspection of every batch before packing.'],
  ['Packing & dispatch', 'Secure packing and dispatch across India.'],
];
export const Infrastructure = () => {
  useDocTitle(PAGES['/infrastructure'].title, PAGES['/infrastructure'].desc);
  return (<div className="wrap section narrow"><Reveal as="h1">Infrastructure</Reveal>
    <Reveal><p>Everything from artwork to dispatch is handled in-house, which keeps quality consistent and lead times short.</p></Reveal>
    <div className="infra">{LINE.map(([t, d], i) => <Reveal key={t} delay={i * 70} className="card infra-item"><h3>{t}</h3><p className="muted">{d}</p></Reveal>)}</div>
  </div>);
};
