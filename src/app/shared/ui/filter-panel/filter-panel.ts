import { Component, input, output, signal } from '@angular/core';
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
  imports: [Icon],
  templateUrl: './filter-panel.html',
  styleUrl: './filter-panel.scss',
})
export class FilterPanel {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly groups = input.required<readonly FilterGroup[]>();
  readonly toggled = output<{ group: string; value: string }>();

  protected readonly isOpen = signal(false);
}
