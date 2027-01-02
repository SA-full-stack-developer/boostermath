import { catalogOf, expansionOf } from './catalog-fixture';

describe('catalog fixture', () => {
  it('reads an expansion from its csv and finds', () => {
    const expansion = expansionOf('Box;9;50;;;ES;;;box', [
      { n: 'Box', s: 'Shop', p: 40, u: 'https://shop.test/box' },
    ]);
    expect(expansion.id).toBe('base');
    expect(expansion.products.map(({ id }) => id)).toEqual(['base/box']);
    expect(expansion.findings).toHaveLength(1);
  });

  it('builds a catalog with the pokemon game and the given expansions', () => {
    const expansion = expansionOf('Box;9;50;;;ES;;;box');
    expect(catalogOf([expansion]).expansions).toEqual([expansion]);
    expect(catalogOf().games.map(({ id }) => id)).toEqual(['pokemon']);
    expect(catalogOf([], []).games).toEqual([]);
  });
});
