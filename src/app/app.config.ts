import { ViewportScroller } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideClientHydration, withHttpTransferCacheOptions } from '@angular/platform-browser';
import {
  Router,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { freshDataInterceptor } from '@core/data/catalog/fresh-data.interceptor';
import { LanguageService } from '@core/i18n/language.service';
import { provideSpanishTranslate } from '@core/i18n/provide-spanish-translate';
import { InstallService } from '@core/install/install.service';
import { MotionService } from '@core/motion/motion.service';
import { StartupService } from '@core/startup/startup.service';
import { ThemeService } from '@core/theme/theme.service';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([freshDataInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition }) => {
          const navigation = inject(Router).currentNavigation();
          if (
            navigation?.extras.onSameUrlNavigation === 'reload' ||
            navigation?.extractedUrl.fragment
          )
            transition.skipTransition();
        },
      }),
    ),
    provideClientHydration(withHttpTransferCacheOptions({ includeNonCacheableRequests: true })),
    provideSpanishTranslate(),
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() }),
    provideAppInitializer(() => {
      const language = inject(LanguageService);
      inject(ThemeService);
      inject(MotionService);
      inject(InputModality);
      inject(InstallService);
      inject(StartupService).start();
      inject(ViewportScroller).setOffset([0, 16]);
      return language.start();
    }),
  ],
};
