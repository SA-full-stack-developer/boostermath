import { Component, computed, inject, input, output, signal } from '@angular/core';
import { latestUpdate, ratesNoteIn } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { releaseDay } from '@core/data/library/library-view';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { LanguageService } from '@core/i18n/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { DayPipe } from '@shared/pipes/day.pipe';
import { Confirmation } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { SaveNotice, SaveResult } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { Icon } from '@shared/ui/icon/icon';
import { UpdatedDate } from '@shared/ui/updated-date/updated-date';
import { ExpansionDialog } from '../../expansions/expansion-dialog/expansion-dialog';
import { CatalogEditor } from '../../shared/catalog-editor';
import { ProductCount } from '../../shared/product-count/product-count';
import { BoosterPack } from '../booster-pack/booster-pack';
import { GameEmpty } from '../game-empty/game-empty';
import { GameForm } from '../game-form/game-form';

@Component({
  selector: 'app-game-detail',
  imports: [
    BoosterPack,
    ConfirmDialog,
    DayPipe,
    ExpansionDialog,
    GameEmpty,
    GameForm,
    Icon,
    LoadErrorDialog,
    ProductCount,
    SaveNotice,
    TranslatePipe,
    UpdatedDate,
  ],
  templateUrl: './game-detail.html',
  styleUrl: './game-detail.scss',
  host: { '[class.game-detail--embedded]': 'isEmbedded()' },
})
export class GameDetail {
  readonly game = input.required<NonNullable<ReturnType<CatalogStore['findGame']>>>();
  readonly isEmbedded = input(false);
  readonly removed = output();

  protected readonly language = inject(LanguageService).language;
  private readonly _catalog = inject(CatalogStore);
  private readonly _library = inject(UserDataRepository).library.value;
  protected readonly editor = inject(CatalogEditor);

  protected readonly dialog = signal<'edit' | 'remove' | 'expansion' | null>(null);
  protected readonly outcome = new SaveOutcome();

  protected readonly expansions = computed(() =>
    this.game().expansions.map((expansion) => ({
      ...expansion,
      date: releaseDay(expansion),
      count: this._catalog.view(expansion).products.length,
      isLast: this._library().lastExpansions[this.game().id] === expansion.id,
    })),
  );

  protected readonly about = computed(() => {
    const { games, expansions } = this._catalog.source();
    const game = games.find(({ id }) => id === this.game().id);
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

  protected readonly ownExpansions = computed(() =>
    this.editor.expansionsLostWith(this.game().id).join(', '),
  );

  protected hide(id: string) {
    this._finish(this.editor.hideGame(id), 'hidden');
  }

  protected delete(id: string) {
    this._finish(this.editor.deleteGame(id), 'deleted');
  }

  private _finish(result: SaveResult, done: Confirmation) {
    this.dialog.set(null);
    if (this.outcome.settle(result, done)) this.removed.emit();
  }
}
