import { DOCUMENT } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  const open = async (path: string) => {
    await TestBed.inject(Router).navigateByUrl(path);
    await fixture.whenStable();
  };
  const text = (selector: string) => element.querySelector(selector)?.textContent?.trim();
  const switchParts = () =>
    [...element.querySelectorAll('nav > *')].map((part) => part.textContent?.trim());

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
  });

  it.each([
    {
      path: '/',
      tagline: 'Descubre el precio real de cada sobre.',
      parts: ['ES', 'English'],
      current: 'ES',
      navigation: 'Idioma',
      href: '/en/',
      target: 'en',
      title: 'BoosterMath: precio real por sobre de productos TCG',
    },
    {
      path: '/en',
      tagline: 'Find out the real price of every booster pack.',
      parts: ['Español', 'EN'],
      current: 'EN',
      navigation: 'Language',
      href: '/',
      target: 'es',
      title: 'BoosterMath: real price per TCG booster pack',
    },
  ])('shows the home at $path', async (page) => {
    await open(page.path);
    const link = element.querySelector('nav a');
    expect(text('header > :first-child')).toBe('BoosterMath');
    expect(text('h1')).toBe('BoosterMath');
    expect(text('main p')).toBe(page.tagline);
    expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe(page.navigation);
    expect(switchParts()).toEqual(page.parts);
    expect(text('nav [aria-current="true"]')).toBe(page.current);
    expect(link?.getAttribute('href')).toBe(page.href);
    expect(link?.getAttribute('lang')).toBe(page.target);
    expect(link?.getAttribute('hreflang')).toBe(page.target);
    expect(TestBed.inject(DOCUMENT).title).toBe(page.title);
  });

  it.each([
    {
      path: '/nope',
      heading: 'Página no encontrada',
      message: 'La dirección que buscas no existe.',
      link: 'Ir a la portada',
      href: '/',
    },
    {
      path: '/en/nope',
      heading: 'Page not found',
      message: 'The address you are looking for does not exist.',
      link: 'Go to the home page',
      href: '/en/',
    },
  ])('warns about the unknown address $path', async (page) => {
    await open(page.path);
    expect(text('h1')).toBe(page.heading);
    expect(text('main p')).toBe(page.message);
    expect(text('main a')).toBe(page.link);
    expect(element.querySelector('main a')?.getAttribute('href')).toBe(page.href);
    expect(TestBed.inject(DOCUMENT).title).toBe(`${page.heading} | BoosterMath`);
  });

  it('updates the texts and the metadata when the language changes', async () => {
    await open('/');
    await open('/en');
    expect(text('main p')).toBe('Find out the real price of every booster pack.');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('en');
    await open('/');
    expect(text('main p')).toBe('Descubre el precio real de cada sobre.');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('es');
  });
});
