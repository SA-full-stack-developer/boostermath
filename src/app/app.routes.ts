import { Routes } from '@angular/router';

const loadHome = () => import('@features/home/home-page').then((module) => module.HomePage);

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: loadHome },
  { path: 'en', pathMatch: 'full', loadComponent: loadHome },
];
