import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { DictionaryLoader } from '@core/i18n/dictionary-loader';
import { LanguageService } from '@core/i18n/language.service';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),
    provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) }),
    provideAppInitializer(() => {
      inject(LanguageService);
    }),
  ],
};
