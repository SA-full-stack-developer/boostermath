import { inject } from '@angular/core';
import { TranslateParser } from '@ngx-translate/core';
import { LanguageService } from './language.service';
import { translateKey } from './translate-key';

export const injectTranslate = () => {
  const dictionary = inject(LanguageService).dictionary;
  const parser = inject(TranslateParser);

  return (key: string, params: Record<string, unknown>) => {
    const text = translateKey(dictionary(), key);
    return parser.interpolate(text, params) ?? text;
  };
};
