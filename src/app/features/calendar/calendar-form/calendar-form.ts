import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';
import { OwnForm } from '@shared/ui/own-form/own-form';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { TextField } from '@shared/ui/text-field/text-field';
import { CalendarEditor } from '../calendar-editor';
import { CALENDAR_FORM_SCHEMA, CalendarForm as Fields, calendarRules } from '../calendar.types';

@Component({
  selector: 'app-calendar-form',
  imports: [FormField, OwnForm, TextField, TranslatePipe],
  templateUrl: './calendar-form.html',
  styleUrl: './calendar-form.scss',
})
export class CalendarForm {
  readonly date = input('');
  readonly added = output<string>();

  private readonly _editor = inject(CalendarEditor);

  protected readonly model = linkedSignal<string, Fields>({
    source: this.date,
    computation: (date, previous) => ({ ...(previous?.value ?? CALENDAR_FORM_SCHEMA), date }),
  });
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, calendarRules);

  protected async save() {
    await submit(this.entry, async () => {
      const fields = this.model();
      if (this.outcome.settle(this._editor.add(fields))) {
        this.entry().reset({ ...CALENDAR_FORM_SCHEMA, date: this.date() });
        this.added.emit(fields.date);
      }
    });
  }
}
