import { DOCUMENT } from '@angular/common';
import {
  Component,
  ElementRef,
  EnvironmentInjector,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { FindingTarget } from '@core/data/finding/finding-edit';
import { Mark } from '@core/data/product/marks';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { PriceSettings } from '@core/domain/pricing/product-price';
import { TranslatePipe } from '@ngx-translate/core';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { Announcer } from '@shared/services/announcer/announcer';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { FindingEditor } from '../../findings/finding-editor';
import { FindingAction, FindingList } from '../../findings/finding-list/finding-list';
import { PriorityChange } from '../priority-field/priority-field';
import { ProductEditForm } from '../product-edit-form/product-edit-form';
import { ProductEditor } from '../product-editor';
import { ProductAction } from '../product-back/product-back';
import { ProductItem } from '../product-item/product-item';
import { ProductNotes } from '../product-notes/product-notes';
import { ProductPhoto } from '../product-photo/product-photo';
import { ProductRow } from '../../shared/product-rows';
import { ProductTransferForm } from '../product-transfer-form/product-transfer-form';

@Component({
  selector: 'app-product-panel',
  imports: [
    LoadErrorDialog,
    AmountPipe,
    ConfirmDialog,
    FindingList,
    ProductEditForm,
    ProductItem,
    ProductNotes,
    ProductPhoto,
    ProductTransferForm,
    TranslatePipe,
  ],
  templateUrl: './product-panel.html',
  styleUrl: './product-panel.scss',
  host: { '[attr.data-product-id]': 'row().product.id' },
})
export class ProductPanel {
  readonly expansion = input.required<CatalogExpansion>();
  readonly row = input.required<ProductRow>();
  readonly settings = input.required<PriceSettings>();
  readonly outcome = input.required<SaveOutcome>();
  readonly origin = input<{ gameName: string } | null>(null);
  readonly headingLevel = input<2 | 3>(2);
  readonly addFinding = input(false);
  readonly obtainedNotices = input<{ on?: string; off: string } | null>(null);
  readonly findingsClosed = output();

  private readonly _userData = inject(UserDataRepository);
  private readonly _productEditor = inject(ProductEditor);
  private readonly _findingEditor = inject(FindingEditor);
  private readonly _announcer = inject(Announcer);
  private readonly _document = inject(DOCUMENT);
  private readonly _modality = inject(InputModality);
  private readonly _injector = inject(EnvironmentInjector);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly dialog = signal<ProductAction | null>(null);
  protected readonly transferMode = computed(() => {
    const dialog = this.dialog();
    return dialog === 'copy' || dialog === 'move' ? dialog : null;
  });
  protected readonly isFindingsOpen = linkedSignal(() => this.addFinding());
  protected readonly isAddingFirst = signal(false);
  protected readonly findingDialog = signal<FindingTarget | null>(null);
  readonly hasModal = computed(() => this.dialog() !== null || this.isFindingsOpen());
  protected readonly source = computed(() => {
    const origin = this.origin();
    const { gameId, id, name } = this.expansion();
    return origin && { ...origin, gameId, expansionId: id, expansionName: name };
  });

  protected saveExtras(hasExtras: boolean) {
    const data = this._userData.expansion(this.expansion().id);
    const { products } = data.value();
    const { id } = this.row().product;
    const result = data.save({
      ...data.value(),
      products: { ...products, [id]: { ...products[id], hasExtras } },
    });
    this.outcome().settle(result === 'invalid' ? 'failed' : result);
  }

  protected changeMark({ mark, isOn }: { mark: Mark; isOn: boolean }) {
    const { id } = this.row().product;
    const result = this._productEditor.setMark(this.expansion(), id, mark, isOn);
    if (!this.outcome().settle(result)) return;
    if (mark === 'obtained') this._notifyMove(isOn);
    this._afterRender(() => this._modality.focus(this._document.getElementById(`${id}:${mark}`)));
  }

  protected changePriority({ value, keepFocus }: PriorityChange) {
    const position = this._position();
    const result = this._productEditor.setPriority(this.expansion(), this.row().product.id, value);
    if (this.outcome().settle(result))
      this._afterRender(() => {
        if (this._position() !== position) this._modality.focus(keepFocus);
      });
  }

  protected restoreProduct() {
    this.dialog.set(null);
    this.outcome().settle(
      this._productEditor.restoreProduct(this.expansion(), this.row().product.id),
      'restored',
    );
  }

  protected removeProduct() {
    this.dialog.set(null);
    this.outcome().settle(
      this._productEditor.deleteProduct(this.expansion(), this.row().product.id),
      'deleted',
    );
  }

  protected openFindings() {
    this.isAddingFirst.set(!this.row().findings.length);
    this.isFindingsOpen.set(true);
  }

  protected closeFindings() {
    this.isFindingsOpen.set(false);
    this.findingsClosed.emit();
  }

  protected changeFinding(action: FindingAction) {
    if (action.kind === 'delete') {
      this.findingDialog.set(action.target);
      return;
    }
    const id = `${this.row().product.id}:finding-${action.target.index}:available`;
    const result = this._findingEditor.setAvailable(
      this.expansion(),
      action.target,
      action.isAvailable,
    );
    if (this.outcome().settle(result))
      this._afterRender(() => this._modality.focus(this._document.getElementById(id)));
  }

  protected removeFinding(target: FindingTarget) {
    this.findingDialog.set(null);
    this.outcome().settle(this._findingEditor.remove(this.expansion(), target), 'deleted');
  }

  private _afterRender(task: () => void) {
    afterNextRender(task, { injector: this._injector });
  }

  private _notifyMove(isObtained: boolean) {
    const key = this.obtainedNotices()?.[isObtained ? 'on' : 'off'];
    if (key) this._announcer.notify(key, this.row().product.name);
  }

  private _position() {
    const panels = this._document.querySelectorAll('app-product-panel');
    return Array.from(panels).indexOf(this._host.nativeElement);
  }
}
