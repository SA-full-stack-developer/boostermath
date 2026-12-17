import { Locator, Page, Route, expect } from '@playwright/test';
import { CATALOG_PAGE, LIBRARY_KEY, SEED, open, openSeeded, test } from './support/backup';
import { closePanel, mainNav, openPanel, panel, tab } from './support/nav';
import { LANGUAGE_KEY } from './support/visual';

const MIN_TARGET = 44;
const MAX_HEADER = 56;
const LANGUAGES = ['es', 'en'] as const;
const WIDTHS = [320, 360];
const FOOTER_NAME = /^(Enlaces del sitio|Site links)$/;

const FOOTER = {
  es: [
    { title: 'Herramientas', links: ['Calculadora', 'Glosario'] },
    { title: 'Información', links: ['Preguntas frecuentes', 'Metodología', 'Sobre BoosterMath'] },
    {
      title: 'Legal',
      links: ['Aviso legal', 'Privacidad', 'Cookies y almacenamiento', 'Condiciones de uso'],
    },
  ],
  en: [
    { title: 'Tools', links: ['Calculator', 'Glossary'] },
    {
      title: 'Information',
      links: ['Frequently asked questions', 'Methodology', 'About BoosterMath'],
    },
    { title: 'Legal', links: ['Legal notice', 'Privacy', 'Cookies and storage', 'Terms of use'] },
  ],
};

const PUBLIC_LINKS = [
  '/favorites',
  '/wishlist',
  '/obtained',
  '/calendar',
  '/news',
  '/data',
  '/calculadora',
  '/glosario',
  '/faq',
  '/metodologia',
  '/sobre',
  '/aviso-legal',
  '/privacidad',
  '/cookies',
  '/condiciones',
];

const inLanguage = (language: 'es' | 'en') => ({ ...SEED, [LANGUAGE_KEY]: language });

const footer = (page: Page) => page.getByRole('contentinfo');
const footerNav = (page: Page) => footer(page).getByRole('navigation', { name: FOOTER_NAME });

const measure = (scope: Locator) =>
  scope
    .getByRole('link')
    .or(scope.getByRole('button'))
    .evaluateAll((elements) =>
      elements.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return {
          name: (element.getAttribute('aria-label') ?? element.textContent ?? '').trim(),
          width: Math.round(width * 100) / 100,
          height: Math.round(height * 100) / 100,
          isClipped: [element, ...element.querySelectorAll('*')].some(
            (node) => node.clientWidth > 0 && node.scrollWidth > node.clientWidth,
          ),
        };
      }),
    );

const expectComfortable = async (scope: Locator) => {
  const controls = await measure(scope);
  expect(controls.length).toBeGreaterThan(0);
  expect(controls.filter(({ width, height }) => width < MIN_TARGET || height < MIN_TARGET)).toEqual(
    [],
  );
  expect(controls.filter(({ isClipped }) => isClipped)).toEqual([]);
};

const openFooter = async (page: Page) => {
  for (const toggle of await footerNav(page).getByRole('button').all()) {
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }
};

const look = async (control: Locator) => ({
  ...(await control.evaluate((element) => {
    const { borderTopColor, backgroundColor } = getComputedStyle(element);
    return { borderTopColor, backgroundColor };
  })),
  fill: await control.locator('svg').evaluate((svg) => getComputedStyle(svg).fill),
});

const expectMarked = async (page: Page, active: Locator, other: Locator) => {
  await expect(active).toHaveAttribute('aria-current', 'page');
  await expect(other).not.toHaveAttribute('aria-current');
  await expect(mainNav(page).locator('[aria-current]:visible')).toHaveCount(1);
  const [marked, plain] = [await look(active), await look(other)];
  expect(marked.borderTopColor).not.toBe(plain.borderTopColor);
  expect(marked.backgroundColor).not.toBe(plain.backgroundColor);
  expect(marked.fill).not.toBe('none');
  expect(plain.fill).toBe('none');
};

for (const language of LANGUAGES) {
  for (const width of WIDTHS) {
    test(`AC1 AC2 AC11 fits ${width} px in ${language} with comfortable, unclipped controls`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await openSeeded(page, '/', inLanguage(language));
      const header = page.getByRole('banner');
      expect((await header.boundingBox())?.height).toBeLessThanOrEqual(MAX_HEADER);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectComfortable(header);
      for (const name of ['Juegos', 'Más'] as const) {
        await openPanel(page, name);
        await expectComfortable(panel(page, name));
        await closePanel(page, name);
      }
      await openFooter(page);
      await expectComfortable(footer(page));
    });
  }
}

const LONG_NAMES = [
  'Yu-Gi-Oh! Rush Duel Trading Card Game Edition',
  'Supercalifragilisticexpialidocious',
];

const withLongGame = (language: 'es' | 'en', name: string) => ({
  ...inLanguage(language),
  [LIBRARY_KEY]: {
    ...SEED[LIBRARY_KEY],
    games: [{ id: 'largo', name, icon: '🔥', image: '' }, ...SEED[LIBRARY_KEY].games],
  },
});

const expectTouchable = async (page: Page) => {
  const sizes = await measure(mainNav(page));
  expect(sizes.length).toBeGreaterThan(0);
  expect(sizes.filter(({ width, height }) => width < MIN_TARGET || height < MIN_TARGET)).toEqual(
    [],
  );
};

for (const name of LONG_NAMES) {
  for (const [width, language] of [
    [360, 'es'],
    [360, 'en'],
    [1024, 'es'],
    [1024, 'en'],
  ] as const) {
    test(`AC1 AC2 AC3 AC11 keeps the bar in one row with the game "${name.slice(0, 12)}" at ${width} px in ${language}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await openSeeded(page, '/juegos/largo', withLongGame(language, name));
      const games = tab(page, 'Juegos');
      await expect(games).toHaveAccessibleName(name);
      const bar = await mainNav(page).boundingBox();
      const header = await page.getByRole('banner').boundingBox();
      if (width < 1024) {
        expect(bar?.height).toBeLessThanOrEqual(56);
        await expect
          .poll(() =>
            page.evaluate(() =>
              parseFloat(
                getComputedStyle(document.body.querySelector('app-root') ?? document.body)
                  .paddingBottom,
              ),
            ),
          )
          .toBeGreaterThanOrEqual(bar?.height ?? 0);
      } else {
        expect(header?.height).toBeLessThanOrEqual(MAX_HEADER);
      }
      await expectTouchable(page);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await openPanel(page, 'Juegos');
      await expect(panel(page, 'Juegos').getByRole('link', { name, exact: true })).toBeVisible();
      await expect(panel(page, 'Juegos').getByRole('heading', { name })).toBeVisible();
    });
  }
}

for (const width of [320, 360, 412]) {
  test(`AC3 the last footer link stays above the bottom bar at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openSeeded(page, CATALOG_PAGE);
    await openFooter(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const last = footer(page).getByRole('link').last();
    await expect
      .poll(async () => {
        const [bar, box] = [await mainNav(page).boundingBox(), await last.boundingBox()];
        return bar && box ? bar.y - (box.y + box.height) : -1;
      })
      .toBeGreaterThanOrEqual(-1);
  });

  test(`AC3 Tab leaves a control near the edge above the bar at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openSeeded(page, CATALOG_PAGE);
    await openFooter(page);
    const links = footer(page).getByRole('link');
    const last = links.last();
    await last.evaluate((element) =>
      window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - innerHeight + 20),
    );
    await links.nth(-2).evaluate((element) => element.focus({ preventScroll: true }));
    await page.keyboard.press('Tab');
    await expect(last).toBeFocused();
    await expect
      .poll(async () => {
        const [bar, box] = [await mainNav(page).boundingBox(), await last.boundingBox()];
        return bar && box ? bar.y - (box.y + box.height) : -1;
      })
      .toBeGreaterThanOrEqual(-1);
  });
}

test('AC9 marks the current brand tab in more than colour', async ({ page }) => {
  await openSeeded(page, '/favorites');
  await expectMarked(
    page,
    mainNav(page).getByRole('link', { name: 'Favoritos' }),
    mainNav(page).getByRole('link', { name: 'Wishlist' }),
  );
});

test('AC9 marks Juegos while inside a game', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE);
  await expectMarked(
    page,
    tab(page, 'Juegos'),
    mainNav(page).getByRole('link', { name: 'Wishlist' }),
  );
});

test('AC9 marks Más while inside a section', async ({ page }) => {
  await openSeeded(page, '/calendar');
  await expectMarked(page, tab(page, 'Más'), mainNav(page).getByRole('link', { name: 'Wishlist' }));
});

test('AC1 serves the light logo at its real size', async ({ page }) => {
  await openSeeded(page, '/');
  const logo = page.getByRole('banner').locator('img');
  await expect(logo).toHaveAttribute('srcset', /logo-header-1x\.png 1x, .*logo-header-2x\.png 2x/);
  await expect(logo).toHaveAttribute('width', '31');
  await expect(logo).toHaveAttribute('height', '40');
  expect(await logo.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(
    'logo-header-1x.png',
  );
  expect(await logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(31);
});

test('AC1 names the home link once and keeps the logo decorative', async ({ page }) => {
  await openSeeded(page, '/');
  const brand = page.getByRole('banner').getByRole('link', { name: 'BoosterMath', exact: true });
  await expect(brand).toHaveCount(1);
  await expect(brand.locator('img')).toHaveAttribute('alt', '');
  await expect(brand.locator('img')).toHaveCount(1);
  await expect(page.getByRole('banner').getByRole('img')).toHaveCount(0);
});

test('AC2 gives every tab its own icon', async ({ page }) => {
  await openSeeded(page, '/');
  const tabs = mainNav(page).locator('a.tab, button.tab');
  await expect(tabs).toHaveCount(5);
  for (const control of await tabs.all()) {
    await expect(control.locator('app-icon svg')).toHaveCount(1);
    expect(
      await control.locator('app-icon svg').evaluate((svg) => svg.children.length),
    ).toBeGreaterThan(0);
  }
});

for (const { width, isDesktop } of [
  { width: 1023, isDesktop: false },
  { width: 1024, isDesktop: true },
]) {
  test(`AC14 at ${width} px the tabs are ${isDesktop ? 'in the header' : 'in the bottom bar'}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 720 });
    await openSeeded(page, '/');
    const [bar, header] = [
      await mainNav(page).boundingBox(),
      await page.getByRole('banner').boundingBox(),
    ];
    expect(await mainNav(page).evaluate((nav) => getComputedStyle(nav).position)).toBe(
      isDesktop ? 'static' : 'fixed',
    );
    expect(bar && header && bar.y < header.y + header.height).toBe(isDesktop);
    if (!isDesktop) expect(bar && bar.y + bar.height).toBe(720);
    await expect(page.getByRole('group', { name: /^(Idioma|Language)$/ })).toHaveCount(
      isDesktop ? 1 : 0,
    );
  });
}

const BROKEN_CATALOGS = [
  { name: 'cannot be loaded', answer: (route: Route) => route.abort() },
  { name: 'comes back empty', answer: (route: Route) => route.fulfill({ json: [] }) },
];

for (const { name, answer } of BROKEN_CATALOGS) {
  test(`M3 shows no Juegos tab when the catalog ${name}`, async ({ page }) => {
    await page.route('**/data/*.json', answer);
    await open(page, '/favorites');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(mainNav(page).getByRole('link', { name: 'Favoritos' })).toBeVisible();
    await expect(mainNav(page).getByRole('link')).toHaveCount(3);
    await expect(mainNav(page).getByRole('button', { name: 'Más' })).toBeVisible();
    await expect(mainNav(page).getByRole('button')).toHaveCount(1);
    await expect(mainNav(page).locator('button[aria-controls="panel-games"]')).toHaveCount(0);
    await expect(mainNav(page).getByRole('link', { name: 'Juegos' })).toHaveCount(0);
  });
}

for (const language of LANGUAGES) {
  test(`AC17 folds the footer at 360 px in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openSeeded(page, '/', inLanguage(language));
    for (const { title, links } of FOOTER[language]) {
      const toggle = footerNav(page).getByRole('button', { name: title, exact: true });
      await toggle.scrollIntoViewIfNeeded();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      for (const link of links) {
        await expect(footerNav(page).getByRole('link', { name: link, exact: true })).toBeHidden();
      }
      const top = await page.evaluate(() => window.scrollY);
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      for (const link of links) {
        await expect(footerNav(page).getByRole('link', { name: link, exact: true })).toBeVisible();
      }
      expect(await page.evaluate(() => window.scrollY)).toBe(top);
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    }
  });
}

test('AC17 opens only the chosen footer block', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openSeeded(page, '/');
  const toggles = footerNav(page).getByRole('button');
  await toggles.nth(1).click();
  await expect(toggles.nth(0)).toHaveAttribute('aria-expanded', 'false');
  await expect(toggles.nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(toggles.nth(2)).toHaveAttribute('aria-expanded', 'false');
});

test('AC17 shows the three footer blocks at 1280 px', async ({ page }) => {
  await openSeeded(page, '/');
  await expect(footerNav(page).getByRole('button')).toHaveCount(0);
  for (const { title, links } of FOOTER.es) {
    await expect(footerNav(page).getByRole('heading', { name: title, exact: true })).toBeVisible();
    for (const link of links) {
      await expect(footerNav(page).getByRole('link', { name: link, exact: true })).toBeVisible();
    }
  }
});

for (const path of ['/', '/juegos/pokemon/', '/glosario/']) {
  test(`AC15 serves the links and the title of ${path} without running JavaScript`, async ({
    request,
  }) => {
    const html = await (await request.get(path)).text();
    expect(html).toMatch(/<h1[\s>]/);
    expect(html).toContain('href="/juegos/pokemon"');
    for (const link of PUBLIC_LINKS) expect(html).toContain(`href="${link}"`);
  });
}

for (const width of [360, 1280]) {
  test.describe(`AC16 without JavaScript at ${width} px`, () => {
    test.use({ javaScriptEnabled: false, viewport: { width, height: 740 } });

    test('shows no inert control and keeps the links working', async ({ page }) => {
      await page.goto('/glosario/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('button')).toHaveCount(0);
      await expect(page.locator('[data-theme-toggle]:visible')).toHaveCount(0);
      for (const name of [
        'Favoritos',
        'Wishlist',
        'Obtenidos',
        'Calendario',
        'Noticias',
        'Datos',
      ]) {
        await expect(mainNav(page).getByRole('link', { name, exact: true })).toBeVisible();
      }
      await footerNav(page).getByRole('link', { name: 'Metodología', exact: true }).click();
      await expect(page).toHaveURL(/\/metodologia\/?$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Cómo se calcula el precio por sobre',
      );
      await mainNav(page).getByRole('link', { name: 'Wishlist', exact: true }).click();
      await expect(page).toHaveURL(/\/wishlist$/);
    });
  });
}
