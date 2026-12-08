import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Language } from '@core/i18n/language';
import { InterpolationParameters, TranslateParser } from '@ngx-translate/core';

export const SITE_ORIGIN = 'https://boostermath.com.es';

const MANAGED_META = [
  'name="description"',
  'name="robots"',
  'property="og:title"',
  'property="og:description"',
  'property="og:url"',
];
const CANONICAL_LINK = 'link[rel="canonical"]';

interface Page {
  texts: { title: string; description?: string };
  params?: InterpolationParameters;
  language: Language;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly _document = inject(DOCUMENT);
  private readonly _meta = inject(Meta);
  private readonly _title = inject(Title);
  private readonly _parser = inject(TranslateParser);

  describe(path: string, page: Page) {
    const url = SITE_ORIGIN + path;
    const title = this._start(page);
    const description = this._fill(page.texts.description ?? '', page);
    this._meta.addTags([
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
    ]);
    this._addCanonical(url);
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
    this._document.documentElement.lang = page.language;
    MANAGED_META.forEach((selector) => this._meta.removeTag(selector));
    this._document.head.querySelectorAll(CANONICAL_LINK).forEach((link) => link.remove());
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
}
