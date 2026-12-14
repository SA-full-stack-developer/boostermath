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
    robots: attributes('meta[name="robots"]', 'content'),
    updated: attributes('time[data-updated]', 'datetime'),
  };
};
