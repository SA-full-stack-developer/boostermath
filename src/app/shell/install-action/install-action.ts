import { Component, inject, output } from '@angular/core';
import { InstallService } from '@core/install/install.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'app-install-action',
  imports: [Icon, TranslatePipe],
  templateUrl: './install-action.html',
  styleUrl: './install-action.scss',
})
export class InstallAction {
  readonly pressed = output<boolean>();

  protected readonly installService = inject(InstallService);

  protected press() {
    const needsSteps = this.installService.mode() === 'steps';
    this.installService.install();
    this.pressed.emit(needsSteps);
  }
}
