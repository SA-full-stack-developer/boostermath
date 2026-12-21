import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MotionService } from '@core/motion/motion.service';
import { PackExpansion } from '../../shared/pack-expansion';
import { PackOpening } from '../../shared/pack-opening';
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
  readonly canOpen = input(false);

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _motion = inject(MotionService);
  private readonly _opening = inject(PackOpening);

  protected readonly name = computed(
    () => (this.isShort() && this.expansion().shortName) || this.expansion().name,
  );

  constructor() {
    afterNextRender(() => {
      const open = (event: MouseEvent) => this._open(event);
      this._host.addEventListener('click', open, { capture: true });
      this._destroyRef.onDestroy(() =>
        this._host.removeEventListener('click', open, { capture: true }),
      );
    });
  }

  private _open(event: MouseEvent) {
    const { button, ctrlKey, metaKey, shiftKey, altKey } = event;
    const origin = this._host.querySelector('a');
    const isPlain = !button && !ctrlKey && !metaKey && !shiftKey && !altKey;
    if (!origin || !isPlain || !this._opening.isReady() || !this.canOpen()) return;
    if (this._motion.isReduced()) return;
    event.preventDefault();
    event.stopPropagation();
    if (this._opening.current()) return;
    this._opening.open({
      gameId: this.gameId(),
      expansion: this.expansion(),
      name: this.name(),
      origin,
      at: event.detail ? { x: event.clientX, y: event.clientY, time: event.timeStamp } : undefined,
    });
  }
}
