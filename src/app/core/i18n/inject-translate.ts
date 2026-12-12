import { inject } from '@angular/core';
import { TranslateParser } from '@ngx-translate/core';
import { LanguageService } from './language.service';
import { translateKey } from './translate-key';

export const injectTranslate = () => {
  const language = inject(LanguageService).language;
  const parser = inject(TranslateParser);

  return (key: string, params: Record<string, unknown>) => {
    const text = translateKey(language(), key);
    return parser.interpolate(text, params) ?? text;
  };
};
