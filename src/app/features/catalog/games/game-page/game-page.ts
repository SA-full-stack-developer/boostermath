import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { latestUpdate, ratesNoteIn } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { releaseDay } from '@core/data/library/library-view';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { gameGraph } from '@core/seo/structured-data';
import { TranslatePipe } from '@ngx-translate/core';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { SaveNotice, SaveResult } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { DayPipe } from '@shared/pipes/day.pipe';
import { Confirmation } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { GameMark } from '@shared/ui/game-mark/game-mark';
import { Icon } from '@shared/ui/icon/icon';
import { UpdatedDate } from '@shared/ui/updated-date/updated-date';
import { CatalogEditor } from '../../shared/catalog-editor';
import { ExpansionDialog } from '../../expansions/expansion-dialog/expansion-dialog';
import { BoosterPack } from '../booster-pack/booster-pack';
import { GameEmpty } from '../game-empty/game-empty';
import { GameForm } from '../game-form/game-form';
import { PackDialog } from '../pack-dialog/pack-dialog';
import { injectKeptWhileNavigating } from '../../shared/kept-while-navigating';
import { ProductCount } from '../../shared/product-count/product-count';

@Component({
  selector: 'app-game-page',
  imports: [
    LoadErrorDialog,
    ConfirmDialog,
    DayPipe,
    ExpansionDialog,
    BoosterPack,
    GameEmpty,
    GameForm,
    GameMark,
    Icon,
    PackDialog,
    ProductCount,
    RouterLink,
    TranslatePipe,
    SaveNotice,
    UpdatedDate,
  ],
  templateUrl: './game-page.html',
  styleUrl: './game-page.scss',
})
export class GamePage {
  readonly game = input.required<string>();

  protected readonly language = inject(LanguageService).language;
  private readonly _catalog = inject(CatalogStore);
  private readonly _library = inject(UserDataRepository).library.value;
  private readonly _seo = inject(SeoService);
  private readonly _router = inject(Router);
  protected readonly editor = inject(CatalogEditor);

  protected readonly dialog = signal<'edit' | 'remove' | 'expansion' | null>(null);
  protected readonly outcome = new SaveOutcome();

  private readonly _entry = injectKeptWhileNavigating(() => this._catalog.findGame(this.game()));
  protected readonly view = this._entry.value;
  protected readonly isLeaving = this._entry.isKept;
  protected readonly expansions = computed(() =>
    (this.view()?.expansions ?? []).map((expansion) => ({
      ...expansion,
      date: releaseDay(expansion),
      count: this._catalog.view(expansion).products.length,
      isLast: this._library().lastExpansions[this.game()] === expansion.id,
    })),
  );

  protected readonly about = computed(() => {
    const { games, expansions } = this._catalog.source();
    const game = games.find(({ id }) => id === this.view()?.id);
    const published = expansions.filter(({ gameId }) => gameId === game?.id);
    if (!game || !published.length) return null;
    const updated = latestUpdate(published.map(({ updated = '' }) => updated));
    const newest = published.find((expansion) => expansion.updated === updated);
    return {
      name: game.name,
      count: published.length,
      updated,
      ratesNote: ratesNoteIn(this.language(), newest),
    };
  });

  private readonly _data = computed(() => {
    const { games, expansions } = this._catalog.source();
    const game = games.find(({ id }) => id === this.view()?.id);
    return (
      game &&
      gameGraph(
        game,
        this.expansions().flatMap(({ id }) =>
          expansions.filter((published) => published.id === id),
        ),
      )
    );
  });

  protected readonly ownExpansions = computed(() =>
    this.editor.expansionsLostWith(this.game()).join(', '),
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
        data: this._data(),
      });
    });
  }

  protected async hide(id: string) {
    await this._finish(this.editor.hideGame(id), 'hidden');
  }

  protected async delete(id: string) {
    await this._finish(this.editor.deleteGame(id), 'deleted');
  }

  private async _finish(result: SaveResult, done: Confirmation) {
    this.dialog.set(null);
    if (this.outcome.settle(result, done)) await this._router.navigate(['/']);
  }
}
