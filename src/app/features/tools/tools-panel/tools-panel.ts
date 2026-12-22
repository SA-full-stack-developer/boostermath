import { Component, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { ToolsCalculator } from '../tools-calculator/tools-calculator';

@Component({
  selector: 'app-tools-panel',
  imports: [FormModal, ToolsCalculator, TranslatePipe],
  templateUrl: './tools-panel.html',
})
export class ToolsPanel {
  readonly closed = output();
}
