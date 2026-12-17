import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';
import { FormModal } from '../form-modal/form-modal';

@Component({
  selector: 'app-confirm-dialog',
  imports: [FormModal, Icon, TranslatePipe],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  readonly heading = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly confirmed = output();
  readonly closed = output();
}
