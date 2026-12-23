import { Component, computed, inject, input, output, signal } from '@angular/core';
import { computeExtras, extraValue } from '@core/domain/pricing/price-rule';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { PriorityChange, PriorityField } from '../priority-field/priority-field';
import { ProductRow } from '../../shared/product-rows';

export type ProductAction = 'edit' | 'restore' | 'remove' | 'photo' | 'notes' | 'copy' | 'move';

@Component({
  selector: 'app-product-back',
  imports: [AmountPipe, PriorityField, TranslatePipe],
  templateUrl: './product-back.html',
  styleUrl: './product-back.scss',
})
export class ProductBack {
  readonly product = input.required<ProductRow['product']>();
  readonly isOwn = input(false);
  readonly isEdited = input(false);
  readonly extrasChange = output<boolean>();
  readonly action = output<ProductAction>();
  readonly priorityChange = output<PriorityChange>();

  private readonly _dictionary = inject(LanguageService).dictionary;

  protected readonly isExtrasOpen = signal(false);
  protected readonly extras = computed(() => {
    const { extras, language } = this.product();
    return extras.map((extra) => ({
      description: extra.description,
      euros: extraValue(extra, language),
    }));
  });
  protected readonly extrasTotal = computed(() => {
    const { extras, language } = this.product();
    return computeExtras(extras, language, true);
  });
  protected readonly actions = computed(() => {
    const isOwn = this.isOwn();
    const dictionary = this._dictionary();
    return [
      {
        action: 'edit',
        label: translateKey(dictionary, 'catalog.edit.product.edit'),
        isShown: true,
      },
      {
        action: 'photo',
        label: translateKey(dictionary, 'catalog.edit.product.photo'),
        isShown: true,
      },
      {
        action: 'notes',
        label: translateKey(dictionary, 'catalog.edit.product.editNotes'),
        isShown: true,
      },
      { action: 'copy', label: translateKey(dictionary, 'catalog.transfer.copy'), isShown: true },
      { action: 'move', label: translateKey(dictionary, 'catalog.transfer.move'), isShown: isOwn },
      {
        action: 'restore',
        label: translateKey(dictionary, 'catalog.edit.product.restore'),
        isShown: this.isEdited(),
      },
      {
        action: 'remove',
        label: translateKey(dictionary, 'catalog.edit.product.delete'),
        isShown: isOwn,
      },
    ] as const;
  });

  protected toggleExtras(box: HTMLInputElement) {
    const wanted = box.checked;
    box.checked = this.product().hasExtras;
    this.extrasChange.emit(wanted);
  }
}
