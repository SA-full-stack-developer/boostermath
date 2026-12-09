import { SaveOutcome } from './save-outcome';

describe('SaveOutcome', () => {
  it('AC10 keeps the result to announce it and tells whether it saved', () => {
    const outcome = new SaveOutcome();
    expect(outcome.result()).toBeNull();
    expect(outcome.settle('failed')).toBe(false);
    expect(outcome.result()).toBe('failed');
    expect(outcome.settle('blocked')).toBe(false);
    expect(outcome.result()).toBe('blocked');
    expect(outcome.settle('saved')).toBe(true);
    expect(outcome.result()).toBe('saved');
  });
});
