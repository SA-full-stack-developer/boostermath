import { signal } from '@angular/core';
import { SaveResult } from './save-notice';

export class SaveOutcome {
  readonly result = signal<SaveResult | null>(null);

  settle(result: SaveResult) {
    this.result.set(result);
    return result === 'saved';
  }
}
