import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { PRODUCT_LANGUAGES } from '@core/data/product/product';
import { evaluateProduct, pvpInEuros, verdictOf } from '@core/domain/pricing/product-price';
import { TranslatePipe } from '@ngx-translate/core';
import { AmountPipe } from '@shared/pipes/amount.pipe';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { StatusTag } from '@shared/ui/status-tag/status-tag';
import { imageRules } from '../../shared/catalog-edit.types';
import { injectPacksLabel } from '../../shared/packs-key';
import { ExtrasField } from '../extras-field/extras-field';
import {
  PRODUCT_FORM_SCHEMA,
  PVP_CURRENCIES,
  ProductForm,
  productRules,
  toPreview,
  toProductFields,
  toProductForm,
} from '../product-edit.types';
import { ProductEditor } from '../product-editor';

type Product = ReturnType<CatalogStore['view']>['products'][number];

const shownImage = (product: Product | null) => product?.photo || product?.image || '';

const formOf = (product: Product | null) =>
  product
    ? { ...toProductForm(product), image: shownImage(product) }
    : { ...PRODUCT_FORM_SCHEMA, extras: [] };

const mergeUntouched = (value: ProductForm, before: ProductForm, after: ProductForm) => {
  const taken = (Object.keys(after) as (keyof ProductForm)[])
    .filter((key) => JSON.stringify(value[key]) === JSON.stringify(before[key]))
    .map((key) => [key, after[key]]);
  return { ...value, ...(Object.fromEntries(taken) as Partial<ProductForm>) };
};

@Component({
  selector: 'app-product-edit-form',
  imports: [
    AmountPipe,
    ExtrasField,
    FormField,
    FormModal,
    FormActions,
    ImageField,
    SelectField,
    StatusTag,
    TextField,
    TranslatePipe,
  ],
  templateUrl: './product-edit-form.html',
  styleUrl: './product-edit-form.scss',
})
export class ProductEditForm {
  readonly expansion = input.required<CatalogExpansion>();
  readonly product = input<Product | null>(null);
  readonly created = output<string>();
  readonly closed = output();

  private readonly _editor = inject(ProductEditor);
  private readonly _catalog = inject(CatalogStore);

  protected readonly languages = PRODUCT_LANGUAGES;
  protected readonly currencies = PVP_CURRENCIES;
  private readonly _shown = () => shownImage(this.product());
  protected readonly model = linkedSignal<Product | null, ProductForm>({
    source: () => this.product(),
    computation: (product, previous) =>
      previous && previous.source?.id === product?.id
        ? mergeUntouched(previous.value, formOf(previous.source), formOf(product))
        : formOf(product),
  });
  protected readonly view = computed(() => this._catalog.view(this.expansion()));
  private readonly _taken = computed(() => {
    const id = this.product()?.id;
    return this.view()
      .products.filter((product) => product.id !== id)
      .map(({ name }) => name);
  });
  protected readonly preview = computed(() => toPreview(this.model(), this.product()));
  protected readonly pvp = computed(() => pvpInEuros(this.preview(), this.view()));
  private readonly _evaluation = computed(() => evaluateProduct(this.preview(), this.view(), ''));
  protected readonly tone = computed(() => verdictOf(this._evaluation()));
  protected readonly perPack = computed(() => {
    const evaluation = this._evaluation();
    return evaluation.kind === 'per-pack' ? evaluation.pricePerPack : null;
  });
  private readonly _packsText = injectPacksLabel();
  protected readonly packsLabel = computed(() => this._packsText(this.preview().packs));
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, (path) => {
    productRules(path, this._taken);
    imageRules(path.image, this._shown);
  });

  protected async save(event: Event) {
    await this.outcome.save(
      event,
      this.entry,
      this.closed,
      () => this._store(),
      (done) => {
        if (done.id) this.created.emit(done.id);
      },
    );
  }

  private _store() {
    const product = this.product();
    const entry = this.model();
    if (!product) return this._editor.createProduct(this.expansion(), toProductFields(entry));
    const fields = toProductFields({ ...entry, image: product.image }, product.origin, product);
    const edited = this._editor.editProduct(this.expansion(), product.id, fields);
    const result =
      edited === 'failed' || entry.image === this._shown()
        ? edited
        : this._editor.setPhoto(this.expansion(), product.id, entry.image);
    return { result, id: null };
  }
}
