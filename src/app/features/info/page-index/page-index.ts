import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-page-index',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './page-index.html',
  styleUrl: './page-index.scss',
})
export class PageIndex {
  readonly entries = input.required<{ id: string; heading: string }[]>();
}
