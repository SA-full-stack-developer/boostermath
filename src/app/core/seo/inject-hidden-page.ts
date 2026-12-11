import { effect, inject } from '@angular/core';
import { LanguageService } from '../i18n/language.service';
import { SeoService } from './seo.service';

export const injectHiddenPage = (title: () => string) => {
  const seo = inject(SeoService);
  const language = inject(LanguageService).language;
  effect(() => seo.hide({ texts: { title: title() }, language: language() }));
};
