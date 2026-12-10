import { nameLengthError } from './name-length';

describe('nameLengthError', () => {
  it('AC14 accepts up to 120 characters without counting the outer spaces', () => {
    expect(nameLengthError(` ${'a'.repeat(120)} `)).toBeNull();
  });

  it('AC14 rejects 121 characters', () => {
    expect(nameLengthError('a'.repeat(121))).toEqual({
      kind: 'maxLength',
      message: 'common.form.tooLong',
    });
  });
});
