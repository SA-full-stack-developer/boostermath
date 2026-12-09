import { Directive, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError, WithOptionalFieldTree } from '@angular/forms/signals';

@Directive()
export abstract class FieldControl implements FormValueControl<string> {
  readonly value = model('');
  readonly label = input.required<string>();
  readonly name = input('');
  readonly required = input(false);
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  readonly touch = output();

  protected readonly isShowingErrors = computed(() => this.touched() && this.invalid());
  protected readonly errorId = computed(() => (this.name() ? `${this.name()}-error` : null));
  protected readonly messages = computed(() =>
    this.isShowingErrors() ? this.errors().map(({ message }) => message ?? '') : [],
  );
}
