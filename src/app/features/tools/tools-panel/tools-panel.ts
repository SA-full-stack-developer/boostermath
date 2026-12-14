import { Component, computed, inject, linkedSignal, output, signal } from '@angular/core';
import { FormField, form, readonly } from '@angular/forms/signals';
import { RATE_CURRENCIES, RateCurrency, parseRate } from '@core/data/rates/rates';
import { formatRate } from '@core/domain/pricing/price-format';
import { keptText } from '@core/utils/kept-text';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { Announcer } from '@shared/services/announcer/announcer';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FieldError } from '@shared/ui/form/field-error/field-error';
import { SaveNotice, SaveResult } from '@shared/ui/form/save-notice/save-notice';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { StatusTag } from '@shared/ui/status-tag/status-tag';
import { ToolsEditor } from '../tools-editor';
import { rateRules, toolsRules } from '../tools.types';

@Component({
  selector: 'app-tools-panel',
  imports: [
    AmountPipe,
    FieldError,
    FormField,
    FormModal,
    SaveNotice,
    SelectField,
    StatusTag,
    TextField,
    TranslatePipe,
  ],
  templateUrl: './tools-panel.html',
  styleUrl: './tools-panel.scss',
})
export class ToolsPanel {
  readonly closed = output();

  protected readonly editor = inject(ToolsEditor);
  private readonly _announcer = inject(Announcer);
  protected readonly currencies = RATE_CURRENCIES;
  protected readonly entry = form(this.editor.draft, toolsRules);
  protected readonly expansions = computed(() => {
    const options = this.editor.expansions();
    return {
      ids: options.map(({ id }) => id),
      labels: Object.fromEntries(options.map(({ id, label }) => [id, label])),
    };
  });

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

  protected writeRate(currency: RateCurrency, text: string) {
    const value = parseRate(text);
    if (value === null) return;
    const result =
      value === this.editor.rates()[currency] ? null : this.editor.saveRate(currency, value);
    this.saveResult.set(result);
    if (result === 'saved') this._announcer.announce('saved');
  }
}
