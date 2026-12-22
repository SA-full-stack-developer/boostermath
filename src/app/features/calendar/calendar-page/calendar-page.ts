import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { dayColors, groupByDay, inMonth, onDay } from '@core/data/lists/calendar';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { injectTexts } from '@core/i18n/inject-texts';
import { LanguageService } from '@core/i18n/language.service';
import { localDay } from '@core/utils/day';
import {
  Month,
  grid,
  longDay,
  monthLabel,
  monthName,
  monthOf,
  shift,
  weekdays,
} from '@core/utils/month';
import { TranslatePipe } from '@ngx-translate/core';
import { DayPipe } from '@shared/pipes/day.pipe';
import { Icon } from '@shared/ui/icon/icon';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { OwnHeading } from '@shared/ui/own/own-heading/own-heading';
import { OwnPage } from '@shared/ui/own/own-page/own-page';
import { CalendarDay } from '../calendar-day/calendar-day';
import { CalendarEditor } from '../calendar-editor';
import { CalendarForm } from '../calendar-form/calendar-form';

@Component({
  selector: 'app-calendar-page',
  imports: [
    CalendarDay,
    CalendarForm,
    DayPipe,
    Icon,
    LoadErrorDialog,
    OwnHeading,
    OwnPage,
    TranslatePipe,
  ],
  templateUrl: './calendar-page.html',
  styleUrl: './calendar-page.scss',
})
export class CalendarPage {
  protected readonly catalogStore = inject(CatalogStore);
  protected readonly editor = inject(CalendarEditor);
  protected readonly language = inject(LanguageService).language;
  private readonly _heading = viewChild.required(OwnHeading);

  protected readonly today = signal(localDay(new Date()));
  protected readonly month = signal(monthOf(this.today()));
  protected readonly chosen = signal<string | null>(null);
  protected readonly isAdding = signal(false);
  protected readonly addDate = signal('');

  protected readonly texts = injectTexts(({ calendar }) => calendar.page);
  protected readonly label = computed(() => monthLabel(this.month(), this.language()));
  protected readonly weekdays = computed(() => weekdays(this.language()));
  protected readonly weeks = computed(() =>
    grid(this.month()).map((week) =>
      week.map((date) => {
        if (!date) return null;
        const count = onDay(this.editor.items(), date).length;
        return {
          date,
          number: Number(date.slice(-2)),
          name: longDay(date, this.language()),
          count,
          colors: dayColors(this.editor.items(), date),
        };
      }),
    ),
  );
  protected readonly entries = computed(() => {
    const day = this.chosen();
    return day ? onDay(this.editor.items(), day) : inMonth(this.editor.items(), this.month());
  });
  protected readonly groups = computed(() => groupByDay(this.entries()));
  protected readonly listTitle = computed(() => {
    const day = this.chosen();
    return day ? longDay(day, this.language()) : monthName(this.month(), this.language());
  });

  protected move(delta: number) {
    this._show(shift(this.month(), delta));
  }

  protected goToday() {
    this.today.set(localDay(new Date()));
    this._show(monthOf(this.today()));
  }

  protected open() {
    this.addDate.set(this.chosen() ?? this.today());
    this.isAdding.set(true);
  }

  protected showMonthOf(date: string) {
    this._show(monthOf(date));
  }

  protected showWholeMonth() {
    this.chosen.set(null);
    this._heading().focus();
  }

  private _show(month: Month) {
    this.month.set(month);
    this.chosen.set(null);
  }
}
