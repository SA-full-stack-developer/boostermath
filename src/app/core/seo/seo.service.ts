import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { Language } from '@core/i18n/language';

export type SeoPage = 'home' | 'not-found';

export const SITE_ORIGIN = 'https://boostermath.com.es';

const HOME_URL = `${SITE_ORIGIN}/`;

const MANAGED_META = [
  'name="description"',
  'name="robots"',
  'property="og:title"',
  'property="og:description"',
  'property="og:url"',
];
const CANONICAL_LINK = 'link[rel="canonical"]';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly _document = inject(DOCUMENT);
  private readonly _meta = inject(Meta);
  private readonly _title = inject(Title);

  apply(page: SeoPage, language: Language): void {
    this._document.documentElement.lang = language;
    this._clear();
    if (page === 'home') this._describeHome(language);
    else this._hideNotFound(language);
  }

  private _clear() {
    MANAGED_META.forEach((selector) => this._meta.removeTag(selector));
    this._document.head.querySelectorAll(CANONICAL_LINK).forEach((link) => link.remove());
  }

  private _describeHome(language: Language) {
    const { title, description } = DICTIONARIES[language].home.meta;
    this._title.setTitle(title);
    this._meta.addTags([
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: HOME_URL },
    ]);
    this._addCanonical(HOME_URL);
  }

  private _hideNotFound(language: Language) {
    this._title.setTitle(DICTIONARIES[language].notFound.meta.title);
    this._meta.addTag({ name: 'robots', content: 'noindex' });
  }

  private _addCanonical(url: string) {
    const link = this._document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);
    this._document.head.appendChild(link);
  }
}
