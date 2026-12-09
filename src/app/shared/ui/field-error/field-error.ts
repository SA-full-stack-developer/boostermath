import { Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';

@Component({
  selector: 'app-field-error',
  templateUrl: './field-error.html',
  styleUrl: './field-error.scss',
})
export class FieldError {
  readonly errorId = input.required<string | null>();
  readonly messages = input.required<readonly string[]>();

  private readonly _language = inject(LanguageService).language;

  protected readonly texts = computed(() =>
    this.messages().map((key) => translateKey(this._language(), key)),
  );
}
