import { JSDOM } from 'jsdom';

export const readPage = (html) => {
  const { document } = new JSDOM(html).window;
  const attributes = (selector, name) =>
    [...document.querySelectorAll(selector)].map((element) => element.getAttribute(name));
  return {
    lang: document.documentElement.lang,
    title: [...document.querySelectorAll('head > title')].map((element) => element.textContent),
    description: attributes('meta[name="description"]', 'content'),
    canonical: attributes('link[rel="canonical"]', 'href'),
    alternates: [...document.querySelectorAll('link[rel="alternate"]')]
      .map((link) => `${link.getAttribute('hreflang')} ${link.getAttribute('href')}`)
      .sort(),
    'og:title': attributes('meta[property="og:title"]', 'content'),
    'og:description': attributes('meta[property="og:description"]', 'content'),
    'og:url': attributes('meta[property="og:url"]', 'content'),
    'og:type': attributes('meta[property="og:type"]', 'content'),
    'og:site_name': attributes('meta[property="og:site_name"]', 'content'),
    'og:locale': attributes('meta[property="og:locale"]', 'content'),
    'og:image': attributes('meta[property="og:image"]', 'content'),
    'og:image:width': attributes('meta[property="og:image:width"]', 'content'),
    'og:image:height': attributes('meta[property="og:image:height"]', 'content'),
    'og:image:alt': attributes('meta[property="og:image:alt"]', 'content'),
    'twitter:card': attributes('meta[name="twitter:card"]', 'content'),
    robots: attributes('meta[name="robots"]', 'content'),
    updated: attributes('time[data-updated]', 'datetime'),
    structuredData: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
      (script) => script.textContent,
    ),
    listed: [...document.querySelectorAll('main li > a > b')].map((name) => ({
      name: name.textContent.trim(),
      href: name.parentElement.getAttribute('href'),
    })),
  };
};
