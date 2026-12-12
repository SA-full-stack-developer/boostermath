import { DOCUMENT } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { catalogOf } from '@testing/catalog-fixture';
import { of } from 'rxjs';
import { App } from './app';
import { appConfig } from './app.config';

const CATALOG = catalogOf([], []);
const STORAGE_KEY = 'boostermath.v2.language';
const SPANISH = {
  language: 'es',
  tagline: 'Descubre el precio real de cada sobre.',
  options: ['ES', 'English'],
  current: ['ES'],
  group: 'Idioma',
  title: 'BoosterMath: precio real por sobre de productos TCG',
  canonical: 'https://boostermath.com.es/',
};
const ENGLISH = {
  language: 'en',
  tagline: 'Find out the real price of every booster.',
  options: ['Español', 'EN'],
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
  const text = (selector: string) => element.querySelector(selector)?.textContent?.trim();
  const texts = (selector: string) =>
    [...element.querySelectorAll(selector)].map((part) => part.textContent?.trim());
  const state = () => {
    const document = TestBed.inject(DOCUMENT);
    return {
      language: document.documentElement.lang,
      tagline: text('main p'),
      options: texts('header [role="group"] button'),
      current: texts('header [aria-current="true"]'),
      group: element.querySelector('header [role="group"]')?.getAttribute('aria-label'),
      title: document.title,
      canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    };
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the home in Spanish by default', async () => {
    await start('/');
    expect(text('header > :first-child')).toBe('BoosterMath');
    expect(text('h1')).toBe('BoosterMath');
    expect(state()).toEqual(SPANISH);
  });

  it('shows the home in the remembered language', async () => {
    await start('/', 'en');
    expect(state()).toEqual(ENGLISH);
  });

  it('changes texts and metadata, but not the address, with the language', async () => {
    await start('/');
    await choose('English');
    expect(state()).toEqual(ENGLISH);
    await choose('Español');
    expect(state()).toEqual(SPANISH);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('warns only while the language cannot be saved', async () => {
    await start('/');
    expect(text('[role="status"]')).toBe('');
    const blocked = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    await choose('English');
    expect(text('[role="status"]')).toBe('Your language could not be saved in this browser.');
    blocked.mockRestore();
    await choose('Español');
    expect(text('[role="status"]')).toBe('');
  });

  it('keeps the chosen button in place so it does not lose the focus', async () => {
    await start('/');
    const button = element.querySelectorAll('header [role="group"] button')[1];
    await choose('English');
    expect(element.querySelectorAll('header [role="group"] button')[1]).toBe(button);
  });

  it('names each language option in its own language', async () => {
    await start('/');
    const languages = [...element.querySelectorAll('header [role="group"] button')].map((button) =>
      button.getAttribute('lang'),
    );
    expect(languages).toEqual(['es', 'en']);
  });

  it.each([
    {
      path: '/nope',
      stored: 'es',
      heading: 'Página no encontrada',
      message: 'La dirección que buscas no existe.',
      link: 'Ir a la portada',
    },
    {
      path: '/nope',
      stored: 'en',
      heading: 'Page not found',
      message: 'The address you are looking for does not exist.',
      link: 'Go to the home page',
    },
    {
      path: '/en',
      stored: 'es',
      heading: 'Página no encontrada',
      message: 'La dirección que buscas no existe.',
      link: 'Ir a la portada',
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
