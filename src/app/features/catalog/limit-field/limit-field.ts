import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { formatAmount, parsePrice } from '@core/domain/pricing/price-format';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-limit-field',
  imports: [TranslatePipe],
  templateUrl: './limit-field.html',
  styleUrl: './limit-field.scss',
})
export class LimitField {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly isReadOnly = input(false);
  readonly valueChange = output<number>();

  protected readonly text = linkedSignal<{ value: number; isReadOnly: boolean }, string>({
    source: () => ({ value: this.value(), isReadOnly: this.isReadOnly() }),
    computation: ({ value }, previous) =>
      previous && parsePrice(previous.value) === value ? previous.value : formatAmount(value),
  });
  protected readonly isInvalid = computed(() => parsePrice(this.text()) === null);

  protected write(text: string) {
    this.text.set(text);
    const value = parsePrice(text);
    if (value !== null) this.valueChange.emit(value);
  }
}
