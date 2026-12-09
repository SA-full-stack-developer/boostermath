import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export type SaveResult = 'saved' | 'failed' | 'blocked';

@Component({
  selector: 'app-save-notice',
  imports: [TranslatePipe],
  templateUrl: './save-notice.html',
  styleUrl: './save-notice.scss',
})
export class SaveNotice {
  readonly result = input.required<SaveResult | null>();
}
