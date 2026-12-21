import { Component, input, output } from '@angular/core';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { ExpansionForm } from '../expansion-form/expansion-form';

@Component({
  selector: 'app-expansion-dialog',
  imports: [ExpansionForm, LoadErrorDialog],
  template: `@defer (when isOpen(); prefetch on idle) {
      @if (isOpen()) {
        <app-expansion-form [gameId]="gameId()" (closed)="closed.emit()" />
      }
    } @error {
      @if (isOpen()) {
        <app-load-error-dialog (closed)="closed.emit()" />
      }
    }`,
})
export class ExpansionDialog {
  readonly gameId = input.required<string>();
  readonly isOpen = input.required<boolean>();
  readonly closed = output();
}
