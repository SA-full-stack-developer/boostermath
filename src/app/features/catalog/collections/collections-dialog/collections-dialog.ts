import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ViewGame } from '@core/data/catalog/catalog.store';
import { TranslatePipe } from '@ngx-translate/core';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { ConfirmContent } from '@shared/ui/dialog/confirm-content/confirm-content';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { SaveNotice } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { Icon } from '@shared/ui/icon/icon';
import { CatalogEditor } from '../../shared/catalog-editor';
import { CollectionForm } from '../collection-form/collection-form';

type Collection = ViewGame['collections'][number];

interface Step {
  action: 'edit' | 'remove';
  collection: Collection | null;
}

@Component({
  selector: 'app-collections-dialog',
  imports: [CollectionForm, ConfirmContent, FormModal, Icon, SaveNotice, TranslatePipe],
  templateUrl: './collections-dialog.html',
  styleUrl: './collections-dialog.scss',
})
export class CollectionsDialog {
  readonly game = input.required<ViewGame>();
  readonly closed = output();

  private readonly _editor = inject(CatalogEditor);
  private readonly _modality = inject(InputModality);
  private readonly _view = viewChild<ElementRef<HTMLElement>>('view');
  private readonly _add = viewChild.required<ElementRef<HTMLButtonElement>>('add');
  private _opener: HTMLButtonElement | null = null;

  protected readonly step = signal<Step | null>(null);
  protected readonly outcome = new SaveOutcome();
  protected readonly collections = computed(() =>
    this.game().collections.filter(({ isOwn }) => isOwn),
  );
  constructor() {
    afterRenderEffect(() => {
      const view = this._view()?.nativeElement;
      if (view) this._modality.focus(view.querySelector<HTMLElement>('input, button'));
      else if (this._opener)
        this._modality.focus(this._opener.isConnected ? this._opener : this._add().nativeElement);
    });
  }

  protected open(action: Step['action'], collection: Collection | null, opener: HTMLButtonElement) {
    this._opener = opener;
    this.outcome.result.set(null);
    this.step.set({ action, collection });
  }

  protected back(event: Event) {
    if (!this.step()) return;
    event.preventDefault();
    this.step.set(null);
  }

  protected remove(id: string) {
    const result = this._editor.deleteCollection(this.game().id, id);
    if (this.outcome.settle(result, 'deleted')) this.step.set(null);
  }
}
