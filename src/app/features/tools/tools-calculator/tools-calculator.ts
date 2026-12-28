import { Component, computed, inject, input } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { RATE_CURRENCIES } from '@core/data/rates/rates';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { StatusTag } from '@shared/ui/status-tag/status-tag';
import { ToolsEditor } from '../tools-editor';
import { toolsRules } from '../tools.types';
import { ToolsRates } from '../tools-rates/tools-rates';
import { Mascot } from '@shared/ui/mascot/mascot';

@Component({
  selector: 'app-tools-calculator',
  imports: [
    AmountPipe,
    FormField,
    SelectField,
    StatusTag,
    TextField,
    ToolsRates,
    TranslatePipe,
    Mascot,
  ],
  templateUrl: './tools-calculator.html',
  styleUrl: './tools-calculator.scss',
})
export class ToolsCalculator {
  readonly canEditRates = input(false);

  protected readonly editor = inject(ToolsEditor);
  protected readonly currencies = RATE_CURRENCIES;
  protected readonly moods = { ok: 'wink', wa: 'surprised', ko: 'angry' } as const;
  protected readonly entry = form(this.editor.draft, toolsRules);
  protected readonly expansions = computed(() => {
    const options = this.editor.expansions();
    return {
      ids: options.map(({ id }) => id),
      labels: Object.fromEntries(options.map(({ id, label }) => [id, label])),
    };
  });
}
