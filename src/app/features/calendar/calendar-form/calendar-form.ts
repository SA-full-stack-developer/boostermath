import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { ColorField } from '@shared/ui/form/color-field/color-field';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { CalendarEditor } from '../calendar-editor';
import { CALENDAR_FORM_SCHEMA, CalendarForm as Fields, calendarRules } from '../calendar.types';

@Component({
  selector: 'app-calendar-form',
  imports: [ColorField, FormActions, FormField, FormModal, FormSection, TextField, TranslatePipe],
  templateUrl: './calendar-form.html',
})
export class CalendarForm {
  readonly date = input('');
  readonly added = output<string>();
  readonly closed = output();

  private readonly _editor = inject(CalendarEditor);

  protected readonly model = linkedSignal<string, Fields>({
    source: this.date,
    computation: (date, previous) => ({ ...(previous?.value ?? CALENDAR_FORM_SCHEMA), date }),
  });
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, calendarRules);

  protected async save(event: Event) {
    await this.outcome.save(
      event,
      this.entry,
      this.closed,
      () => ({ result: this._editor.add(this.model()) }),
      () => this.added.emit(this.model().date),
    );
  }
}
