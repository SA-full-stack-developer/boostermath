import { TestBed } from '@angular/core/testing';
import { LanguageService } from '@core/i18n/language.service';
import { provideTranslateService } from '@ngx-translate/core';
import { Announcer } from './announcer';

describe('Announcer', () => {
  const setup = () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    return {
      announcer: TestBed.inject(Announcer),
      language: TestBed.inject(LanguageService),
    };
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('AC6 starts empty and writes the confirmation a moment after announcing it', () => {
    const { announcer } = setup();
    expect(announcer.message()).toBe('');
    announcer.announce('saved');
    expect(announcer.message()).toBe('');
    vi.advanceTimersByTime(99);
    expect(announcer.message()).toBe('');
    vi.advanceTimersByTime(1);
    expect(announcer.message()).toBe('Guardado');
  });

  it.each([
    ['saved', 'Saved'],
    ['deleted', 'Deleted'],
    ['hidden', 'Hidden'],
    ['restored', 'Restored'],
  ] as const)('AC6 announces %s in the language of that moment', async (kind, text) => {
    const { announcer, language } = setup();
    await language.use('en');
    announcer.announce(kind);
    vi.runAllTimers();
    expect(announcer.message()).toBe(text);
  });

  it('AC6 empties and writes again when the same confirmation is repeated', () => {
    const { announcer } = setup();
    announcer.announce('deleted');
    vi.runAllTimers();
    announcer.announce('deleted');
    expect(announcer.message()).toBe('');
    vi.runAllTimers();
    expect(announcer.message()).toBe('Borrado');
  });

  it('AC6 keeps only the last of two pending confirmations', () => {
    const { announcer } = setup();
    announcer.announce('saved');
    vi.advanceTimersByTime(50);
    announcer.announce('hidden');
    vi.advanceTimersByTime(50);
    expect(announcer.message()).toBe('');
    vi.advanceTimersByTime(50);
    expect(announcer.message()).toBe('Oculto');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('shows a visible notice with the product name and hides it after one second', () => {
    const { announcer } = setup();
    announcer.notify('missing {{name}}', 'Box $&');
    expect(announcer.notice()).toBe('missing Box $&');
    vi.advanceTimersByTime(999);
    expect(announcer.notice()).not.toBe('');
    vi.advanceTimersByTime(1);
    expect(announcer.notice()).toBe('');
  });
});
