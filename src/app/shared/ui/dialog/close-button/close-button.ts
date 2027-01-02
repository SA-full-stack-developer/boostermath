import { Component, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';

@Component({
  selector: 'app-close-button',
  imports: [Icon, TranslatePipe],
  templateUrl: './close-button.html',
  styleUrl: './close-button.scss',
})
export class CloseButton {
  readonly pressed = output();
}
