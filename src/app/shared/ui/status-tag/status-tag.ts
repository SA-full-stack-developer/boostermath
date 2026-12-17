import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-status-tag',
  imports: [Icon, TranslatePipe],
  templateUrl: './status-tag.html',
  styleUrl: './status-tag.scss',
})
export class StatusTag {
  readonly verdict = input.required<'ok' | 'wa' | 'ko'>();
}
