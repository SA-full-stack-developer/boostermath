import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';
import { SaveNotice, SaveResult } from '../save-notice/save-notice';

@Component({
  selector: 'app-form-actions',
  imports: [Icon, SaveNotice, TranslatePipe],
  templateUrl: './form-actions.html',
  styleUrl: './form-actions.scss',
})
export class FormActions {
  readonly result = input.required<SaveResult | null>();
  readonly isInline = input(false);
  readonly hasRequiredNote = input(false);
  readonly cancelled = output();
}
