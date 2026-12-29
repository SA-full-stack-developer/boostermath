import {
  Component,
  ElementRef,
  EnvironmentInjector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Mark, isMarked } from '@core/data/product/marks';
import {
  PriceSettings,
  evaluateProduct,
  priceLimits,
  pvpInEuros,
  scaleOf,
  verdictOf,
} from '@core/domain/pricing/product-price';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { DayPipe } from '@shared/pipes/day.pipe';
import { PercentPipe } from '@shared/pipes/percent.pipe';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { Icon } from '@shared/ui/icon/icon';
import { Picture } from '@shared/ui/picture/picture';
import { Rings } from '@shared/ui/rings/rings';
import { StatusTag } from '@shared/ui/status-tag/status-tag';
import { FindingEntry } from '../../findings/finding-list/finding-list';
import { FindingSummary } from '../../findings/finding-summary/finding-summary';
import { injectPacksLabel } from '../../shared/packs-key';
import { PriorityChange } from '../priority-field/priority-field';
import { ProductAction, ProductBack } from '../product-back/product-back';

const MARKS = [
  { mark: 'favorite', icon: 'heart', labelKey: 'catalog.marks.button.favorite' },
  { mark: 'wished', icon: 'bookmark', labelKey: 'catalog.marks.button.wished' },
  { mark: 'obtained', icon: 'package', labelKey: 'catalog.marks.button.obtained' },
] as const;
const CONTROLS = 'button, a, input, select, textarea, label, summary, [role="button"]';
const SCROLL_REGION = '[role="region"]';
import { NumericInput } from '@shared/ui/form/numeric-input/numeric-input';
const MAX_DOTS = 12;

@Component({
  selector: 'app-product-item',
  imports: [
    AmountPipe,
    DayPipe,
    FindingSummary,
    Icon,
    NumericInput,
    PercentPipe,
    Picture,
    ProductBack,
    Rings,
    RouterLink,
    StatusTag,
    TranslatePipe,
  ],
  templateUrl: './product-item.html',
  styleUrl: './product-item.scss',
  host: { '(click)': 'turnFromClick($event)' },
})
export class ProductItem {
  readonly product = input.required<ReturnType<CatalogStore['view']>['products'][number]>();
  readonly settings = input.required<PriceSettings>();
  readonly isEdited = input(false);
  readonly isOwn = input(false);
  readonly findings = input<readonly FindingEntry[]>([]);
  readonly collection = input.required<string>();
  readonly origin = input<{
    gameId: string;
    gameName: string;
    expansionId: string;
    expansionName: string;
  } | null>(null);
  readonly headingLevel = input<2 | 3>(2);
  readonly extrasChange = output<boolean>();
  readonly action = output<ProductAction>();
  readonly findingsOpened = output();
  readonly markChange = output<{ mark: Mark; isOn: boolean }>();
  readonly priorityChange = output<PriorityChange>();

  private readonly _dictionary = inject(LanguageService).dictionary;
  protected readonly interfaceLanguage = inject(LanguageService).language;
  protected readonly text = signal('');
  protected readonly isFlipped = signal(false);
  private readonly _modality = inject(InputModality);
  private readonly _injector = inject(EnvironmentInjector);
  private readonly _turnFront = viewChild<ElementRef<HTMLElement>>('turnFront');
  private readonly _turnBack = viewChild<ElementRef<HTMLElement>>('turnBack');
  private readonly _packsText = injectPacksLabel();
  protected readonly packsLabel = computed(() => this._packsText(this.product().packs));
  protected readonly dots = computed(() =>
    Array.from({ length: Math.min(this.product().packs, MAX_DOTS) }),
  );
  protected readonly pvp = computed(() => pvpInEuros(this.product(), this.settings()));
  protected readonly limits = computed(() => priceLimits(this.product(), this.settings()));
  protected readonly result = computed(() =>
    evaluateProduct(this.product(), this.settings(), this.text()),
  );
  protected readonly tone = computed(() => verdictOf(this.result()));
  protected readonly scale = computed(() => {
    const result = this.result();
    return scaleOf(this.settings(), result.kind === 'per-pack' ? result.pricePerPack : null);
  });
  protected readonly marks = computed(() => {
    const product = this.product();
    const dictionary = this._dictionary();
    return MARKS.map(({ mark, icon, labelKey }) => ({
      mark,
      icon,
      label: translateKey(dictionary, labelKey),
      isOn: isMarked(product, mark),
    }));
  });

  protected flip() {
    this.isFlipped.update((isFlipped) => !isFlipped);
    afterNextRender(
      () =>
        this._modality.focus(
          (this.isFlipped() ? this._turnBack() : this._turnFront())?.nativeElement,
        ),
      { injector: this._injector },
    );
  }

  protected turnFromClick({ target }: MouseEvent) {
    if (!(target instanceof Element) || target.closest(CONTROLS)) return;
    if (this.isFlipped() && target.closest(SCROLL_REGION)) return;
    this.flip();
  }
}
