# RP Packaging Website

Company website + admin panel for RP Packaging Pvt. Ltd (non woven bags, laminated bags, sweet box bags, laminated fabrics).

**Stack:** React 18 + Vite + React Router (client) · Node/Express + MongoDB (Mongoose) · Cloudinary for images · JWT admin auth.

## Structure
```
client/   React app (public site + /admin)
server/   Express REST API
```

## Run locally
```bash
# 1. API
cd server && cp .env.example .env   # fill in values
npm install && npm run dev          # http://localhost:5000

# 2. Website (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173 (proxies /api to :5000)
```

## Environment variables
**server/.env**

| Key | Notes |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | 24+ chars. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin login. Use a long, unique password |
| `CLIENT_URL` | Allowed website origin(s), comma separated |
| `CLOUDINARY_*` | Cloud name, API key, API secret |

**client/.env** (production only): `VITE_API_URL=https://your-api-domain.com/api`

The server refuses to start if required variables are missing or `JWT_SECRET` is too short.

## Deploy
- **Client** (Netlify / Cloudflare Pages): build `npm run build`, publish `client/dist`. `client/public/_redirects` provides the SPA fallback so deep links like `/category/non-woven-bags` work on refresh.
- **API** (Render / Railway / VPS): `npm start` in `server/`. Health check: `GET /api/health`.

## Admin panel (`/admin`)
Dashboard, products (add / edit / delete / search / image preview), blogs (editor with toolbar + live preview), enquiries (status New / Contacted / Closed, WhatsApp + call links, search, CSV export). It has its own layout, so the public header, footer and WhatsApp button never appear there.

## Writing blogs
Blog text supports simple formatting (also available from the editor toolbar):
```
# Main heading        ## Sub heading        ### Small heading
- bullet              1. numbered           > highlighted quote        ---  divider
**bold**   *italic*   [link text](https://example.com)
```
Each new line is a new paragraph. Articles with 3+ headings get an automatic "In this article" contents list.

## Getting found on Google (SEO)
`npm run build` also pre-renders every public page to real HTML, and writes `sitemap.xml` and `robots.txt`.
1. Set `VITE_SITE_URL` (your live address) in the host's environment variables, then redeploy. Also set `VITE_API_URL` to the full `https://...` API address so blog posts join the sitemap.
2. In `client/src/config.js` fill in `city` and `social` (Google Business, Facebook, Instagram, IndiaMART links) and the real `address`.
3. Google Search Console: add the site, verify it (either DNS, or set `VITE_GSC_VERIFICATION` and redeploy), submit `https://yourdomain/sitemap.xml`, then use URL Inspection → Request indexing for the home page.
4. Create a Google Business Profile (this is what makes the company appear for its own name on Google and Maps). Use exactly the same name, address and phone as the website.
5. List the company on IndiaMART / JustDial / TradeIndia and link back to the website. Share the site link on social profiles.
Check progress with `site:yourdomain.com` on Google. New sites normally take days to a few weeks to appear.

## What's built in
- Admin panel at `/admin` (products, blogs, enquiries) with token-expiry handling
- Enquiry form (modal + contact page) with validation and spam protection (honeypot + rate limit)
- Security: Helmet headers, rate limiting (login and enquiries), constant-time password check, input whitelisting, image-only uploads (5 MB), NoSQL-injection-safe queries
- Per-page SEO titles/descriptions, `robots.txt`, JSON-LD, Open Graph tags
- Accessible UI (skip link, keyboard dropdown, focus states, reduced-motion support)
- Animations: scroll reveal, count-up stats, animated hero, skeleton loaders, page transitions (all disabled automatically for users who prefer reduced motion)

## Before going live
- Replace the placeholder office address in `client/src/config.js`
- Add real capacity/machinery details on the Infrastructure page
- Set strong `ADMIN_PASSWORD` and `JWT_SECRET` on the host (never commit `.env`)
