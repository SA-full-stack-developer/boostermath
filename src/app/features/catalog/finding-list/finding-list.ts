import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Finding } from '@core/data/finding/finding';
import { FindingTarget, priceTrend } from '@core/data/finding/finding-edit';
import {
  PriceSettings,
  PricedProduct,
  evaluateWrittenPrice,
} from '@core/domain/pricing/product-price';
import { LanguageService } from '@core/i18n/language.service';
import { safeLink } from '@core/utils/safe-url';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { DayPipe } from '@shared/pipes/day.pipe';
import { PercentPipe } from '@shared/pipes/percent.pipe';
import { StatusTag } from '@shared/ui/status-tag/status-tag';

const VISIBLE_FINDINGS = 10;

export interface FindingEntry {
  readonly index: number;
  readonly finding: Finding;
}

export type FindingAction =
  | { kind: 'add' }
  | { kind: 'edit' | 'delete'; target: FindingTarget }
  | { kind: 'available'; target: FindingTarget; isAvailable: boolean };

const dayOf = (at: number) => {
  const date = new Date(at);
  return at > 0 && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : '';
};

@Component({
  selector: 'app-finding-list',
  imports: [AmountPipe, DayPipe, PercentPipe, StatusTag, TranslatePipe],
  templateUrl: './finding-list.html',
  styleUrl: './finding-list.scss',
})
export class FindingList {
  readonly product = input.required<PricedProduct & { id: string }>();
  readonly settings = input.required<PriceSettings>();
  readonly findings = input.required<readonly FindingEntry[]>();
  readonly findingAction = output<FindingAction>();

  protected readonly interfaceLanguage = inject(LanguageService).language;
  protected readonly isAll = signal(false);
  protected readonly isTruncated = computed(() => this.findings().length > VISIBLE_FINDINGS);
  protected readonly rows = computed(() => {
    const product = this.product();
    const settings = this.settings();
    const entries = this.findings();
    return (this.isAll() ? entries : entries.slice(0, VISIBLE_FINDINGS)).map(
      ({ index, finding }) => {
        const trend = priceTrend(finding);
        return {
          index,
          finding,
          id: `${product.id}:finding-${index}`,
          url: safeLink(finding.url),
          result: evaluateWrittenPrice(product, settings, finding.price),
          previous: trend?.previous ?? null,
          direction: !trend
            ? null
            : trend.isDown
              ? ('down' as const)
              : trend.previous < finding.price
                ? ('up' as const)
                : null,
          past: [...finding.history].reverse().map(({ price, at }) => ({ price, day: dayOf(at) })),
        };
      },
    );
  });
}
