import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateService,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { DictionaryLoader } from './dictionary-loader';
import { LanguageService } from './language.service';

const KEY = 'boostermath.v2.language';
const TAGLINES = {
  es: 'Descubre el precio real de cada sobre.',
  en: 'Find out the real price of every booster pack.',
};

describe('LanguageService', () => {
  const start = () => TestBed.inject(LanguageService);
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

  it.each(['es', 'en'] as const)('remembers %s', (language) => {
    localStorage.setItem(KEY, language);
    expect(start().language()).toBe(language);
    expect(tagline()).toBe(TAGLINES[language]);
  });

  it.each(['fr', '', 'EN', 'toString'])('ignores the stored value %o', (stored) => {
    localStorage.setItem(KEY, stored);
    expect(start().language()).toBe('es');
    expect(tagline()).toBe(TAGLINES.es);
  });

  it('changes the language back and forth and stores it', () => {
    const service = start();
    for (const language of ['en', 'es'] as const) {
      service.use(language);
      expect(service.language()).toBe(language);
      expect(tagline()).toBe(TAGLINES[language]);
      expect(localStorage.getItem(KEY)).toBe(language);
    }
  });

  it('works when the browser blocks the storage', () => {
    const blocked = blockStorage();
    const service = start();
    expect(service.language()).toBe('es');
    service.use('en');
    expect(blocked).toHaveBeenCalled();
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('works without a window', () => {
    vi.spyOn(TestBed.inject(DOCUMENT), 'defaultView', 'get').mockReturnValue(null);
    const service = start();
    service.use('en');
    expect(service.language()).toBe('en');
  });
});
