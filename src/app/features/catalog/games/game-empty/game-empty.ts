import { Component, output } from '@angular/core';
import { injectTexts } from '@core/i18n/inject-texts';
import { TranslatePipe } from '@ngx-translate/core';
import { EmptyState } from '@shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-game-empty',
  imports: [EmptyState, TranslatePipe],
  template: `<app-empty-state [message]="'catalog.game.empty' | translate" [steps]="steps()">
    <button type="button" class="button button--primary" (click)="added.emit()">
      {{ 'catalog.game.emptyAction' | translate }}
    </button>
  </app-empty-state>`,
})
export class GameEmpty {
  readonly added = output();

  protected readonly steps = injectTexts(({ catalog }) => catalog.game.emptySteps);
}
