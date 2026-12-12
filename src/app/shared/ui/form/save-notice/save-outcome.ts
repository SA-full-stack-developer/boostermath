import { signal } from '@angular/core';
import { FieldTree, submit } from '@angular/forms/signals';
import { SaveResult, SaveSuccess } from './save-notice';

interface Saving {
  result: SaveResult | 'unchanged';
}

export class SaveOutcome {
  readonly result = signal<SaveResult | null>(null);

  readonly notice = signal<SaveSuccess | null>(null);

  settle(result: SaveResult, notice: SaveSuccess | null = null) {
    this.result.set(result);
    this.notice.set(result === 'saved' ? notice : null);
    return result === 'saved';
  }

  async save<Attempt extends Saving>(
    event: Event,
    entry: FieldTree<unknown>,
    closed: { emit(): void },
    attempt: () => Attempt,
    onSaved?: (done: Attempt) => void,
  ): Promise<Attempt | null> {
    event.preventDefault();
    let saved: Attempt | null = null;
    await submit(entry, async () => {
      const done = attempt();
      if (done.result !== 'unchanged' && !this.settle(done.result)) return;
      saved = done;
      onSaved?.(done);
      closed.emit();
    });
    return saved;
  }
}
