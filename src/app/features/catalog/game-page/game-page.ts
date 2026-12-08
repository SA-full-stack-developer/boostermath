import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog.store';
import { releaseDay } from '@core/data/library-view';
import { UserDataRepository } from '@core/data/user-data.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { DayPipe } from '@shared/pipes/day.pipe';
import { Picture } from '@shared/ui/picture/picture';
import { ProductCount } from '../product-count/product-count';

@Component({
  selector: 'app-game-page',
  imports: [DayPipe, Picture, ProductCount, RouterLink, TranslatePipe],
  templateUrl: './game-page.html',
  styleUrl: './game-page.scss',
})
export class GamePage {
  readonly game = input.required<string>();

  protected readonly language = inject(LanguageService).language;
  private readonly _catalog = inject(CatalogStore);
  private readonly _library = inject(UserDataRepository).library.value;
  private readonly _seo = inject(SeoService);

  protected readonly view = computed(() => this._catalog.findGame(this.game()));
  protected readonly expansions = computed(() =>
    (this.view()?.expansions ?? []).map((expansion) => ({
      ...expansion,
      date: releaseDay(expansion),
      count: this._catalog.view(expansion).products.length,
      isLast: this._library().lastExpansions[this.game()] === expansion.id,
    })),
  );

  constructor() {
    effect(() => {
      const view = this.view();
      if (!view) return;
      const language = this.language();
      this._seo.describeEntry(`/juegos/${view.id}/`, view.isOwn, {
        texts: DICTIONARIES[language].catalog.gameMeta,
        params: { game: view.name },
        language,
      });
    });
  }
}
