import { NgClass, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, ViewEncapsulation } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

/**
 * @description
 * Enum for report delivery method values returned from backend
 */
export enum EReportDeliveryMethod {
  NO_REPORT_REQUIRED = 'No report required',
  OFFLINE = 'Offline',
  QIMA_LABS = 'QIMAlabs',
}

export type ReportDeliveryMethodType = EReportDeliveryMethod | null;

@Component({
  selector: 'app-report-delivery-method-badge',
  standalone: true,
  imports: [NgIf, NgClass, TranslateModule],
  templateUrl: './report-delivery-method-badge.component.html',
  styleUrls: ['./report-delivery-method-badge.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReportDeliveryMethodBadgeComponent {
  public readonly eReportDeliveryMethod = EReportDeliveryMethod;

  /**
   * @description
   * The report delivery method value
   * @type {ReportDeliveryMethodType}
   * @default null
   */
  @Input('reportDeliveryMethodBadgeMethod')
  public method: ReportDeliveryMethodType = null;

  /**
   * @description
   * Get the translation key for the method value
   * @returns {string} The translation key
   */
  public get methodTranslationKey(): string {
    if (this.method === EReportDeliveryMethod.QIMA_LABS) {
      return 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.REPORT_DELIVERY_METHOD.ONLINE';
    }

    if (this.method === EReportDeliveryMethod.OFFLINE) {
      return 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.REPORT_DELIVERY_METHOD.OFFLINE';
    }

    if (this.method === EReportDeliveryMethod.NO_REPORT_REQUIRED) {
      return 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.REPORT_DELIVERY_METHOD.NO_REPORT_REQUIRED';
    }

    return '';
  }
}
