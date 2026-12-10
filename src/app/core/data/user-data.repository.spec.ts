import { TestBed } from '@angular/core/testing';
import { UserDataRepository } from './user-data.repository';

describe('UserDataRepository', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('AC12 writes nothing when it opens', () => {
    const data = TestBed.inject(UserDataRepository);
    expect(data.expansion('a').value().findings).toEqual([]);
    expect(localStorage.length).toBe(0);
  });

  it('opens each expansion once and keeps them apart', () => {
    const data = TestBed.inject(UserDataRepository);
    const first = data.expansion('a');
    expect(data.expansion('a')).toBe(first);
    expect(first.save({ ...first.value(), ideal: 4 })).toBe('saved');
    expect(data.expansion('b').value().ideal).toBeUndefined();
    expect(Object.keys(localStorage)).toEqual(['boostermath.v2.expansion.a']);
  });

  it('recovers every kind of data', () => {
    const { library, calendar, news, preferences } = TestBed.inject(UserDataRepository);
    const game = { id: 'g', name: 'Mine', icon: '', image: '' };
    const entry = { id: 'm1', date: '2026-01-01', title: 'Mine', color: '#fff' };
    const web = { name: 'Mine', url: 'https://mine.test' };
    expect([
      library.save({ ...library.value(), games: [game] }),
      calendar.save({ mine: [entry], hidden: [] }),
      news.save({ mine: [web], hidden: [] }),
      preferences.save({ isHelpOpen: false, hasSeenNotice: true }),
    ]).toEqual(['saved', 'saved', 'saved', 'saved']);
    TestBed.resetTestingModule();
    const again = TestBed.inject(UserDataRepository);
    expect(again.library.value().games).toEqual([game]);
    expect(again.calendar.value().mine).toEqual([entry]);
    expect(again.news.value().mine).toEqual([web]);
    expect(again.preferences.value()).toEqual({ isHelpOpen: false, hasSeenNotice: true });
  });

  it('AC16 keeps the filters of the lists under their own key', () => {
    const { listFilters } = TestBed.inject(UserDataRepository);
    const chosen = { ...listFilters.value().favorite, sort: 'name' as const };
    expect(localStorage.length).toBe(0);
    expect(listFilters.save({ ...listFilters.value(), favorite: chosen })).toBe('saved');
    expect(Object.keys(localStorage)).toEqual(['boostermath.v2.list-filters']);
    TestBed.resetTestingModule();
    const again = TestBed.inject(UserDataRepository).listFilters.value();
    expect([again.favorite.sort, again.wished.sort]).toEqual(['name', 'list']);
  });
});
