import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import { provideTranslateService } from '@ngx-translate/core';
import { Announcer } from '../../../services/announcer/announcer';
import { SaveOutcome } from './save-outcome';

describe('SaveOutcome', () => {
  const announcer = () => ({ announce: vi.fn() }) as unknown as Announcer;

  it('AC10 keeps the result to announce it and tells whether it saved', () => {
    const outcome = new SaveOutcome(null);
    expect(outcome.result()).toBeNull();
    expect(outcome.settle('failed')).toBe(false);
    expect(outcome.result()).toBe('failed');
    expect(outcome.settle('blocked')).toBe(false);
    expect(outcome.result()).toBe('blocked');
    expect(outcome.settle('saved')).toBe(true);
    expect(outcome.result()).toBe('saved');
  });

  it('AC9 keeps the success notice only while the last result saved it', () => {
    const outcome = new SaveOutcome(announcer());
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

  it.each(['saved', 'deleted', 'hidden', 'restored'] as const)(
    'AC6 announces %s when it saved, without a visible notice',
    (done) => {
      const spoken = announcer();
      const outcome = new SaveOutcome(spoken);
      outcome.settle('saved', done);
      expect(spoken.announce).toHaveBeenCalledExactlyOnceWith(done);
      expect(outcome.notice()).toBeNull();
    },
  );

  it.each(['failed', 'blocked'] as const)('AC7 announces no confirmation when %s', (result) => {
    const spoken = announcer();
    const outcome = new SaveOutcome(spoken);
    outcome.settle(result, 'deleted');
    expect(spoken.announce).not.toHaveBeenCalled();
    expect(outcome.notice()).toBeNull();
  });

  it('AC6 does not announce what already has a visible notice or no name', () => {
    const spoken = announcer();
    const outcome = new SaveOutcome(spoken);
    outcome.settle('saved', { message: 'm', params: {}, link: ['/x'], linkLabel: 'l' });
    outcome.settle('saved');
    expect(spoken.announce).not.toHaveBeenCalled();
  });

  describe('save', () => {
    const setup = (name: string) =>
      TestBed.runInInjectionContext(() => {
        const model = signal({ name });
        const entry = form(model, (path) => required(path.name));
        const spoken = vi.spyOn(TestBed.inject(Announcer), 'announce').mockReturnValue(undefined);
        return { entry, outcome: new SaveOutcome(), spoken, closed: { emit: vi.fn() } };
      });
    const submitEvent = () => new Event('submit', { cancelable: true });

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    });

    it.each(['saved', 'unchanged'] as const)(
      'AC6 announces the save once when it closes after %s',
      async (result) => {
        const { entry, outcome, spoken, closed } = setup('Base');
        await outcome.save(submitEvent(), entry, closed, () => ({ result }));
        expect(spoken).toHaveBeenCalledExactlyOnceWith('saved');
      },
    );

    it.each(['failed', 'blocked'] as const)(
      'AC7 announces no confirmation when it is %s',
      async (result) => {
        const { entry, outcome, spoken, closed } = setup('Base');
        await outcome.save(submitEvent(), entry, closed, () => ({ result }));
        expect(spoken).not.toHaveBeenCalled();
      },
    );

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

    it('closes without keeping a result when nothing changed', async () => {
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

    it('5a-17 moves the focus to the first field with an error', async () => {
      const { entry, outcome, closed } = TestBed.runInInjectionContext(() => {
        const model = signal({ first: 'Base', second: '', third: '' });
        const entry = form(model, (path) => {
          required(path.first);
          required(path.second);
          required(path.third);
        });
        return { entry, outcome: new SaveOutcome(), closed: { emit: vi.fn() } };
      });
      const focus = (field: 'first' | 'second' | 'third') =>
        vi.spyOn(entry[field](), 'focusBoundControl').mockReturnValue(undefined);
      const [first, second, third] = [focus('first'), focus('second'), focus('third')];
      await outcome.save(submitEvent(), entry, closed, () => ({ result: 'saved' as const }));
      expect(second).toHaveBeenCalledOnce();
      expect(first).not.toHaveBeenCalled();
      expect(third).not.toHaveBeenCalled();
    });

    it('5a-17 moves no focus when the form is valid', async () => {
      const { entry, outcome, closed } = setup('Base');
      const focus = vi.spyOn(entry.name(), 'focusBoundControl').mockReturnValue(undefined);
      await outcome.save(submitEvent(), entry, closed, () => ({ result: 'saved' as const }));
      expect(focus).not.toHaveBeenCalled();
    });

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
