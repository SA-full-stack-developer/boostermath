import { Component, ElementRef, computed, viewChild } from '@angular/core';
import { FieldControl } from '@shared/ui/form/field-control/field-control';
import { GAME_ICONS } from '../../shared/catalog-edit.types';

@Component({
  selector: 'app-icon-picker',
  templateUrl: './icon-picker.html',
  styleUrl: './icon-picker.scss',
})
export class IconPicker extends FieldControl {
  protected readonly icons = computed(() => {
    const current = this.value();
    return !current || GAME_ICONS.some((icon) => icon === current)
      ? GAME_ICONS
      : [current, ...GAME_ICONS];
  });
  protected readonly group = computed(() => this.name() || 'icon');

  private readonly _fieldset = viewChild.required<ElementRef<HTMLElement>>('fieldset');

  focus() {
    this._fieldset().nativeElement.querySelector<HTMLInputElement>('input:checked')?.focus();
  }
}
