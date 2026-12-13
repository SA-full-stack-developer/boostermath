import { RATES } from '@core/data/rates/rates';
import {
  CALENDAR,
  ExpansionData,
  LIBRARY,
  NEWS,
  expansionDefinition,
} from '@core/data/user/user-data';
import { Snapshot } from './backup-merge';
import { resetAll, resetExpansion } from './backup-reset';

const valid = <T>(value: T) => ({ status: 'valid' as const, value });

const used = (id: string): ExpansionData => ({
  seedRevision: 3,
  seedKeys: ['k'],
  findings: [],
  products: { [`${id}/box`]: { isFavorite: true } },
  rates: { JPY: 190 },
  ideal: 5,
  max: 9,
});

const restored = (id: string) => valid({ ...expansionDefinition(id).initial, rates: { JPY: 190 } });

const library = {
  ...LIBRARY.initial,
  games: [{ id: 'mio', name: 'Mío', icon: '', image: '' }],
  expansionEdits: { base: { name: 'Otra' }, more: { name: 'Más' }, mia: { name: 'Mía' } },
};

const snapshot = (): Snapshot => ({
  library: valid(library),
  calendar: valid({ mine: [], hidden: ['c1'] }),
  news: valid(NEWS.initial),
  rates: valid(RATES.initial),
  expansions: { base: valid(used('base')), more: valid(used('more')), mia: valid(used('mia')) },
});

describe('resetExpansion', () => {
  it('AC9 leaves the expansion as the first time and keeps its rates and the rest', () => {
    const current = snapshot();
    const next = resetExpansion(current, 'base');
    expect(next.expansions['base']).toEqual(restored('base'));
    expect(next.library).toEqual(
      valid({ ...library, expansionEdits: { more: { name: 'Más' }, mia: { name: 'Mía' } } }),
    );
    expect(next.expansions['more']).toBe(current.expansions['more']);
    expect([next.calendar, next.news, next.rates]).toEqual([
      current.calendar,
      current.news,
      current.rates,
    ]);
    expect(current).toEqual(snapshot());
  });

  it('does not create a key or rewrite the library when there is nothing to remove', () => {
    const current = { ...snapshot(), library: valid(LIBRARY.initial), expansions: {} };
    const next = resetExpansion(current, 'base');
    expect(next.expansions).toEqual({});
    expect(next.library).toBe(current.library);
  });

  it('AC9 removes the library edit of an expansion with no stored data', () => {
    const next = resetExpansion({ ...snapshot(), expansions: {} }, 'base');
    expect(next.expansions).toEqual({});
    expect(next.library).toEqual(
      valid({ ...library, expansionEdits: { more: { name: 'Más' }, mia: { name: 'Mía' } } }),
    );
  });

  it.each(['damaged', 'newer'] as const)(
    'replaces a %s expansion with the initial one',
    (status) => {
      const next = resetExpansion({ ...snapshot(), expansions: { base: { status } } }, 'base');
      expect(next.expansions['base']).toEqual(valid(expansionDefinition('base').initial));
    },
  );

  it.each(['damaged', 'newer'] as const)('does not touch a %s library', (status) => {
    const current: Snapshot = { ...snapshot(), library: { status } };
    expect(resetExpansion(current, 'base').library).toBe(current.library);
  });
});

describe('resetAll', () => {
  it('AC10 restores the catalog expansions and keeps own data, calendar and news', () => {
    const current = { ...snapshot(), calendar: valid(CALENDAR.initial) };
    const next = resetAll(current, ['base', 'more', 'unused']);
    expect(next.expansions).toEqual({
      base: restored('base'),
      more: restored('more'),
      mia: valid(used('mia')),
    });
    expect(next.library).toEqual(valid({ ...library, expansionEdits: { mia: { name: 'Mía' } } }));
    expect(next.calendar).toBe(current.calendar);
    expect(next.news).toBe(current.news);
    expect(next.rates).toBe(current.rates);
  });
});
