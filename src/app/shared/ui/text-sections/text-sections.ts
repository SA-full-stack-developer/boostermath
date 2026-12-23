import { Component, input } from '@angular/core';
import { Dictionary } from '@core/i18n/dictionaries';

@Component({
  selector: 'app-text-sections',
  styleUrl: './text-sections.scss',
  template: `
    @for (section of sections(); track section.heading) {
      @let anchor = anchors()[$index];
      <h2
        [class.text-sections__heading]="anchor"
        [attr.id]="anchor"
        [attr.tabindex]="anchor ? -1 : null"
      >
        {{ section.heading }}
      </h2>
      @for (paragraph of section.paragraphs; track paragraph) {
        <p>{{ paragraph }}</p>
      }
    }
  `,
})
export class TextSections {
  readonly sections = input.required<Dictionary['pages'][keyof Dictionary['pages']]['sections']>();
  readonly anchors = input<readonly string[]>([]);
}
