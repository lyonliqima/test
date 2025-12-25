import { IImagePreviewItem, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, ViewEncapsulation } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export type OrderStatusType = 'hold' | 'validation' | 'quotation' | 'testing' | 'reporting' | 'completed' | 'finished' | 'cancelled';

@Component({
  selector: 'app-order-progress-with-img',
  standalone: true,
  imports: [CommonModule, ImagePreviewComponent, TranslateModule],
  templateUrl: './order-progress-with-img.component.html',
  styleUrl: './order-progress-with-img.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class OrderProgressWithImgComponent {
  /**
   * @description
   * The current status of the order
   * @type {OrderStatusType}
   * @default
   */
  @Input('orderProgressStatus')
  public set status(value: OrderStatusType) {
    this._status = value;
  }

  public get status(): OrderStatusType {
    return this._status;
  }

  /**
   * @description
   * The reason for hold status, only displayed when status is 'on-hold'
   * @type {string | undefined}
   * @default
   */
  @Input('orderProgressHoldReason')
  public set holdReason(value: string | undefined) {
    this._holdReason = value;
  }

  public get holdReason(): string | undefined {
    return this._holdReason;
  }

  /**
   * @description
   * The list of images to display in the image preview component
   * @type {IImagePreviewItem[]}
   * @default
   */
  @Input('orderProgressImages')
  public set images(value: IImagePreviewItem[]) {
    this._images = value;
  }

  public get images(): IImagePreviewItem[] {
    return this._images;
  }

  private _status: OrderStatusType = 'validation';
  private _holdReason?: string;
  private _images: IImagePreviewItem[] = [];

  public get statusText(): string {
    const statusMap: Record<OrderStatusType, string> = {
      hold: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.ON_HOLD',
      validation: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.VALIDATION',
      quotation: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.QUOTATION',
      testing: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.TESTING',
      reporting: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.REPORTING',
      completed: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.COMPLETED',
      finished: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.FINISHED',
      cancelled: 'QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.CANCELLED',
    };

    return statusMap[this.status?.toLowerCase() as OrderStatusType] || '';
  }

  public get isOnHold(): boolean {
    return this.status === 'hold';
  }

  public get progressStage(): number {
    const stageMap: Record<OrderStatusType, number> = {
      hold: 5,
      validation: 5,
      quotation: 1,
      testing: 2,
      reporting: 3,
      completed: 4,
      finished: 5,
      cancelled: 5,
    };

    return stageMap[this.status] || 0;
  }

  /**
   * @description
   * judge  whether to apply breathing effect
   * @returns {boolean} - weather to apply breathing effect
   */
  public get shouldApplyBreathingEffect(): boolean {
    const breathingStatuses: OrderStatusType[] = ['quotation', 'testing', 'reporting', 'completed'];

    return breathingStatuses.includes(this.status);
  }
}
