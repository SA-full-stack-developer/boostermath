import { Component, computed, effect, inject, input } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Mark, groupMarked, isMarked, sortFavorites } from '@core/data/product/marks';
import { productFacts } from '@core/data/product/product-filter';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { ListFocus } from '../list-focus';
import { ProductFilter } from '../product-filter/product-filter';
import { ProductPanel } from '../product-panel/product-panel';
import { injectProductQuery } from '../product-query';
import { ProductRow, ProductRows } from '../product-rows';
import { UnsavedNotice } from '../unsaved-notice/unsaved-notice';

@Component({
  selector: 'app-marks-page',
  imports: [ListFocus, ProductFilter, ProductPanel, SaveNotice, TranslatePipe, UnsavedNotice],
  templateUrl: './marks-page.html',
  styleUrl: './marks-page.scss',
})
export class MarksPage {
  readonly kind = input.required<Mark>();

  private readonly _catalog = inject(CatalogStore);
  private readonly _productRows = inject(ProductRows);
  private readonly _language = inject(LanguageService).language;
  private readonly _seo = inject(SeoService);

  protected readonly outcome = new SaveOutcome();
  protected readonly texts = computed(
    () => DICTIONARIES[this._language()].catalog.marks[this.kind()],
  );
  private readonly _sections = computed(() => {
    const kind = this.kind();
    const games = this._catalog.games().map((game) => ({
      game,
      expansions: game.expansions.map((expansion) => ({
        expansion,
        rows: this._productRows.of(expansion),
      })),
    }));
    const groups = groupMarked(games, ({ product }) => isMarked(product, kind)).map(
      ({ game, expansion, rows }) => ({
        id: expansion.id,
        heading: `${game.name} · ${expansion.name}`,
        cards: this._cards(game.name, expansion, rows),
      }),
    );
    if (kind !== 'favorite' || !groups.length) return groups;
    const cards = sortFavorites(
      groups.flatMap((group) => group.cards),
      this._language(),
    );
    return [{ id: kind, heading: null, cards }];
  });
  private readonly _cardsInView = computed(() => this._sections().flatMap(({ cards }) => cards));
  protected readonly total = computed(() => this._cardsInView().length);
  protected readonly query = injectProductQuery(
    () => this.kind(),
    () => this._cardsInView().map(({ facts }) => facts),
  );
  protected readonly sections = computed(() =>
    this._sections()
      .map((section) => ({
        ...section,
        cards: this.query.refine(section.cards, ({ facts }) => facts),
      }))
      .filter(({ cards }) => cards.length > 0),
  );
  protected readonly shownIds = computed(() =>
    this.sections().flatMap(({ cards }) => cards.map(({ row }) => row.product.id)),
  );
  protected readonly isEmpty = computed(
    () => !this._catalog.isLoading() && !this._catalog.hasFailed() && !this.total(),
  );
  protected readonly expansionIds = computed(() =>
    this._catalog.games().flatMap(({ expansions }) => expansions.map(({ id }) => id)),
  );

  constructor() {
    effect(() =>
      this._seo.hide({ texts: { title: this.texts().metaTitle }, language: this._language() }),
    );
  }

  private _cards(gameName: string, expansion: CatalogExpansion, rows: ProductRow[]) {
    const settings = this._catalog.view(expansion);
    return rows.map((row) => ({
      name: row.product.name,
      priority: row.product.priority,
      origin: { gameName },
      expansion,
      settings,
      row,
      facts: productFacts(
        row.product,
        row.findings.map(({ finding }) => finding),
        settings,
      ),
    }));
  }
}
