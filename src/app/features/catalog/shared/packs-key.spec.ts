import { packsKey } from './packs-key';

describe('packsKey', () => {
  it('names no boosters, one and several', () => {
    expect(packsKey(0)).toBe('catalog.product.packsNone');
    expect(packsKey(1)).toBe('catalog.product.packsOne');
    expect(packsKey(2)).toBe('catalog.product.packsMany');
  });
});
