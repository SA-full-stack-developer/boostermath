import { Routes } from '@angular/router';
import { catalogGuard } from '@core/guards/catalog.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('@features/catalog/home-page/home-page').then((module) => module.HomePage),
  },
  {
    path: 'juegos/:game',
    pathMatch: 'full',
    canMatch: [catalogGuard],
    loadComponent: () =>
      import('@features/catalog/game-page/game-page').then((module) => module.GamePage),
  },
  {
    path: 'juegos/:game/:expansion',
    pathMatch: 'full',
    canMatch: [catalogGuard],
    loadComponent: () =>
      import('@features/catalog/expansion-page/expansion-page').then(
        (module) => module.ExpansionPage,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('@features/not-found/not-found-page').then((module) => module.NotFoundPage),
  },
];
