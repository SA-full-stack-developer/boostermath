import {
  Component,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog.store';
import { UserDataRepository } from '@core/data/user-data.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { DayPipe } from '@shared/pipes/day.pipe';
import { LimitField } from '../limit-field/limit-field';
import { ProductCount } from '../product-count/product-count';
import { ProductItem } from '../product-item/product-item';

const SUBTITLE = /\s*[(·].*$/;

@Component({
  selector: 'app-expansion-page',
  imports: [DayPipe, LimitField, ProductCount, ProductItem, RouterLink, TranslatePipe],
  templateUrl: './expansion-page.html',
  styleUrl: './expansion-page.scss',
})
export class ExpansionPage {
  readonly game = input.required<string>();
  readonly expansion = input.required<string>();

  protected readonly language = inject(LanguageService).language;
  private readonly _catalog = inject(CatalogStore);
  private readonly _userData = inject(UserDataRepository);
  private readonly _seo = inject(SeoService);

  protected readonly gameName = computed(() => this._catalog.findGame(this.game())?.name ?? '');
  private readonly _found = computed(() =>
    this._catalog.findExpansion(this.game(), this.expansion()),
  );
  protected readonly view = computed(() => {
    const found = this._found();
    return found && this._catalog.view(found);
  });
  private readonly _data = computed(() => this._userData.expansion(this.expansion()));
  protected readonly isBlocked = computed(() => this._data().block() !== null);
  protected readonly isUnsaved = computed(() => this._data().hasSaveFailed() || this.isBlocked());

  constructor() {
    effect(() => this._describe());
    afterRenderEffect(() => {
      const found = this._found();
      if (found) untracked(() => this._remember(found.gameId, found.id));
    });
  }

  protected saveLimits(limits: { ideal?: number; max?: number }) {
    const data = this._data();
    data.save({ ...data.value(), ...limits });
  }

  protected saveExtras(productId: string, hasExtras: boolean) {
    const data = this._data();
    const { products } = data.value();
    data.save({
      ...data.value(),
      products: { ...products, [productId]: { ...products[productId], hasExtras } },
    });
  }

  private _describe() {
    const found = this._found();
    if (!found) return;
    const language = this.language();
    this._seo.describeEntry(`/juegos/${found.gameId}/${found.id}/`, found.isOwn, {
      texts: DICTIONARIES[language].catalog.expansionMeta,
      params: {
        name: found.name.replace(SUBTITLE, ''),
        game: this.gameName(),
        count: found.products.length,
      },
      language,
    });
  }

  private _remember(game: string, expansion: string) {
    const { library } = this._userData;
    const saved = library.value();
    if (saved.expansion === expansion && saved.lastExpansions[game] === expansion) return;
    library.save({
      ...saved,
      game,
      expansion,
      lastExpansions: { ...saved.lastExpansions, [game]: expansion },
    });
  }
}
