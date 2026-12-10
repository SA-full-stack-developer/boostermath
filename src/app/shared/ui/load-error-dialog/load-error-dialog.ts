import { Component, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '../form-modal/form-modal';

@Component({
  selector: 'app-load-error-dialog',
  imports: [FormModal, TranslatePipe],
  templateUrl: './load-error-dialog.html',
})
export class LoadErrorDialog {
  readonly closed = output();
}
