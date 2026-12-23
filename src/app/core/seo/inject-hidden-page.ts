import { effect, inject } from '@angular/core';
import { SeoService } from './seo.service';

export const injectHiddenPage = (title: () => string) => {
  const seo = inject(SeoService);
  effect(() => seo.hide({ texts: { title: title() } }));
};
