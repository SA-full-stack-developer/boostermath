import { DOCUMENT } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { InstallService } from '@core/install/install.service';
import { Announcer } from '@shared/services/announcer/announcer';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { catalogOf } from '@testing/catalog-fixture';
import { of } from 'rxjs';
import { App } from './app';
import { appConfig } from './app.config';

const CATALOG = catalogOf([], []);
const STORAGE_KEY = 'boostermath.v2.language';
const SPANISH = {
  language: 'es',
  tagline: 'Descubre el precio real de cada sobre.',
  options: ['ES', 'EN'],
  current: ['ES'],
  group: 'Idioma',
  title: 'BoosterMath: precio real por sobre de productos TCG',
  canonical: 'https://boostermath.com.es/',
};
const ENGLISH = {
  language: 'en',
  tagline: 'Find out the real price of every booster.',
  options: ['ES', 'EN'],
  current: ['EN'],
  group: 'Language',
  title: 'BoosterMath: real price per TCG booster',
  canonical: 'https://boostermath.com.es/',
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  const start = async (path: string, stored?: string) => {
    if (stored) localStorage.setItem(STORAGE_KEY, stored);
    TestBed.configureTestingModule({
      providers: [
        appConfig.providers,
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
      ],
    });
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await TestBed.inject(Router).navigateByUrl(path);
    await fixture.whenStable();
  };
  const choose = async (name: string) => {
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('header button')];
    const button = buttons.find((candidate) => candidate.textContent?.trim() === name);
    if (!button) throw new Error(`There is no "${name}" button`);
    button.click();
    await fixture.whenStable();
  };
  const preferences = () => element.querySelectorAll('header [role="group"]');
  const text = (selector: string) => element.querySelector(selector)?.textContent?.trim();
  const texts = (selector: string) =>
    [...element.querySelectorAll(selector)].map((part) => part.textContent?.trim());
  const state = () => {
    const document = TestBed.inject(DOCUMENT);
    return {
      language: document.documentElement.lang,
      tagline: text('main p'),
      options: texts('header [role="group"] button').slice(-2),
      current: texts('header [aria-current="true"]').slice(-1),
      group: preferences()[0]?.getAttribute('aria-label'),
      title: document.title,
      canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    };
  };

  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('matchMedia', () => new EventTarget());
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it.each([
    { stored: 'es', label: 'Saltar al contenido' },
    { stored: 'en', label: 'Skip to content' },
  ])('AC5 starts with a link to skip to the content in $stored', async ({ stored, label }) => {
    await start('/', stored);
    const link = element.firstElementChild;
    expect(link?.tagName).toBe('A');
    expect(link?.textContent?.trim()).toBe(label);
  });

  it('AC5 keeps the skip link on the current route', async () => {
    await start('/');
    expect(element.firstElementChild?.getAttribute('href')).toBe('/');
    await TestBed.inject(Router).navigateByUrl('/nope');
    await fixture.whenStable();
    expect(element.firstElementChild?.getAttribute('href')).toBe('/nope');
  });

  it('AC5 moves the focus to the title, without navigating, when the skip link is used', async () => {
    await start('/');
    document.body.append(element);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    element.firstElementChild?.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(element.querySelector('main h1'));
    element.remove();
  });

  it('AC4 moves the focus to the title of the new page, but not on the first load', async () => {
    await start('/');
    document.body.append(element);
    expect(document.activeElement).toBe(document.body);
    await TestBed.inject(Router).navigateByUrl('/nope');
    await fixture.whenStable();
    expect(document.activeElement).toBe(element.querySelector('main h1'));
    element.remove();
  });

  it('AC6 keeps an empty live region that speaks the confirmations', async () => {
    await start('/');
    const region = element.lastElementChild;
    expect(region?.getAttribute('role')).toBe('status');
    expect(region?.textContent).toBe('');
    TestBed.inject(Announcer).announce('saved');
    await vi.waitFor(() => expect(region?.textContent).toBe('Guardado'));
  });

  it('AC3 watches the pointer from the start', async () => {
    await start('/');
    document.body.append(element);
    const button = element.querySelector('header button') as HTMLButtonElement;
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(TestBed.inject(InputModality).pressedButton).toBe(button);
    document.dispatchEvent(new KeyboardEvent('keydown'));
    element.remove();
  });

  it('[pwa-release] AC8 keeps the install offer made before anything asks for it', async () => {
    await start('/');
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt: vi.fn() }));
    expect(TestBed.inject(InstallService).mode()).toBe('prompt');
  });

  it('shows the home in Spanish by default', async () => {
    await start('/');
    expect(text('header a[href="/"]')).toBe('BoosterMath');
    expect(text('h1')).toBe('BoosterMath');
    expect(state()).toEqual(SPANISH);
  });

  it('shows the home in the remembered language', async () => {
    await start('/', 'en');
    expect(state()).toEqual(ENGLISH);
  });

  it('changes texts and metadata, but not the address, with the language', async () => {
    await start('/');
    await choose('EN');
    expect(state()).toEqual(ENGLISH);
    await choose('ES');
    expect(state()).toEqual(SPANISH);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('warns only while the language cannot be saved', async () => {
    await start('/');
    expect(text('[role="status"]')).toBe('');
    const blocked = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    await choose('EN');
    expect(text('[role="status"]')).toBe('Your language could not be saved in this browser.');
    blocked.mockRestore();
    await choose('ES');
    expect(text('[role="status"]')).toBe('');
  });

  it('keeps the chosen button in place so it does not lose the focus', async () => {
    await start('/');
    const button = preferences()[0]?.querySelectorAll('button')[2];
    await choose('EN');
    expect(preferences()[0]?.querySelectorAll('button')[2]).toBe(button);
  });

  it('names each language option in its own language', async () => {
    await start('/');
    const languages = [...(preferences()[0]?.querySelectorAll('[popover] button') ?? [])].map(
      (button) => button.getAttribute('lang'),
    );
    expect(languages).toEqual(['es', 'en']);
  });

  it.each([
    {
      path: '/nope',
      stored: 'es',
      heading: 'Página no encontrada',
      message: 'El portal no lleva a ningún sitio.',
      link: 'Volver al inicio',
    },
    {
      path: '/nope',
      stored: 'en',
      heading: 'Page not found',
      message: 'The portal leads nowhere.',
      link: 'Back to home',
    },
    {
      path: '/en',
      stored: 'es',
      heading: 'Página no encontrada',
      message: 'El portal no lleva a ningún sitio.',
      link: 'Volver al inicio',
    },
  ])('warns about the unknown address $path in $stored', async (page) => {
    await start(page.path, page.stored);
    const { documentElement, head, title } = TestBed.inject(DOCUMENT);
    expect(text('h1')).toBe(page.heading);
    expect(text('main p')).toBe(page.message);
    expect(text('main a')).toBe(page.link);
    expect(element.querySelector('main a')?.getAttribute('href')).toBe('/');
    expect(title).toBe(`${page.heading} | BoosterMath`);
    expect(documentElement.lang).toBe(page.stored);
    expect(head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
  });
});
