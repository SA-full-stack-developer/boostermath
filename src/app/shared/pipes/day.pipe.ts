import { Pipe, PipeTransform } from '@angular/core';
import { Language } from '@core/i18n/language';
import { isDay } from '@core/utils/day';

const LOCALES = { es: 'es-ES', en: 'en-GB' };

@Pipe({ name: 'appDay' })
export class DayPipe implements PipeTransform {
  transform(text: string, language: Language) {
    return isDay(text)
      ? new Date(text).toLocaleDateString(LOCALES[language], {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : '';
  }
}
