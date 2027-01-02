import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';

@Component({
  selector: 'app-confirm-content',
  imports: [Icon, TranslatePipe],
  templateUrl: './confirm-content.html',
  styleUrl: './confirm-content.scss',
})
export class ConfirmContent {
  private static _count = 0;

  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly confirmed = output();
  readonly cancelled = output();

  protected readonly messageId = `confirm-content-${ConfirmContent._count++}`;
}
