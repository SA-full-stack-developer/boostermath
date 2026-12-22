import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { GameFields } from '@core/data/library/library-edit';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { CatalogEditor } from '../../shared/catalog-editor';
import { GAME_FORM_SCHEMA, imageRules, nameRules } from '../../shared/catalog-edit.types';
import { IconPicker } from '../icon-picker/icon-picker';

@Component({
  selector: 'app-game-form',
  imports: [
    FormField,
    FormModal,
    FormSection,
    IconPicker,
    ImageField,
    TextField,
    TranslatePipe,
    FormActions,
  ],
  templateUrl: './game-form.html',
})
export class GameForm {
  readonly game = input<(GameFields & { id: string }) | null>(null);
  readonly closed = output();

  private readonly _editor = inject(CatalogEditor);
  private readonly _catalog = inject(CatalogStore);
  private readonly _router = inject(Router);

  protected readonly model = linkedSignal<GameFields>(() => {
    const game = this.game();
    return game ? { name: game.name, icon: game.icon, image: game.image } : { ...GAME_FORM_SCHEMA };
  });
  protected readonly outcome = new SaveOutcome();
  private readonly _taken = computed(() =>
    this._catalog
      .games()
      .filter(({ id }) => id !== this.game()?.id)
      .map(({ name }) => name),
  );
  protected readonly entry = form(this.model, (path) => {
    nameRules(path.name, this._taken);
    imageRules(path.image, () => this.game()?.image ?? '');
  });

  protected async save(event: Event) {
    const game = this.game();
    const saved = await this.outcome.save(event, this.entry, this.closed, () => {
      const fields = { ...this.model(), name: this.model().name.trim() };
      return game
        ? ({ result: this._editor.editGame(game.id, fields), id: game.id } as const)
        : this._editor.createGame(fields);
    });
    if (saved && !game) await this._router.navigate(['/juegos', saved.id]);
  }
}
