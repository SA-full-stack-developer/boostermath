import {
  Component,
  DOCUMENT,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { splitObtained } from '@core/data/product/marks';
import { productFacts } from '@core/data/product/product-filter';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { injectTexts } from '@core/i18n/inject-texts';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { expansionGraph } from '@core/seo/structured-data';
import { afterNextPaint } from '@core/utils/after-next-paint';
import { TranslatePipe } from '@ngx-translate/core';
import { LoadErrorDialog } from '@shared/ui/dialog/load-error-dialog/load-error-dialog';
import { SaveNotice } from '@shared/ui/form/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { EmptyState } from '@shared/ui/empty-state/empty-state';
import { DayPipe } from '@shared/pipes/day.pipe';
import { Announcer } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { ResetDialog } from '@shared/ui/dialog/reset-dialog/reset-dialog';
import { Icon } from '@shared/ui/icon/icon';
import { Picture } from '@shared/ui/picture/picture';
import { Rings } from '@shared/ui/rings/rings';
import { CatalogEditor } from '../../shared/catalog-editor';
import { injectExpansionBackup } from '../expansion-backup';
import { heldWhileModalOpen } from '../../shared/held-while-modal-open';
import { injectKeptWhileNavigating } from '../../shared/kept-while-navigating';
import { PackOpening } from '../../shared/pack-opening';
import { ExpansionForm } from '../expansion-form/expansion-form';
import { LimitField } from '../limit-field/limit-field';
import { ListFocus } from '../../shared/list-focus';
import { ProductEditForm } from '../../products/product-edit-form/product-edit-form';
import { ProductEditor } from '../../products/product-editor';
import { ProductFilter } from '../../shared/product-filter/product-filter';
import { ProductPanel } from '../../products/product-panel/product-panel';
import { injectProductQuery } from '../../shared/product-query';
import { ProductRows } from '../../shared/product-rows';
import { UnsavedNotice } from '../../shared/unsaved-notice/unsaved-notice';

const SUBTITLE = /\s*[(·].*$/;
const DEAL_TIMEOUT = 2000;

@Component({
  selector: 'app-expansion-page',
  imports: [
    LoadErrorDialog,
    ConfirmDialog,
    DayPipe,
    EmptyState,
    ExpansionForm,
    Icon,
    LimitField,
    ListFocus,
    NgTemplateOutlet,
    Picture,
    Rings,
    ProductEditForm,
    ProductFilter,
    ProductPanel,
    ResetDialog,
    TranslatePipe,
    SaveNotice,
    UnsavedNotice,
  ],
  templateUrl: './expansion-page.html',
  styleUrl: './expansion-page.scss',
})
export class ExpansionPage {
  readonly game = input.required<string>();
  readonly expansion = input.required<string>();

  protected readonly language = inject(LanguageService).language;
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _catalog = inject(CatalogStore);
  private readonly _userData = inject(UserDataRepository);
  private readonly _seo = inject(SeoService);
  private readonly _router = inject(Router);
  protected readonly editor = inject(CatalogEditor);
  private readonly _productRows = inject(ProductRows);
  private readonly _productEditor = inject(ProductEditor);
  private readonly _announcer = inject(Announcer);
  private readonly _opening = inject(PackOpening);
  private readonly _document = inject(DOCUMENT);

  protected readonly dialog = signal<'edit' | 'restore' | 'remove' | null>(null);
  protected readonly isAdding = signal(false);
  protected readonly createdId = signal<string | null>(null);
  protected readonly firstFindingId = signal<string | null>(null);
  protected readonly isDealing = linkedSignal({
    source: this.expansion,
    computation: (expansion) => this._opening.takeDeal(this.game(), expansion),
  });
  protected readonly outcome = linkedSignal({
    source: this.expansion,
    computation: () => new SaveOutcome(this._announcer),
  });

  protected readonly emptySteps = injectTexts(({ catalog }) => catalog.expansion.emptySteps);
  protected readonly gameName = computed(() => this._catalog.findGame(this.game())?.name ?? '');
  private readonly _entry = injectKeptWhileNavigating(() =>
    this._catalog.findExpansion(this.game(), this.expansion()),
  );
  protected readonly found = this._entry.value;
  protected readonly isLeaving = this._entry.isKept;
  protected readonly collectionName = computed(
    () =>
      this._catalog
        .findGame(this.game())
        ?.collections.find(({ id }) => id === this.found()?.collectionId)?.name,
  );
  protected readonly about = computed(() =>
    this._catalog.source().expansions.find(({ id }) => id === this.found()?.id),
  );
  protected readonly view = computed(() => {
    const found = this.found();
    return found && this._catalog.view(found);
  });
  protected readonly areAllExtrasOff = computed(
    () => this.view()?.products.every(({ hasExtras }) => !hasExtras) ?? false,
  );
  private readonly _rows = computed(() => {
    const found = this.found();
    const view = this.view();
    if (!found || !view) return [];
    return this._productRows.of(found).map((row) => ({
      ...row,
      facts: productFacts(
        row.product,
        row.findings.map(({ finding }) => finding),
        view,
      ),
    }));
  });
  protected readonly query = injectProductQuery(
    () => 'expansion',
    () => this._rows().map(({ facts }) => facts),
    () => this.expansion(),
  );
  private readonly _panels = viewChildren(ProductPanel);
  private readonly _shownRows = heldWhileModalOpen(
    this._panels,
    () => this.query.refine(this._rows(), ({ facts }) => facts),
    this._rows,
    ({ product }) => product.id,
  );
  protected readonly shownIds = computed(() => this._shownRows().map(({ product }) => product.id));
  protected readonly blocks = computed(() => {
    const { pending, obtained } = splitObtained(this._shownRows());
    return [
      { isObtained: false, rows: pending, offset: 0 },
      { isObtained: true, rows: obtained, offset: pending.length },
    ].filter(({ rows }) => rows.length > 0);
  });
  protected readonly backup = injectExpansionBackup(
    () => this.expansion(),
    () => this.view()?.name ?? '',
  );
  private readonly _data = computed(() => this._userData.expansion(this.expansion()));
  protected readonly isBlocked = computed(() => this._data().block() !== null);

  constructor() {
    effect(() => this._describe());
    effect((onCleanup) => {
      if (!this.isDealing()) return;
      const end = () => this.isDealing.set(false);
      const timeout = setTimeout(end, DEAL_TIMEOUT);
      this._document.addEventListener('pointerdown', end, true);
      this._document.addEventListener('keydown', end, true);
      onCleanup(() => {
        clearTimeout(timeout);
        this._document.removeEventListener('pointerdown', end, true);
        this._document.removeEventListener('keydown', end, true);
      });
    });
    afterRenderEffect(() => {
      const found = this.found();
      if (found) untracked(() => this._remember(found.gameId, found.id));
    });
  }

  protected saveLimits(limits: { ideal?: number; max?: number }) {
    const data = this._data();
    data.save({ ...data.value(), ...limits });
  }

  protected endDeal({ target, currentTarget }: Event) {
    if (target === currentTarget) this.isDealing.set(false);
  }

  protected addProduct() {
    afterNextPaint(() => this.isAdding.set(true));
  }

  protected showCreated(id: string) {
    this.createdId.set(id);
    if (!this._shownRows().some(({ product }) => product.id === id))
      this.outcome().settle(this.query.clear());
  }

  protected toggleAllExtras(source: CatalogExpansion, products: readonly { id: string }[]) {
    const ids = products.map(({ id }) => id);
    const result = this._productEditor.setAllExtras(source, ids, this.areAllExtrasOff());
    this.outcome().settle(result);
  }

  protected restore(id: string) {
    this.dialog.set(null);
    this.outcome().settle(this.editor.restoreExpansion(id), 'restored');
  }

  protected async remove(id: string) {
    this.dialog.set(null);
    if (this.outcome().settle(this.editor.deleteExpansion(id), 'deleted'))
      await this._router.navigate(['/'], { state: { game: this.game() } });
  }

  private _describe() {
    const found = this.found();
    if (!found) return;
    const published = this.about();
    const game = this._catalog.source().games.find(({ id }) => id === published?.gameId);
    this._seo.describeEntry(`/juegos/${found.gameId}/${found.id}/`, found.isOwn, {
      texts: this._dictionary().catalog.expansionMeta,
      params: {
        name: found.name.replace(SUBTITLE, ''),
        game: this.gameName(),
        count: found.products.length,
      },
      data: published && game && expansionGraph(game, published),
    });
  }

  private _remember(game: string, expansion: string) {
    const { library } = this._userData;
    const saved = library.value();
    if (saved.game === game && saved.lastExpansions[game] === expansion) return;
    library.save({
      ...saved,
      game,
      lastExpansions: { ...saved.lastExpansions, [game]: expansion },
    });
  }
}
