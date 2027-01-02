import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MotionService } from './motion.service';

const KEY = 'boostermath.v2.motion';

const systemQuery = (matches: boolean) => Object.assign(new EventTarget(), { matches });

const stubSystem = (matches: boolean) => {
  const query = systemQuery(matches);
  const matchMedia = vi.fn(() => query);
  vi.stubGlobal('matchMedia', matchMedia);
  const change = (next: boolean) => {
    query.matches = next;
    query.dispatchEvent(Object.assign(new Event('change'), { matches: next }));
  };
  return { matchMedia, change };
};

const stored = (value: string) => localStorage.setItem(KEY, `{"v":1,"data":"${value}"}`);

const attribute = () => document.documentElement.getAttribute('data-motion');

const start = () => {
  const service = TestBed.inject(MotionService);
  TestBed.tick();
  return service;
};

describe('MotionService', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
  });

  it.each([
    { saved: 'system', system: true, isReduced: true },
    { saved: 'system', system: false, isReduced: false },
    { saved: 'reduced', system: false, isReduced: true },
    { saved: 'full', system: true, isReduced: false },
  ])(
    '4b-7 is $isReduced with $saved saved and the system asking $system',
    ({ saved, system, isReduced }) => {
      const { matchMedia } = stubSystem(system);
      stored(saved);
      expect(start().isReduced()).toBe(isReduced);
      expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
      expect(attribute()).toBe(isReduced ? 'reduced' : null);
    },
  );

  it('4b-7 follows the system while nothing has been chosen', () => {
    const { change } = stubSystem(false);
    const service = start();
    change(true);
    TestBed.tick();
    expect(service.isReduced()).toBe(true);
    expect(attribute()).toBe('reduced');
    change(false);
    TestBed.tick();
    expect(service.isReduced()).toBe(false);
    expect(attribute()).toBeNull();
  });

  it.each([
    { isReduced: true, saved: 'reduced' },
    { isReduced: false, saved: 'full' },
  ])('4b-7 saves $saved and keeps it over the system', ({ isReduced, saved }) => {
    const { change } = stubSystem(!isReduced);
    const service = start();
    service.use(isReduced);
    TestBed.tick();
    expect(localStorage.getItem(KEY)).toBe(`{"v":1,"data":"${saved}"}`);
    change(isReduced);
    change(!isReduced);
    TestBed.tick();
    expect(service.isReduced()).toBe(isReduced);
    expect(attribute()).toBe(isReduced ? 'reduced' : null);
  });

  it('4b-7 says when the choice could not be saved, and the choice still applies', () => {
    stubSystem(false);
    const service = start();
    expect(service.hasSaveFailed()).toBe(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    service.use(true);
    TestBed.tick();
    expect(service.hasSaveFailed()).toBe(true);
    expect(service.isReduced()).toBe(true);
  });

  it('4b-7 takes a damaged value as nothing chosen', () => {
    stubSystem(true);
    stored('azul');
    expect(start().isReduced()).toBe(true);
  });

  it('4b-7 does not count the system where there is no matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(start().isReduced()).toBe(false);
    expect(attribute()).toBeNull();
  });

  it('4b-7 animates on the server', () => {
    stubSystem(true);
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: document.implementation.createHTMLDocument() }],
    });
    expect(start().isReduced()).toBe(false);
  });
});
