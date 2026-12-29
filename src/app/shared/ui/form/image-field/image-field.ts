import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { isUploadedImage } from '@core/utils/safe-url';
import { IMAGE_TYPES, ShrinkError, shrinkImage } from '@core/utils/shrink-image';
import { TranslatePipe } from '@ngx-translate/core';
import { FieldError } from '../field-error/field-error';
import { FieldControl } from '../field-control/field-control';
import { Icon } from '../../icon/icon';
import { Picture } from '../../picture/picture';

const UPLOAD_ERRORS = {
  type: 'common.image.errors.type',
  size: 'common.image.errors.size',
  unreadable: 'common.image.errors.unreadable',
} as const satisfies Record<ShrinkError, string>;
const PASTED_DATA = 'common.image.invalidLink';

@Component({
  selector: 'app-image-field',
  imports: [FieldError, Icon, Picture, TranslatePipe],
  templateUrl: './image-field.html',
  styleUrl: './image-field.scss',
})
export class ImageField extends FieldControl {
  readonly isLegendHidden = input(false);

  protected readonly accept = IMAGE_TYPES.join(',');
  protected readonly isUploaded = computed(() => isUploadedImage(this.value()));
  protected readonly link = computed(() => (this.isUploaded() ? '' : this.value()));
  protected readonly isReading = signal(false);
  protected readonly uploadError = signal<ShrinkError | null>(null);
  protected readonly isPastedData = signal(false);
  protected readonly isFlagged = computed(
    () => this.isShowingErrors() || !!this.uploadError() || this.isPastedData(),
  );
  protected readonly shown = computed(() => {
    const error = this.uploadError();
    if (error) return [UPLOAD_ERRORS[error]];
    return this.isPastedData() ? [PASTED_DATA] : this.messages();
  });

  private readonly _input = viewChild.required<ElementRef<HTMLInputElement>>('linkInput');

  focus() {
    this._input().nativeElement.focus();
  }

  protected write(link: string) {
    this.uploadError.set(null);
    this.isPastedData.set(isUploadedImage(link));
    if (!this.isPastedData()) this.value.set(link);
  }

  protected async upload(picker: HTMLInputElement) {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file || this.isReading()) return;
    this.isReading.set(true);
    const result = await shrinkImage(file);
    this.isReading.set(false);
    this.touch.emit();
    if ('error' in result) {
      this.uploadError.set(result.error);
      return;
    }
    this.uploadError.set(null);
    this.isPastedData.set(false);
    this.value.set(result.image);
  }

  protected remove() {
    this.uploadError.set(null);
    this.isPastedData.set(false);
    this.value.set('');
  }
}
