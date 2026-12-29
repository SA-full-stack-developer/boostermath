import { Component } from '@angular/core';
import { injectTexts } from '@core/i18n/inject-texts';
import { injectHiddenPage } from '@core/seo/inject-hidden-page';
import { TranslatePipe } from '@ngx-translate/core';
import { Mascot } from '@shared/ui/mascot/mascot';
import { ToolsCalculator } from '../tools-calculator/tools-calculator';

@Component({
  selector: 'app-tools-page',
  imports: [Mascot, ToolsCalculator, TranslatePipe],
  templateUrl: './tools-page.html',
  styleUrl: './tools-page.scss',
})
export class ToolsPage {
  private readonly _texts = injectTexts(({ tools }) => tools);

  constructor() {
    injectHiddenPage(() => this._texts().metaTitle);
  }
}
