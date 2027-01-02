import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { injectTexts } from '@core/i18n/inject-texts';
import { injectTranslate } from '@core/i18n/inject-translate';
import { injectHiddenPage } from '@core/seo/inject-hidden-page';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { ResetDialog } from '@shared/ui/dialog/reset-dialog/reset-dialog';
import { DataEditor } from '../data-editor';
import { Icon } from '@shared/ui/icon/icon';
import { Mascot } from '@shared/ui/mascot/mascot';

@Component({
  selector: 'app-data-page',
  imports: [ConfirmDialog, Icon, NgTemplateOutlet, ResetDialog, TranslatePipe, Mascot],
  templateUrl: './data-page.html',
  styleUrl: './data-page.scss',
  providers: [DataEditor],
})
export class DataPage {
  protected readonly editor = inject(DataEditor);

  protected readonly texts = injectTexts(({ data }) => data.page);
  protected readonly results = injectTexts(({ data }) => data.result);
  private readonly _translate = injectTranslate();
  protected readonly lines = computed(() =>
    this.editor.lines().map(({ key, params }) => ({ key, text: this._translate(key, params) })),
  );

  constructor() {
    injectHiddenPage(() => this.texts().metaTitle);
  }

  protected import(picker: HTMLInputElement) {
    const file = picker.files?.[0];
    picker.value = '';
    if (file) this.editor.preview(file);
  }
}
