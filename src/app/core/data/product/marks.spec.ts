import {
  groupMarked,
  isMarked,
  readPriority,
  setMark,
  setPriority,
  sortFavorites,
  splitObtained,
} from './marks';
import { ExpansionData, ProductData, expansionDefinition } from '@core/data/user/user-data';

const ID = 'base/box';
const data = (products: ExpansionData['products'] = {}) => ({
  ...expansionDefinition('base').initial,
  products,
});
const marked: ProductData = {
  isFavorite: true,
  priority: 2,
  isWished: true,
  isObtained: true,
};
const row = (name: string, priority: number | null = null) => ({ name, priority });
const names = (rows: { name: string }[]) => rows.map(({ name }) => name);

describe('marks', () => {
  describe('setMark', () => {
    it('AC1 sets the three marks independently, without a priority', () => {
      const favorite = setMark(data(), ID, 'favorite', true);
      const wished = setMark(favorite, ID, 'wished', true);
      expect(setMark(wished, ID, 'obtained', true).products).toStrictEqual({
        [ID]: { isFavorite: true, isWished: true, isObtained: true },
      });
    });

    it('AC2 removes only the mark that is turned off', () => {
      const before = data({ [ID]: marked, other: marked });
      expect(setMark(before, ID, 'wished', false).products).toStrictEqual({
        [ID]: { isFavorite: true, priority: 2, isObtained: true },
        other: marked,
      });
      expect(setMark(before, ID, 'obtained', false).products[ID]).toStrictEqual({
        isFavorite: true,
        priority: 2,
        isWished: true,
      });
    });

    it('AC2 drops a product left without data', () => {
      const before = data({ [ID]: { isWished: true } });
      expect(setMark(before, ID, 'wished', false).products).toStrictEqual({});
    });

    it('AC5 forgets the priority when the favorite is removed', () => {
      const off = setMark(data({ [ID]: { ...marked, notes: 'n' } }), ID, 'favorite', false);
      expect(off.products[ID]).toStrictEqual({ isWished: true, isObtained: true, notes: 'n' });
      expect(setMark(off, ID, 'favorite', true).products[ID].priority).toBeUndefined();
    });

    it('returns the same data when nothing changes', () => {
      const before = data({ [ID]: marked });
      expect(setMark(before, ID, 'favorite', true)).toBe(before);
      expect(setMark(before, 'other', 'wished', false)).toBe(before);
    });
  });

  describe('setPriority', () => {
    it('writes and removes the priority of a favorite', () => {
      const before = data({ [ID]: { isFavorite: true } });
      const next = setPriority(before, ID, 3);
      expect(next.products[ID]).toStrictEqual({ isFavorite: true, priority: 3 });
      expect(setPriority(next, ID, null).products[ID]).toStrictEqual({ isFavorite: true });
    });

    it('returns the same data without a favorite or without a change', () => {
      const before = data({ [ID]: { isWished: true }, fav: marked });
      expect(setPriority(before, ID, 1)).toBe(before);
      expect(setPriority(before, 'missing', 1)).toBe(before);
      expect(setPriority(before, 'fav', 2)).toBe(before);
    });
  });

  describe('readPriority', () => {
    it.each([
      ['', null],
      ['   ', null],
      ['1', 1],
      [' 12 ', 12],
    ])('AC4 reads %j', (text, value) => {
      expect(readPriority(text)).toStrictEqual({ value });
    });

    it.each(['0', '-1', '1,5', '1.5', 'abc', '2a', '1e3', '9'.repeat(400)])(
      'AC4 rejects %j',
      (text) => {
        expect(readPriority(text)).toBe('invalid');
      },
    );
  });

  describe('isMarked', () => {
    it('tells each mark apart', () => {
      const product = { isFavorite: false, isWished: true, isObtained: false };
      expect(isMarked(product, 'wished')).toBe(true);
      expect(isMarked(product, 'favorite')).toBe(false);
      expect(isMarked(product, 'obtained')).toBe(false);
    });
  });

  describe('sortFavorites', () => {
    it('AC6 sorts by priority, then the rest by name', () => {
      const rows = [row('d'), row('c', 2), row('b'), row('z', 1), row('a', 10)];
      expect(names(sortFavorites(rows, 'es'))).toEqual(['z', 'c', 'a', 'b', 'd']);
      expect(names(rows)).toEqual(['d', 'c', 'b', 'z', 'a']);
    });

    it('AC6 breaks ties with the alphabet of the language', () => {
      const rows = [row('ña', 1), row('nz', 1), row('ña'), row('nz')];
      expect(names(sortFavorites(rows, 'es'))).toEqual(['nz', 'ña', 'nz', 'ña']);
      expect(names(sortFavorites(rows, 'en'))).toEqual(['ña', 'nz', 'ña', 'nz']);
    });
  });

  describe('splitObtained', () => {
    it('AC12 separates obtained rows keeping their order', () => {
      const rows = ['A', 'B', 'C', 'D'].map((name) => ({
        name,
        isObtained: name === 'A' || name === 'C',
      }));
      const { pending, obtained } = splitObtained(rows);
      expect(names(pending)).toEqual(['B', 'D']);
      expect(names(obtained)).toEqual(['A', 'C']);
    });
  });

  describe('groupMarked', () => {
    it('AC7 AC8 groups marked rows in the received order, without empty groups', () => {
      const games = [
        {
          game: 'pokemon',
          expansions: [
            { expansion: 'new', rows: ['b', 'skip', 'a'] },
            { expansion: 'empty', rows: ['skip'] },
          ],
        },
        { game: 'none', expansions: [] },
        { game: 'magic', expansions: [{ expansion: 'old', rows: ['c'] }] },
      ];
      expect(groupMarked(games, (name) => name !== 'skip')).toEqual([
        { game: 'pokemon', expansion: 'new', rows: ['b', 'a'] },
        { game: 'magic', expansion: 'old', rows: ['c'] },
      ]);
    });
  });
});
