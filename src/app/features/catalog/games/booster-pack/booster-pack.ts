import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PackExpansion } from '../../shared/pack-expansion';
import { PackArt } from '../pack-art/pack-art';

@Component({
  selector: 'app-booster-pack',
  imports: [PackArt, RouterLink],
  templateUrl: './booster-pack.html',
  styleUrl: './booster-pack.scss',
})
export class BoosterPack {
  readonly gameId = input.required<string>();
  readonly expansion = input.required<PackExpansion>();
  readonly isShort = input(false);
  readonly isPriority = input(false);
}
