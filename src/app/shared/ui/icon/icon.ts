import { Component, input } from '@angular/core';

export type IconName =
  | 'check'
  | 'equal-approximately'
  | 'x'
  | 'heart'
  | 'bookmark'
  | 'package'
  | 'gift'
  | 'ban'
  | 'sliders-horizontal'
  | 'plus'
  | 'pencil'
  | 'trash-2'
  | 'chevron-left'
  | 'calendar'
  | 'newspaper'
  | 'database'
  | 'wrench'
  | 'chevron-down'
  | 'chevron-up'
  | 'moon'
  | 'sun'
  | 'running'
  | 'globe'
  | 'cards'
  | 'ellipsis-vertical'
  | 'rotate-cw'
  | 'download';

@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly isFilled = input(false);
}
