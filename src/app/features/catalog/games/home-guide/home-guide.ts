import { Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { injectTexts } from '@core/i18n/inject-texts';
import { StorageService } from '@core/storage/storage.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '@shared/ui/icon/icon';
import { STORED_GUIDE_OPEN } from './guide-open';

const STEP_ICONS = ['cards', 'pencil', 'bookmark', 'database'] as const;

@Component({
  selector: 'app-home-guide',
  imports: [Icon, TranslatePipe],
  templateUrl: './home-guide.html',
  styleUrl: './home-guide.scss',
})
export class HomeGuide {
  private readonly _stored = inject(StorageService).open(STORED_GUIDE_OPEN);

  protected readonly isOpen = this._stored.value;
  protected readonly steps = injectTexts(({ home }) =>
    home.guide.steps.map((step, index) => ({ ...step, icon: STEP_ICONS[index] })),
  );

  private readonly _root = inject(DOCUMENT).documentElement;

  constructor() {
    effect(() => {
      if (this.isOpen()) this._root.removeAttribute('data-home-guide');
      else this._root.setAttribute('data-home-guide', 'closed');
    });
  }

  protected readonly hasToggled = signal(false);

  protected toggle() {
    this.hasToggled.set(true);
    this._stored.save(!this.isOpen(), { isConfirmed: true });
  }
}
