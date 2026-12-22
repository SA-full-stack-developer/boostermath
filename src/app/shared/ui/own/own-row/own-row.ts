import { Component, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';
import { OwnPage } from '../own-page/own-page';

@Component({
  selector: 'app-own-row',
  imports: [Icon, TranslatePipe],
  templateUrl: './own-row.html',
  styleUrl: './own-row.scss',
})
export class OwnRow {
  readonly key = input.required<string>();
  readonly name = input.required<string>();
  readonly isOwn = input.required<boolean>();

  protected readonly page = inject(OwnPage);
}
