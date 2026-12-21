import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Picture } from '@shared/ui/picture/picture';

@Component({
  selector: 'app-booster-pack',
  imports: [Picture, RouterLink],
  templateUrl: './booster-pack.html',
  styleUrl: './booster-pack.scss',
})
export class BoosterPack {
  readonly gameId = input.required<string>();
  readonly expansion = input.required<{
    id: string;
    name: string;
    shortName?: string;
    logo?: string;
  }>();
  readonly isShort = input(false);
  readonly isPriority = input(false);

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly isNear = signal(false);

  constructor() {
    afterNextRender(() => {
      if (!globalThis.IntersectionObserver) {
        this.isNear.set(true);
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some(({ isIntersecting }) => isIntersecting)) {
            this.isNear.set(true);
            observer.disconnect();
          }
        },
        { rootMargin: '0px 0px 25% 0px' },
      );
      observer.observe(this._host);
      this._destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
