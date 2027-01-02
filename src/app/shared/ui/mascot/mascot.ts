import { Component, input } from '@angular/core';

@Component({
  selector: 'app-mascot',
  templateUrl: './mascot.html',
  styleUrl: './mascot.scss',
})
export class Mascot {
  readonly mood = input<'grin' | 'wink' | 'surprised' | 'angry' | 'asleep'>('grin');
  readonly tint = input<'ok' | 'wa' | 'ko'>('ok');
}
