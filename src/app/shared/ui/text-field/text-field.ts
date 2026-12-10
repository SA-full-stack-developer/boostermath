import { Component, ElementRef, input, viewChild } from '@angular/core';
import { FieldError } from '../field-error/field-error';
import { FieldControl } from '../field-control';

@Component({
  selector: 'app-text-field',
  imports: [FieldError],
  templateUrl: './text-field.html',
  styleUrl: './text-field.scss',
})
export class TextField extends FieldControl {
  readonly type = input<'text' | 'search' | 'date' | 'url' | 'color' | 'multiline'>('text');

  private readonly _input =
    viewChild.required<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('field');

  focus() {
    this._input().nativeElement.focus();
  }
}
