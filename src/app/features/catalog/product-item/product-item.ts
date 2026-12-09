import { Component, computed, inject, input, output, signal } from '@angular/core';
import { CatalogStore } from '@core/data/catalog.store';
import { computeExtras, extraValue } from '@core/domain/pricing/price-rule';
import {
  PriceSettings,
  evaluateProduct,
  priceLimits,
  pvpInEuros,
  scaleOf,
} from '@core/domain/pricing/product-price';
import { LanguageService } from '@core/i18n/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { DayPipe } from '@shared/pipes/day.pipe';
import { PercentPipe } from '@shared/pipes/percent.pipe';
import { Picture } from '@shared/ui/picture/picture';
import { FindingAction, FindingEntry, FindingList } from '../finding-list/finding-list';

export type ProductAction = 'edit' | 'restore' | 'remove' | 'photo' | 'notes';

@Component({
  selector: 'app-product-item',
  imports: [AmountPipe, DayPipe, FindingList, PercentPipe, Picture, TranslatePipe],
  templateUrl: './product-item.html',
  styleUrl: './product-item.scss',
})
export class ProductItem {
  readonly product = input.required<ReturnType<CatalogStore['view']>['products'][number]>();
  readonly settings = input.required<PriceSettings>();
  readonly isEdited = input(false);
  readonly isOwn = input(false);
  readonly findings = input<readonly FindingEntry[]>([]);
  readonly extrasChange = output<boolean>();
  readonly action = output<ProductAction>();
  readonly findingAction = output<FindingAction>();

  protected readonly interfaceLanguage = inject(LanguageService).language;
  protected readonly text = signal('');
  protected readonly pvp = computed(() => pvpInEuros(this.product(), this.settings()));
  protected readonly limits = computed(() => priceLimits(this.product(), this.settings()));
  protected readonly result = computed(() =>
    evaluateProduct(this.product(), this.settings(), this.text()),
  );
  protected readonly scale = computed(() => {
    const result = this.result();
    return scaleOf(this.settings(), result.kind === 'per-pack' ? result.pricePerPack : null);
  });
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

  protected toggleExtras(box: HTMLInputElement) {
    const wanted = box.checked;
    box.checked = this.product().hasExtras;
    this.extrasChange.emit(wanted);
  }
}
