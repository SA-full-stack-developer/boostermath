import { Component, input, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { GameMark } from '@shared/ui/game-mark/game-mark';

@Component({
  selector: 'app-game-picker',
  imports: [GameMark, TranslatePipe],
  templateUrl: './game-picker.html',
  styleUrl: './game-picker.scss',
})
export class GamePicker {
  readonly games = input.required<
    readonly {
      id: string;
      name: string;
      icon: string;
      image: string;
      expansions: readonly unknown[];
    }[]
  >();
  readonly chosen = model.required<string>();
}
