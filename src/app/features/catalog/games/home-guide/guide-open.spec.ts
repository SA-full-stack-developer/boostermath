import { decode, encode } from '@core/storage/stored-data';
import { STORED_GUIDE_OPEN } from './guide-open';

describe('STORED_GUIDE_OPEN', () => {
  it('uses the key and format that the script of index.html reads', () => {
    expect(STORED_GUIDE_OPEN.key).toBe('boostermath.v2.homeGuide');
    expect(encode(STORED_GUIDE_OPEN, false)).toBe('{"v":1,"data":false}');
  });

  it('starts open', () => {
    expect(decode(STORED_GUIDE_OPEN, null)).toEqual({ status: 'valid', value: true });
  });
});
