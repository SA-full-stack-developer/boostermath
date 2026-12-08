import { Pipe, PipeTransform } from '@angular/core';

const formatPercent = new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
}).format;

@Pipe({ name: 'appPercent' })
export class PercentPipe implements PipeTransform {
  transform(percent: number) {
    return formatPercent(percent);
  }
}
