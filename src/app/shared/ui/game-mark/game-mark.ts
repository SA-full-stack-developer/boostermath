import { Component, input } from '@angular/core';
import { Picture } from '../picture/picture';

@Component({
  selector: 'app-game-mark',
  imports: [Picture],
  templateUrl: './game-mark.html',
  styleUrl: './game-mark.scss',
})
export class GameMark {
  readonly icon = input('');
  readonly image = input('');
  readonly name = input('');
}
