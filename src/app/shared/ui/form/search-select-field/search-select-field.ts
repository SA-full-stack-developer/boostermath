import { Component, ElementRef, computed, input, model, signal, viewChild } from '@angular/core';
import { foldText } from '@core/utils/fold-text';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '../../icon/icon';
import { OptionGroup, toSections } from '../option-sections';

@Component({
  selector: 'app-search-select-field',
  imports: [Icon, TranslatePipe],
  templateUrl: './search-select-field.html',
  styleUrl: './search-select-field.scss',
  host: { '(focusout)': 'closeOutside($event.relatedTarget)' },
})
export class SearchSelectField {
  readonly label = input.required<string>();
  readonly name = input.required<string>();
  readonly options = input.required<readonly string[]>();
  readonly labels = input<Readonly<Record<string, string>>>({});
  readonly groups = input<readonly OptionGroup[]>([]);
  readonly value = model('');

  protected readonly isOpen = signal(false);
  protected readonly query = signal('');
  protected readonly active = signal(0);
  protected readonly sections = computed(() => {
    const wanted = foldText(this.query());
    const found = this.options().filter((option) => foldText(this.text(option)).includes(wanted));
    return toSections(found, this.groups());
  });
  protected readonly matches = computed(() => this.sections().flatMap(({ options }) => options));
  protected readonly activeId = computed(() =>
    this.matches().length ? `${this.name()}-option-${this.active()}` : null,
  );

  private readonly _trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly _search = viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly _list = viewChild<ElementRef<HTMLElement>>('list');
  private readonly _host = viewChild.required<ElementRef<HTMLElement>>('root');

  protected text(option: string) {
    return this.labels()[option] ?? option;
  }

  protected toggle() {
    if (this.isOpen()) return this.isOpen.set(false);
    this.query.set('');
    this.active.set(Math.max(0, this.matches().indexOf(this.value())));
    this.isOpen.set(true);
    setTimeout(() => {
      this._search()?.nativeElement.focus();
      this.reveal();
    });
  }

  protected find(query: string) {
    this.query.set(query);
    this.active.set(0);
  }

  protected press(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) {
      const last = this.matches().length - 1;
      this.active.update((index) => Math.max(0, Math.min(last, index + step)));
      this.reveal();
    } else if (event.key === 'Enter') {
      const option = this.matches()[this.active()];
      if (option !== undefined) this.pick(option);
    } else if (event.key === 'Escape') {
      this.close();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  protected pick(option: string) {
    this.value.set(option);
    this.close();
  }

  protected closeOutside(target: EventTarget | null) {
    if (target instanceof Node && this._host().nativeElement.contains(target)) return;
    this.isOpen.set(false);
  }

  private close() {
    this.isOpen.set(false);
    this._trigger().nativeElement.focus();
  }

  private reveal() {
    this._list()
      ?.nativeElement.querySelector(`[id="${this.activeId()}"]`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }
}
