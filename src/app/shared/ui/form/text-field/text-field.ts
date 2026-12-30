import { Component, ElementRef, afterRenderEffect, input, viewChild } from '@angular/core';
import { Icon } from '../../icon/icon';
import { FieldError } from '../field-error/field-error';
import { FieldControl } from '../field-control/field-control';
import { NumericInput, NumericKind } from '../numeric-input/numeric-input';

@Component({
  selector: 'app-text-field',
  imports: [FieldError, Icon, NumericInput],
  templateUrl: './text-field.html',
  styleUrl: './text-field.scss',
})
export class TextField extends FieldControl {
  readonly type = input<'text' | 'search' | 'date' | 'url' | 'multiline'>('text');

  private readonly _input =
    viewChild.required<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('field');

  readonly numeric = input<NumericKind>();
  readonly isTile = input(false);
  readonly isTitle = input(false);

  constructor() {
    super();
    afterRenderEffect(() => {
      const field = this._input().nativeElement;
      const value = this.value();
      if (field.value !== value) field.value = value;
    });
  }

  focus() {
    this._input().nativeElement.focus();
  }
}
