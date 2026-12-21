// Every public page path (without locale), for sitemap.xml and llms.txt.
import { LOCALES, type Locale } from '../i18n';
import { loadData, type SiteData } from './data';
import { FILTERS } from './filters';

export async function pagePaths(): Promise<string[]> {
  const d = await loadData();
  return [
    '', 'projects/', ...FILTERS.map((f) => `projects/${f}/`), ...d.projects.map((p) => `projects/${p.id}/`),
    'people/', ...d.people.filter((p) => p.bioEntry).map((p) => `people/${p.id}/`),
    'publications/', ...d.publications.map((p) => `publications/${p.id}/`),
    'gallery/', ...d.gallery.map((g) => `gallery/${g.id}/`), 'news/', 'contact/', 'join/', 'about-site/',
  ];
}

/**
 * Locales a page's content exists in. Other locales still render the page (English content under
 * that locale's menus), but those copies are fallbacks: canonical to English and left out of the
 * sitemap. Only projects have translations so far. Base.astro's `locales` prop must agree.
 */
export function pageLocales(d: SiteData, path: string): Locale[] {
  const m = path.match(/^projects\/([^/]+)\/$/);
  return LOCALES.filter((l) => l === 'en' || (m !== null && d.projectTranslation(m[1], l) !== undefined));
}
