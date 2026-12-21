import { Locator, Page, expect } from '@playwright/test';
import { open, openSeeded, test } from './support/backup';
import { productCard } from './support/card';
import { NARROW_WIDTHS, boxOf, expectFits, expectTapTarget, useWideFont } from './support/fit';
import { chooseGame, gamePicker, packLink, packLinks, packList } from './support/home';
import { chooseLanguage, openPanel } from './support/nav';
import {
  cancelButton,
  cardAnimations,
  cards,
  cut,
  deals,
  motionButton,
  nextFrames,
  openPack,
  openingDialog,
  packButton,
  recordAnimations,
  started,
  swipeWithFinger,
  swipeWithMouse,
} from './support/opening';
import { button, heading } from './support/own-list';
import { FIRST, FIRST_FULL, FIRST_ID, OWN_EXPANSION, OWN_GAME, library } from './support/packs';
import { DATA, THEMES, VERDICTS, useTheme } from './support/visual';

const EXPANSION_URL = new RegExp(`/juegos/pokemon/${FIRST_ID}/?$`);
const HINT = 'Desliza por la línea de corte, toca el sobre o pulsa Intro para abrirlo.';
const START_PAGES = [
  {
    where: 'the home',
    path: '/',
    name: FIRST,
    first: (page: Page) => packLink(page, FIRST),
  },
  {
    where: 'the game page',
    path: '/juegos/pokemon/',
    name: FIRST_FULL,
    first: (page: Page) => packList(page).getByRole('link', { name: /^Celebración 30/ }),
  },
];

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);
const pathOf = (page: Page) => new URL(page.url()).pathname;
const dealFinished = async (page: Page) => {
  await expect.poll(() => deals(page)).toBeGreaterThan(0);
  await expect.poll(() => cardAnimations(page)).toBe(0);
};
const cutOpen = async (page: Page, link: Locator) => {
  await openPack(page, link);
  await cut(page);
  await expect(heading(page)).toHaveText(FIRST_FULL);
};
const expectExpansion = async (page: Page) => {
  await expect(page).toHaveURL(EXPANSION_URL);
  await expect(heading(page)).toHaveText(FIRST_FULL);
  await expect(openingDialog(page)).toHaveCount(0);
  await expect(cards(page).first()).toBeVisible();
};

test.use({ reducedMotion: 'no-preference' });

for (const { where, path, name, first } of START_PAGES) {
  test.describe(`opening from ${where}`, () => {
    test.beforeEach(({ page }) => open(page, path));

    test('4b-1 a click on a pack enlarges it with its cut line', async ({ page }) => {
      const address = page.url();
      await openPack(page, first(page));
      await expect(openingDialog(page)).toHaveAccessibleName(name);
      await expect(openingDialog(page).locator('svg line').first()).toBeVisible();
      await expect(page).toHaveURL(address);
      await expect(heading(page)).not.toHaveText(FIRST_FULL);
    });

    test('4b-2 Enter on the pack and Enter again opens the expansion', async ({ page }) => {
      await first(page).press('Enter');
      await expect(packButton(page)).toBeFocused();
      await page.keyboard.press('Enter');
      await expectExpansion(page);
    });
  });

  test.describe(`closing on ${where}`, () => {
    test.use({ viewport: { width: 360, height: 500 } });

    for (const { how, close } of [
      { how: 'Escape', close: (page: Page) => page.keyboard.press('Escape') },
      { how: 'the cancel button', close: (page: Page) => cancelButton(page).click() },
      { how: 'a click outside', close: (page: Page) => page.mouse.click(5, 5) },
      { how: 'back', close: (page: Page) => page.goBack() },
    ]) {
      test(`4b-3 ${how} returns to the same place with the focus on the pack`, async ({ page }) => {
        await open(page, '/metodologia/');
        await open(page, path);
        const pack = packLinks(page).nth(6);
        await pack.scrollIntoViewIfNeeded();
        const address = page.url();
        await openPack(page, pack);
        const position = await scrollY(page);
        expect(position).toBeGreaterThan(300);
        await close(page);
        await expect(openingDialog(page)).toHaveCount(0);
        await expect(pack).toBeFocused();
        await nextFrames(page);
        await page.waitForTimeout(500);
        expect(Math.abs((await scrollY(page)) - position)).toBeLessThanOrEqual(1);
        expect(page.url()).toBe(address);
        await page.goBack();
        await expect(page).toHaveURL(/\/metodologia\/?$/);
      });
    }
  });
}

test('4b-2 a swipe with the mouse along the line cuts the pack', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await swipeWithMouse(page);
  await expectExpansion(page);
});

test('4b-2 the swipe also works from right to left', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await swipeWithMouse(page, 1, true);
  await expectExpansion(page);
});

test('4b-2 a single click on the enlarged pack cuts it', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await packButton(page).click();
  await expectExpansion(page);
});

for (const { how, from, to } of [
  { how: 'from the pack to the veil', from: 'pack', to: 'veil' },
  { how: 'from the veil to the pack', from: 'veil', to: 'pack' },
] as const) {
  test(`4b-3 a drag ${how} leaves the dialog open`, async ({ page }) => {
    await open(page, '/');
    await openPack(page, packLink(page, FIRST));
    const { x, y, width, height } = await boxOf(packButton(page));
    const at = { pack: { x: x + width / 2, y: y + height / 2 }, veil: { x: 5, y: 5 } };
    await page.mouse.move(at[from].x, at[from].y);
    await page.mouse.down();
    await page.mouse.move(at[to].x, at[to].y, { steps: 8 });
    await page.mouse.up();
    await nextFrames(page);
    await expect(openingDialog(page)).toBeVisible();
    await expect(packButton(page)).toHaveAttribute('aria-disabled', 'false');
  });
}

test('4b-3 a click on the veil still closes the dialog', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await page.mouse.click(5, 5);
  await expect(openingDialog(page)).toHaveCount(0);
});

test('4b-2 a click with the right button does not cut the pack', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await packButton(page).click({ button: 'right' });
  await nextFrames(page);
  await expect(packButton(page)).toHaveAttribute('aria-disabled', 'false');
  await expect(openingDialog(page)).toBeVisible();
});

test('4b-1 a double click opens the dialog and leaves it open and whole', async ({ page }) => {
  await open(page, '/');
  await packLink(page, FIRST).dblclick();
  await expect(packButton(page)).toBeFocused();
  await nextFrames(page);
  await page.waitForTimeout(700);
  await expect(openingDialog(page)).toBeVisible();
  await expect(packButton(page)).toHaveAttribute('aria-disabled', 'false');
  expect(pathOf(page)).toBe('/');
});

test('a short swipe leaves the pack whole', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await swipeWithMouse(page, 0.4);
  await nextFrames(page);
  await expect(packButton(page)).toHaveAttribute('aria-disabled', 'false');
  expect(
    await openingDialog(page).evaluate(
      (element) => element.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0);
  expect(pathOf(page)).toBe('/');
});

for (const theme of THEMES) {
  test(`the veil hides what is behind the pack in the ${theme} theme`, async ({ page }) => {
    await useTheme(page, theme);
    await open(page, '/');
    await openPack(page, packLink(page, FIRST));
    await expect(openingDialog(page)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.94)');
  });
}

for (const { how, act, ring } of [
  { how: 'a click', act: (page: Page) => packButton(page).click(), ring: 'none' },
  { how: 'a swipe', act: (page: Page) => swipeWithMouse(page), ring: 'none' },
  { how: 'Enter', act: cut, ring: 'solid' },
]) {
  test(`the pack cut with ${how} has a ${ring} focus ring`, async ({ page }) => {
    await open(page, '/');
    await openPack(page, packLink(page, FIRST));
    const session = await page.context().newCDPSession(page);
    await session.send('Animation.enable');
    await session.send('Animation.setPlaybackRate', { playbackRate: 0.1 });
    await act(page);
    await expect(packButton(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(packButton(page)).toHaveCSS('outline-style', ring);
  });
}

test.describe('with a finger', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

  test('4b-2 a swipe along the line cuts the pack', async ({ page }) => {
    await open(page, '/');
    await packLink(page, FIRST).tap();
    await expect(packButton(page)).toBeFocused();
    await swipeWithFinger(page);
    await expectExpansion(page);
  });

  test('4b-2 a tap cuts the pack', async ({ page }) => {
    await open(page, '/');
    await packLink(page, FIRST).tap();
    await packButton(page).tap();
    await expectExpansion(page);
  });

  test('a short swipe leaves the pack whole', async ({ page }) => {
    await open(page, '/');
    await packLink(page, FIRST).tap();
    await expect(packButton(page)).toBeFocused();
    await swipeWithFinger(page, 0.4);
    await nextFrames(page);
    await expect(packButton(page)).toHaveAttribute('aria-disabled', 'false');
    expect(pathOf(page)).toBe('/');
  });

  test('every control of the opening is at least 44 px', async ({ page }) => {
    await open(page, '/');
    await openPanel(page, 'Más');
    await expectTapTarget(motionButton(page));
    await page.keyboard.press('Escape');
    await packLink(page, FIRST).tap();
    await expectTapTarget(packButton(page));
    await expectTapTarget(cancelButton(page));
  });
});

test('4b-9 the dialog says which pack and what to do and keeps the focus', async ({ page }) => {
  await open(page, '/');
  await openPack(page, packLink(page, FIRST));
  await expect(openingDialog(page)).toHaveAccessibleName(FIRST);
  await expect(openingDialog(page)).toHaveAccessibleDescription(HINT);
  await expect(packButton(page)).toHaveAccessibleDescription(HINT);
  for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(
      await page.evaluate(() => {
        const active = document.activeElement;
        return active === document.body || !!active?.closest('dialog');
      }),
    ).toBe(true);
  }
  await packButton(page).press('Enter');
  await expect(heading(page)).toBeFocused();
  await expect(heading(page)).toHaveText(FIRST_FULL);
});

test('keeps the chosen game after closing the pack', async ({ page }) => {
  await openSeeded(page, '/', DATA);
  await chooseGame(page, OWN_GAME);
  await openPack(page, packLink(page, 'Expansión propia'));
  await page.keyboard.press('Escape');
  await expect(openingDialog(page)).toHaveCount(0);
  await expect(gamePicker(page).getByRole('button', { name: OWN_GAME })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('4b-11 a pack of an expansion without products goes straight to its empty screen', async ({
  page,
}) => {
  await openSeeded(page, '/', library());
  await chooseGame(page, OWN_GAME);
  await packLink(page, OWN_EXPANSION).click();
  await expect(page).toHaveURL(/\/juegos\/mio\/propia\/?$/);
  await expect(openingDialog(page)).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Sobre vacío' })).toBeVisible();
});

test('a click with Control opens a new tab and no dialog', async ({ page, context }) => {
  await open(page, '/');
  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    packLink(page, FIRST).click({ modifiers: ['ControlOrMeta'] }),
  ]);
  await tab.close();
  await expect(openingDialog(page)).toHaveCount(0);
  expect(pathOf(page)).toBe('/');
});

for (const modifier of ['Shift', 'Meta', 'Alt'] as const) {
  test(`a click with ${modifier} opens no dialog`, async ({ page, context }) => {
    await open(page, '/');
    context.on('page', (tab) => void tab.close());
    await packLink(page, FIRST).click({ modifiers: [modifier] });
    await nextFrames(page);
    await expect(openingDialog(page)).toHaveCount(0);
  });
}

test.describe('the deal', () => {
  test.beforeEach(({ page }) => recordAnimations(page));

  test('4b-4 a direct link, a reload and coming back do not deal again', async ({ page }) => {
    await open(page, '/');
    await cutOpen(page, packLink(page, FIRST));
    await dealFinished(page);

    await open(page, `/juegos/pokemon/${FIRST_ID}/`);
    await expect(cards(page).first()).toBeVisible();
    await nextFrames(page);
    expect(await deals(page)).toBe(0);
    await page.reload();
    await expect(cards(page).first()).toBeVisible();
    await nextFrames(page);
    expect(await deals(page)).toBe(0);
    await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
    await expect(packLinks(page).first()).toBeVisible();
    await page.goBack();
    await expect(heading(page)).toHaveText(FIRST_FULL);
    await nextFrames(page);
    expect(await cardAnimations(page)).toBe(0);
    expect(await deals(page)).toBe(0);
  });

  test('4b-5 opening the same pack again deals again', async ({ page }) => {
    await open(page, '/');
    await cutOpen(page, packLink(page, FIRST));
    await dealFinished(page);
    const first = await deals(page);
    await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
    await cutOpen(page, packLink(page, FIRST));
    await expect.poll(() => deals(page)).toBeGreaterThan(first);
  });

  test('4b-6 with no animations the pack is a plain link', async ({ page }) => {
    await open(page, '/');
    await motionButton(page).click();
    await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'true');
    await packLink(page, FIRST).click();
    await expectExpansion(page);
    await nextFrames(page);
    expect(await cardAnimations(page)).toBe(0);
    expect(await deals(page)).toBe(0);
  });

  for (const width of [360, 1280]) {
    test(`4b-8 the dealt cards are those of a direct link at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const layout = async () => {
        for (const card of await cards(page).all()) await card.scrollIntoViewIfNeeded();
        await page.waitForLoadState('networkidle');
        await page.evaluate(async () => {
          await Promise.all([...document.images].map((image) => image.decode()));
          window.scrollTo(0, 0);
        });
        return {
          names: await cards(page).getByRole('heading').allInnerTexts(),
          boxes: await cards(page).evaluateAll((items) =>
            items.map((item) => {
              const { left, top, width: wide, height } = item.getBoundingClientRect();
              return [left, top + window.scrollY, wide, height];
            }),
          ),
        };
      };
      await open(page, '/');
      await cutOpen(page, packLink(page, FIRST));
      await dealFinished(page);
      const dealt = await layout();
      await open(page, `/juegos/pokemon/${FIRST_ID}/`);
      const direct = await layout();
      expect(dealt.names.length).toBeGreaterThan(0);
      expect(dealt.names).toEqual(direct.names);
      dealt.boxes.forEach((box, index) =>
        box.forEach((value, side) =>
          expect(Math.abs(value - direct.boxes[index][side])).toBeLessThanOrEqual(1),
        ),
      );
    });
  }

  test('4b-10 the cut and the deal take two seconds at most', async ({ page }) => {
    await open(page, '/');
    await cutOpen(page, packLink(page, FIRST));
    await dealFinished(page);
    const cutEnds = await started(page, 'pack-dialog');
    const dealEnds = await started(page, 'expansion-page-deal');
    expect(cutEnds.length).toBeGreaterThan(0);
    expect(Math.max(...cutEnds) + Math.max(...dealEnds)).toBeLessThanOrEqual(2000);
  });

  for (const { how, skip } of [
    { how: 'a key', skip: (page: Page) => page.keyboard.press('Shift') },
    { how: 'a click', skip: (page: Page) => page.mouse.click(2, 300) },
  ]) {
    test(`4b-10 ${how} puts the cards in place at once`, async ({ page }) => {
      await open(page, '/');
      await openPack(page, packLink(page, FIRST));
      const session = await page.context().newCDPSession(page);
      await session.send('Animation.enable');
      await session.send('Animation.setPlaybackRate', { playbackRate: 0.1 });
      await cut(page);
      await page.waitForFunction(() =>
        [...document.querySelectorAll('main li')].some((item) =>
          item.getAnimations().some(({ playState }) => playState === 'running'),
        ),
      );
      await skip(page);
      await nextFrames(page);
      expect(await cardAnimations(page)).toBe(0);
    });
  }
});

test.describe('a system that asks for less motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('4b-7 starts with no animations and remembers the other choice', async ({ page }) => {
    await open(page, '/');
    await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'true');
    await motionButton(page).click();
    await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'false');
    await openPack(page, packLink(page, FIRST));
    await expect(openingDialog(page)).toHaveAccessibleName(FIRST);
  });
});

test('4b-7 a system with no preference starts with animations', async ({ page }) => {
  await open(page, '/');
  await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'false');
});

test('no animations also stops the fade and the turn of a card', async ({ page }) => {
  await openSeeded(page, '/', DATA);
  const fades = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(({ effect }) =>
            (effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'),
          ).length,
    );
  await motionButton(page).click();
  await chooseGame(page, OWN_GAME);
  await packLink(page, 'Expansión propia').click();
  await expect(heading(page)).toHaveText('Expansión propia');
  expect(await fades()).toBe(0);
  const turn = () =>
    productCard(page, VERDICTS[0].product).evaluate(
      (face) => getComputedStyle(face.parentElement as Element).transitionDuration,
    );
  expect(await turn()).toBe('0s');
  await motionButton(page).click();
  await expect.poll(turn).not.toBe('0s');
});

test('4b-7 warns when the choice cannot be saved and still applies it', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await open(page, '/');
  const notice = page
    .getByRole('status')
    .filter({ hasText: 'No se ha podido guardar tu elección de animaciones en este navegador.' });
  await expect(notice).toHaveCount(0);
  await motionButton(page).click();
  await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(notice).toBeVisible();
  await chooseLanguage(page, 'en');
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Your animation choice could not be saved in this browser.' }),
  ).toBeVisible();
});

test('the cookies page names the saved choice in both languages', async ({ page }) => {
  await open(page, '/cookies/');
  const main = page.getByRole('main');
  await expect(main).toContainText('«Sin animaciones»');
  await chooseLanguage(page, 'en');
  await expect(main).toContainText('«No animations»');
});

for (const width of NARROW_WIDTHS) {
  test(`the opening fits with a wide font at ${width} px in both languages`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await open(page, '/');
    await useWideFont(page);
    for (const language of ['es', 'en'] as const) {
      await chooseLanguage(page, language);
      await openPack(page, packLink(page, FIRST));
      const dialog = openingDialog(page);
      await expectFits(page, width, [
        dialog,
        button(page, language === 'es' ? 'Cancelar' : 'Cancel'),
      ]);
      const pack = await boxOf(packButton(page));
      expect(pack.x).toBeGreaterThanOrEqual(0);
      expect(pack.y).toBeGreaterThanOrEqual(0);
      expect(pack.x + pack.width).toBeLessThanOrEqual(width);
      expect(pack.y + pack.height).toBeLessThanOrEqual(640);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
    }
  });
}
