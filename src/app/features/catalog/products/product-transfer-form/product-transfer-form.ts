import {
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  untracked,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { optionGroups } from '@core/data/library/collection-view';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { ProductTransferEditor } from '../product-transfer-editor';
import {
  NEW_EXPANSION,
  PRODUCT_TRANSFER_FORM_SCHEMA,
  ProductTransferForm as ProductTransferValue,
  productTransferRules,
} from '../product-transfer.types';

type Product = ReturnType<CatalogStore['view']>['products'][number];
type Seen = NonNullable<ReturnType<ProductTransferEditor['snapshot']>>;

const toChoices = (
  entries: readonly { id: string; name: string }[],
  selected: string,
  gone: string,
) => ({
  ids: entries.map(({ id }) => id),
  labels: Object.fromEntries([[selected, gone], ...entries.map(({ id, name }) => [id, name])]),
});

@Component({
  selector: 'app-product-transfer-form',
  imports: [FormField, FormModal, FormActions, FormSection, SelectField, TextField, TranslatePipe],
  templateUrl: './product-transfer-form.html',
})
export class ProductTransferForm {
  readonly expansion = input.required<CatalogExpansion>();
  readonly product = input.required<Product>();
  readonly mode = input.required<'copy' | 'move'>();
  readonly notice = input.required<SaveOutcome>();
  readonly closed = output();

  private readonly _editor = inject(ProductTransferEditor);
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _destroyRef = inject(DestroyRef);
  private _isDone = false;

  protected readonly newExpansion = NEW_EXPANSION;
  protected readonly seen = computed(() => untracked(() => this._snapshot()));
  protected readonly model = linkedSignal<ProductTransferValue>(() =>
    untracked(() => ({ ...PRODUCT_TRANSFER_FORM_SCHEMA, gameId: this.expansion().gameId })),
  );
  protected readonly outcome = new SaveOutcome(null);
  protected readonly entry = form(this.model, productTransferRules);
  private readonly _destinations = computed(() => this._editor.destinations(this.expansion().id));
  private readonly _gone = computed(() =>
    translateKey(this._dictionary(), 'catalog.transfer.gone'),
  );
  protected readonly games = computed(() =>
    toChoices(this._destinations(), this.model().gameId, this._gone()),
  );
  protected readonly expansions = computed(() => {
    const { gameId, expansionId } = this.model();
    const game = this._destinations().find(({ id }) => id === gameId);
    const moved = this._destinations()
      .flatMap(({ expansions }) => expansions)
      .find(({ id }) => id === expansionId);
    const dictionary = this._dictionary();
    const other = translateKey(dictionary, 'catalog.game.otherExpansions');
    return {
      ...toChoices(
        [
          ...(game?.expansions ?? []),
          { id: NEW_EXPANSION, name: translateKey(dictionary, 'catalog.edit.expansion.new') },
        ],
        expansionId,
        moved?.name ?? this._gone(),
      ),
      groups: game ? optionGroups(game, other) : [],
    };
  });

  constructor() {
    this._destroyRef.onDestroy(() => {
      if (!this._isDone && JSON.stringify(this._snapshot()) !== JSON.stringify(this.seen()))
        this.notice().settle('blocked');
    });
  }

  protected clearExpansion() {
    this.model.update((entry) => ({ ...entry, expansionId: '' }));
  }

  protected close() {
    this._isDone = true;
    this.closed.emit();
  }

  protected async save(event: Event, seen: Seen) {
    await this.outcome.save(
      event,
      this.entry,
      this.closed,
      () => {
        const { gameId, expansionId, newName } = this.model();
        return this._editor.transfer({
          mode: this.mode(),
          source: this.expansion(),
          seen,
          gameId,
          target: expansionId === NEW_EXPANSION ? { newName } : { expansionId },
        });
      },
      (done) => {
        this._isDone = true;
        const destination = `${done.gameName} · ${done.expansionName}`;
        this.notice().settle('saved', {
          message: this.mode() === 'move' ? 'catalog.transfer.moved' : 'catalog.transfer.copied',
          params: { name: done.name, destination },
          link: ['/juegos', done.gameId, done.expansionId],
          linkLabel: 'catalog.transfer.go',
        });
      },
    );
  }

  private _snapshot() {
    return this._editor.snapshot(this.expansion(), this.product().id);
  }
}
