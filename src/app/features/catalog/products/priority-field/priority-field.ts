import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { readPriority } from '@core/data/product/marks';
import { FieldError } from '@shared/ui/form/field-error/field-error';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { NumericInput } from '@shared/ui/form/numeric-input/numeric-input';

export interface PriorityChange {
  value: number | null;
  keepFocus: HTMLElement | null;
}

@Component({
  selector: 'app-priority-field',
  imports: [FieldError, NumericInput],
  templateUrl: './priority-field.html',
  host: {
    '(document:pointerdown)': 'press()',
    '(document:pointerup)': 'release()',
    '(document:pointercancel)': 'release()',
  },
})
export class PriorityField {
  readonly productId = input.required<string>();
  readonly value = input.required<number | null>();
  readonly label = input.required<string>();
  readonly valueChange = output<PriorityChange>();

  protected readonly isInvalid = linkedSignal({ source: this.value, computation: () => false });
  private readonly _modality = inject(InputModality);
  private _isPressed = false;
  private _pending: (() => void) | null = null;

  protected leave(field: HTMLInputElement, next: EventTarget | null) {
    const target = next instanceof HTMLElement ? next : null;
    const keepFocus = this._modality.isByPointer ? target : field;
    if (this._isPressed) this._pending = () => this.commit(field, keepFocus);
    else this.commit(field, keepFocus);
  }

  protected press() {
    this._isPressed = true;
  }

  protected release() {
    this._isPressed = false;
    this._pending?.();
    this._pending = null;
  }

  protected commit(field: HTMLInputElement, keepFocus: HTMLElement | null) {
    const read = readPriority(field.value);
    this.isInvalid.set(read === 'invalid');
    if (read === 'invalid') return;
    field.value = `${this.value() ?? ''}`;
    if (read.value !== this.value()) this.valueChange.emit({ value: read.value, keepFocus });
  }
}
