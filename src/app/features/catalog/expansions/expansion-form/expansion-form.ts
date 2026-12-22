import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, applyEach, form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { ExpansionFields } from '@core/data/library/library-edit';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { CatalogEditor } from '../../shared/catalog-editor';
import { imageRules, nameRules, releaseRules } from '../../shared/catalog-edit.types';

type Entry = Required<ExpansionFields>;
type Editing = Omit<Entry, 'releases'> & {
  id: string;
  isOwn: boolean;
  releases: readonly Entry['releases'][number][];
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

  protected readonly model = linkedSignal<Entry>(() => {
    const expansion = this.expansion();
    return expansion
      ? {
          name: expansion.name,
          series: expansion.series,
          logo: expansion.logo,
          releases: expansion.releases.map((release) => ({ ...release })),
          gameId: expansion.gameId,
        }
      : { name: '', series: '', logo: '', releases: [], gameId: this.gameId() };
  });
  protected readonly isMovable = computed(() => this.expansion()?.isOwn === true);
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, (path) => {
    nameRules(path.name);
    imageRules(path.logo, () => this.expansion()?.logo ?? '');
    applyEach(path.releases, releaseRules);
  });

  protected addRelease() {
    this.model.update((entry) => ({
      ...entry,
      releases: [...entry.releases, { region: '', date: '' }],
    }));
  }

  protected removeRelease(index: number) {
    this.model.update((entry) => ({
      ...entry,
      releases: entry.releases.filter((_, position) => position !== index),
    }));
  }

  protected async save(event: Event) {
    const expansion = this.expansion();
    const entry = this.model();
    const fields = {
      ...entry,
      name: entry.name.trim(),
      series: entry.series.trim(),
      releases: entry.releases.map(({ region, date }) => ({ region: region.trim(), date })),
    };
    const { gameId, ...rest } = fields;
    const saved = await this.outcome.save(event, this.entry, this.closed, () =>
      expansion
        ? ({
            result: this._editor.editExpansion(expansion.id, expansion.isOwn ? fields : rest),
            id: expansion.id,
          } as const)
        : this._editor.createExpansion(this.gameId(), fields),
    );
    if (saved && (!expansion || gameId !== expansion.gameId))
      await this._router.navigate(['/juegos', gameId, saved.id]);
  }
}
