import { Component, input } from '@angular/core';
import { Dictionary } from '@core/i18n/dictionaries';

@Component({
  selector: 'app-text-sections',
  template: `
    @for (section of sections(); track section.heading) {
      <h2>{{ section.heading }}</h2>
      @for (paragraph of section.paragraphs; track paragraph) {
        <p>{{ paragraph }}</p>
      }
    }
  `,
})
export class TextSections {
  readonly sections = input.required<Dictionary['pages'][keyof Dictionary['pages']]['sections']>();
}
