import { translateKey } from './translate-key';

describe('translateKey', () => {
  it('AC12 reads a key in each language', () => {
    expect(translateKey('es', 'common.form.required')).toBe('Este campo es obligatorio.');
    expect(translateKey('en', 'common.form.required')).toBe('This field is required.');
  });

  it('gives the key back when it does not exist', () => {
    expect(translateKey('es', 'common.nothing.here')).toBe('common.nothing.here');
    expect(translateKey('es', 'common')).toBe('common');
  });
});
