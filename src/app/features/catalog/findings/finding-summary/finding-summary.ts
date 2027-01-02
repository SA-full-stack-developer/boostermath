import { Component, computed, inject, input, output } from '@angular/core';
import {
  PriceSettings,
  PricedProduct,
  evaluateWrittenPrice,
  verdictOf,
} from '@core/domain/pricing/product-price';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { Icon } from '@shared/ui/icon/icon';
import { FindingEntry } from '../finding-list/finding-list';

const VISIBLE_LINES = 4;
const VERDICT_KEYS = {
  ok: 'common.verdict.ok',
  wa: 'common.verdict.wa',
  ko: 'common.verdict.ko',
} as const;

@Component({
  selector: 'app-finding-summary',
  imports: [AmountPipe, Icon, TranslatePipe],
  templateUrl: './finding-summary.html',
  styleUrl: './finding-summary.scss',
})
export class FindingSummary {
  readonly product = input.required<PricedProduct & { id: string; name: string }>();
  readonly settings = input.required<PriceSettings>();
  readonly findings = input.required<readonly FindingEntry[]>();
  readonly opened = output();

  private readonly _dictionary = inject(LanguageService).dictionary;

  protected readonly lines = computed(() => {
    const product = this.product();
    const settings = this.settings();
    const dictionary = this._dictionary();
    return [...this.findings()]
      .sort((a, b) => Number(b.finding.isAvailable) - Number(a.finding.isAvailable))
      .slice(0, VISIBLE_LINES)
      .map(({ index, finding }) => {
        const verdict = verdictOf(evaluateWrittenPrice(product, settings, finding.price));
        return {
          id: `${product.id}:summary-${index}`,
          shop: finding.shop,
          price: finding.price,
          isAvailable: finding.isAvailable,
          verdict,
          verdictText: verdict && translateKey(dictionary, VERDICT_KEYS[verdict]),
        };
      });
  });
  protected readonly describedBy = computed(
    () =>
      this.lines()
        .map(({ id }) => id)
        .join(' ') || null,
  );
  protected readonly rest = computed(() => Math.max(0, this.findings().length - VISIBLE_LINES));
}
