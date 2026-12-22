import { inject, signal } from '@angular/core';
import { FieldTree, submit } from '@angular/forms/signals';
import { Announcer, Confirmation } from '../../../services/announcer/announcer';
import { SaveResult, SaveSuccess } from './save-notice';

interface Saving {
  result: SaveResult | 'unchanged';
}

export class SaveOutcome {
  readonly result = signal<SaveResult | null>(null);

  readonly notice = signal<SaveSuccess | null>(null);

  constructor(private readonly _announcer: Announcer | null = inject(Announcer)) {}

  settle(result: SaveResult, done: Confirmation | SaveSuccess | null = null) {
    const isSaved = result === 'saved';
    this.result.set(result);
    this.notice.set(isSaved && typeof done !== 'string' ? done : null);
    if (isSaved && typeof done === 'string') this._announcer?.announce(done);
    return isSaved;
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
    await submit(entry, {
      action: async () => {
        const done = attempt();
        if (done.result !== 'unchanged' && !this.settle(done.result)) return;
        saved = done;
        onSaved?.(done);
        closed.emit();
        this._announcer?.announce('saved');
      },
      onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
    });
    return saved;
  }
}
