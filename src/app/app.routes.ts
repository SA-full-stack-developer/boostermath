import { Routes } from '@angular/router';
import { MARK_VIEWS } from '@core/data/product/marks';
import { catalogGuard } from '@core/guards/catalog.guard';
import { SITE_PAGES } from '@core/seo/site-pages';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('@features/catalog/games/home-page/home-page').then((module) => module.HomePage),
  },
  {
    path: 'juegos/:game',
    pathMatch: 'full',
    canMatch: [catalogGuard],
    loadComponent: () =>
      import('@features/catalog/games/game-page/game-page').then((module) => module.GamePage),
  },
  {
    path: 'juegos/:game/:expansion',
    pathMatch: 'full',
    canMatch: [catalogGuard],
    loadComponent: () =>
      import('@features/catalog/expansions/expansion-page/expansion-page').then(
        (module) => module.ExpansionPage,
      ),
  },
  ...MARK_VIEWS.map(({ path, kind }) => ({
    path,
    data: { kind },
    loadComponent: () =>
      import('@features/catalog/marks/marks-page/marks-page').then((module) => module.MarksPage),
  })),
  {
    path: 'calendar',
    loadComponent: () =>
      import('@features/calendar/calendar-page/calendar-page').then(
        (module) => module.CalendarPage,
      ),
  },
  {
    path: 'news',
    loadComponent: () =>
      import('@features/news/news-page/news-page').then((module) => module.NewsPage),
  },
  {
    path: 'data',
    loadComponent: () =>
      import('@features/data/data-page/data-page').then((module) => module.DataPage),
  },
  ...SITE_PAGES.map(({ key, path }) => ({
    path,
    data: { key },
    loadComponent: () =>
      key === 'calculator'
        ? import('@features/tools/calculator-page/calculator-page').then(
            (module) => module.CalculatorPage,
          )
        : import('@features/info/info-page/info-page').then((module) => module.InfoPage),
  })),
  {
    path: '**',
    loadComponent: () =>
      import('@features/not-found/not-found-page').then((module) => module.NotFoundPage),
  },
];
