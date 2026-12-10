import { inject } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslateParser } from '@ngx-translate/core';

export const packsKey = (count: number) => {
  if (count === 0) return 'catalog.product.packsNone';
  if (count === 1) return 'catalog.product.packsOne';
  return 'catalog.product.packsMany';
};

export const injectPacksLabel = () => {
  const language = inject(LanguageService).language;
  const parser = inject(TranslateParser);

  return (count: number) => {
    const text = translateKey(language(), packsKey(count));
    return parser.interpolate(text, { count }) ?? text;
  };
};
