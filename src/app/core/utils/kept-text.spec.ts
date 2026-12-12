import { formatAmount, parsePrice } from '@core/domain/pricing/price-format';
import { keptText } from './kept-text';

describe('keptText', () => {
  const kept = (written: string | undefined, value: number) =>
    keptText(written, value, parsePrice, formatAmount);

  it('keeps what was written while it still means the value', () => {
    expect(kept('7,5', 7.5)).toBe('7,5');
  });

  it.each([undefined, '7,6', '', 'x'])('formats the value when %j does not mean it', (written) => {
    expect(kept(written, 7.5)).toBe('7,50');
  });
});
