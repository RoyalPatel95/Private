import { SITE, CATEGORIES } from './config';

const where = SITE.city ? ` in ${SITE.city}` : '';

export const fullTitle = t => (t ? `${t} | ${SITE.name}` : `${SITE.name} | Non Woven Bags Manufacturer${where}`);
export const abs = path => (SITE.url ? SITE.url + path : path);

// One place for every public page's title + description (used by the pages AND the prerender script)
export const PAGES = {
  '/': { title: null, desc: `${SITE.name} manufactures custom non woven bags, BOPP laminated bags, sweet box bags and laminated fabrics for businesses across India${where}. Get a free quote.` },
  '/about': { title: 'About us', desc: `About ${SITE.name}: non woven, BOPP laminated and sweet box bag manufacturer${where} with design, printing, lamination and stitching under one roof.` },
  '/infrastructure': { title: 'Infrastructure', desc: `Inside ${SITE.name}: printing, lamination, stitching, quality control and dispatch under one roof${where}.` },
  '/contact': { title: 'Contact us', desc: `Contact ${SITE.name}${where} for custom non woven and laminated bag quotes. Call, WhatsApp or send an enquiry.` },
  '/blogs': { title: 'Blogs', desc: `Guides and updates on non woven bags, laminated bags and packaging from ${SITE.name}.` },
};
export const categorySeo = c => ({ title: c.name, desc: `${c.name} by ${SITE.name}${where}. ${c.desc} Request a quote today.` });
export const allRoutes = () => [...Object.keys(PAGES), ...CATEGORIES.map(c => `/category/${c.slug}`)];
export const seoFor = path => {
  const c = path.startsWith('/category/') && CATEGORIES.find(x => `/category/${x.slug}` === path);
  return c ? categorySeo(c) : PAGES[path];
};

export const orgJsonLd = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name,
  ...(SITE.url && { url: SITE.url }), logo: abs('/logo.png'), email: SITE.email, telephone: SITE.phone,telephone: SITE.phone2,
  description: PAGES['/'].desc, ...(SITE.social.length && { sameAs: SITE.social }),
});
export const siteJsonLd = () => SITE.url && ({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url });
