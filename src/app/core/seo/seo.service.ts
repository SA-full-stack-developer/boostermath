import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LANGUAGE_PATHS, Language } from '@core/i18n/language';

export type SeoPage = 'home' | 'not-found';

export const SITE_ORIGIN = 'https://boostermath.com.es';

const MANAGED_META = [
  'name="description"',
  'name="robots"',
  'property="og:title"',
  'property="og:description"',
  'property="og:url"',
];
const MANAGED_LINKS = 'link[rel="canonical"], link[rel="alternate"][hreflang]';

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
    this._document.head.querySelectorAll(MANAGED_LINKS).forEach((link) => link.remove());
  }

  private _describeHome(language: Language) {
    const { title, description } = DICTIONARIES[language].home.meta;
    const url = SITE_ORIGIN + LANGUAGE_PATHS[language];
    this._title.setTitle(title);
    this._meta.addTags([
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
    ]);
    this._addLink({ rel: 'canonical', href: url });
    this._addLink({ rel: 'alternate', hreflang: 'es', href: SITE_ORIGIN + LANGUAGE_PATHS.es });
    this._addLink({ rel: 'alternate', hreflang: 'en', href: SITE_ORIGIN + LANGUAGE_PATHS.en });
    this._addLink({
      rel: 'alternate',
      hreflang: 'x-default',
      href: SITE_ORIGIN + LANGUAGE_PATHS.es,
    });
  }

  private _hideNotFound(language: Language) {
    this._title.setTitle(DICTIONARIES[language].notFound.meta.title);
    this._meta.addTag({ name: 'robots', content: 'noindex' });
  }

  private _addLink(attributes: Readonly<Record<string, string>>) {
    const link = this._document.createElement('link');
    Object.entries(attributes).forEach(([name, value]) => link.setAttribute(name, value));
    this._document.head.appendChild(link);
  }
}
