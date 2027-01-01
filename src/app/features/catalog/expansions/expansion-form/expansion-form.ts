import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, applyEach, applyWhen, form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { CollectionFields as NewCollection } from '@core/data/library/collection-edit';
import { ExpansionFields } from '@core/data/library/library-edit';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { CatalogEditor } from '../../shared/catalog-editor';
import {
  collectionRules,
  imageRules,
  nameRules,
  releaseRules,
} from '../../shared/catalog-edit.types';
import { CollectionFields } from '../../collections/collection-fields/collection-fields';

type Entry = Required<ExpansionFields> & { newCollection: NewCollection };
type Release = Entry['releases'][number];
type Editing = Omit<Entry, 'releases' | 'collectionId' | 'newCollection'> & {
  id: string;
  releases: readonly Release[];
  collectionId?: string;
};

const NEW_COLLECTION = 'new:collection';

const REGION_KEYS: Partial<Record<string, string>> = {
  Europa: 'catalog.edit.expansion.regions.europe',
  Japón: 'catalog.edit.expansion.regions.japan',
  Corea: 'catalog.edit.expansion.regions.korea',
  'Taiwán/HK': 'catalog.edit.expansion.regions.taiwan',
};

const withEveryRegion = (releases: readonly Release[]) => {
  const slots = Object.keys(REGION_KEYS).map((region) => {
    const release = releases.find((candidate) => candidate.region === region);
    return { region, date: release?.date ?? '' };
  });
  const others = releases.filter(({ region }) => !(region in REGION_KEYS));
  return [...slots, ...others.map((release) => ({ ...release }))];
};

@Component({
  selector: 'app-expansion-form',
  imports: [
    CollectionFields,
    FormActions,
    FormField,
    FormModal,
    FormSection,
    ImageField,
    SelectField,
    TextField,
    TranslatePipe,
  ],
  templateUrl: './expansion-form.html',
  styleUrl: './expansion-form.scss',
})
export class ExpansionForm {
  readonly gameId = input.required<string>();
  readonly expansion = input<Editing | null>(null);
  readonly closed = output();

  private readonly _editor = inject(CatalogEditor);
  private readonly _router = inject(Router);
  protected readonly games = inject(CatalogStore).games;
  private readonly _dictionary = inject(LanguageService).dictionary;

  protected readonly model = linkedSignal<Entry>(() => {
    const expansion = this.expansion();
    return {
      name: expansion?.name ?? '',
      logo: expansion?.logo ?? '',
      releases: withEveryRegion(expansion?.releases ?? []),
      gameId: expansion?.gameId ?? this.gameId(),
      collectionId: expansion?.collectionId ?? '',
      newCollection: { name: '', logo: '' },
    };
  });
  private readonly _collections = computed(
    () => this.games().find(({ id }) => id === this.model().gameId)?.collections ?? [],
  );
  private readonly _taken = computed(() => this._collections().map(({ name }) => name));
  protected readonly collectionOptions = computed(() => [
    ...this._collections().map(({ id }) => id),
    NEW_COLLECTION,
  ]);
  protected readonly collectionLabels = computed(() => ({
    ...Object.fromEntries(this._collections().map(({ id, name }) => [id, name])),
    [NEW_COLLECTION]: translateKey(this._dictionary(), 'catalog.edit.collection.new'),
  }));
  protected readonly isNewCollection = computed(() => this.model().collectionId === NEW_COLLECTION);
  protected readonly regionLabels = computed(() => {
    const dictionary = this._dictionary();
    return Object.fromEntries(
      Object.entries(REGION_KEYS).map(([region, key = region]) => [
        region,
        translateKey(dictionary, key),
      ]),
    );
  });
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, (path) => {
    nameRules(path.name);
    imageRules(path.logo, () => this.expansion()?.logo ?? '');
    applyEach(path.releases, releaseRules);
    applyWhen(path.newCollection, this.isNewCollection, (collection) =>
      collectionRules(collection, this._taken, () => ''),
    );
  });

  protected changeGame() {
    const expansion = this.expansion();
    const isOriginal = this.entry.gameId().value() === expansion?.gameId;
    this.entry.collectionId().value.set(isOriginal ? (expansion.collectionId ?? '') : '');
  }

  protected async save(event: Event) {
    const expansion = this.expansion();
    const { collectionId, newCollection, ...entry } = this.model();
    const isNew = this.isNewCollection();
    const isSameChoice =
      entry.gameId === expansion?.gameId && collectionId === (expansion.collectionId ?? '');
    const fields = {
      ...entry,
      name: entry.name.trim(),
      releases: entry.releases.flatMap(({ region, date }) => (date ? [{ region, date }] : [])),
      ...(isNew || isSameChoice ? {} : { collectionId }),
    };
    const collection = isNew ? { ...newCollection, name: newCollection.name.trim() } : undefined;
    const saved = await this.outcome.save(event, this.entry, this.closed, () =>
      expansion
        ? ({
            result: this._editor.editExpansion(expansion.id, fields, collection),
            id: expansion.id,
          } as const)
        : this._editor.createExpansion(this.gameId(), fields, collection),
    );
    if (saved && (!expansion || fields.gameId !== expansion.gameId))
      await this._router.navigate(['/juegos', fields.gameId, saved.id]);
  }
}
