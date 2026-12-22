import { Page } from '@playwright/test';

export const put = (page: Page, key: string, data: object) =>
  page.addInitScript(
    ([name, value]) => localStorage.setItem(name as string, JSON.stringify({ v: 1, data: value })),
    [key, { mine: [], hidden: [], ...data }],
  );

export const COLORS = ['#0f766e', '#b91c1c', '#7c3aed', '#1d4ed8', '#a16207'];

export const NEWS = [
  { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
  { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
];
