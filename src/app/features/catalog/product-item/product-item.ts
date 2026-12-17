import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Mark, isMarked } from '@core/data/product/marks';
import { computeExtras, extraValue } from '@core/domain/pricing/price-rule';
import {
  PriceSettings,
  evaluateProduct,
  priceLimits,
  pvpInEuros,
  scaleOf,
} from '@core/domain/pricing/product-price';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { DayPipe } from '@shared/pipes/day.pipe';
import { PercentPipe } from '@shared/pipes/percent.pipe';
import { Icon } from '@shared/ui/icon/icon';
import { Picture } from '@shared/ui/picture/picture';
import { StatusTag } from '@shared/ui/status-tag/status-tag';
import { FindingAction, FindingEntry, FindingList } from '../finding-list/finding-list';
import { injectPacksLabel } from '../packs-key';
import { PriorityChange, PriorityField } from '../priority-field/priority-field';

export type ProductAction = 'edit' | 'restore' | 'remove' | 'photo' | 'notes' | 'copy' | 'move';

const MARKS = [
  { mark: 'favorite', icon: 'heart', labelKey: 'catalog.marks.button.favorite' },
  { mark: 'wished', icon: 'bookmark', labelKey: 'catalog.marks.button.wished' },
  { mark: 'obtained', icon: 'package', labelKey: 'catalog.marks.button.obtained' },
] as const;

@Component({
  selector: 'app-product-item',
  imports: [
    AmountPipe,
    DayPipe,
    FindingList,
    Icon,
    PercentPipe,
    Picture,
    PriorityField,
    RouterLink,
    StatusTag,
    TranslatePipe,
  ],
  templateUrl: './product-item.html',
  styleUrl: './product-item.scss',
})
export class ProductItem {
  readonly product = input.required<ReturnType<CatalogStore['view']>['products'][number]>();
  readonly settings = input.required<PriceSettings>();
  readonly isEdited = input(false);
  readonly isOwn = input(false);
  readonly findings = input<readonly FindingEntry[]>([]);
  readonly origin = input<{
    gameId: string;
    gameName: string;
    expansionId: string;
    expansionName: string;
  } | null>(null);
  readonly headingLevel = input<2 | 3>(2);
  readonly extrasChange = output<boolean>();
  readonly action = output<ProductAction>();
  readonly findingAction = output<FindingAction>();
  readonly markChange = output<{ mark: Mark; isOn: boolean }>();
  readonly priorityChange = output<PriorityChange>();

  protected readonly interfaceLanguage = inject(LanguageService).language;
  protected readonly text = signal('');
  private readonly _packsText = injectPacksLabel();
  protected readonly packsLabel = computed(() => this._packsText(this.product().packs));
  protected readonly pvp = computed(() => pvpInEuros(this.product(), this.settings()));
  protected readonly limits = computed(() => priceLimits(this.product(), this.settings()));
  protected readonly result = computed(() =>
    evaluateProduct(this.product(), this.settings(), this.text()),
  );
  protected readonly scale = computed(() => {
    const result = this.result();
    return scaleOf(this.settings(), result.kind === 'per-pack' ? result.pricePerPack : null);
  });
  protected readonly marks = computed(() => {
    const product = this.product();
    const language = this.interfaceLanguage();
    return MARKS.map(({ mark, icon, labelKey }) => ({
      mark,
      icon,
      label: translateKey(language, labelKey),
      isOn: isMarked(product, mark),
    }));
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
