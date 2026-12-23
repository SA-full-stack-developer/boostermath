import { DICTIONARIES } from '@testing/dictionaries';
import { translateKey } from './translate-key';

describe('translateKey', () => {
  it('AC12 reads a key in each language', () => {
    expect(translateKey(DICTIONARIES.es, 'common.form.required')).toBe(
      'Este campo es obligatorio.',
    );
    expect(translateKey(DICTIONARIES.en, 'common.form.required')).toBe('This field is required.');
  });

  it('gives the key back when it does not exist', () => {
    expect(translateKey(DICTIONARIES.es, 'common.nothing.here')).toBe('common.nothing.here');
    expect(translateKey(DICTIONARIES.es, 'common')).toBe('common');
  });
});
