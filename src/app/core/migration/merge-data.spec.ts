import { ExpansionData, LIBRARY } from '@core/data/user-data';
import { mergeExpansions, mergeLibraries } from './merge-data';

const data = (change: Partial<ExpansionData> = {}) => ({
  seedRevision: 0,
  seedKeys: [],
  findings: [],
  products: {},
  rates: {},
  ...change,
});

describe('mergeExpansions', () => {
  it('AC5 remembers the seeds of both, so a deleted one does not return', () => {
    expect(
      mergeExpansions(
        data({ seedRevision: 1, seedKeys: ['saved', 'both'] }),
        data({ seedRevision: 2, seedKeys: ['both', 'old'] }),
      ),
    ).toMatchObject({ seedRevision: 2, seedKeys: ['saved', 'both', 'old'] });
    expect(mergeExpansions(data({ seedRevision: 3 }), data()).seedRevision).toBe(3);
  });

  it('prefers what the user saved and completes it with the old data', () => {
    expect(
      mergeExpansions(
        data({
          ideal: 3,
          rates: { JPY: 1 },
          products: { x: { notes: 'saved', edits: { name: 'Saved' } } },
        }),
        data({
          ideal: 9,
          max: 9,
          rates: { JPY: 9, CNY: 9 },
          products: {
            x: { notes: 'old', photo: 'old', edits: { name: 'Old', origin: 'Old' } },
            y: { isWished: true },
          },
        }),
      ),
    ).toMatchObject({
      ideal: 3,
      max: 9,
      rates: { JPY: 1, CNY: 9 },
      products: {
        x: { notes: 'saved', photo: 'old', edits: { name: 'Saved', origin: 'Old' } },
        y: { isWished: true },
      },
    });
  });
});

describe('mergeLibraries', () => {
  it('prefers what the user saved and completes it with the old data', () => {
    const game = (id: string, name: string) => ({ id, name, icon: '', image: '' });
    expect(
      mergeLibraries(
        { ...LIBRARY.initial, game: 'saved', games: [game('a', 'Saved')], hiddenGames: ['x'] },
        {
          ...LIBRARY.initial,
          game: 'old',
          expansion: 'old',
          games: [game('a', 'Old'), game('b', 'Old')],
          hiddenGames: ['x', 'y'],
        },
      ),
    ).toMatchObject({
      game: 'saved',
      expansion: 'old',
      games: [game('a', 'Saved'), game('b', 'Old')],
      hiddenGames: ['x', 'y'],
    });
  });
});
