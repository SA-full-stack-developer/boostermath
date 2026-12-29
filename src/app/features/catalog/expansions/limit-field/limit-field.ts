import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { formatAmount, parsePrice } from '@core/domain/pricing/price-format';
import { keptText } from '@core/utils/kept-text';
import { TranslatePipe } from '@ngx-translate/core';
import { NumericInput } from '@shared/ui/form/numeric-input/numeric-input';

@Component({
  selector: 'app-limit-field',
  imports: [NumericInput, TranslatePipe],
  templateUrl: './limit-field.html',
  styleUrl: './limit-field.scss',
})
export class LimitField {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly floor = input(0);
  readonly ceiling = input(Infinity);
  readonly isReadOnly = input(false);
  readonly valueChange = output<number>();

  protected readonly text = linkedSignal({
    source: () => ({
      value: this.value(),
      floor: this.floor(),
      ceiling: this.ceiling(),
      isReadOnly: this.isReadOnly(),
    }),
    computation: ({ value }, previous?: { value: string }) =>
      keptText(previous?.value, value, parsePrice, formatAmount),
  });
  private readonly _error = computed(() => {
    const value = parsePrice(this.text());
    if (value === null) return 'format';
    return value < this.floor() || value > this.ceiling() ? 'order' : null;
  });
  protected readonly isLeft = signal(false);
  protected readonly error = computed(() => (this.isLeft() ? this._error() : null));

  protected write(text: string) {
    this.text.set(text);
    this.isLeft.set(false);
    const value = parsePrice(text);
    if (value !== null && this._error() === null) this.valueChange.emit(value);
  }
}
