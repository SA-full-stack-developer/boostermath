import { computed, inject } from '@angular/core';
import { Dictionary, DICTIONARIES } from './dictionaries';
import { LanguageService } from './language.service';

export const injectTexts = <Texts>(pick: (dictionary: Dictionary) => Texts) => {
  const language = inject(LanguageService).language;
  return computed(() => pick(DICTIONARIES[language()]));
};
