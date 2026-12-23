import { DOCUMENT, inject, Service } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { LanguageService } from '@core/i18n/language.service';
import { LOCALES } from '@core/i18n/language';
import { StructuredNode } from './structured-data';
import { InterpolationParameters, TranslateParser } from '@ngx-translate/core';

export const SITE_ORIGIN = 'https://boostermath.com.es';

const MANAGED_META = [
  'name="description"',
  'name="robots"',
  'property="og:title"',
  'property="og:description"',
  'property="og:url"',
  'property="og:type"',
  'property="og:site_name"',
  'property="og:locale"',
  'property="og:image"',
  'property="og:image:width"',
  'property="og:image:height"',
  'property="og:image:alt"',
  'name="twitter:card"',
];
const CANONICAL_LINK = 'link[rel="canonical"]';
const STRUCTURED_DATA = 'script[type="application/ld+json"]';

interface Page {
  texts: { title: string; description?: string };
  params?: InterpolationParameters;
  data?: StructuredNode[];
}

@Service()
export class SeoService {
  private readonly _document = inject(DOCUMENT);
  private readonly _meta = inject(Meta);
  private readonly _title = inject(Title);
  private readonly _parser = inject(TranslateParser);
  private readonly _language = inject(LanguageService);

  describe(path: string, page: Page) {
    const url = SITE_ORIGIN + path;
    const title = this._start(page);
    const description = this._fill(page.texts.description ?? '', page);
    const { brand, shareImageAlt } = this._language.dictionary().common;
    this._meta.addTags([
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: brand },
      { property: 'og:locale', content: LOCALES[this._language.language()].replace('-', '_') },
      { property: 'og:image', content: `${SITE_ORIGIN}/share.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: shareImageAlt },
      { name: 'twitter:card', content: 'summary_large_image' },
    ]);
    this._addCanonical(url);
    if (page.data) this._addData(page.data);
  }

  describeEntry(path: string, isOwn: boolean, page: Page) {
    if (isOwn) this.hide(page);
    else this.describe(path, page);
  }

  hide(page: Page) {
    this._start(page);
    this._meta.addTag({ name: 'robots', content: 'noindex' });
  }

  private _start(page: Page) {
    this._document.documentElement.lang = this._language.language();
    MANAGED_META.forEach((selector) => this._meta.removeTag(selector));
    this._document.head
      .querySelectorAll(`${CANONICAL_LINK}, ${STRUCTURED_DATA}`)
      .forEach((element) => element.remove());
    const title = this._fill(page.texts.title, page);
    this._title.setTitle(title);
    return title;
  }

  private _fill(text: string, { params }: Page) {
    return this._parser.interpolate(text, params) ?? text;
  }

  private _addCanonical(url: string) {
    const link = this._document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);
    this._document.head.appendChild(link);
  }

  private _addData(data: StructuredNode[]) {
    const script = this._document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': data,
    }).replaceAll('<', '\\u003c');
    this._document.head.appendChild(script);
  }
}
