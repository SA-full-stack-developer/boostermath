import { Component, input } from '@angular/core';
import { Mascot } from '../mascot/mascot';

const RINGS = [
  { radius: 92, width: 5, dash: '70 30 40 25 110 85', turn: 14 },
  { radius: 78, width: 9, dash: '55 20 90 40 25 130', turn: 9 },
  { radius: 63, width: 2.5, dash: '120 15 30 15 100 80', turn: 12 },
  { radius: 58, width: 7, dash: `${'3 5 '.repeat(5)}3 143 ${'3 5 '.repeat(4)}3 143`, turn: 18 },
  { radius: 46, width: 6, dash: '80 30 45 20 60 125', turn: 6 },
  { radius: 36, width: 2.5, dash: '150 40 90 80', turn: 4 },
];
const UNLIT_RADIUS = 58;
const BLIPS = [0, 1, 2, 3];
const BEAM = [0, 1, 2, 3, 4, 5];

const onCircle = (degrees: number) => {
  const radians = (degrees * Math.PI) / 180;
  return `${100 + 96 * Math.sin(radians)} ${100 - 96 * Math.cos(radians)}`;
};

@Component({
  selector: 'app-rings',
  imports: [Mascot],
  templateUrl: './rings.html',
  styleUrl: './rings.scss',
})
export class Rings {
  readonly variant = input<'combo' | 'mini' | 'gear' | 'radar' | 'lock' | 'pulse' | 'boot'>(
    'combo',
  );
  readonly slowness = input(1);

  protected readonly rings = RINGS.map((ring, index) => ({
    ...ring,
    isBack: index % 2 === 1,
    bootDelay: index * 0.03,
    blips: BLIPS.map((quarter) => ({
      dash: `0 ${quarter * 90} 62 ${298 - quarter * 90}`,
      delay: quarter * 0.6 - 2.4 + index * 0.04,
    })),
    from: `${index % 2 ? -140 : 120}deg`,
    middle: `${index % 2 ? 60 : -70}deg`,
    last: `${index % 2 ? -25 : 30}deg`,
  }));
  protected readonly lights = RINGS.filter(({ radius }) => radius !== UNLIT_RADIUS).map(
    ({ radius, width }, index) => ({
      radius,
      width: Math.max(width / 2, 2.5),
      turn: 1.6 + index * 0.45,
      delay: index * -0.7,
      isBack: index % 2 === 1,
    }),
  );
  protected readonly beam = BEAM.map((index) => ({
    path: `M100 100L100 4A96 96 0 0 1 ${onCircle((index + 1) * 5)}Z`,
    turn: `rotate(${index * 5 - 30} 100 100)`,
    opacity: 0.04 + index * 0.015,
  }));
}
