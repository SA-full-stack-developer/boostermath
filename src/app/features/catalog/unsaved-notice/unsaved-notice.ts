import { Component, computed, inject, input } from '@angular/core';
import { UserDataRepository } from '@core/data/user/user-data.repository';

@Component({
  selector: 'app-unsaved-notice',
  templateUrl: './unsaved-notice.html',
  styleUrl: './unsaved-notice.scss',
})
export class UnsavedNotice {
  readonly expansionIds = input.required<readonly string[]>();

  private readonly _userData = inject(UserDataRepository);

  protected readonly isShown = computed(() =>
    this.expansionIds().some((id) => {
      const data = this._userData.expansion(id);
      return data.hasSaveFailed() || data.block() !== null;
    }),
  );
}
