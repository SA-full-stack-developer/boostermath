import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { CollectionFields as Entry } from '@core/data/library/collection-edit';
import { TranslatePipe } from '@ngx-translate/core';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { TextField } from '@shared/ui/form/text-field/text-field';

@Component({
  selector: 'app-collection-fields',
  imports: [FormField, ImageField, TextField, TranslatePipe],
  templateUrl: './collection-fields.html',
  host: { class: 'form-stack' },
})
export class CollectionFields {
  readonly fields = input.required<FieldTree<Entry>>();
}
