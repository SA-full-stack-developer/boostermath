import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

export type SaveResult = 'saved' | 'failed' | 'blocked';

export interface SaveSuccess {
  message: string;
  params: Record<string, string>;
  link: readonly string[];
  linkLabel: string;
}

@Component({
  selector: 'app-save-notice',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './save-notice.html',
  styleUrl: './save-notice.scss',
})
export class SaveNotice {
  readonly result = input.required<SaveResult | null>();
  readonly notice = input<SaveSuccess | null>(null);
}
