import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { CalendarItem } from '@core/data/lists/calendar';
import { TranslatePipe } from '@ngx-translate/core';
import { OwnRow } from '@shared/ui/own/own-row/own-row';

const SHOWN = 3;

@Component({
  selector: 'app-calendar-day',
  imports: [NgTemplateOutlet, OwnRow, TranslatePipe],
  templateUrl: './calendar-day.html',
  styleUrl: './calendar-day.scss',
})
export class CalendarDay {
  readonly entries = input.required<readonly CalendarItem[]>();

  protected readonly shown = computed(() => this.entries().slice(0, SHOWN));
  protected readonly rest = computed(() => this.entries().slice(SHOWN));
}
