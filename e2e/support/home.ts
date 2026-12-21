import { Page } from '@playwright/test';

export const gamePicker = (page: Page) =>
  page.getByRole('main').getByRole('group', { name: /^(Elige un juego|Choose a game)$/ });

export const chooseGame = (page: Page, name: string) =>
  gamePicker(page).getByRole('button', { name }).click();

export const openGamePage = (page: Page, name: string) =>
  page
    .getByRole('main')
    .getByRole('link', { name: `Ir a la página de ${name}` })
    .click();
