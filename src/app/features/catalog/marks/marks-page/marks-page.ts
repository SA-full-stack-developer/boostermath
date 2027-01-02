import { Component, computed, inject, input, viewChildren } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Mark, groupMarked, isMarked, sortFavorites } from '@core/data/product/marks';
import { productFacts } from '@core/data/product/product-filter';
import { injectTexts } from '@core/i18n/inject-texts';
import { LanguageService } from '@core/i18n/language.service';
import { injectHiddenPage } from '@core/seo/inject-hidden-page';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { SaveNotice } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { heldWhileModalOpen } from '../../shared/held-while-modal-open';
import { ListFocus } from '../../shared/list-focus';
import { ProductFilter } from '../../shared/product-filter/product-filter';
import { ProductPanel } from '../../products/product-panel/product-panel';
import { injectProductQuery } from '../../shared/product-query';
import { ProductRow, ProductRows } from '../../shared/product-rows';
import { UnsavedNotice } from '../../shared/unsaved-notice/unsaved-notice';
import { Mascot } from '@shared/ui/mascot/mascot';

@Component({
  selector: 'app-marks-page',
  imports: [
    EmptyState,
    ListFocus,
    ProductFilter,
    ProductPanel,
    RouterLink,
    SaveNotice,
    TranslatePipe,
    UnsavedNotice,
    Mascot,
  ],
  templateUrl: './marks-page.html',
})
export class MarksPage {
  readonly kind = input.required<Mark>();

  private readonly _catalog = inject(CatalogStore);
  private readonly _productRows = inject(ProductRows);
  private readonly _language = inject(LanguageService).language;

  protected readonly outcome = new SaveOutcome();
  protected readonly texts = injectTexts(({ catalog }) => catalog.marks[this.kind()]);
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
  private readonly _panels = viewChildren(ProductPanel);
  private readonly _shownCards = heldWhileModalOpen(
    this._panels,
    () => this._sections().flatMap(({ cards }) => this.query.refine(cards, ({ facts }) => facts)),
    this._cardsInView,
    ({ row }) => row.product.id,
  );
  protected readonly sections = computed(() =>
    this._sections()
      .map((section) => ({
        ...section,
        cards: this._shownCards().filter((card) => section.cards.includes(card)),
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
    injectHiddenPage(() => this.texts().metaTitle);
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
