import { Component, ElementRef, input, viewChild } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { Icon } from '@shared/ui/icon/icon';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { ExtraForm } from '../product-edit.types';

@Component({
  selector: 'app-extras-field',
  imports: [FormField, FormSection, Icon, TextField, TranslatePipe],
  templateUrl: './extras-field.html',
  styleUrl: './extras-field.scss',
})
export class ExtrasField {
  readonly field = input.required<FieldTree<ExtraForm[]>>();

  private readonly _addButton = viewChild.required<ElementRef<HTMLButtonElement>>('addButton');

  protected addExtra() {
    this._update((extras) => [...extras, { description: '', euros: '' }]);
  }

  protected removeExtra(index: number) {
    this._update((extras) => extras.filter((_, position) => position !== index));
    this._addButton().nativeElement.focus();
  }

  private _update(change: (extras: ExtraForm[]) => ExtraForm[]) {
    this.field()().value.update(change);
  }
}
