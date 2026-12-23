import { Component, computed, effect, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { gameGraph } from '@core/seo/structured-data';
import { TranslatePipe } from '@ngx-translate/core';
import { GameMark } from '@shared/ui/game-mark/game-mark';
import { Icon } from '@shared/ui/icon/icon';
import { injectKeptWhileNavigating } from '../../shared/kept-while-navigating';
import { GameDetail } from '../game-detail/game-detail';
import { PackDialog } from '../pack-dialog/pack-dialog';

@Component({
  selector: 'app-game-page',
  imports: [GameDetail, GameMark, Icon, PackDialog, RouterLink, TranslatePipe],
  templateUrl: './game-page.html',
  styleUrl: './game-page.scss',
})
export class GamePage {
  readonly game = input.required<string>();

  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _catalog = inject(CatalogStore);
  private readonly _seo = inject(SeoService);
  private readonly _router = inject(Router);

  private readonly _entry = injectKeptWhileNavigating(() => this._catalog.findGame(this.game()));
  protected readonly view = this._entry.value;
  protected readonly isLeaving = this._entry.isKept;

  private readonly _data = computed(() => {
    const { games, expansions } = this._catalog.source();
    const view = this.view();
    const game = games.find(({ id }) => id === view?.id);
    return (
      game &&
      gameGraph(
        game,
        (view?.expansions ?? []).flatMap(({ id }) =>
          expansions.filter((published) => published.id === id),
        ),
      )
    );
  });

  constructor() {
    effect(() => {
      const view = this.view();
      if (!view) return;
      this._seo.describeEntry(`/juegos/${view.id}/`, view.isOwn, {
        texts: this._dictionary().catalog.gameMeta,
        params: { game: view.name },
        data: this._data(),
      });
    });
  }

  protected async leave() {
    await this._router.navigate(['/']);
  }
}
