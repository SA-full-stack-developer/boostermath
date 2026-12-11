import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SaveNotice, SaveResult } from '../../form/save-notice/save-notice';

@Component({
  selector: 'app-own-form',
  imports: [SaveNotice, TranslatePipe],
  templateUrl: './own-form.html',
  styleUrl: './own-form.scss',
})
export class OwnForm {
  readonly heading = input.required<string>();
  readonly result = input.required<SaveResult | null>();
  readonly submitted = output();

  protected send(event: Event) {
    event.preventDefault();
    this.submitted.emit();
  }
}
