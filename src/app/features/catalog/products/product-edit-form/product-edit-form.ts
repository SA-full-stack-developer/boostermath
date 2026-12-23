import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { PRODUCT_LANGUAGES } from '@core/data/product/product';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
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
import { ProductItem } from '../product-item/product-item';

type Product = ReturnType<CatalogStore['view']>['products'][number];

@Component({
  selector: 'app-product-edit-form',
  imports: [
    ExtrasField,
    FormField,
    FormModal,
    FormActions,
    FormSection,
    ProductItem,
    SelectField,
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
  protected readonly model = linkedSignal<ProductForm>(() => {
    const product = this.product();
    return product ? toProductForm(product) : { ...PRODUCT_FORM_SCHEMA, extras: [] };
  });
  protected readonly view = computed(() => this._catalog.view(this.expansion()));
  private readonly _taken = computed(() => {
    const id = this.product()?.id;
    return this.view()
      .products.filter((product) => product.id !== id)
      .map(({ name }) => name);
  });
  private readonly _dictionary = inject(LanguageService).dictionary;
  protected readonly preview = computed(() =>
    toPreview(
      this.model(),
      this.product(),
      translateKey(this._dictionary(), 'catalog.edit.product.previewName'),
    ),
  );
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, (path) => productRules(path, this._taken));

  protected async save(event: Event) {
    await this.outcome.save(
      event,
      this.entry,
      this.closed,
      () => {
        const product = this.product();
        const fields = toProductFields(this.model(), product?.image ?? '');
        return product
          ? { result: this._editor.editProduct(this.expansion(), product.id, fields), id: null }
          : this._editor.createProduct(this.expansion(), fields);
      },
      (done) => {
        if (done.id) this.created.emit(done.id);
      },
    );
  }
}
