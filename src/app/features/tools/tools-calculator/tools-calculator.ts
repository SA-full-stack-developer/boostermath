import { Component, computed, inject } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { optionGroups } from '@core/data/library/collection-view';
import { okLimit } from '@core/domain/pricing/price-rule';
import { FormField, form } from '@angular/forms/signals';
import { RATE_CURRENCIES } from '@core/data/rates/rates';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { SearchSelectField } from '@shared/ui/form/search-select-field/search-select-field';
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
    SearchSelectField,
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
  protected readonly editor = inject(ToolsEditor);
  protected readonly currencies = RATE_CURRENCIES;
  protected readonly moods = { ok: 'wink', wa: 'surprised', ko: 'angry' } as const;
  protected readonly entry = form(this.editor.draft, toolsRules);
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _catalog = inject(CatalogStore);
  protected readonly ranges = computed(() => {
    const dictionary = this._dictionary();
    const upTo = translateKey(dictionary, 'tools.ranges.upTo');
    const { ideal, max } = this.editor.limits();
    const ok = okLimit(ideal, max);
    return [
      { verdict: 'ok', text: upTo, limit: ok },
      { verdict: 'wa', text: upTo, limit: max },
      { verdict: 'ko', text: translateKey(dictionary, 'tools.ranges.over'), limit: max },
    ] as const;
  });
  protected readonly expansions = computed(() => {
    const options = this.editor.expansions();
    const other = translateKey(this._dictionary(), 'catalog.game.otherExpansions');
    return {
      ids: options.map(({ id }) => id),
      labels: Object.fromEntries(options.map(({ id, label }) => [id, label])),
      groups: this._catalog.games().flatMap((game) => optionGroups(game, other, game.name)),
    };
  });
}
