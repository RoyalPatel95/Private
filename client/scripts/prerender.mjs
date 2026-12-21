/*
  Runs after `vite build`. For every public page it writes real HTML (content, <title>, description,
  Open Graph, canonical, structured data) so Google, Bing and WhatsApp/Facebook previews can read the
  site without running JavaScript. Also writes sitemap.xml and robots.txt.

  Never fails the deploy: on any error it logs and leaves the normal build untouched.
*/
import { createServer, loadEnv } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';

const root = process.cwd();
const dist = path.join(root, 'dist');
const env = { ...loadEnv('production', root, 'VITE_'), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('VITE_'))) };
const SITE_URL = (env.VITE_SITE_URL || '').replace(/\/$/, '');
const API = /^https?:\/\//.test(env.VITE_API_URL || '') ? env.VITE_API_URL.replace(/\/$/, '') : '';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const setMeta = (html, re, tag) => (re.test(html) ? html.replace(re, tag) : html.replace('</head>', `${tag}\n</head>`));

async function main() {
  if (!SITE_URL) console.warn('[seo] VITE_SITE_URL is not set: sitemap, canonical and og:url will be skipped. Set it to your live address, e.g. https://www.yoursite.com');

  const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
  const vite = await createServer({ root, mode: 'production', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
    const seo = await vite.ssrLoadModule('/src/seo.js');
    const { SITE, CATEGORIES } = await vite.ssrLoadModule('/src/config.js');

    // keep a clean, empty shell for pages we can't pre-render (blog posts, admin, 404)
    await fs.writeFile(path.join(dist, 'app-shell.html'), template);

    for (const route of seo.allRoutes()) {
      const { title, desc } = seo.seoFor(route);
      const fullTitle = seo.fullTitle(title);
      const body = renderToString(React.createElement(StaticRouter, { location: route }, React.createElement(App)));
      const url = SITE_URL + (route === '/' ? '/' : route);

      let html = template.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
      html = setMeta(html, /<title>[^<]*<\/title>/, `<title>${esc(fullTitle)}</title>`);
      html = setMeta(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}" />`);
      html = setMeta(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(fullTitle)}" />`);
      html = setMeta(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(desc)}" />`);
      const extra = [];
      if (SITE_URL) {
        extra.push(`<link rel="canonical" href="${esc(url)}" />`, `<meta property="og:url" content="${esc(url)}" />`);
        html = setMeta(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(SITE_URL + '/logo.png')}" />`);
      }
      if (env.VITE_GSC_VERIFICATION) extra.push(`<meta name="google-site-verification" content="${esc(env.VITE_GSC_VERIFICATION)}" />`);
      if (route === '/') {
        extra.push(`<script type="application/ld+json">${JSON.stringify(seo.orgJsonLd())}</script>`);
        const w = seo.siteJsonLd(); if (w) extra.push(`<script type="application/ld+json">${JSON.stringify(w)}</script>`);
      }
      html = html.replace('</head>', `${extra.join('\n')}\n</head>`);

      const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html');
      await fs.mkdir(path.dirname(out), { recursive: true });
      await fs.writeFile(out, html);
      console.log('[seo] prerendered', route);
    }

    // unknown URLs (blog posts, /admin) load the clean shell, not the home page
    await fs.writeFile(path.join(dist, '_redirects'), '/*    /app-shell.html    200\n');

    if (SITE_URL) {
      const today = new Date().toISOString().slice(0, 10);
      const urls = seo.allRoutes().map(r => ({ loc: SITE_URL + (r === '/' ? '/' : r), lastmod: today }));
      if (API) {
        try {
          const r = await fetch(`${API}/blogs`, { signal: AbortSignal.timeout(15000) });
          const blogs = await r.json();
          for (const b of Array.isArray(blogs) ? blogs : []) urls.push({ loc: `${SITE_URL}/blogs/${b.slug}`, lastmod: String(b.updatedAt || b.createdAt || today).slice(0, 10) });
          console.log(`[seo] sitemap includes ${Array.isArray(blogs) ? blogs.length : 0} blog posts`);
        } catch (e) { console.warn('[seo] could not fetch blogs for the sitemap (' + e.message + '). Static pages only.'); }
      } else console.warn('[seo] VITE_API_URL is not an absolute URL, so blog posts are not in the sitemap.');
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
      await fs.writeFile(path.join(dist, 'sitemap.xml'), xml);
      await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
      console.log(`[seo] wrote sitemap.xml (${urls.length} URLs) and robots.txt`);
    }
  } finally { await vite.close(); }
}

main().catch(e => { console.warn('[seo] prerender skipped:', e.message); process.exit(0); });
