import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { GameFields } from '@core/data/library/library-edit';
import { TranslatePipe } from '@ngx-translate/core';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { FormModal } from '@shared/ui/form-modal/form-modal';
import { ImageField } from '@shared/ui/image-field/image-field';
import { TextField } from '@shared/ui/text-field/text-field';
import { CatalogEditor } from '../catalog-editor';
import { GAME_FORM_SCHEMA, imageRules, nameRules } from '../catalog-edit.types';
import { IconPicker } from '../icon-picker/icon-picker';

@Component({
  selector: 'app-game-form',
  imports: [FormField, FormModal, IconPicker, ImageField, TextField, TranslatePipe, SaveNotice],
  templateUrl: './game-form.html',
  styleUrl: './game-form.scss',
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
    event.preventDefault();
    await submit(this.entry, async () => {
      const fields = { ...this.model(), name: this.model().name.trim() };
      const game = this.game();
      const { result, id } = game
        ? ({ result: this._editor.editGame(game.id, fields), id: game.id } as const)
        : this._editor.createGame(fields);
      if (!this.outcome.settle(result)) return;
      this.closed.emit();
      if (!game) await this._router.navigate(['/juegos', id]);
    });
  }
}
