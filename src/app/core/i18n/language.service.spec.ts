import { ApplicationRef, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { DICTIONARIES } from '@testing/dictionaries';
import { provideTestTranslate } from '@testing/translate';
import { DictionaryLoader } from './dictionary-loader';
import { Language } from './language';
import { LanguageService } from './language.service';

const KEY = 'boostermath.v2.language';
const TAGLINES = {
  es: 'Descubre el precio real de cada sobre.',
  en: 'Find out the real price of every booster.',
};

describe('LanguageService', () => {
  const settle = () => TestBed.inject(ApplicationRef).whenStable();
  const start = async () => {
    const service = TestBed.inject(LanguageService);
    TestBed.tick();
    await settle();
    return service;
  };
  const choose = async (service: LanguageService, language: Language) => {
    await service.use(language);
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
  const stored = (language: Language) => `{"v":1,"data":"${language}"}`;

  const useManualLoader = () => {
    const calls: Language[] = [];
    const waiting: {
      language: Language;
      resolve: () => void;
      reject: () => void;
    }[] = [];
    const loader = {
      load: (language: Language) => {
        calls.push(language);
        if (language === 'es') return Promise.resolve(DICTIONARIES.es);
        return new Promise((resolve, reject) =>
          waiting.push({
            language,
            resolve: () => resolve(DICTIONARIES[language]),
            reject: () => reject(new Error('offline')),
          }),
        );
      },
    };
    TestBed.configureTestingModule({
      providers: [{ provide: DictionaryLoader, useValue: loader }],
    });
    return { calls, waiting };
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideTestTranslate()],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('starts in Spanish and stores nothing', async () => {
    expect((await start()).language()).toBe('es');
    expect(tagline()).toBe(TAGLINES.es);
    expect(localStorage.length).toBe(0);
  });

  it.each([
    ['es', 'es'],
    ['en', 'en'],
    ['{"v":1,"data":"es"}', 'es'],
    ['{"v":1,"data":"en"}', 'en'],
  ] as const)('AC10 remembers %s', async (value, language) => {
    localStorage.setItem(KEY, value);
    expect((await start()).language()).toBe(language);
    expect(tagline()).toBe(TAGLINES[language]);
  });

  it.each(['fr', '', 'EN', 'toString', '{"v":1,"data":"fr"}', '{"v":2,"data":"en"}'])(
    'AC10 ignores the stored value %o until a language is chosen',
    async (value) => {
      localStorage.setItem(KEY, value);
      const service = await start();
      expect(service.language()).toBe('es');
      expect(tagline()).toBe(TAGLINES.es);
      expect(service.hasSaveFailed()).toBe(false);
      expect(localStorage.getItem(KEY)).toBe(value);
      await choose(service, 'en');
      expect(localStorage.getItem(KEY)).toBe('{"v":1,"data":"en"}');
    },
  );

  it('changes the language back and forth and stores it', async () => {
    const service = await start();
    for (const language of ['en', 'es'] as const) {
      await choose(service, language);
      expect(service.language()).toBe(language);
      expect(tagline()).toBe(TAGLINES[language]);
      expect(localStorage.getItem(KEY)).toBe(`{"v":1,"data":"${language}"}`);
    }
  });

  it('AC8 follows the language chosen in another tab', async () => {
    const service = await start();
    changeElsewhere('{"v":1,"data":"en"}');
    await settle();
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('AC9 keeps the language when another tab leaves a damaged one', async () => {
    const service = await start();
    await choose(service, 'en');
    changeElsewhere('fr');
    await settle();
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('works when the browser blocks the storage', async () => {
    const blocked = blockStorage();
    const service = await start();
    expect(service.language()).toBe('es');
    await choose(service, 'en');
    expect(blocked).toHaveBeenCalled();
    expect(service.language()).toBe('en');
    expect(tagline()).toBe(TAGLINES.en);
  });

  it('works without a window', async () => {
    vi.spyOn(TestBed.inject(DOCUMENT), 'defaultView', 'get').mockReturnValue(null);
    const service = await start();
    await choose(service, 'en');
    expect(service.language()).toBe('en');
  });

  describe('loading the dictionary', () => {
    it('IB-5 has Spanish at once, without asking the loader', () => {
      const { calls } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      expect(service.language()).toBe('es');
      expect(service.dictionary()).toBe(DICTIONARIES.es);
      expect(tagline()).toBe(TAGLINES.es);
      expect(calls).toEqual([]);
    });

    it('IB-5 loads English later, then stores it and shows it', async () => {
      const { calls, waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const done = service.use('en');
      expect(calls).toEqual(['en']);
      expect(service.language()).toBe('es');
      expect(tagline()).toBe(TAGLINES.es);
      expect(localStorage.getItem(KEY)).toBeNull();
      waiting[0].resolve();
      await done;
      expect(service.language()).toBe('en');
      expect(service.dictionary()).toBe(DICTIONARIES.en);
      expect(tagline()).toBe(TAGLINES.en);
      expect(localStorage.getItem(KEY)).toBe(stored('en'));
    });

    it('IB-5 never shows the language apart from its dictionary, not even for the pipe', async () => {
      const { waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const translate = TestBed.inject(TranslateService);
      const seen: unknown[] = [];
      translate.onLangChange.subscribe(({ lang }) =>
        seen.push([
          lang,
          service.language(),
          service.dictionary() === DICTIONARIES[lang as Language],
          translate.instant('home.page.tagline'),
        ]),
      );
      const done = service.use('en');
      waiting[0].resolve();
      await done;
      expect(seen).toEqual([['en', 'en', true, TAGLINES.en]]);
    });

    it('IB-5 lets the last of two requests win and the earlier one change nothing', async () => {
      const { waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const first = service.use('en');
      const second = service.use('es');
      await second;
      expect(service.language()).toBe('es');
      waiting[0].resolve();
      await first;
      TestBed.tick();
      expect(service.language()).toBe('es');
      expect(tagline()).toBe(TAGLINES.es);
      expect(localStorage.getItem(KEY)).toBe(stored('es'));
    });

    it('IB-6 shows no warning when an earlier request fails after Spanish was chosen', async () => {
      const { waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const first = service.use('en');
      await service.use('es');
      waiting[0].reject();
      await first;
      TestBed.tick();
      expect(service.language()).toBe('es');
      expect(service.hasLoadFailed()).toBe(false);
    });

    it('IB-6 shows no warning when an earlier request times out after Spanish was chosen', async () => {
      vi.useFakeTimers();
      try {
        useManualLoader();
        const service = TestBed.inject(LanguageService);
        const first = service.use('en');
        await service.use('es');
        await vi.advanceTimersByTimeAsync(5000);
        await first;
        TestBed.tick();
        expect(service.language()).toBe('es');
        expect(service.hasLoadFailed()).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });

    it('IB-5 follows another tab once per change, without storing anything', async () => {
      const { calls, waiting } = useManualLoader();
      const service = await start();
      changeElsewhere(stored('en'));
      expect(calls).toEqual(['en']);
      waiting[0].resolve();
      await settle();
      TestBed.tick();
      expect(service.language()).toBe('en');
      expect(calls).toEqual(['en']);
      expect(localStorage.getItem(KEY)).toBe(stored('en'));
    });

    it('IB-5 loads once for a seeded English without start(), and only once', async () => {
      const { calls, waiting } = useManualLoader();
      localStorage.setItem(KEY, stored('en'));
      const service = TestBed.inject(LanguageService);
      TestBed.tick();
      expect(calls).toEqual(['en']);
      waiting[0].resolve();
      await settle();
      TestBed.tick();
      expect(service.language()).toBe('en');
      expect(calls).toEqual(['en']);
    });

    it('IB-4 loads once with start() and the first cycle does not ask again', async () => {
      const { calls, waiting } = useManualLoader();
      localStorage.setItem(KEY, stored('en'));
      const service = TestBed.inject(LanguageService);
      const done = service.start();
      TestBed.tick();
      expect(calls).toEqual(['en']);
      waiting[0].resolve();
      await done;
      TestBed.tick();
      expect(service.language()).toBe('en');
      expect(calls).toEqual(['en']);
    });

    it('IB-4 finishes at once without loading when the stored language is the shown one', async () => {
      const { calls } = useManualLoader();
      await TestBed.inject(LanguageService).start();
      expect(calls).toEqual([]);
    });

    it('IB-5 asks once when the user picks English, not again for the stored change', async () => {
      const { calls, waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const done = service.use('en');
      waiting[0].resolve();
      await done;
      TestBed.tick();
      await settle();
      expect(calls).toEqual(['en']);
    });

    it('IB-6 stays in Spanish, stores nothing and warns when picking English fails', async () => {
      const { waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      expect(service.hasLoadFailed()).toBe(false);
      const done = service.use('en');
      waiting[0].reject();
      await done;
      TestBed.tick();
      expect(service.language()).toBe('es');
      expect(tagline()).toBe(TAGLINES.es);
      expect(localStorage.getItem(KEY)).toBeNull();
      expect(service.hasLoadFailed()).toBe(true);
    });

    it('IB-6 opens in Spanish with the warning and keeps the stored English when it fails', async () => {
      const { calls, waiting } = useManualLoader();
      localStorage.setItem(KEY, stored('en'));
      const service = TestBed.inject(LanguageService);
      const done = service.start();
      waiting[0].reject();
      await done;
      TestBed.tick();
      await settle();
      expect(service.language()).toBe('es');
      expect(service.hasLoadFailed()).toBe(true);
      expect(localStorage.getItem(KEY)).toBe(stored('en'));
      expect(calls).toEqual(['en']);
    });

    it('IB-6 stays as it was, with the warning, when another tab chose English and it fails', async () => {
      const { waiting } = useManualLoader();
      const service = await start();
      changeElsewhere(stored('en'));
      waiting[0].reject();
      await settle();
      expect(service.language()).toBe('es');
      expect(service.hasLoadFailed()).toBe(true);
      expect(localStorage.getItem(KEY)).toBe(stored('en'));
    });

    it('IB-6 tries again when another tab chooses English after a failed pick', async () => {
      const { calls, waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const done = service.use('en');
      waiting[0].reject();
      await done;
      TestBed.tick();
      changeElsewhere(stored('en'));
      expect(calls).toEqual(['en', 'en']);
      waiting[1].resolve();
      await settle();
      expect(service.language()).toBe('en');
      expect(service.hasLoadFailed()).toBe(false);
    });

    it('IB-6 removes the warning when another try starts or Spanish is chosen', async () => {
      const { waiting } = useManualLoader();
      const service = TestBed.inject(LanguageService);
      const failed = service.use('en');
      waiting[0].reject();
      await failed;
      expect(service.hasLoadFailed()).toBe(true);
      const retry = service.use('en');
      expect(service.hasLoadFailed()).toBe(false);
      waiting[1].reject();
      await retry;
      expect(service.hasLoadFailed()).toBe(true);
      await service.use('es');
      expect(service.hasLoadFailed()).toBe(false);
    });

    describe('the limit of five seconds', () => {
      beforeEach(() => vi.useFakeTimers());
      afterEach(() => vi.useRealTimers());

      it('IB-15 opens in Spanish with the warning after 5 s and keeps the stored English', async () => {
        const { calls, waiting } = useManualLoader();
        localStorage.setItem(KEY, stored('en'));
        const service = TestBed.inject(LanguageService);
        let isDone = false;
        void service.start().then(() => (isDone = true));
        await vi.advanceTimersByTimeAsync(4999);
        expect(isDone).toBe(false);
        expect(service.hasLoadFailed()).toBe(false);
        await vi.advanceTimersByTimeAsync(1);
        expect(isDone).toBe(true);
        expect(service.language()).toBe('es');
        expect(service.hasLoadFailed()).toBe(true);
        expect(localStorage.getItem(KEY)).toBe(stored('en'));
        waiting[0].resolve();
        await vi.advanceTimersByTimeAsync(0);
        TestBed.tick();
        expect(service.language()).toBe('es');
        expect(tagline()).toBe(TAGLINES.es);
        expect(calls).toEqual(['en']);
      });

      it('IB-15 stays in Spanish after 5 s when another tab chose English and it does not arrive', async () => {
        const { waiting } = useManualLoader();
        const service = TestBed.inject(LanguageService);
        TestBed.tick();
        changeElsewhere(stored('en'));
        await vi.advanceTimersByTimeAsync(4999);
        expect(service.language()).toBe('es');
        expect(service.hasLoadFailed()).toBe(false);
        await vi.advanceTimersByTimeAsync(1);
        expect(service.language()).toBe('es');
        expect(service.hasLoadFailed()).toBe(true);
        expect(localStorage.getItem(KEY)).toBe(stored('en'));
        waiting[0].resolve();
        await vi.advanceTimersByTimeAsync(0);
        TestBed.tick();
        expect(service.language()).toBe('es');
      });

      it('IB-6 stays in Spanish after 5 s without storing English when picking it does not arrive', async () => {
        const { waiting } = useManualLoader();
        const service = TestBed.inject(LanguageService);
        let isDone = false;
        void service.use('en').then(() => (isDone = true));
        await vi.advanceTimersByTimeAsync(4999);
        expect(isDone).toBe(false);
        await vi.advanceTimersByTimeAsync(1);
        expect(isDone).toBe(true);
        expect(service.language()).toBe('es');
        expect(service.hasLoadFailed()).toBe(true);
        expect(localStorage.getItem(KEY)).toBeNull();
        waiting[0].resolve();
        await vi.advanceTimersByTimeAsync(0);
        TestBed.tick();
        expect(service.language()).toBe('es');
        expect(localStorage.getItem(KEY)).toBeNull();
      });

      it('IB-15 leaves no timer behind when English arrives in time', async () => {
        const { waiting } = useManualLoader();
        const service = TestBed.inject(LanguageService);
        const before = vi.getTimerCount();
        const done = service.use('en');
        expect(vi.getTimerCount()).toBe(before + 1);
        waiting[0].resolve();
        await done;
        expect(service.language()).toBe('en');
        expect(vi.getTimerCount()).toBe(before);
        await vi.advanceTimersByTimeAsync(10_000);
        expect(service.hasLoadFailed()).toBe(false);
        expect(service.language()).toBe('en');
      });
    });
  });
});
