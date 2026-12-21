import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BoosterPack } from '../booster-pack/booster-pack';
import { PackArt } from './pack-art';

const LOGO = 'https://a.test/logo.png';

const observers: FakeObserver[] = [];

class FakeObserver {
  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    private readonly _callback: (entries: { isIntersecting: boolean }[]) => void,
    readonly options: IntersectionObserverInit,
  ) {
    observers.push(this);
  }

  cross(isIntersecting: boolean) {
    this._callback([{ isIntersecting }]);
  }
}

const render = async (logo?: string, inputs: { shortName?: string; isShort?: boolean } = {}) => {
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideTranslateService()] });
  const fixture = TestBed.createComponent(BoosterPack);
  fixture.componentRef.setInput('gameId', 'pokemon');
  fixture.componentRef.setInput('expansion', {
    id: 'x',
    name: 'Flowing Fists',
    shortName: inputs.shortName,
    logo,
  });
  fixture.componentRef.setInput('isShort', inputs.isShort ?? false);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { fixture, element, logoImage: () => element.querySelector(`img[src="${LOGO}"]`) };
};

const fallbackText = (element: HTMLElement) =>
  element.querySelector('[aria-hidden="true"]')?.textContent?.trim();

describe('BoosterPack', () => {
  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal('IntersectionObserver', FakeObserver);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('4a-11 asks for no logo until the pack gets near the screen', async () => {
    const { fixture, element, logoImage } = await render(LOGO);
    const [observer] = observers;
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/juegos/pokemon/x');
    expect(observer.observe).toHaveBeenCalledWith(element.querySelector('app-pack-art'));
    expect(observer.options.rootMargin).toBe('0px 0px 25% 0px');
    observer.cross(false);
    await fixture.whenStable();
    expect(logoImage()).toBeNull();
    observer.cross(true);
    await fixture.whenStable();
    expect(logoImage()).not.toBeNull();
    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('4a-11 stops watching when the pack goes away', async () => {
    const { fixture } = await render(LOGO);
    fixture.destroy();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });

  it('4a-11 shows the logo from the start without an observer', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { logoImage } = await render(LOGO);
    expect(logoImage()).not.toBeNull();
  });

  it('4a-4 writes the name over a pack without a logo from the start', async () => {
    const { element } = await render();
    expect(fallbackText(element)).toBe('Flowing Fists');
  });

  it.each([
    { shortName: 'Fists', isShort: true, shown: 'Fists' },
    { shortName: 'Fists', isShort: false, shown: 'Flowing Fists' },
    { shortName: undefined, isShort: true, shown: 'Flowing Fists' },
  ])(
    '4a-4 writes $shown when isShort is $isShort and the short name is $shortName',
    async (row) => {
      const { element } = await render(undefined, row);
      expect(fallbackText(element)).toBe(row.shown);
      expect(element.querySelector('b')?.textContent?.trim()).toBe(row.shown);
    },
  );
});

describe('PackArt', () => {
  beforeEach(() => vi.stubGlobal('IntersectionObserver', FakeObserver));

  afterEach(() => vi.unstubAllGlobals());

  it.each([
    { isEager: false, images: 0 },
    { isEager: true, images: 1 },
  ])(
    '4b-1 shows $images logo before getting near when isEager is $isEager',
    async ({ isEager, images }) => {
      TestBed.configureTestingModule({ providers: [provideTranslateService()] });
      const fixture = TestBed.createComponent(PackArt);
      fixture.componentRef.setInput('expansion', { id: 'x', name: 'Flowing Fists', logo: LOGO });
      fixture.componentRef.setInput('name', 'Flowing Fists');
      fixture.componentRef.setInput('isEager', isEager);
      await fixture.whenStable();
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelectorAll(`img[src="${LOGO}"]`)).toHaveLength(images);
    },
  );
});
