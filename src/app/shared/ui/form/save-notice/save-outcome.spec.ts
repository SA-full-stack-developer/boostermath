import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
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

  it('AC9 keeps the success notice only while the last result saved it', () => {
    const outcome = new SaveOutcome();
    const notice = { message: 'm', params: { name: 'Box' }, link: ['/x'], linkLabel: 'l' };
    expect(outcome.notice()).toBeNull();
    outcome.settle('saved', notice);
    expect(outcome.notice()).toBe(notice);
    outcome.settle('saved');
    expect(outcome.notice()).toBeNull();
    outcome.settle('saved', notice);
    outcome.settle('failed', notice);
    expect(outcome.notice()).toBeNull();
    outcome.settle('blocked', notice);
    expect(outcome.notice()).toBeNull();
  });

  describe('save', () => {
    const setup = (name: string) =>
      TestBed.runInInjectionContext(() => {
        const model = signal({ name });
        const entry = form(model, (path) => required(path.name));
        return { entry, outcome: new SaveOutcome(), closed: { emit: vi.fn() } };
      });
    const submitEvent = () => new Event('submit', { cancelable: true });

    it('closes and returns the attempt when it saved', async () => {
      const { entry, outcome, closed } = setup('Base');
      const event = submitEvent();
      const saved = await outcome.save(event, entry, closed, () => ({
        result: 'saved' as const,
        id: 'x',
      }));
      expect(event.defaultPrevented).toBe(true);
      expect(saved).toEqual({ result: 'saved', id: 'x' });
      expect(outcome.result()).toBe('saved');
      expect(closed.emit).toHaveBeenCalledOnce();
    });

    it('keeps the form open and announces a failure', async () => {
      const { entry, outcome, closed } = setup('Base');
      const saved = await outcome.save(submitEvent(), entry, closed, () => ({
        result: 'failed' as const,
      }));
      expect(saved).toBeNull();
      expect(outcome.result()).toBe('failed');
      expect(closed.emit).not.toHaveBeenCalled();
    });

    it('closes without announcing anything when nothing changed', async () => {
      const { entry, outcome, closed } = setup('Base');
      const saved = await outcome.save(submitEvent(), entry, closed, () => ({
        result: 'unchanged' as const,
      }));
      expect(saved).toEqual({ result: 'unchanged' });
      expect(outcome.result()).toBeNull();
      expect(closed.emit).toHaveBeenCalledOnce();
    });

    it('hands the saved attempt to onSaved before closing', async () => {
      const { entry, outcome, closed } = setup('Base');
      const order: string[] = [];
      closed.emit.mockImplementation(() => order.push('closed'));
      const onSaved = vi.fn(() => order.push('onSaved'));
      await outcome.save(
        submitEvent(),
        entry,
        closed,
        () => ({ result: 'saved' as const, id: 'x' }),
        onSaved,
      );
      expect(onSaved).toHaveBeenCalledWith({ result: 'saved', id: 'x' });
      expect(order).toEqual(['onSaved', 'closed']);
    });

    it.each(['failed', 'blocked'] as const)(
      'does not call onSaved when it is %s',
      async (result) => {
        const { entry, outcome, closed } = setup('Base');
        const onSaved = vi.fn();
        await outcome.save(submitEvent(), entry, closed, () => ({ result }), onSaved);
        expect(onSaved).not.toHaveBeenCalled();
      },
    );

    it('does not try to save an invalid form', async () => {
      const { entry, outcome, closed } = setup('');
      const attempt = vi.fn(() => ({ result: 'saved' as const }));
      const saved = await outcome.save(submitEvent(), entry, closed, attempt);
      expect(saved).toBeNull();
      expect(attempt).not.toHaveBeenCalled();
      expect(closed.emit).not.toHaveBeenCalled();
    });
  });
});
