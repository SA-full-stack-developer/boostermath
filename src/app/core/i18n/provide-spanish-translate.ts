import { inject, provideEnvironmentInitializer } from '@angular/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { SPANISH } from './dictionaries';

export const provideSpanishTranslate = () => [
  provideTranslateService(),
  provideEnvironmentInitializer(() => {
    const translate = inject(TranslateService);
    translate.setTranslation('es', SPANISH);
    translate.use('es');
  }),
];
