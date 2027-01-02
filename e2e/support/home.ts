import { Page } from '@playwright/test';

export const gamePicker = (page: Page) =>
  page.getByRole('main').getByRole('group', { name: /^(Elige un juego|Choose a game)$/ });

export const chooseGame = (page: Page, name: string) =>
  gamePicker(page).getByRole('button', { name }).click();

export const packList = (page: Page) =>
  page
    .getByRole('main')
    .getByRole('list')
    .filter({ has: page.getByRole('link') });

export const packLinks = (page: Page) => packList(page).getByRole('link');

export const packLink = (page: Page, name: string) =>
  packLinks(page).filter({ has: page.getByText(name, { exact: true }) });

export const chosenGame = (page: Page) => gamePicker(page).getByRole('button', { pressed: true });
