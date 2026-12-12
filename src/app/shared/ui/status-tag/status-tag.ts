import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-status-tag',
  imports: [TranslatePipe],
  templateUrl: './status-tag.html',
  styleUrl: './status-tag.scss',
})
export class StatusTag {
  readonly verdict = input.required<'ok' | 'wa' | 'ko'>();
}
