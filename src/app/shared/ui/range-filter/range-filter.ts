import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { formatAmount, parsePrice } from '@core/domain/pricing/price-format';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { NumericInput } from '@shared/ui/form/numeric-input/numeric-input';

interface Range {
  readonly min?: number;
  readonly max?: number;
}

type Side = keyof Range;

@Component({
  selector: 'app-range-filter',
  imports: [NumericInput],
  templateUrl: './range-filter.html',
  styleUrl: './range-filter.scss',
})
export class RangeFilter {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly bounds = input.required<Required<Range>>();
  readonly value = input.required<Range>();
  readonly changed = output<Range>();

  private readonly _dictionary = inject(LanguageService).dictionary;

  protected readonly sides = computed(() => {
    const dictionary = this._dictionary();
    return [
      { side: 'min', text: translateKey(dictionary, 'common.range.from') },
      { side: 'max', text: translateKey(dictionary, 'common.range.to') },
    ] as const;
  });
  protected readonly format = formatAmount;
  protected readonly current = linkedSignal(() => ({ ...this.bounds(), ...this.value() }));

  protected percent(amount: number) {
    const { min, max } = this.bounds();
    return Math.min(100, Math.max(0, ((amount - min) / (max - min)) * 100));
  }

  protected slide(side: Side, input: HTMLInputElement) {
    const { min, max } = this.current();
    const amount =
      side === 'min' ? Math.min(Number(input.value), max) : Math.max(Number(input.value), min);
    input.value = String(amount);
    this.current.update((range) => ({ ...range, [side]: amount }));
  }

  protected write(side: Side, input: HTMLInputElement) {
    const written = input.value.trim();
    const amount = written === '' || written === '0' ? this.bounds()[side] : parsePrice(written);
    if (amount !== null) {
      const next = { ...this.current(), [side]: amount };
      this.current.set({ min: Math.min(next.min, next.max), max: Math.max(next.min, next.max) });
      this.commit();
    }
    input.value = this.format(this.current()[side]);
  }

  protected commit() {
    const { min, max } = this.current();
    const bounds = this.bounds();
    this.changed.emit({
      ...(min > bounds.min && { min }),
      ...(max < bounds.max && { max }),
    });
  }
}
