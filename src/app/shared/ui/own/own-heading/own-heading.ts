import { Component, ElementRef, inject, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { InputModality } from '../../../services/input-modality/input-modality';
import { Icon } from '../../icon/icon';

@Component({
  selector: 'app-own-heading',
  imports: [Icon, TranslatePipe],
  templateUrl: './own-heading.html',
  styleUrl: './own-heading.scss',
})
export class OwnHeading {
  readonly heading = input.required<string>();
  readonly added = output();

  private readonly _modality = inject(InputModality);
  private readonly _title = viewChild.required<ElementRef<HTMLElement>>('title');

  focus() {
    this._modality.focus(this._title().nativeElement);
  }
}
