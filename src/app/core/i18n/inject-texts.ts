import { computed, inject } from '@angular/core';
import { Dictionary } from './dictionaries';
import { LanguageService } from './language.service';

export const injectTexts = <Texts>(pick: (dictionary: Dictionary) => Texts) => {
  const dictionary = inject(LanguageService).dictionary;
  return computed(() => pick(dictionary()));
};
