import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ViewGame } from '@core/data/catalog/catalog.store';
import { TranslatePipe } from '@ngx-translate/core';
import { Confirmation } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { SaveNotice, SaveResult } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { Icon } from '@shared/ui/icon/icon';
import { CollectionsDialog } from '../../collections/collections-dialog/collections-dialog';
import { ExpansionDialog } from '../../expansions/expansion-dialog/expansion-dialog';
import { CatalogEditor } from '../../shared/catalog-editor';
import { GameEmpty } from '../game-empty/game-empty';
import { GameForm } from '../game-form/game-form';
import { PackSections } from '../pack-sections/pack-sections';

@Component({
  selector: 'app-game-detail',
  imports: [
    CollectionsDialog,
    ConfirmDialog,
    ExpansionDialog,
    GameEmpty,
    GameForm,
    Icon,
    LoadErrorDialog,
    PackSections,
    SaveNotice,
    TranslatePipe,
  ],
  templateUrl: './game-detail.html',
  styleUrl: './game-detail.scss',
})
export class GameDetail {
  readonly game = input.required<ViewGame>();
  readonly removed = output();

  protected readonly editor = inject(CatalogEditor);

  protected readonly dialog = signal<'edit' | 'collections' | 'remove' | 'expansion' | null>(null);
  protected readonly outcome = new SaveOutcome();

  protected readonly ownExpansions = computed(() =>
    this.editor.expansionsLostWith(this.game().id).join(', '),
  );

  protected readonly ownCollections = computed(() =>
    this.game()
      .collections.filter(({ isOwn }) => isOwn)
      .map(({ name }) => name)
      .join(', '),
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
