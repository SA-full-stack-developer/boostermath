import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { TranslatePipe } from '@ngx-translate/core';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { OwnForm } from '@shared/ui/own/own-form/own-form';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { NewsEditor } from '../news-editor';
import { NEWS_FORM_SCHEMA, newsRules } from '../news.types';

@Component({
  selector: 'app-news-form',
  imports: [FormField, OwnForm, TextField, TranslatePipe],
  templateUrl: './news-form.html',
})
export class NewsForm {
  private readonly _editor = inject(NewsEditor);
  private readonly _modality = inject(InputModality);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly model = signal(NEWS_FORM_SCHEMA);
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, newsRules(this._editor.takenUrls));

  focus() {
    this._modality.focus(this._host.nativeElement.querySelector('input'));
  }

  protected async save() {
    await submit(this.entry, async () => {
      if (this.outcome.settle(this._editor.add(this.model()), 'saved')) {
        this.entry().reset(NEWS_FORM_SCHEMA);
      }
    });
  }
}
