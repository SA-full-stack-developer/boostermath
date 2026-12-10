import { Component, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { OwnPage } from '../own-page/own-page';

@Component({
  selector: 'app-own-actions',
  imports: [TranslatePipe],
  templateUrl: './own-actions.html',
  styleUrl: './own-actions.scss',
})
export class OwnActions {
  readonly key = input.required<string>();
  readonly name = input.required<string>();
  readonly nameId = input.required<string>();
  readonly isOwn = input.required<boolean>();

  protected readonly page = inject(OwnPage);
}
