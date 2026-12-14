import { Pipe, PipeTransform } from '@angular/core';
import { LOCALES, Language } from '@core/i18n/language';

const OPTIONS = { maximumFractionDigits: 0, signDisplay: 'exceptZero' } as const;

const FORMATTERS = {
  es: new Intl.NumberFormat(LOCALES.es, OPTIONS),
  en: new Intl.NumberFormat(LOCALES.en, OPTIONS),
};

@Pipe({ name: 'appPercent' })
export class PercentPipe implements PipeTransform {
  transform(percent: number, language: Language) {
    return FORMATTERS[language].format(percent);
  }
}
