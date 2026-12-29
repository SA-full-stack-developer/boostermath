import { Component, computed } from '@angular/core';
import { ENTRY_COLORS } from '@core/data/lists/entry-color';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';
import { FieldControl } from '../field-control/field-control';

@Component({
  selector: 'app-color-field',
  imports: [Icon, TranslatePipe],
  templateUrl: './color-field.html',
  styleUrl: './color-field.scss',
})
export class ColorField extends FieldControl {
  protected readonly colors = ENTRY_COLORS;
  protected readonly isCustom = computed(() =>
    ENTRY_COLORS.every(({ value }) => value !== this.value()),
  );
}
