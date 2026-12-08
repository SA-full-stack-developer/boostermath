import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { DictionaryLoader } from '@core/i18n/dictionary-loader';
import { LanguageService } from '@core/i18n/language.service';
import { StartupService } from '@core/startup/startup.service';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideClientHydration(),
    provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) }),
    provideAppInitializer(() => {
      inject(LanguageService);
      inject(StartupService).start();
    }),
  ],
};
