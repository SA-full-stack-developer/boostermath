import { Component, computed, inject } from '@angular/core';
import { ENTRY_COLORS } from '@core/data/lists/entry-color';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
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
  private readonly _dictionary = inject(LanguageService).dictionary;

  protected readonly colors = computed(() => {
    const dictionary = this._dictionary();
    return ENTRY_COLORS.map(({ value, key }) => ({ value, name: translateKey(dictionary, key) }));
  });
  protected readonly isCustom = computed(() =>
    ENTRY_COLORS.every(({ value }) => value !== this.value()),
  );
}
