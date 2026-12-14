import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { Language } from '@core/i18n/language';
import { provideTestTranslate } from '@testing/translate';
import { SeoService } from './seo.service';
import { StructuredNode } from './structured-data';

const ES_TITLE = 'BoosterMath: precio real por sobre de productos TCG';
const ES_DESCRIPTION =
  'BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre.';
const EN_TITLE = 'BoosterMath: real price per TCG booster';
const EN_DESCRIPTION =
  'BoosterMath helps you tell whether a TCG product is cheap or expensive by its real price per booster.';
const MANAGED = 'link[rel="canonical"], link[rel="alternate"], meta[name], meta[property]';

describe('SeoService', () => {
  let document: Document;
  let seo: SeoService;

  const attributes = (selector: string, name: string) =>
    [...document.head.querySelectorAll(selector)].map((element) => element.getAttribute(name));
  const alternates = () =>
    [...document.head.querySelectorAll('link[rel="alternate"]')].map((element) => [
      element.getAttribute('hreflang'),
      element.getAttribute('href'),
    ]);
  const snapshot = () => ({
    lang: document.documentElement.lang,
    title: document.title,
    description: attributes('meta[name="description"]', 'content'),
    canonical: attributes('link[rel="canonical"]', 'href'),
    alternates: alternates(),
    ogTitle: attributes('meta[property="og:title"]', 'content'),
    ogDescription: attributes('meta[property="og:description"]', 'content'),
    ogUrl: attributes('meta[property="og:url"]', 'content'),
    robots: attributes('meta[name="robots"]', 'content'),
  });

  const SPANISH_HOME = {
    lang: 'es',
    title: ES_TITLE,
    description: [ES_DESCRIPTION],
    canonical: ['https://boostermath.com.es/'],
    alternates: [],
    ogTitle: [ES_TITLE],
    ogDescription: [ES_DESCRIPTION],
    ogUrl: ['https://boostermath.com.es/'],
    robots: [],
  };
  const ENGLISH_HOME = {
    lang: 'en',
    title: EN_TITLE,
    description: [EN_DESCRIPTION],
    canonical: ['https://boostermath.com.es/'],
    alternates: [],
    ogTitle: [EN_TITLE],
    ogDescription: [EN_DESCRIPTION],
    ogUrl: ['https://boostermath.com.es/'],
    robots: [],
  };

  const preview = () =>
    [...document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')]
      .map((meta) => [
        meta.getAttribute('property') ?? meta.getAttribute('name'),
        meta.getAttribute('content'),
      ])
      .filter(([key]) => !['og:title', 'og:description', 'og:url'].includes(key ?? ''))
      .sort();
  const sharePreview = (locale: string, alt: string) => [
    ['og:image', 'https://boostermath.com.es/share.png'],
    ['og:image:alt', alt],
    ['og:image:height', '630'],
    ['og:image:width', '1200'],
    ['og:locale', locale],
    ['og:site_name', 'BoosterMath'],
    ['og:type', 'website'],
    ['twitter:card', 'summary_large_image'],
  ];

  const describeHome = (language: Language) =>
    seo.describe('/', { texts: DICTIONARIES[language].home.meta, language });
  const hideNotFound = (language: Language) =>
    seo.hide({ texts: DICTIONARIES[language].notFound.meta, language });

  const scripts = () =>
    [...document.head.querySelectorAll('script[type="application/ld+json"]')].map(
      (script) => script.textContent ?? '',
    );
  const listOf = (name: string): StructuredNode => ({
    '@type': 'ItemList',
    itemListElement: [{ '@type': 'ListItem', position: 1, name, url: '/' }],
  });
  const describeWithData = (name: string) =>
    seo.describe('/', {
      texts: DICTIONARIES.es.home.meta,
      language: 'es',
      data: [listOf(name)],
    });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideTestTranslate()],
    });
    document = TestBed.inject(DOCUMENT);
    document.head.querySelectorAll(MANAGED).forEach((element) => element.remove());
    seo = TestBed.inject(SeoService);
  });

  it('describes the Spanish home', () => {
    describeHome('es');
    expect(snapshot()).toEqual(SPANISH_HOME);
  });

  it('describes the English home', () => {
    describeHome('en');
    expect(snapshot()).toEqual(ENGLISH_HOME);
  });

  it('replaces instead of duplicating when the language changes back and forth', () => {
    describeHome('es');
    describeHome('en');
    describeHome('es');
    expect(snapshot()).toEqual(SPANISH_HOME);
  });

  it.each([
    ['es', 'Página no encontrada | BoosterMath'],
    ['en', 'Page not found | BoosterMath'],
  ] as const)('hides the %s not-found page from search engines', (language, title) => {
    describeHome(language);
    hideNotFound(language);
    expect(snapshot()).toEqual({
      lang: language,
      title,
      description: [],
      canonical: [],
      alternates: [],
      ogTitle: [],
      ogDescription: [],
      ogUrl: [],
      robots: ['noindex'],
    });
  });

  it('makes the home indexable again after a not-found page', () => {
    hideNotFound('es');
    describeHome('en');
    expect(snapshot()).toEqual(ENGLISH_HOME);
  });

  it('AC11 fills in the names of a page', () => {
    const texts = { title: '{{name}} | X', description: 'About {{name}}' };
    seo.describe('/juegos/g/', { texts, params: { name: 'G' }, language: 'es' });
    expect(snapshot()).toMatchObject({
      title: 'G | X',
      description: ['About G'],
      canonical: ['https://boostermath.com.es/juegos/g/'],
      ogTitle: ['G | X'],
      ogUrl: ['https://boostermath.com.es/juegos/g/'],
    });
  });

  it.each([
    ['es', 'es_ES', 'Logotipo de BoosterMath junto a su nombre'],
    ['en', 'en_GB', 'BoosterMath logo next to its name'],
  ] as const)('AC10 writes each %s share preview tag once', (language, locale, alt) => {
    describeHome(language);
    describeHome(language);
    expect(preview()).toEqual(sharePreview(locale, alt));
  });

  it('AC8 leaves no share preview on a hidden page', () => {
    describeHome('es');
    hideNotFound('es');
    expect(preview()).toEqual([]);
    expect(attributes('meta[name="robots"]', 'content')).toEqual(['noindex']);
  });

  it('AC9 writes the structured data of a page only once', () => {
    describeWithData('First');
    describeWithData('Second');
    expect(scripts().map((text) => JSON.parse(text))).toEqual([
      { '@context': 'https://schema.org', '@graph': [listOf('Second')] },
    ]);
  });

  it('escapes < so the data cannot close its own script', () => {
    describeWithData('</script><b>');
    expect(scripts()[0]).not.toContain('<');
    expect(JSON.parse(scripts()[0])['@graph'][0].itemListElement[0].name).toBe('</script><b>');
  });

  it.each([
    ['a hidden page', () => hideNotFound('es')],
    ['a page without data', () => describeHome('es')],
  ])('AC8 leaves no structured data on %s', (_, leave) => {
    describeWithData('First');
    leave();
    expect(scripts()).toEqual([]);
  });
});
