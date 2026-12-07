import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs';
import { Language, languageFromPath } from './language';

export const languageResolver: ResolveFn<Language> = (_route, state) => {
  const language = languageFromPath(state.url);
  return inject(TranslateService)
    .use(language)
    .pipe(map(() => language));
};
