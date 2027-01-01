import { Component, input, output } from '@angular/core';
import { ConfirmContent } from '../confirm-content/confirm-content';
import { FormModal } from '../form-modal/form-modal';

@Component({
  selector: 'app-confirm-dialog',
  imports: [ConfirmContent, FormModal],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  readonly heading = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly confirmed = output();
  readonly closed = output();
}
