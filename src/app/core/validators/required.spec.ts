import { requiredNameError } from './required';

describe('requiredNameError', () => {
  it('AC8 asks for a name that is empty or only spaces', () => {
    const required = { kind: 'required', message: 'common.form.required' };
    expect(requiredNameError('')).toEqual(required);
    expect(requiredNameError('   ')).toEqual(required);
    expect(requiredNameError('')).not.toBe(requiredNameError(''));
  });

  it('AC8 applies the length limit to a written name', () => {
    expect(requiredNameError('Torneo')).toBeNull();
    expect(requiredNameError('a'.repeat(121))).toEqual({
      kind: 'maxLength',
      message: 'common.form.tooLong',
    });
  });
});
