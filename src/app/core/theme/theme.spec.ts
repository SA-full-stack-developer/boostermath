import { decode, encode } from '@core/storage/stored-data';
import { STORED_THEME } from './theme';

describe('STORED_THEME', () => {
  it('uses the key and format that the script of index.html reads', () => {
    expect(STORED_THEME.key).toBe('boostermath.v2.theme');
    expect(encode(STORED_THEME, 'light')).toBe('{"v":1,"data":"light"}');
  });

  it('starts in dark', () => {
    expect(decode(STORED_THEME, null)).toEqual({ status: 'valid', value: 'dark' });
  });

  it.each(['dark', 'light'])('accepts %s', (theme) => {
    expect(STORED_THEME.isValid(theme)).toBe(true);
  });

  it.each(['azul', '', 'Light', 'toString', null, undefined, 1, {}])('rejects %o', (data) => {
    expect(STORED_THEME.isValid(data)).toBe(false);
  });

  it.each(['light', '{"v":1,"data":"azul"}'])('does not read %o', (text) => {
    expect(decode(STORED_THEME, text).status).toBe('damaged');
  });
});
