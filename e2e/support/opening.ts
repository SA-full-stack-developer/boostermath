import { Locator, Page, expect } from '@playwright/test';
import { boxOf } from './fit';

const CUT_FROM = 0.32;
const CUT_TO = 0.14;

export const openingDialog = (page: Page) => page.getByRole('dialog');

export const packButton = (page: Page) =>
  page.getByRole('button', { name: /^(Abrir el sobre|Open the pack)$/ });

export const cancelButton = (page: Page) =>
  openingDialog(page).getByRole('button', { name: /^(Cancelar|Cancel)$/ });

export const motionButton = (page: Page) =>
  page.getByRole('button', { name: /^(Sin animaciones|No animations)$/ });

export const openPack = async (page: Page, link: Locator) => {
  await link.click();
  await expect(packButton(page)).toBeFocused();
};

export const cut = (page: Page) => packButton(page).press('Enter');

const cutPoints = async (page: Page, coverage: number, isReversed = false) => {
  const { x, y, width, height } = await boxOf(packButton(page));
  const at = (along: number) => ({
    x: x + 2 + (width - 4) * along,
    y: y + height * (CUT_FROM + (CUT_TO - CUT_FROM) * along),
  });
  const ends = [at(0), at(coverage)];
  return isReversed ? ends.reverse() : ends;
};

export const dragWithMouse = async (page: Page, coverage = 1, isReversed = false) => {
  const [from, to] = await cutPoints(page, coverage, isReversed);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
};

export const swipeWithMouse = async (page: Page, coverage = 1, isReversed = false) => {
  await dragWithMouse(page, coverage, isReversed);
  await page.mouse.up();
};

export const swipeWithFinger = async (page: Page, coverage = 1) => {
  const [from, to] = await cutPoints(page, coverage);
  const session = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: (typeof from)[]) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await touch('touchStart', [from]);
  for (let step = 1; step <= 12; step++) {
    await touch('touchMove', [
      {
        x: from.x + ((to.x - from.x) * step) / 12,
        y: from.y + ((to.y - from.y) * step) / 12,
      },
    ]);
  }
  await touch('touchEnd', []);
  await session.detach();
};

export const cards = (page: Page) =>
  page
    .getByRole('main')
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading') });

export const cardAnimations = (page: Page) =>
  cards(page).evaluateAll((items) => items.flatMap((item) => item.getAnimations()).length);

declare global {
  interface Window {
    started: { name: string; end: number }[];
  }
}

export const recordAnimations = (page: Page) =>
  page.addInitScript(() => {
    window.started = [];
    document.addEventListener(
      'animationstart',
      ({ target, animationName }) => {
        for (const animation of (target as Element).getAnimations()) {
          const { animationName: name } = animation as CSSAnimation;
          if (name !== animationName) continue;
          window.started.push({ name, end: Number(animation.effect?.getComputedTiming().endTime) });
        }
      },
      true,
    );
  });

export const started = (page: Page, part: string) =>
  page.evaluate(
    (text) => window.started.filter(({ name }) => name.includes(text)).map(({ end }) => end),
    part,
  );

export const deals = async (page: Page) => (await started(page, 'expansion-page-deal')).length;

export const nextFrames = (page: Page) =>
  page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
