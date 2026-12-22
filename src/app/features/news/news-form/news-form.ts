import { Component, inject, output, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { NewsEditor } from '../news-editor';
import { NEWS_FORM_SCHEMA, newsRules } from '../news.types';

@Component({
  selector: 'app-news-form',
  imports: [FormActions, FormField, FormModal, FormSection, TextField, TranslatePipe],
  templateUrl: './news-form.html',
})
export class NewsForm {
  readonly closed = output();

  private readonly _editor = inject(NewsEditor);

  protected readonly model = signal(NEWS_FORM_SCHEMA);
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, newsRules(this._editor.takenUrls));

  protected async save(event: Event) {
    await this.outcome.save(event, this.entry, this.closed, () => ({
      result: this._editor.add(this.model()),
    }));
  }
}
