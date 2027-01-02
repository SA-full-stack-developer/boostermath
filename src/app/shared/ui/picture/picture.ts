import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-picture',
  imports: [TranslatePipe],
  templateUrl: './picture.html',
  styleUrl: './picture.scss',
})
export class Picture {
  readonly sources = input.required<readonly string[]>();
  readonly alt = input('');

  private readonly _broken = signal<readonly string[]>([]);
  private readonly _image = viewChild<ElementRef<HTMLImageElement>>('image');

  protected readonly source = computed(() =>
    this.sources().find((source) => source && !this._broken().includes(source)),
  );

  constructor() {
    afterNextRender(() => {
      const image = this._image()?.nativeElement;
      if (image?.complete && image.naturalWidth === 0 && image.currentSrc) this.discard();
    });
  }

  protected discard() {
    const source = this.source();
    if (source) this._broken.update((broken) => [...broken, source]);
  }
}
