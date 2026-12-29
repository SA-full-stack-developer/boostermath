import { Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { requiredError } from '@core/validators/required';

const SILENT_ERRORS: readonly string[] = [
  requiredError().message,
  'catalog.edit.product.invalidPacks',
  'catalog.edit.product.invalidEuros',
];

@Component({
  selector: 'app-field-error',
  templateUrl: './field-error.html',
  styleUrl: './field-error.scss',
})
export class FieldError {
  readonly errorId = input.required<string | null>();
  readonly messages = input.required<readonly string[]>();

  private readonly _dictionary = inject(LanguageService).dictionary;

  protected readonly errors = computed(() =>
    this.messages().map((key) => ({
      text: translateKey(this._dictionary(), key),
      isHidden: SILENT_ERRORS.includes(key),
    })),
  );
}
