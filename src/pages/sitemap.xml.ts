import type { APIRoute } from 'astro';
import { loadData } from '../lib/data';
import { pageLocales, pagePaths } from '../lib/pages';
import { localeUrl } from '../lib/url';

// Lists each page once per locale its content exists in. Fallback copies (English content under
// another locale's menus) are canonical to English, so they are left out.
export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const d = await loadData();
  const urls = (await pagePaths()).map((path) => {
    const locales = pageLocales(d, path);
    const alts =
      locales.length > 1
        ? [
            ...locales.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(localeUrl(l, path))}"/>`),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(localeUrl('en', path))}"/>`,
          ].join('\n') + '\n'
        : '';
    return locales.map((l) => `  <url>\n    <loc>${abs(localeUrl(l, path))}</loc>\n${alts}  </url>`).join('\n');
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
