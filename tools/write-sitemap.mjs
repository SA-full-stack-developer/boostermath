import { writeFileSync } from 'node:fs';
import { HOME_UPDATED, SITE_PAGES } from '../src/app/core/seo/site-pages.ts';
import { expectedPages, readCatalog, sitemapXml } from './seo/site.mjs';

const pages = expectedPages(readCatalog(), SITE_PAGES, HOME_UPDATED);
writeFileSync(
  new URL('../dist/boostermath/browser/sitemap.xml', import.meta.url),
  sitemapXml(pages),
);
console.log(`The sitemap lists ${pages.length} pages.`);
