import {
  Component,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogExpansion } from '@core/data/catalog';
import { CatalogStore } from '@core/data/catalog.store';
import { UserDataRepository } from '@core/data/user-data.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { TranslatePipe } from '@ngx-translate/core';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { sortFindings, FindingTarget } from '@core/data/finding-edit';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { DayPipe } from '@shared/pipes/day.pipe';
import { ConfirmDialog } from '@shared/ui/confirm-dialog/confirm-dialog';
import { Picture } from '@shared/ui/picture/picture';
import { CatalogEditor } from '../catalog-editor';
import { FindingAction, FindingEntry } from '../finding-list/finding-list';
import { FindingEditor } from '../finding-editor';
import { FindingForm } from '../finding-form/finding-form';
import { ExpansionForm } from '../expansion-form/expansion-form';
import { LimitField } from '../limit-field/limit-field';
import { ProductCount } from '../product-count/product-count';
import { ProductEditForm } from '../product-edit-form/product-edit-form';
import { ProductEditor } from '../product-editor';
import { ProductNotes } from '../product-notes/product-notes';
import { ProductPhoto } from '../product-photo/product-photo';
import { ProductAction, ProductItem } from '../product-item/product-item';

const SUBTITLE = /\s*[(·].*$/;

@Component({
  selector: 'app-expansion-page',
  imports: [
    AmountPipe,
    ConfirmDialog,
    DayPipe,
    ExpansionForm,
    FindingForm,
    LimitField,
    Picture,
    ProductCount,
    ProductEditForm,
    ProductItem,
    ProductNotes,
    ProductPhoto,
    RouterLink,
    TranslatePipe,
    SaveNotice,
  ],
  templateUrl: './expansion-page.html',
  styleUrl: './expansion-page.scss',
})
export class ExpansionPage {
  readonly game = input.required<string>();
  readonly expansion = input.required<string>();

  protected readonly language = inject(LanguageService).language;
  private readonly _catalog = inject(CatalogStore);
  private readonly _userData = inject(UserDataRepository);
  private readonly _seo = inject(SeoService);
  private readonly _router = inject(Router);
  protected readonly editor = inject(CatalogEditor);
  private readonly _productEditor = inject(ProductEditor);
  private readonly _findingEditor = inject(FindingEditor);

  protected readonly dialog = signal<'edit' | 'restore' | 'remove' | null>(null);
  protected readonly productDialog = signal<{
    kind: ProductAction | 'new';
    id: string;
  } | null>(null);
  protected readonly createdId = signal<string | null>(null);
  protected readonly findingDialog = signal<FindingTarget | null>(null);
  protected readonly findingForm = signal<{
    productId: string;
    language: string;
    target: FindingTarget | null;
  } | null>(null);
  protected readonly outcome = new SaveOutcome();

  protected readonly gameName = computed(() => this._catalog.findGame(this.game())?.name ?? '');
  protected readonly found = computed(() =>
    this._catalog.findExpansion(this.game(), this.expansion()),
  );
  protected readonly view = computed(() => {
    const found = this.found();
    return found && this._catalog.view(found);
  });
  protected readonly editedIds = computed(() => {
    const found = this.found();
    return new Set(
      found?.products
        .filter(({ id }) => this._productEditor.isEdited(found, id))
        .map(({ id }) => id),
    );
  });
  protected readonly ownIds = computed(() => {
    const found = this.found();
    return new Set(
      this.view()
        ?.products.filter(({ id }) => found && this._productEditor.isOwn(found, id))
        .map(({ id }) => id),
    );
  });
  protected readonly findingsByProduct = computed(() => {
    const found = this.found();
    const grouped = new Map<string, FindingEntry[]>();
    for (const entry of found ? this._findingEditor.entries(found) : []) {
      grouped.set(entry.finding.productId, [
        ...(grouped.get(entry.finding.productId) ?? []),
        entry,
      ]);
    }
    return new Map([...grouped].map(([id, entries]) => [id, sortFindings(entries)]));
  });
  private readonly _data = computed(() => this._userData.expansion(this.expansion()));
  protected readonly isBlocked = computed(() => this._data().block() !== null);
  protected readonly isUnsaved = computed(() => this._data().hasSaveFailed() || this.isBlocked());

  constructor() {
    effect(() => this._describe());
    afterRenderEffect(() => {
      const found = this.found();
      if (found) untracked(() => this._remember(found.gameId, found.id));
    });
  }

  protected saveLimits(limits: { ideal?: number; max?: number }) {
    const data = this._data();
    data.save({ ...data.value(), ...limits });
  }

  protected saveExtras(productId: string, hasExtras: boolean) {
    const data = this._data();
    const { products } = data.value();
    data.save({
      ...data.value(),
      products: { ...products, [productId]: { ...products[productId], hasExtras } },
    });
  }

  protected restore(id: string) {
    this.dialog.set(null);
    this.outcome.settle(this.editor.restoreExpansion(id));
  }

  protected async remove(id: string) {
    this.dialog.set(null);
    if (this.outcome.settle(this.editor.deleteExpansion(id)))
      await this._router.navigate(['/juegos', this.game()]);
  }

  protected restoreProduct(expansion: CatalogExpansion, id: string) {
    this.productDialog.set(null);
    this.outcome.settle(this._productEditor.restoreProduct(expansion, id));
  }

  protected removeProduct(expansion: CatalogExpansion, id: string) {
    this.productDialog.set(null);
    this.outcome.settle(this._productEditor.deleteProduct(expansion, id));
  }

  protected changeFinding(action: FindingAction, product: { id: string; language: string }) {
    const found = this.found();
    if (!found) return;
    if (action.kind === 'available')
      this.outcome.settle(
        this._findingEditor.setAvailable(found, action.target, action.isAvailable),
      );
    else if (action.kind === 'delete') this.findingDialog.set(action.target);
    else
      this.findingForm.set({
        productId: product.id,
        language: product.language,
        target: action.kind === 'edit' ? action.target : null,
      });
  }

  protected addFirstFinding(product: { id: string; language: string }) {
    this.createdId.set(null);
    this.findingForm.set({ productId: product.id, language: product.language, target: null });
  }

  protected removeFinding(expansion: CatalogExpansion, target: FindingTarget) {
    this.findingDialog.set(null);
    this.outcome.settle(this._findingEditor.remove(expansion, target));
  }

  private _describe() {
    const found = this.found();
    if (!found) return;
    const language = this.language();
    this._seo.describeEntry(`/juegos/${found.gameId}/${found.id}/`, found.isOwn, {
      texts: DICTIONARIES[language].catalog.expansionMeta,
      params: {
        name: found.name.replace(SUBTITLE, ''),
        game: this.gameName(),
        count: found.products.length,
      },
      language,
    });
  }

  private _remember(game: string, expansion: string) {
    const { library } = this._userData;
    const saved = library.value();
    if (saved.expansion === expansion && saved.lastExpansions[game] === expansion) return;
    library.save({
      ...saved,
      game,
      expansion,
      lastExpansions: { ...saved.lastExpansions, [game]: expansion },
    });
  }
}
