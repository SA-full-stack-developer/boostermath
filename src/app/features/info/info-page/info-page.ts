import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dictionary, DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { SITE_PAGES, SitePageKey } from '@core/seo/site-pages';
import { TranslatePipe } from '@ngx-translate/core';
import { UpdatedDate } from '@shared/ui/updated-date/updated-date';

@Component({
  selector: 'app-info-page',
  imports: [RouterLink, TranslatePipe, UpdatedDate],
  templateUrl: './info-page.html',
})
export class InfoPage {
  readonly key = input.required<keyof Dictionary['pages']>();

  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);

  protected readonly view = computed(() => {
    const { common, pages } = DICTIONARIES[this._language()];
    const labels: Partial<Record<SitePageKey, string>> = common.footer;
    const [{ path, updated, related }] = SITE_PAGES.filter(({ key }) => key === this.key());
    return {
      path,
      updated,
      texts: pages[this.key()],
      related: SITE_PAGES.filter(({ key }) => related.includes(key)).map((page) => ({
        path: `/${page.path}`,
        label: labels[page.key],
      })),
    };
  });

  constructor() {
    effect(() => {
      const { path, texts } = this.view();
      this._seo.describe(`/${path}/`, { texts: texts.meta, language: this._language() });
    });
  }
}
