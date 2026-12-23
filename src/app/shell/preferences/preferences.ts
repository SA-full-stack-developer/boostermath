import { UpperCasePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { LANGUAGES } from '@core/i18n/language';
import { LanguageService } from '@core/i18n/language.service';
import { MotionService } from '@core/motion/motion.service';
import { ThemeService } from '@core/theme/theme.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'app-preferences',
  imports: [Icon, TranslatePipe, UpperCasePipe],
  templateUrl: './preferences.html',
  styleUrl: './preferences.scss',
})
export class Preferences {
  readonly isCompact = input(false);

  protected readonly languages = LANGUAGES;
  protected readonly languageService = inject(LanguageService);
  protected readonly themeService = inject(ThemeService);
  protected readonly motionService = inject(MotionService);
}
