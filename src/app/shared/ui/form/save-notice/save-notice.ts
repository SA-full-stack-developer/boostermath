import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectTranslate } from '@core/i18n/inject-translate';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';

export type SaveResult = 'saved' | 'failed' | 'blocked';

export interface SaveSuccess {
  message: string;
  params: Record<string, string>;
  link: readonly string[];
  linkLabel: string;
}

@Component({
  selector: 'app-save-notice',
  imports: [Icon, RouterLink, TranslatePipe],
  templateUrl: './save-notice.html',
  styleUrl: './save-notice.scss',
})
export class SaveNotice {
  readonly result = input.required<SaveResult | null>();
  readonly notice = input<SaveSuccess | null>(null);

  private readonly _translate = injectTranslate();

  protected readonly success = computed(() => {
    const notice = this.notice();
    return (
      notice && {
        link: notice.link,
        message: this._translate(notice.message, notice.params),
        linkLabel: this._translate(notice.linkLabel, notice.params),
      }
    );
  });
}
