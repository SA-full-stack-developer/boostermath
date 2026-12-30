import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Mascot } from '../mascot/mascot';
import { Rings } from '../rings/rings';

@Component({
  selector: 'app-empty-state',
  imports: [Mascot, Rings, TranslatePipe],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
})
export class EmptyState {
  readonly message = input.required<string>();
  readonly steps = input.required<readonly string[]>();
}
