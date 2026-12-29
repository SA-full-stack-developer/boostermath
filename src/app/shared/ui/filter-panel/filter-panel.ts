import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import { CloseButton } from '../dialog/close-button/close-button';
import { Icon } from '../icon/icon';

export interface FilterGroup {
  readonly id: string;
  readonly label: string;
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
    readonly isPressed: boolean;
  }[];
}

@Component({
  selector: 'app-filter-panel',
  imports: [CloseButton, Icon],
  templateUrl: './filter-panel.html',
  styleUrl: './filter-panel.scss',
  host: { '(click)': 'closeOutside($event.target)' },
})
export class FilterPanel {
  readonly name = input.required<string>();
  readonly heading = input.required<string>();
  readonly label = input.required<string>();
  readonly count = input.required<number>();
  readonly clearLabel = input.required<string>();
  readonly showLabel = input.required<string>();
  readonly groups = input.required<readonly FilterGroup[]>();
  readonly toggled = output<{ group: string; value: string }>();
  readonly cleared = output();

  private readonly _dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly sections = computed(() =>
    this.groups().map((group) => ({
      ...group,
      chosen: group.options
        .filter(({ isPressed }) => isPressed)
        .map(({ label }) => label)
        .join(', '),
    })),
  );

  protected open() {
    this._dialog().nativeElement.showModal();
  }

  protected close() {
    this._dialog().nativeElement.close();
  }

  protected closeOutside(target: EventTarget | null) {
    if (target === this._dialog().nativeElement) this.close();
  }
}
