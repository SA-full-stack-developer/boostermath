import { DictionaryLoader } from '@core/i18n/dictionary-loader';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';

export const provideTestTranslate = () =>
  provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) });
