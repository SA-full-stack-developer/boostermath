import { Routes } from '@angular/router';
import { languageResolver } from '@core/i18n/language-resolver';

const loadHome = () => import('@features/home/home-page').then((module) => module.HomePage);
const loadNotFound = () =>
  import('@features/not-found/not-found-page').then((module) => module.NotFoundPage);

export const routes: Routes = [
  {
    path: '',
    resolve: { language: languageResolver },
    runGuardsAndResolvers: 'always',
    children: [
      { path: '', pathMatch: 'full', loadComponent: loadHome },
      {
        path: 'en',
        children: [
          { path: '', pathMatch: 'full', loadComponent: loadHome },
          { path: '**', loadComponent: loadNotFound },
        ],
      },
      { path: '**', loadComponent: loadNotFound },
    ],
  },
];
