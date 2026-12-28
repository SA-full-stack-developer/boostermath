import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { Picture } from '@shared/ui/picture/picture';
import { PackExpansion } from '../../shared/pack-expansion';

@Component({
  selector: 'app-pack-art',
  imports: [Picture],
  templateUrl: './pack-art.html',
  styleUrl: './pack-art.scss',
})
export class PackArt {
  readonly expansion = input.required<PackExpansion>();
  readonly name = input.required<string>();
  readonly isPriority = input(false);
  readonly isEager = input(false);

  private readonly _language = inject(LanguageService).language;
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly isNear = signal(false);

  protected readonly logos = computed(() => {
    const { logo = '', logoEn = '' } = this.expansion();
    return this._language() === 'en' ? [logoEn, logo] : [logo];
  });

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
