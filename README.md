# Arivukkadal Yoga
Needs Node 18+. Run `npm install`, then `npm run dev`. For hosting run `npm run build` and upload `dist/`.
- Poses: `src/data/poses.ts`; drawings: `src/Figure.tsx`
- Gallery: `public/images/gallery/` and `src/data/gallery.ts`
- English and Tamil class schedules are rendered in-page with PDF.js in `src/SchedulePdfViewer.tsx`, including mobile page and zoom controls.
- Before launch: have a qualified yoga teacher check pose text and drawings, add the logo and real photos.
- SEO metadata and LocalBusiness structured data are in `index.html`; crawler rules are in `public/robots.txt`.
- `public/_headers` adds security headers on Netlify and Cloudflare Pages. Other hosts must be configured to send equivalent HTTP headers; serve the site over HTTPS.
- Add the production domain to canonical and sitemap metadata once the final website URL is known, then register the site with Google Search Console and verify its Google Business Profile.
