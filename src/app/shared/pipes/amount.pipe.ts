import { Pipe, PipeTransform } from '@angular/core';
import { formatAmount } from '@core/domain/pricing/price-format';

@Pipe({ name: 'appAmount' })
export class AmountPipe implements PipeTransform {
  transform(amount: number) {
    return formatAmount(amount);
  }
}
