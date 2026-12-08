import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateService,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { DictionaryLoader } from './dictionary-loader';
import { Language } from './language';
import { LanguageService } from './language.service';

const KEY = 'boostermath.v2.language';
const TAGLINES = {
  es: 'Descubre el precio real de cada sobre.',
  en: 'Find out the real price of every booster pack.',
};

describe('LanguageService', () => {
  const start = () => {
    const service = TestBed.inject(LanguageService);
    TestBed.tick();
    return service;
  };
  const choose = (service: LanguageService, language: Language) => {
    service.use(language);
    TestBed.tick();
  };
  const changeElsewhere = (stored: string) => {
    localStorage.setItem(KEY, stored);
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    TestBed.tick();
  };
  const tagline = () => TestBed.inject(TranslateService).instant('home.page.tagline');
  const blockStorage = () =>
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) })],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('starts in Spanish and stores nothing', () => {
    expect(start().language()).toBe('es');
    expect(tagline()).toBe(TAGLINES.es);
    expect(localStorage.length).toBe(0);
  });

  it.each([
    ['es', 'es'],
    ['en', 'en'],
    ['{"v":1,"data":"es"}', 'es'],
    ['{"v":1,"data":"en"}', 'en'],
  ] as const)('AC10 remembers %s', (stored, language) => {
    localStorage.setItem(KEY, stored);
    expect(start().language()).toBe(language);
    expect(tagline()).toBe(TAGLINES[language]);
  });

  it.each(['fr', '', 'EN', 'toString', '{"v":1,"data":"fr"}', '{"v":2,"data":"en"}'])(
    'AC10 ignores the stored value %o until a language is chosen',
    (stored) => {
      localStorage.setItem(KEY, stored);
      const service = start();
      expect(service.language()).toBe('es');
      expect(tagline()).toBe(TAGLINES.es);
      expect(service.hasSaveFailed()).toBe(false);
      expect(localStorage.getItem(KEY)).toBe(stored);
      choose(service, 'en');
      expect(localStorage.getItem(KEY)).toBe('{"v":1,"data":"en"}');
    },
  );

  it('changes the language back and forth and stores it', () => {
    const service = start();
    for (const language of ['en', 'es'] as const) {
      choose(service, language);
      expect(service.language()).toBe(language);
      expect(tagline()).toBe(TAGLINES[language]);
      expect(localStorage.getItem(KEY)).toBe(`{"v":1,"data":"${language}"}`);
    }
  });

  it('AC8 follows the language chosen in another tab', () => {
    const service = start();
    changeElsewhere('{"v":1,"data":"en"}');
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('AC9 keeps the language when another tab leaves a damaged one', () => {
    const service = start();
    choose(service, 'en');
    changeElsewhere('fr');
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('works when the browser blocks the storage', () => {
    const blocked = blockStorage();
    const service = start();
    expect(service.language()).toBe('es');
    choose(service, 'en');
    expect(blocked).toHaveBeenCalled();
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('works without a window', () => {
    vi.spyOn(TestBed.inject(DOCUMENT), 'defaultView', 'get').mockReturnValue(null);
    const service = start();
    choose(service, 'en');
    expect(service.language()).toBe('en');
  });
});
