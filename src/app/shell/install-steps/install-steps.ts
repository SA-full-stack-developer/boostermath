import { Component, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';

@Component({
  selector: 'app-install-steps',
  imports: [FormModal, TranslatePipe],
  templateUrl: './install-steps.html',
})
export class InstallSteps {
  readonly closed = output();
}
