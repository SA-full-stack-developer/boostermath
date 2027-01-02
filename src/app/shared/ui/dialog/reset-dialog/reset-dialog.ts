import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { Icon } from '../../icon/icon';

@Component({
  selector: 'app-reset-dialog',
  imports: [ConfirmDialog, Icon, TranslatePipe],
  templateUrl: './reset-dialog.html',
})
export class ResetDialog {
  readonly heading = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly lost = input.required<string[]>();
  readonly isLibraryBlocked = input.required<boolean>();
  readonly exportRequested = output();
  readonly confirmed = output();
  readonly closed = output();
}
