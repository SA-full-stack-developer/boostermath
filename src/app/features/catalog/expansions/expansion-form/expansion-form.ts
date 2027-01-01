import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, applyEach, form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { ExpansionFields } from '@core/data/library/library-edit';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { CatalogEditor } from '../../shared/catalog-editor';
import { imageRules, nameRules, releaseRules } from '../../shared/catalog-edit.types';

type Entry = Required<Omit<ExpansionFields, 'collectionId'>>;
type Release = Entry['releases'][number];
type Editing = Omit<Entry, 'releases'> & { id: string; releases: readonly Release[] };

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
  imports: [FormField, FormModal, FormSection, ImageField, TextField, TranslatePipe, FormActions],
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
    return expansion
      ? {
          name: expansion.name,
          series: expansion.series,
          logo: expansion.logo,
          releases: withEveryRegion(expansion.releases),
          gameId: expansion.gameId,
        }
      : {
          name: '',
          series: '',
          logo: '',
          releases: withEveryRegion([]),
          gameId: this.gameId(),
        };
  });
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
  });

  protected async save(event: Event) {
    const expansion = this.expansion();
    const entry = this.model();
    const fields = {
      ...entry,
      name: entry.name.trim(),
      series: entry.series.trim(),
      releases: entry.releases.flatMap(({ region, date }) => (date ? [{ region, date }] : [])),
    };
    const saved = await this.outcome.save(event, this.entry, this.closed, () =>
      expansion
        ? ({
            result: this._editor.editExpansion(expansion.id, fields),
            id: expansion.id,
          } as const)
        : this._editor.createExpansion(this.gameId(), fields),
    );
    if (saved && (!expansion || fields.gameId !== expansion.gameId))
      await this._router.navigate(['/juegos', fields.gameId, saved.id]);
  }
}
