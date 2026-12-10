import { Component, inject, signal } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { TextField } from '@shared/ui/text-field/text-field';
import { NewsEditor } from '../news-editor';
import { NEWS_FORM_SCHEMA, newsRules } from '../news.types';

@Component({
  selector: 'app-news-form',
  imports: [FormField, SaveNotice, TextField, TranslatePipe],
  templateUrl: './news-form.html',
  styleUrl: './news-form.scss',
})
export class NewsForm {
  private readonly _editor = inject(NewsEditor);

  protected readonly model = signal(NEWS_FORM_SCHEMA);
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, newsRules(this._editor.takenUrls));

  protected async save(event: Event) {
    event.preventDefault();
    await submit(this.entry, async () => {
      if (this.outcome.settle(this._editor.add(this.model()))) {
        this.entry().reset(NEWS_FORM_SCHEMA);
      }
    });
  }
}
