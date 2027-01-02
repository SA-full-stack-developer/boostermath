import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Dictionary, SPANISH } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { anchorId } from '@core/utils/anchor-id';
import { pageLinks } from '@core/seo/page-links';
import { SeoService } from '@core/seo/seo.service';
import { SITE_PAGES, SitePageKey } from '@core/seo/site-pages';
import { aboutGraph, methodologyGraph, StructuredNode } from '@core/seo/structured-data';
import { TranslatePipe } from '@ngx-translate/core';
import { TextSections } from '@shared/ui/text-sections/text-sections';
import { PageIndex } from '../page-index/page-index';
import { UpdatedDate } from '@shared/ui/updated-date/updated-date';
import { Mascot } from '@shared/ui/mascot/mascot';

const GRAPHS: Partial<Record<keyof Dictionary['pages'], (updated: string) => StructuredNode[]>> = {
  about: aboutGraph,
  methodology: methodologyGraph,
};

const INDEXED: SitePageKey[] = ['faq', 'glossary'];

@Component({
  selector: 'app-info-page',
  imports: [PageIndex, RouterLink, TextSections, TranslatePipe, UpdatedDate, Mascot],
  templateUrl: './info-page.html',
  styleUrl: './info-page.scss',
})
export class InfoPage {
  readonly key = input.required<keyof Dictionary['pages']>();

  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _seo = inject(SeoService);
  private readonly _catalog = inject(CatalogStore);

  protected readonly view = computed(() => {
    const { pages } = this._dictionary();
    const [{ path, updated, related }] = SITE_PAGES.filter(({ key }) => key === this.key());
    const texts = pages[this.key()];
    const anchors = INDEXED.includes(this.key())
      ? SPANISH.pages[this.key()].sections.map(({ heading }) => anchorId(heading))
      : [];
    return {
      anchors,
      index: anchors.map((id, position) => ({ id, heading: texts.sections[position].heading })),
      path,
      updated,
      texts,
      related: pageLinks(
        this._dictionary(),
        SITE_PAGES.filter(({ key }) => related.includes(key)),
      ),
    };
  });

  constructor() {
    effect(() => {
      const { path, texts } = this.view();
      this._seo.describe(`/${path}/`, {
        texts: texts.meta,
        data: GRAPHS[this.key()]?.(this._catalog.dataUpdated()),
      });
    });
  }
}
