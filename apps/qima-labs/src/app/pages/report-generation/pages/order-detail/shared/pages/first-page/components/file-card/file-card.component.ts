import { IFileCardAction, IReportFile, IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { QimaBadgeService } from '@qsp-ui-library/services/exported-services/qima-badge/qima-badge.service';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { NgClass, NgIf, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaBadgeStyle, QimaBadgeModule, QimaButtonIconModule, QimaButtonModule, QimaIconModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';

/**
 * Report type to badge style mapping configuration
 * @description Map report types to their corresponding badge styles for easy maintenance and extension
 * Using enum values directly ensures type safety and prevents runtime errors
 */
const REPORT_TYPE_BADGE_STYLE_MAP: Record<string, EQimaBadgeStyle> = {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  FINAL: EQimaBadgeStyle.POOL,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  PRELIMINARY: EQimaBadgeStyle.KIWI,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  DRAFT: EQimaBadgeStyle.KIWI,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  INTERIM: EQimaBadgeStyle.KIWI,
};

@Component({
  selector: 'app-file-card',
  standalone: true,
  imports: [
    EnumDotLabelComponent,
    QimaButtonIconModule,
    QimaButtonModule,
    TranslateModule,
    QimaIconModule,
    NgClass,
    QimaBadgeModule,
    UpperCasePipe,
    NgIf,
    QimaTooltipDirectiveModule,
    UserPermissionDirective,
  ],
  templateUrl: './file-card.component.html',
  styleUrl: './file-card.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileCardComponent {
  /**
   * @description file name
   * @type {string}
   * @default ''
   */
  @Input({ alias: 'fileCardFileName' })
  public fileName: string = '';

  /**
   * @description  button list
   * @type {IFileCardAction[]}
   * @default []
   */
  @Input({ alias: 'fileCardActions' })
  public actions: IFileCardAction[] = [];

  /**
   * @description whether the file card is disabled
   * @type {boolean}
   * @default false
   */
  @Input({ alias: 'fileCardIsDisabled' })
  public isDisabled: boolean = false;

  /**
   * @description file status
   * @type {string}
   * @default ''
   */
  @Input('fileCardFileStatus')
  public fileStatus: string = '';

  /**
   * @description file icon
   * @type {string}
   * @default ''
   */
  @Input('fileCardFileIcon')
  public fileIcon: string = '';

  /**
   * @description file reportType
   * @type {string}
   * @default ''
   */
  @Input('fileCardFileReportType')
  public reportType: string = '';

  /**
   * @description file type
   * @type {IReportFile['fileType']}
   * @default 'Report'
   */
  @Input('fileCardFileType')
  public fileType: IReportFile['fileType'] = 'REPORT_TEST_RESULT';

  /**
   * @description file url
   * @type { IThumbnailImage | string}
   * @default ''
   */
  @Input('fileCardFileUrl')
  public fileUrl: IThumbnailImage | string = '';

  /**
   * @description reject reason
   * @type {string}
   * @default ''
   */
  @Input('fileCardRejectReason')
  public rejectReason: string = '';

  /**
   * @description use about info like time and username
   * @type {string}
   * @default ''
   */
  @Input('fileCardUserAbout')
  public userAbout: string = '';

  @Output('fileCardActionClick')
  public readonly actionClick: EventEmitter<IFileCardAction> = new EventEmitter<IFileCardAction>();

  @Output('fileCardDownload')
  public readonly download: EventEmitter<void> = new EventEmitter<void>();

  /**
   * Default badge style for unknown report types
   * @description Fallback style when report type is not found in the mapping
   */
  public defaultStyle: EQimaBadgeStyle = EQimaBadgeStyle.KIWI;

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaColor: QimaColorService,
    public readonly qimaBadge: QimaBadgeService
  ) {}

  /**
   * Get the badge style based on report type
   * @description Returns the corresponding badge style enum value for the report type.
   * Falls back to DEFAULT_BADGE_STYLE if the report type is not found in the mapping.
   * This ensures type safety and prevents runtime errors from invalid badge styles.
   * @returns {EQimaBadgeStyle} The badge style enum value
   */
  public get badgeStyleByReportType(): EQimaBadgeStyle {
    const reportTypeUpperCase = this.reportType?.toUpperCase() || '';
    const style = REPORT_TYPE_BADGE_STYLE_MAP[reportTypeUpperCase];

    return style ?? this.defaultStyle;
  }

  public onActionClick(action: IFileCardAction): void {
    if (this.isDisabled || action.disabled) {
      return;
    }

    this.actionClick.emit(action);
  }

  public downLoad(): void {
    this.download.emit();
  }
}
