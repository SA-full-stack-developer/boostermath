import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { form } from '@angular/forms/signals';
import { ViewGame } from '@core/data/catalog/catalog.store';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { CatalogEditor } from '../../shared/catalog-editor';
import { collectionRules } from '../../shared/catalog-edit.types';
import { CollectionFields } from '../collection-fields/collection-fields';

@Component({
  selector: 'app-collection-form',
  imports: [CollectionFields, FormActions],
  templateUrl: './collection-form.html',
})
export class CollectionForm {
  readonly game = input.required<ViewGame>();
  readonly collection = input<ViewGame['collections'][number] | null>(null);
  readonly done = output();

  private readonly _editor = inject(CatalogEditor);

  protected readonly model = linkedSignal(() => ({
    name: this.collection()?.name ?? '',
    logo: this.collection()?.logo ?? '',
  }));
  protected readonly outcome = new SaveOutcome();
  private readonly _taken = computed(() =>
    this.game()
      .collections.filter(({ id }) => id !== this.collection()?.id)
      .map(({ name }) => name),
  );
  protected readonly entry = form(this.model, (path) =>
    collectionRules(path, this._taken, () => this.collection()?.logo ?? ''),
  );

  protected async save(event: Event) {
    await this.outcome.save(event, this.entry, this.done, () => {
      const gameId = this.game().id;
      const collection = this.collection();
      const fields = { ...this.model(), name: this.model().name.trim() };
      return {
        result: collection
          ? this._editor.editCollection(gameId, collection.id, fields)
          : this._editor.createCollection(gameId, fields),
      };
    });
  }
}
