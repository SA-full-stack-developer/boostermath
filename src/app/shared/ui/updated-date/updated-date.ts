import { Component, inject, input } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { DayPipe } from '@shared/pipes/day.pipe';

@Component({
  selector: 'app-updated-date',
  imports: [DayPipe, TranslatePipe],
  template: `
    @let day = date() ?? '' | appDay: language();
    @if (day) {
      <p>
        {{ 'common.updated' | translate }}
        <time [attr.datetime]="date()" data-updated>{{ day }}</time>
      </p>
    }
  `,
})
export class UpdatedDate {
  readonly date = input<string>();

  protected readonly language = inject(LanguageService).language;
}
