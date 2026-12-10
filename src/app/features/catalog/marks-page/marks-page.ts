import { Component, computed, effect, inject, input } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog';
import { CatalogStore } from '@core/data/catalog.store';
import { Mark, groupMarked, isMarked, sortFavorites } from '@core/data/marks';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { ProductPanel } from '../product-panel/product-panel';
import { ProductRow, ProductRows } from '../product-rows';
import { UnsavedNotice } from '../unsaved-notice/unsaved-notice';

@Component({
  selector: 'app-marks-page',
  imports: [ProductPanel, SaveNotice, TranslatePipe, UnsavedNotice],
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
  protected readonly sections = computed(() => {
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
  protected readonly isEmpty = computed(
    () => !this._catalog.isLoading() && !this._catalog.hasFailed() && !this.sections().length,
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
    }));
  }
}
