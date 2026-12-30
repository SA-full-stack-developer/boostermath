import { Component, ElementRef, computed, input, viewChild } from '@angular/core';
import { FieldError } from '../field-error/field-error';
import { FieldControl } from '../field-control/field-control';

@Component({
  selector: 'app-select-field',
  imports: [FieldError],
  templateUrl: './select-field.html',
  styleUrl: './select-field.scss',
})
export class SelectField extends FieldControl {
  readonly options = input.required<readonly string[]>();
  readonly emptyLabel = input('');
  readonly isTile = input(false);
  readonly labels = input<Readonly<Record<string, string>>>({});

  protected readonly choices = computed(() => {
    const options = this.options();
    const value = this.value();
    return value && !options.includes(value) ? [...options, value] : options;
  });

  private readonly _select = viewChild.required<ElementRef<HTMLSelectElement>>('field');

  focus() {
    this._select().nativeElement.focus();
  }
}
