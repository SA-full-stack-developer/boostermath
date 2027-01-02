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
} from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { Finding, findingKey } from '@core/data/finding/finding';
import { FindingTarget, priceTrend } from '@core/data/finding/finding-edit';
import {
  PriceSettings,
  PricedProduct,
  evaluateWrittenPrice,
  verdictOf,
} from '@core/domain/pricing/product-price';
import { LanguageService } from '@core/i18n/language.service';
import { safeLink } from '@core/utils/safe-url';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { DayPipe } from '@shared/pipes/day.pipe';
import { PercentPipe } from '@shared/pipes/percent.pipe';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { Icon } from '@shared/ui/icon/icon';
import { StatusTag } from '@shared/ui/status-tag/status-tag';
import { FindingForm } from '../finding-form/finding-form';

export interface FindingEntry {
  readonly index: number;
  readonly finding: Finding;
}

export type FindingAction =
  | { kind: 'delete'; target: FindingTarget }
  | { kind: 'available'; target: FindingTarget; isAvailable: boolean };

const dayOf = (at: number) => {
  const date = new Date(at);
  return at > 0 && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : '';
};

@Component({
  selector: 'app-finding-list',
  imports: [
    AmountPipe,
    DayPipe,
    FindingForm,
    FormModal,
    Icon,
    PercentPipe,
    StatusTag,
    TranslatePipe,
  ],
  templateUrl: './finding-list.html',
  styleUrl: './finding-list.scss',
})
export class FindingList {
  readonly expansion = input.required<CatalogExpansion>();
  readonly product = input.required<PricedProduct & { id: string; name: string }>();
  readonly settings = input.required<PriceSettings>();
  readonly findings = input.required<readonly FindingEntry[]>();
  readonly findingAction = output<FindingAction>();
  readonly startAdding = input(false);
  readonly closed = output();

  private readonly _document = inject(DOCUMENT);
  private readonly _modality = inject(InputModality);
  private readonly _injector = inject(EnvironmentInjector);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly interfaceLanguage = inject(LanguageService).language;
  protected readonly editing = linkedSignal<string | null>(() =>
    this.startAdding() ? 'new' : null,
  );
  protected readonly rows = computed(() => {
    const product = this.product();
    const settings = this.settings();
    const entries = this.findings();
    const seen = new Map<string, number>();
    return entries.map(({ index, finding }) => {
      const identity = findingKey(finding);
      const copy = seen.get(identity) ?? 0;
      seen.set(identity, copy + 1);
      const trend = priceTrend(finding);
      const result = evaluateWrittenPrice(product, settings, finding.price);
      return {
        key: `${identity}${copy}`,
        index,
        finding,
        id: `${product.id}:finding-${index}`,
        url: safeLink(finding.url),
        result,
        verdict: verdictOf(result),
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
    });
  });

  protected startEdit(editing: string) {
    this.editing.set(editing);
    afterNextRender(() => this._focusForm(), { injector: this._injector });
  }

  protected endEdit({ isSaved }: { isSaved: boolean }, edited?: number) {
    if (this.startAdding()) {
      this.closed.emit();
      return;
    }
    this.editing.set(null);
    afterNextRender(
      () => {
        const prefix = `${this.product().id}:finding-`;
        const row = edited ?? Math.max(...this.findings().map(({ index }) => index));
        this._modality.focus(
          this._document.getElementById(
            edited === undefined && !isSaved ? `${prefix}add` : `${prefix}${row}:edit`,
          ),
        );
      },
      { injector: this._injector },
    );
  }

  private _focusForm() {
    this._modality.focus(
      this._host.nativeElement.querySelector<HTMLElement>('app-finding-form input'),
    );
  }
}
