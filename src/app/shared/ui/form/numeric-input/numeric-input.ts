import { Directive, input } from '@angular/core';

const ALLOWED = { decimal: /^[\d.,\s]*$/, integer: /^[\d\s]*$/ };

export type NumericKind = keyof typeof ALLOWED;

@Directive({
  selector: 'input[appNumericInput]',
  host: {
    '[attr.inputmode]': 'inputMode()',
    '(beforeinput)': 'filter($event)',
  },
})
export class NumericInput {
  readonly appNumericInput = input<NumericKind>();

  protected inputMode() {
    const kind = this.appNumericInput();
    return kind === 'integer' ? 'numeric' : (kind ?? null);
  }

  protected filter(event: InputEvent) {
    const kind = this.appNumericInput();
    const written = event.data ?? event.dataTransfer?.getData('text/plain') ?? '';
    if (kind && !ALLOWED[kind].test(written)) event.preventDefault();
  }
}
