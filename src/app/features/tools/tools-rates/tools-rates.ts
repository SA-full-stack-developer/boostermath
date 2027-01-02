import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormField, form, readonly } from '@angular/forms/signals';
import { RATE_CURRENCIES, RateCurrency, parseRate } from '@core/data/rates/rates';
import { formatRate } from '@core/domain/pricing/price-format';
import { keptText } from '@core/utils/kept-text';
import { TranslatePipe } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { FieldError } from '@shared/ui/form/field-error/field-error';
import { SaveNotice, SaveResult } from '@shared/ui/form/save-notice/save-notice';
import { ToolsEditor } from '../tools-editor';
import { rateRules } from '../tools.types';
import { NumericInput } from '@shared/ui/form/numeric-input/numeric-input';
import { writtenBeforeStart } from '@shared/ui/form/written-before-start';

@Component({
  selector: 'app-tools-rates',
  imports: [FieldError, FormField, NumericInput, SaveNotice, TranslatePipe],
  templateUrl: './tools-rates.html',
  styleUrl: './tools-rates.scss',
})
export class ToolsRates {
  protected readonly editor = inject(ToolsEditor);
  private readonly _announcer = inject(Announcer);

  private readonly _rateTexts = linkedSignal<
    Record<RateCurrency, number>,
    Record<RateCurrency, string>
  >({
    source: this.editor.rates,
    computation: (rates, previous) => {
      const text = (currency: RateCurrency) =>
        keptText(previous?.value[currency], rates[currency], parseRate, formatRate);
      return {
        CNY: text('CNY'),
        JPY: text('JPY'),
        KRW: text('KRW'),
        TWD: text('TWD'),
        HKD: text('HKD'),
      };
    },
  });
  private readonly _rateForm = form(this._rateTexts, (path) => {
    for (const currency of RATE_CURRENCIES) {
      rateRules(path[currency]);
      readonly(path[currency], () => !this.editor.canEditRates());
    }
  });
  protected readonly rateFields = computed(() =>
    RATE_CURRENCIES.map((currency) => {
      const field = this._rateForm[currency];
      const { touched, errors } = field();
      return {
        currency,
        field,
        messages: touched() ? errors().map(({ message }) => message ?? '') : [],
      };
    }),
  );
  protected readonly saveResult = signal<SaveResult | null>(null);

  constructor() {
    const published =
      inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.querySelectorAll('input');
    const written = Array.from(published, writtenBeforeStart);
    afterNextRender(() => {
      RATE_CURRENCIES.forEach((currency, index) => {
        const text = written[index];
        if (typeof text !== 'string') return;
        this._rateForm[currency]().value.set(text);
        this.writeRate(currency, text);
      });
    });
  }

  protected writeRate(currency: RateCurrency, text: string) {
    const value = parseRate(text);
    if (value === null) return;
    const result =
      value === this.editor.rates()[currency] ? null : this.editor.saveRate(currency, value);
    this.saveResult.set(result);
    if (result === 'saved') this._announcer.announce('saved');
  }
}
