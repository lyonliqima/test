import { IOrderStyleDTO } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-info.interface';
import { ISampleNumber } from '@qima-labs/app/shared/models/interfaces/confirm-parameters.interface';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'styleText',
  standalone: true,
})
export class StyleTextPipe implements PipeTransform {
  public transform(styles: ISampleNumber[] | IOrderStyleDTO[] | null | undefined, separator: string = ';'): string {
    if (!styles) {
      return '';
    }

    return styles.map((item): string => item.sampleNumber).join(separator);
  }
}
