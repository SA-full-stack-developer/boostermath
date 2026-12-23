import { Page, expect, test } from '@playwright/test';
import { chunkWith } from './support/chunks';
import { LANGUAGE_KEY } from './support/visual';

const MIGRATION_PHRASE = 'The migrated data is not valid';
const OLD_KEY = 'boostermath.v1.cal';
const OLD_DATA = JSON.stringify({ mine: [{ id: 'm', d: '2026-01-01', t: 'Mine' }] });
const DONE = 'boostermath.v2.migration';

const seed = (page: Page, withOldData: boolean) =>
  page.addInitScript(
    ([language, oldKey, oldData, isOld]) => {
      localStorage.setItem(language, JSON.stringify({ v: 1, data: 'es' }));
      if (isOld && localStorage.getItem(oldKey) === null) localStorage.setItem(oldKey, oldData);
    },
    [LANGUAGE_KEY, OLD_KEY, OLD_DATA, withOldData] as const,
  );
const countRequests = (page: Page, name: string) => {
  const urls: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith(name)) urls.push(request.url());
  });
  return urls;
};
const stored = (page: Page, key: string) =>
  page.evaluate((name) => localStorage.getItem(name), key);

test.describe('IB-8 the migration chunk', () => {
  test('IB-8 the helper fails when no chunk has the phrase', () => {
    expect(() => chunkWith('A phrase that no chunk has')).toThrow('found 0');
  });

  test('IB-8 is not requested without old keys', async ({ page }) => {
    const requests = countRequests(page, chunkWith(MIGRATION_PHRASE));
    await seed(page, false);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(requests).toEqual([]);
  });

  test('IB-8 is requested once with old keys and migrates', async ({ page }) => {
    const requests = countRequests(page, chunkWith(MIGRATION_PHRASE));
    await seed(page, true);
    await page.goto('/');
    await expect.poll(() => stored(page, DONE)).not.toBeNull();
    await page.waitForLoadState('networkidle');
    expect(requests).toHaveLength(1);
  });
});

test('IB-10 postpones when the migration chunk does not arrive and migrates on the next visit', async ({
  page,
}) => {
  const name = chunkWith(MIGRATION_PHRASE);
  await seed(page, true);
  await page.route(`**/${name}`, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Tus datos de la versión anterior siguen a salvo')).toBeVisible();
  expect(await stored(page, OLD_KEY)).toBe(OLD_DATA);
  expect(await stored(page, DONE)).toBeNull();

  await page.unroute(`**/${name}`);
  await page.reload();
  await expect.poll(() => stored(page, DONE)).not.toBeNull();
  await expect(page.getByText('Tus datos de la versión anterior siguen a salvo')).toBeHidden();
});
