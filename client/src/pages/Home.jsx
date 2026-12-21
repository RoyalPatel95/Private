import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { SITE, CATEGORIES } from '../config';
import CategorySlider from '../components/CategorySlider.jsx';
import ProductCarousel3D from '../components/ProductCarousel3D.jsx';
import Tilt from '../components/Tilt.jsx';
import { PAGES } from '../seo';
import { Reveal, CountUp, useDocTitle, canHover, prefersReduced } from '../hooks.jsx';

const STATS = [['1500+', 'Custom orders'], ['1200+', 'Happy customers'], ['120+', 'Team members'], ['16', 'Years of experience']];
const WHY = ['High-quality manufacturing with modern machines', 'Strong distribution network across India', 'Customization for every business need', 'Wide stock availability for quick dispatch'];
const STEPS = [
  ['Design', 'Share your logo and size. We prepare artwork for approval.'],
  ['Printing', 'Sharp, consistent prints in your brand colours.'],
  ['Lamination', 'BOPP and fabric lamination for a durable finish.'],
  ['Stitching', 'Cutting and stitching with handles in your chosen style.'],
  ['Quality check', 'Every batch is inspected before it is packed.'],
  ['Dispatch', 'Packed and shipped to your door anywhere in India.'],
];
const FAQ = [
  ['Can you print my logo and brand colours on the bags?', 'Yes. We customise size, colour, handle style and print to match your brand. Share your artwork and requirement and we will send you a quote.'],
  ['Which bag styles do you make?', 'We make D-cut and loop-handle bags among other styles, in plain and printed patterns. Browse the product categories or tell us what you need.'],
  ['Do you deliver across India?', 'Yes. Our distribution network lets us deliver to customers across India.'],
  ['How do I get a quote?', 'Use the Get quote button, call us, or message us on WhatsApp. Tell us the bag type, size, quantity and printing needed.'],
  ['What about minimum order quantity and lead time?', 'These depend on the bag type and the level of customisation. Contact us with your requirement and we will confirm both.'],
];

function BagArt({ body = '#f3e6cc', shade = '#e6d3ae', handle = '#c9a06a', leafA = '#1f5a3d', leafB = '#2f7d55', ink = '#143d29', label = 'YOUR BRAND' }) {
  return (
    <svg className="bag-art" viewBox="0 0 240 290" role="img" aria-label="Illustration of a printed non woven bag">
      <ellipse cx="120" cy="276" rx="86" ry="9" fill="#00000030" />
      <path d="M82 82C82 20 158 20 158 82" fill="none" stroke={handle} strokeWidth="10" strokeLinecap="round" />
      <rect x="38" y="72" width="164" height="196" rx="14" fill={body} />
      <path d="M38 86a14 14 0 0 1 14-14h136a14 14 0 0 1 14 14v10H38z" fill={shade} />
      <path d="M52 110h22v150H52z" fill="#ffffff" opacity=".12" />
      <path d="M120 150c-24 0-36 19-36 36 24 0 36-15 36-36z" fill={leafA} />
      <path d="M120 150c24 0 36 19 36 36-24 0-36-15-36-36z" fill={leafB} />
      <path d="M120 156v48" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <text x="120" y="238" textAnchor="middle" fontFamily="Fraunces,serif" fontWeight="700" fontSize="17" fill={ink}>{label}</text>
    </svg>
  );
}

function SectionHead({ eyebrow, title, light, children }) {
  return (
    <Reveal className={`sec-head${light ? ' light' : ''}`}>
      <span className="kicker">{eyebrow}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </Reveal>
  );
}

export default function Home() {
  useDocTitle(PAGES['/'].title, PAGES['/'].desc);
  const [items, setItems] = useState(null);
  const hero = useRef(null);
  useEffect(() => {
    let live = true;
    api.get('/products?limit=12').then(d => live && setItems(Array.isArray(d) ? d : [])).catch(() => live && setItems([]));
    return () => { live = false; };
  }, []);

  // mouse parallax for the hero layers (desktop only)
  const parallax = e => {
    if (!canHover() || !hero.current) return;
    const r = hero.current.getBoundingClientRect();
    hero.current.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    hero.current.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  };
  const calm = () => { hero.current?.style.setProperty('--mx', 0); hero.current?.style.setProperty('--my', 0); };
  const toProducts = e => {
    const el = document.getElementById('explore');
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
  };

  return (<>
    <section className="hero" ref={hero} onPointerMove={parallax} onPointerLeave={calm}>
      <div className="orb o1" /><div className="orb o2" /><div className="grid-lines" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div>
          <p className="eyebrow rise" style={{ '--i': 0 }}>{SITE.name} · Non woven &amp; laminated bag manufacturer</p>
          <h1 className="rise" style={{ '--i': 1 }}>Non woven bags, made to <span className="grad">your brand.</span></h1>
          <p className="lead rise" style={{ '--i': 2 }}>Custom eco-friendly bags at factory prices, delivered across India.</p>
          <div className="row rise" style={{ '--i': 3 }}>
            <a className="btn gold" href="#explore" onClick={toProducts}>See products <span aria-hidden="true">↓</span></a>
            <Link className="btn ghost light" to="/contact">Get a quote</Link>
          </div>
          <ul className="chips rise" style={{ '--i': 4 }}><li>Custom prints</li><li>Pan-India delivery</li><li>Factory pricing</li></ul>
        </div>
        <div className="hero-art rise" style={{ '--i': 2 }} aria-hidden="false">
          <div className="stage3d">
            <div className="layer l-back"><BagArt body="#1f5a3d" shade="#174a32" handle="#c9a06a" leafA="#f3e6cc" leafB="#e6d3ae" ink="#f3e6cc" label="ECO" /></div>
            <div className="layer l-right"><BagArt body="#c9a06a" shade="#b98f58" handle="#f3e6cc" leafA="#143d29" leafB="#1f5a3d" ink="#143d29" label="RETAIL" /></div>
            <div className="layer l-main"><BagArt /></div>
            {[1, 2, 3, 4, 5, 6].map(n => <i key={n} className={`spark s${n}`} />)}
          </div>
        </div>
      </div>
    </section>

    <section className="wrap section">
      <SectionHead eyebrow="Product range" title="Our product categories">Slide through our range, or tap a category to see every product.</SectionHead>
      <CategorySlider />
    </section>

    <section className="wrap section two">
      <Reveal className="ph"><Tilt className="ph-tilt" max={12}><BagArt /></Tilt></Reveal>
      <Reveal delay={120}><span className="kicker">About RP Packaging</span><h2>{SITE.tagline}</h2>
        <p>We design, develop and produce BOPP laminated bags and non woven bags for retail, sweet shops, garment stores and industrial use. Design, printing, lamination and stitching all happen under one roof, so you get consistent quality and faster turnaround.</p>
        <Link className="btn" to="/about">Read more</Link></Reveal>
    </section>

    <section className="explore" id="explore"><div className="explore-glow" aria-hidden="true" />
      <div className="wrap section">
        <SectionHead light eyebrow="Showcase" title="Explore our products">Drag, swipe or use the arrow keys. Details update live from our catalogue.</SectionHead>
        <ProductCarousel3D products={items || []} loading={items === null} />
      </div>
    </section>

    <section className="wrap section"><SectionHead eyebrow="How we work" title="From artwork to doorstep" />
      <ol className="steps">{STEPS.map(([t, d], i) => (
        <Reveal as="li" key={t} delay={i * 80}><span className="num">{i + 1}</span><h3>{t}</h3><p>{d}</p></Reveal>))}</ol>
    </section>

    <section className="band"><div className="wrap section"><SectionHead eyebrow="The RP difference" title="Why choose us" />
      <div className="two"><Reveal as="ul" className="ticks">{WHY.map(w => <li key={w}>{w}</li>)}</Reveal>
        <div className="stats">{STATS.map(([n, l], i) => <Reveal key={l} delay={i * 90}><Tilt className="stat" max={8}><strong><CountUp value={n} /></strong><span>{l}</span></Tilt></Reveal>)}</div></div>
    </div></section>

    <section className="wrap section narrow"><SectionHead eyebrow="Good to know" title="Frequently asked questions" />
      <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </section>

    <section className="cta"><div className="wrap row between">
      <div><h2>Need custom packaging for your brand?</h2><p>Share your requirement and we will send the best quote.</p></div>
      <div className="row"><Link className="btn light" to="/contact">Get a quote</Link>
        <a className="btn ghost" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a></div>
    </div></section>
  </>);
}
