import { Page, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { open, test } from './support/backup';
import {
  closeFilters,
  filterOption,
  openFilters,
  productCount,
  productSearch,
} from './support/filters';

const readData = (file: string) => JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
const EVERYTHING_MARKED: [string, unknown][] = readData('games.json')
  .flatMap(({ expansions }: { expansions: string[] }) => expansions)
  .map(readData)
  .map(({ id, csv }: { id: string; csv: string }) => [
    `boostermath.v2.expansion.${id}`,
    {
      seedRevision: 1,
      seedKeys: [],
      findings: [],
      rates: {},
      products: Object.fromEntries(
        csv
          .split('\n')
          .filter((line) => line.trim() && !line.startsWith('#'))
          .map((line) => [
            `${id}/${line.split(';')[8].trim()}`,
            { isFavorite: true, isWished: true, isObtained: true },
          ]),
      ),
    },
  ]);

const timeToPaint = async (page: Page, act: () => Promise<void>) => {
  await page.evaluate(() => {
    const state = window as unknown as { painted: Promise<number> };
    state.painted = new Promise((resolve) => {
      let start = Number.NaN;
      const remember = (event: Event) => {
        start = Number.isNaN(start) ? event.timeStamp : start;
      };
      addEventListener('pointerdown', remember, { capture: true, once: true });
      addEventListener('keydown', remember, { capture: true, once: true });
      new MutationObserver((_, observer) => {
        observer.disconnect();
        requestAnimationFrame(() => setTimeout(() => resolve(performance.now() - start)));
      }).observe(document.getElementById('product-count') as HTMLElement, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    });
  });
  await act();
  return page.evaluate(() => (window as unknown as { painted: Promise<number> }).painted);
};

for (const path of ['/favorites', '/wishlist', '/obtained']) {
  test(`INP filters and searches in under 200 ms with everything marked on ${path}`, async ({
    page,
  }) => {
    await page.addInitScript((entries) => {
      for (const [key, data] of entries) {
        localStorage.setItem(key, JSON.stringify({ v: 1, data }));
      }
    }, EVERYTHING_MARKED);
    await open(page, path);
    const total = EVERYTHING_MARKED.reduce(
      (sum, [, data]) => sum + Object.keys((data as { products: object }).products).length,
      0,
    );
    await expect(productCount(page)).toHaveText(`${total} productos`);
    await openFilters(page);
    const filtering = await timeToPaint(page, () =>
      filterOption(page, 'Idioma', 'Japonés').click(),
    );
    await expect(productCount(page)).toHaveText(new RegExp(` de ${total} productos`));
    await filterOption(page, 'Idioma', 'Japonés').click();
    await expect(productCount(page)).toHaveText(`${total} productos`);
    await closeFilters(page);
    await productSearch(page).focus();
    const typing = await timeToPaint(page, () => page.keyboard.press('k'));
    await expect(productCount(page)).toHaveText(new RegExp(` de ${total} productos`));
    test.info().annotations.push({
      type: 'paint',
      description: `${total} products, filter ${filtering} ms, letter ${typing} ms`,
    });
    expect(filtering).toBeLessThan(200);
    expect(typing).toBeLessThan(200);
  });
}
