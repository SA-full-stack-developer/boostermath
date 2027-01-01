import { Component, ElementRef, computed, input, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OptionGroup, toSections } from '../option-sections';
import { FieldError } from '../field-error/field-error';
import { FieldControl } from '../field-control/field-control';

@Component({
  selector: 'app-select-field',
  imports: [FieldError, NgTemplateOutlet],
  templateUrl: './select-field.html',
  styleUrl: './select-field.scss',
})
export class SelectField extends FieldControl {
  readonly options = input.required<readonly string[]>();
  readonly emptyLabel = input('');
  readonly isTile = input(false);
  readonly labels = input<Readonly<Record<string, string>>>({});
  readonly groups = input<readonly OptionGroup[]>([]);

  protected readonly sections = computed(() => {
    const options = this.options();
    const value = this.value();
    const choices = value && !options.includes(value) ? [...options, value] : options;
    return toSections(choices, this.groups());
  });

  private readonly _select = viewChild.required<ElementRef<HTMLSelectElement>>('field');

  focus() {
    this._select().nativeElement.focus();
  }
}
