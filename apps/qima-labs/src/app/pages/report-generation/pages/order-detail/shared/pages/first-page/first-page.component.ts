import { EGenerateFinalReportDialogActionType } from './components/generate-final-report-dialog/generate-final-report-dialog-action.enum';
import { GenerateFinalReportDialogComponent, IGenerateFinalReportResult } from './components/generate-final-report-dialog/generate-final-report-dialog.component';
import { IRejectReasonOption, IRejectReasonResult, RejectReasonDialogComponent } from '../../components/reject-reason-dialog/reject-reason-dialog.component';
import { IActionRequestFirstPage, IFinalReportWithEsignature, ITestingPeriod } from '../../interfaces/operate-first-page.interface';
import { PhotoManageComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.component';
import {
  IFileCardAction,
  IFinalReportPreview,
  IFirstPage,
  IReportFile,
  IReportPhoto,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { FileCardComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/file-card/file-card.component';
import {
  HistoryEmailCardComponent,
  IHistoricalEmailItem,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/history-email-card/history-email-card.component';
import { HistoryEmailPreviewComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/history-email-preview-modal/history-email-preview.component';
import { SendReportModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/send-report-modal/send-report-modal.component';
import { ISendReportModal } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/send-report-modal/send-report-modal.interface';
import { TestCardComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/test-card/test-card.component';
import { OnlineEditService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/online-edit.service';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { SendReportService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/send-report.service';
import { EnumBadgeComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-badge/enum-badge.component';
import { IDragDropEvent } from '@qima-labs/app/pages/report-generation/shared/components/photo-card/photo-card.component';
import { EFinalReportEsignatureStatus, EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { EFirstPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/first-page-action.enum';
import { EFirstPageStatus } from '@qima-labs/app/pages/report-generation/shared/enum/first-page-status.enum';
import { IDataConfigResponse } from '@qima-labs/app/pages/test-assignment/shared/models/interfaces/data-config-response.interface';
import { BasicDialogModalComponent } from '@qima-labs/app/shared/components/basic-dialog-modal/basic-dialog-modal.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { EDepartmentStatus } from '@qima-labs/app/shared/models/enums/department-status.enum';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { ActionKeyService } from '@qima-labs/app/shared/services/action-key-services/action-key.service';
import { ActionStatusResultType, EActionKeysType, IActionStatus } from '@qima-labs/app/shared/services/action-key-services/action-key.types';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogConfirmComponent } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/dialog-confirm.component';
import { IDialogConfirm } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/shared/interfaces/dialog-confirm.interface';
import { DialogDeleteComponent } from '@qsp-ui-library/components/modal/shared/components/dialog-delete/dialog-delete.component';
import { EPositionStrategy } from '@qsp-ui-library/components/modal/shared/models/enums/position-strategy.enum';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaDividerService } from '@qsp-ui-library/services/exported-services/qima-divider/qima-divider.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaTooltipService } from '@qsp-ui-library/services/exported-services/qima-tooltip/qima-tooltip.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { NgIf, NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EQimaMimeType,
  EQimaSnackbarType,
  IQimaFile,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaDividerModule,
  QimaIconModule,
  QimaInputFileSelectComponent,
  QimaInputFileSelectModule,
  QimaOptionalType,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { capitalize } from 'lodash/index';
import { BehaviorSubject, Observable, of, Subject, timer } from 'rxjs';
import { catchError, filter, finalize, map, switchMap, takeUntil, takeWhile, tap } from 'rxjs/operators';

/**
 * Detail information item interface
 */
interface IDetailInfoItem {
  cssClass?: string;
  labelKey: string;
  useInnerHTML?: boolean;
  value: string | null | undefined;
}

@UntilDestroy()
@Component({
  selector: 'app-first-page',
  standalone: true,
  imports: [
    LoadingDirective,
    EnumBadgeComponent,
    FileCardComponent,
    HistoryEmailCardComponent,
    QimaTooltipDirectiveModule,
    TestCardComponent,
    QimaIconModule,
    NgTemplateOutlet,
    EmptyContentModule,
    TranslateModule,
    QimaButtonModule,
    QimaButtonIconModule,
    UserPermissionDirective,
    NgIf,
    NgOptimizedImage,
    PhotoManageComponent,
    QimaInputFileSelectModule,
    QimaDividerModule,
  ],
  providers: [SendReportService, FileUploadUtilService, OnlineEditService, ActionKeyService],
  templateUrl: './first-page.component.html',
  styleUrl: './first-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('expandCollapse', [
      state(
        'expanded',
        style({
          height: '*',
          opacity: 1,
        })
      ),
      state(
        'collapsed',
        style({
          height: '0px',
          opacity: 0,
        })
      ),
      transition('expanded <=> collapsed', [animate('300ms ease-in-out')]),
    ]),
  ],
})
export class FirstPageComponent implements OnInit, OnDestroy {
  public reportId: string = '';
  public orderId: string = '';
  public isLoading: boolean = false;
  public firstPageData: IFirstPage | null = null;
  public firstPageStatusText: string | null = null;
  public actionStatus: ActionStatusResultType = {};

  public firstPageIcon: string = LOCAL_IMAGES.firstPage;
  public emailFillIcon: string = LOCAL_IMAGES.emailFill;
  public folderIcon: string = LOCAL_IMAGES.folder;
  public infoIcon: string = LOCAL_IMAGES.info;

  public recipientChips: string[] = [];
  public additionalRecipientsCount: number = 0;
  public remainingRecipients: string[] = [];
  public rejectReasonOptions: IRejectReasonOption[] = [];
  public isGenerateFinalReportDisabled: boolean = true;
  // true can manual upload, false can online edit
  public isManualUploadVisible: boolean = false;

  public formattedReportDueDate: string = '';
  public formattedClientResultDueDate: string = '';
  public isShowGenerateFinalReport: boolean = false;
  public finalReportPdfStatus: number | null = null;
  public enumFinalReportPdfStatus: typeof EFinalReportPdfStatus = EFinalReportPdfStatus;
  public enumFinalReportEsignatureStatus: typeof EFinalReportEsignatureStatus = EFinalReportEsignatureStatus;
  public finalReportEsignatureStatus: number | null = null;
  public isShowRefreshButton: boolean = false;
  public generatingGif: string = LOCAL_IMAGES.generatingGif;
  public generationFailedGif: string = LOCAL_IMAGES.generationFailedGif;
  public wordGeneratingGif: string = LOCAL_IMAGES.wordGenerating;
  public previewGif: string = LOCAL_IMAGES.previewGif;
  public finalReportWordStatus: string | null = null;

  public photoSections: { photos: IReportPhoto[]; sectionName: string }[] = [];

  public isHistoryExpanded: boolean = false;
  public isReportFileExpanded: boolean = true;
  public isInfoExpanded: boolean = true;
  public isAllTestsExpanded: boolean = true;
  public historicalEmails: IHistoricalEmailItem[] = [];

  public accept: EQimaMimeType[] = this._fileUploadUtilService.getAcceptType('doc');

  /**
   * Get animation state for history section
   * @returns {string} Animation state
   */
  public get historyExpandCollapseState(): string {
    return this.isHistoryExpanded ? 'expanded' : 'collapsed';
  }

  /**
   * Get animation state for report file section
   * @returns {string} Animation state
   */
  public get reportFileExpandCollapseState(): string {
    return this.isReportFileExpanded ? 'expanded' : 'collapsed';
  }

  /**
   * Get animation state for info section
   * @returns {string} Animation state
   */
  public get infoExpandCollapseState(): string {
    return this.isInfoExpanded ? 'expanded' : 'collapsed';
  }

  /**
   * Check if Word report is generating
   * @returns {boolean} True if Word report is generating
   */
  public get isWordReportGenerating(): boolean {
    return this.finalReportWordStatus === 'GENERATING';
  }

  /**
   * Check if Word report generation failed
   * @returns {boolean} True if Word report generation failed
   */
  public get isWordReportGenerationFailed(): boolean {
    return this.finalReportWordStatus === 'GENERATION_FAILED';
  }

  /**
   * Get detail information items configuration array
   * @returns {IDetailInfoItem[]} Array of detail information items
   */
  public get detailInfoItems(): IDetailInfoItem[] {
    return [
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_NUMBER.LABEL',
        value: this.firstPageData?.customReportNumber,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_FILE_NAME.LABEL',
        value: this.firstPageData?.reportFileName,
        cssClass: 'filename',
      },
      {
        labelKey: 'TABLE.REPORT_DESCRIPTION',
        value: this.firstPageData?.reportDescription,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_DUE_DATE.LABEL',
        value: this.formattedReportDueDate,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.CLIENT_RESULT_DUE.LABEL',
        value: this.formattedClientResultDueDate,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.TURNAROUND_TIME.LABEL',
        value: this.firstPageData?.reportTurnaroundTime,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_TEMPLATE.LABEL',
        value: this.firstPageData?.reportTemplateName,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_TYPE.LABEL',
        value: this.firstPageData?.reportType,
      },
      {
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.ACCREDITATION.LABEL',
        value: this.firstPageData?.accreditationType,
      },
      {
        cssClass: 'testing-period',
        labelKey: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.TESTING_PERIOD',
        useInnerHTML: true,
        value: this._formatTestingPeriods(this.firstPageData?.testingPeriods),
      },
    ];
  }

  public get firstPageActions(): IFileCardAction[] {
    return [
      {
        icon: this.qimaIcon.iconName.DELETE,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY_DESTRUCTIVE,
        key: 'delete',
        tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DELETE',
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_DELETE).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_DELETE).disabledTooltipText,
      },
      // todo: uncomment the bellow code when PM agree to release.
      // {
      //   icon: this.qimaIcon.iconName.REMOVE_CIRCLE,
      //   iconStyle: this.qimaButton.buttonIconStyle.SECONDARY_DESTRUCTIVE,
      //   key: 'remove',
      //   tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DEACTIVATE',
      //   disabled: this.firstPageData?.pdfStatusText === 'Ready to send',
      //   disabledTooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.PDF_LOCKED_CONTENT',
      // },
      {
        icon: this.qimaIcon.iconName.EDIT,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY,
        key: 'edit',
        tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.EDIT_FIRST_PAGE',
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_EDIT).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_EDIT).disabledTooltipText,
      },
      {
        icon: this.qimaIcon.iconName.UPLOAD,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY,
        key: 'upload',
        tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.UPLOAD_MULTILINGUAL_REPORT',
        hide: !this.isManualUploadVisible,
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_MANUAL_UPLOAD).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_MANUAL_UPLOAD).disabledTooltipText,
      },
      {
        icon: this.qimaIcon.iconName.DOWNLOAD_IMPORT,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY,
        key: 'download-doc',
        tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DOWNLOAD_DOC_TOOLTIP',
        permission: ['REPORTGENERATION:FIRSTPAGE:EDIT', 'REPORTGENERATION:RESULTTABLE:EDIT'],
        hide: false,
      },
      {
        icon: this.qimaIcon.iconName.UNDO,
        style: this.qimaButton.buttonStyle.SECONDARY,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.BACK_TO_REVIEW',
        key: 'backToReview',
        hide: this.firstPageStatusText !== EFirstPageStatus.APPROVED,
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_BACK_TO_REVIEW).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_BACK_TO_REVIEW).disabledTooltipText,
      },
      {
        icon: this.qimaIcon.iconName.IMPORT_FROM_FILE,
        style: this.qimaButton.buttonStyle.PRIMARY,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SUBMIT_FOR_APPROVAL',
        key: 'submit',
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_SUBMIT_FOR_APPROVAL).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_SUBMIT_FOR_APPROVAL).disabledTooltipText,
        hide:
          this.firstPageStatusText !== EFirstPageStatus.AWAITING_SUBMISSION &&
          this.firstPageStatusText !== EFirstPageStatus.UNDER_REVIEW &&
          this.firstPageStatusText !== EFirstPageStatus.REQUIRES_RESUBMISSION &&
          this.firstPageStatusText !== EFirstPageStatus.APPROVED,
      },
      {
        icon: this.qimaIcon.iconName.CANCEL,
        style: this.qimaButton.buttonStyle.PRIMARY_DESTRUCTIVE,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REJECT',
        key: 'reject',
        hide: this.firstPageStatusText !== EFirstPageStatus.UNDER_REVIEW,
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_REJECT).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_REJECT).disabledTooltipText,
        permission: ['REPORTGENERATION:FIRSTPAGE:APPROVER'],
      },
      {
        icon: this.qimaIcon.iconName.TICK_CIRCLE,
        style: this.qimaButton.buttonStyle.PRIMARY_SUCCESS,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
        key: 'approve',
        hide: this.firstPageStatusText !== EFirstPageStatus.UNDER_REVIEW,
        disabled: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_APPROVE).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FIRST_PAGE_APPROVE).disabledTooltipText,
        permission: ['REPORTGENERATION:FIRSTPAGE:APPROVER'],
      },
      // TODO: SAVE FOR FUTURE USE
      // {
      //   icon: this.qimaIcon.iconName.DUPLICATE,
      //   iconStyle: this.qimaButton.buttonIconStyle.SECONDARY,
      //   key: 'copy',
      //   tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DUPLICATE',
      // },
      // {
      //   icon: this.qimaIcon.iconName.IMPORT_FROM_FILE,
      //   style: this.qimaButton.buttonStyle.SECONDARY,
      //   label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SUBMIT_FOR_APPROVAL',
      //   key: 'submit',
      // },
      {
        icon: this.qimaIcon.iconName.FINISH_INSPECTION,
        style: this.qimaButton.buttonStyle.SECONDARY,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_REPORT',
        disabled: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_GENERATE_PDF).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_GENERATE_PDF).disabledTooltipText,
        key: 'generateFinalReport',
        hide: this.firstPageStatusText !== EFirstPageStatus.APPROVED,
      },
    ];
  }

  public get getWordActions(): IFileCardAction[] {
    return [
      {
        icon: this.qimaIcon.iconName.ADD_MANUALLY,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY_DESTRUCTIVE,
        key: 'edit',
        hide: true,
      },
      {
        icon: this.qimaIcon.iconName.REORDER,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY,
        key: 'reorder',
        hide: true,
      },
      {
        icon: this.qimaIcon.iconName.SHARE,
        style: this.qimaButton.buttonStyle.SECONDARY,
        label:
          this.firstPageData?.pdfStatusText === 'Sent'
            ? 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.RESEND_REPORT'
            : 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SEND_REPORT',
        key: 'send-report',
        disabled: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_SEND).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_SEND).disabledTooltipText,
      },
    ];
  }

  public get getPdfActions(): IFileCardAction[] {
    return [
      {
        icon: this.qimaIcon.iconName.DELETE,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY_DESTRUCTIVE,
        key: 'pdfDelete',
        tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DELETE',
        disabled: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_DELETE_PDF).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_DELETE_PDF).disabledTooltipText,
      },
      {
        icon: this.qimaIcon.iconName.ADD_MANUALLY,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY_DESTRUCTIVE,
        key: 'edit',
        hide: true,
      },
      {
        icon: this.qimaIcon.iconName.REORDER,
        iconStyle: this.qimaButton.buttonIconStyle.SECONDARY,
        key: 'reorder',
        hide: true,
      },
      {
        key: 'download-word',
        iconSrc: LOCAL_IMAGES.downloadWord,
        permission: ['REPORTGENERATION:FIRSTPAGE:EDIT', 'REPORTGENERATION:RESULTTABLE:EDIT'],
        tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DOWNLOAD_WORD_REPORT',
        disabled: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_DOWNLOAD_WORD).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_DOWNLOAD_WORD).disabledTooltipText,
      },
      {
        icon: this.qimaIcon.iconName.SHARE,
        style: this.qimaButton.buttonStyle.SECONDARY,
        label:
          this.firstPageData?.pdfStatusText === 'Sent'
            ? 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.RESEND_REPORT'
            : 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SEND_REPORT',
        key: 'send-report',
        disabled: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_SEND).disabled,
        disabledTooltipText: this._getActionStatus(EActionKeysType.RG_FINAL_REPORT_SEND).disabledTooltipText,
      },
    ];
  }

  @ViewChild('qimaInputFileSelect')
  private readonly _qimaInputFileSelect!: QimaInputFileSelectComponent;

  private readonly _stopPolling$ = new Subject<void>();
  private readonly _stopFinalReportPolling$ = new Subject<void>();

  // polling interval for fetching first page data (unified for firstPageStatus and finalReportWordStatus)
  private readonly _pollingInterval = 5000;
  // polling interval for fetching final report PDF status
  private readonly _finalReportPollingInterval = 5000;
  // maximum polling attempts for final report (5 minutes at 5s intervals)
  private readonly _maxFinalReportPollingAttempts = 60;
  // current polling attempts counter
  private _currentFinalReportPollingAttempts = 0;

  private _sendReportData: ISendReportModal | null = null;

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    public readonly qimaButtonIcon: QimaButtonIconService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaTooltip: QimaTooltipService,
    public readonly qimaDivider: QimaDividerService,
    private readonly _service: OrderDetailService,
    private readonly _uploadService: UploadService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _router: Router,
    private readonly _fileUploadUtilService: FileUploadUtilService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _dialog: DialogService,
    private readonly _appOrderService: AppOrderService,
    private readonly _sendReportService: SendReportService,
    private readonly _onlineEditService: OnlineEditService,
    private readonly _translateService: TranslateService,
    private readonly _actionKeyService: ActionKeyService
  ) {}

  public ngOnInit(): void {
    this._init();
    this._setupRouteListener();
  }

  public ngOnDestroy(): void {
    this._stopPolling$.next();
    this._stopPolling$.complete();
    this._stopFinalReportPolling$.next();
    this._stopFinalReportPolling$.complete();
  }

  public onActionClick(action: IFileCardAction, file?: IReportFile): void {
    if (action.key === 'edit') {
      this.editFP();
    } else if (action.key === 'delete') {
      this._openDeleteDialog();
    } else if (action.key === 'submit') {
      this._submitForApproval();
    } else if (action.key === 'reject') {
      this._showRejectReasonDialog();
    } else if (action.key === 'approve') {
      this._openApproveDialog();
    } else if (action.key === 'generateFinalReport') {
      this._loadFinalReportDialog();
    } else if (action.key === 'remove') {
      const dialogRef: DialogRef<boolean> = this._dialog.open(DialogDeleteComponent, {
        data: {
          title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DEACTIVATE',
          deleteTitle: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DEACTIVATE',
          content: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DEACTIVATE_CONFIRM',
        },
        customPanelClass: 'deactivate-dialog',
      });

      dialogRef
        .afterClosed$()
        .pipe(untilDestroyed(this))
        .subscribe((isConfirmed: QimaOptionalType<boolean>): void => {
          if (isConfirmed && this.orderId && this.reportId) {
            this._deactivateFirstPage(this.orderId, this.reportId);
          }
        });
    } else if (action.key === 'send-report') {
      this._sendReport();
    } else if (action.key === 'download-word') {
      this._downloadWordFile(file);
    } else if (action.key === 'upload') {
      this._manualUpload();
    } else if (action.key === 'pdfDelete') {
      this._openDeleteDialog(true);
    } else if (action.key === 'backToReview') {
      this._backToReview();
    } else if (action.key === 'download-doc') {
      if (file) {
        this.downloadDoc(file);
      }
    }
  }

  public editFP(): void {
    this._window.open(`${this._window.location.origin}/${ERouters.REPORT_GENERATION}/${ERouters.ORDER_DETAIL}/${this.orderId}/${ERouters.EDIT}?id=${this.reportId}`, '_self');
  }

  public onPhotoDragStart(event: { photo: IReportPhoto; sectionName: string }): void {
    // TODO
    console.log('Drag started:', event);
  }

  public onPhotoDropOn(event: IDragDropEvent): void {
    // Find the section that contains the photos
    const sectionIndex = this.photoSections.findIndex((section): boolean => section.sectionName === event.sectionName);

    if (sectionIndex === -1) {
      return;
    }

    const section = this.photoSections[sectionIndex];
    const draggedIndex = section.photos.findIndex((photo): boolean => photo.fileId === event.draggedPhoto.fileId);
    const targetIndex = section.photos.findIndex((photo): boolean => photo.fileId === event.targetPhoto.fileId);

    if (draggedIndex === -1 || targetIndex === -1) {
      return;
    }

    // Reorder the photos array
    const updatedPhotos = [...section.photos];
    const [draggedPhoto] = updatedPhotos.splice(draggedIndex, 1);

    updatedPhotos.splice(targetIndex, 0, draggedPhoto);

    // Update the section
    this.photoSections[sectionIndex] = {
      ...section,
      photos: updatedPhotos,
    };

    // Trigger change detection
    this._changeDetectorRef.detectChanges();
  }

  public onFileDownload(file: IReportFile): void {
    if (this.firstPageData?.pdfStatus === EFinalReportPdfStatus.SENT) {
      this._downloadFile(file);

      return;
    }

    if (file.fileType === 'REPORT_FIRST_PAGE' && !this.isManualUploadVisible) {
      this._loadingStatus(true);
      this._changeDetectorRef.markForCheck();
      this._onlineEditService
        .getOnlineEditUrl$(this.reportId, file.fileId)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (url): void => {
            this._loadingStatus(false);

            if (url) {
              this._window.open(url, '_blank');
            } else {
              this._appSnackbarService.showSnackbar('QIMA-LABS.NO_DATA_AVAILABLE', EQimaSnackbarType.ERROR, 2000);
            }
          },
          error: (): void => {
            this._loadingStatus(false);
            this._downloadFile(file);
          },
        });
    } else {
      this._downloadFile(file);
    }
  }

  public downloadDoc(file: IReportFile): void {
    this._downloadFile(file);
  }

  public formatDate(dateString: string | null): string {
    if (!dateString) {
      return '';
    }

    try {
      const date = new Date(dateString);

      return date
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
        .replace(/\s/g, '-');
    } catch {
      return '';
    }
  }

  public generate(isRegenerate: boolean = false): void {
    this._loadingStatus(true);
    this._service
      .regenerateReport$(this.orderId, this.reportId)
      .pipe(
        switchMap((isSuccess: boolean): Observable<IFirstPage | null> => {
          if (!isSuccess) {
            this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REGENERATE_FAILED', EQimaSnackbarType.ERROR);

            return of(null);
          }
          // Wait for 5 seconds before fetching updated data

          return timer(5000).pipe(switchMap((): Observable<IFirstPage> => this._service.getFirstPageData$(this.orderId, this.reportId)));
        }),
        finalize((): void => {
          this._loadingStatus(false);
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next: (res: IFirstPage | null): void => {
          if (!res) {
            return;
          }

          if (res.firstPageStatus === 'GENERATION_FAILED' && isRegenerate) {
            this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REGENERATE_FAILED', EQimaSnackbarType.ERROR);

            return;
          }

          this._subscribeService.setData(res);
          this.firstPageData = this._handleDepartmentTest(res);
          this._processRecipientData(res.reportRecipient);
          this._updateComputedProperties();
        },
        error: (): void => {
          this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REGENERATE_FAILED', EQimaSnackbarType.ERROR);
        },
      });
  }

  public retry(): void {
    this._loadingStatus(true);

    this._service
      .postRetryWordGeneration$(this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          this._window.location.reload();
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public regenerateFinalReport(): void {
    this._generateFinalReport(true);
  }

  public confirmFinalReport(): void {
    this._goToFinalReportPageDialog();
  }

  public refreshFinalReportPdfStatus(): void {
    this._loadingStatus(true);
    this._service
      .getFinalReportWithEsignature$(this.orderId, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (res: IFinalReportWithEsignature): void => {
          if (res.esignatureStatus === EFinalReportEsignatureStatus.FINISHED) {
            this._window.location.reload();
          } else if (res.esignatureStatus === EFinalReportEsignatureStatus.FAILED) {
            this.finalReportEsignatureStatus = EFinalReportEsignatureStatus.FAILED;
            this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_FINAL_REPORT.ESIGNATURE_FAILED', EQimaSnackbarType.ERROR);
          } else if (res.esignatureStatus === EFinalReportEsignatureStatus.IN_PROGRESS) {
            this.finalReportEsignatureStatus = EFinalReportEsignatureStatus.IN_PROGRESS;
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * Stop final report polling manually
   * @public
   */
  public stopFinalReportPolling(): void {
    this._stopFinalReportPolling$.next();
  }

  /**
   * Reset final report polling attempts counter
   * @public
   */
  public resetFinalReportPollingAttempts(): void {
    this._currentFinalReportPollingAttempts = 0;
  }

  public reConfirmFinalReport(): void {
    this._loadingStatus(true);
    this._service
      .finalReportAction$(EGenerateFinalReportDialogActionType.CONFIRM, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isSuccess: boolean): void => {
          if (isSuccess) {
            this.finalReportEsignatureStatus = EFinalReportEsignatureStatus.IN_PROGRESS;
          }

          this._loadingStatus(false);
          this._window.location.reload();
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * Handle file selection change for upload
   * @param {IQimaFile[]} files - Selected files to upload
   */
  public onSelectFilesChange(files: IQimaFile[]): void {
    this._loadingStatus(true);
    this._service
      .uploadFile$(this.reportId, files, 'REPORT_FIRST_PAGE')
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this._loadingStatus(false);

          this._manualUploadFiles(response[0]);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public toggleHistorySection(): void {
    this.isHistoryExpanded = !this.isHistoryExpanded;
    this._changeDetectorRef.detectChanges();
  }

  public toggleReportFileSection(): void {
    this.isReportFileExpanded = !this.isReportFileExpanded;
    this._changeDetectorRef.detectChanges();
  }

  public toggleInfoSection(): void {
    this.isInfoExpanded = !this.isInfoExpanded;
    this._changeDetectorRef.detectChanges();
  }

  public editTest(): void {
    void this._router.navigate([`/${ERouters.REPORT_GENERATION}/${ERouters.ORDER_DETAIL}/${this.orderId}/${ERouters.FP_SINGLE_TEST_EDIT}/${this.reportId}`]);
  }

  /**
   * Toggle all test cards expand/collapse state
   */
  public toggleAllTests(): void {
    this.isAllTestsExpanded = !this.isAllTestsExpanded;
    this._changeDetectorRef.detectChanges();
  }

  public downloadAttachment(attachment: IFileResponse, event: Event): void {
    event.stopPropagation();
    this._window.open(attachment.s3Url, '_blank');
  }

  /**
   * Open history email preview modal
   * @param {IHistoricalEmailItem} emailData - The historical email data to preview
   */
  public openHistoryEmailPreview(emailData: IHistoricalEmailItem): void {
    this._openHistoryEmailPreviewModal(emailData);
  }

  /**
   * Format testing periods array for display
   * @param {ITestingPeriod[]} testingPeriods - Array of testing periods
   * @returns {string} Formatted string with each line as "startDate to endDate"
   * @private
   */
  private _formatTestingPeriods(testingPeriods: ITestingPeriod[] | undefined): string {
    if (!testingPeriods || testingPeriods.length === 0) {
      return '';
    }

    const content = this._translateService.instant('ASSIGNMENT-LIST.FILTER.TO');

    return testingPeriods
      .map((period): string => {
        const startDate = period.startDate ? this.formatDate(period.startDate.toString()) : '';
        const endDate = period.endDate ? this.formatDate(period.endDate.toString()) : '';

        if (startDate && endDate) {
          return `${startDate} ${content} ${endDate}`;
        }

        return '';
      })
      .filter((period): boolean => period !== '')
      .join('<br/>');
  }

  /**
   * Manually upload a file for the first page.
   * Handles the upload process and updates the UI accordingly.
   * @param {IFileResponse} file - The file to upload
   * @private
   */
  private _manualUploadFiles(file: IFileResponse): void {
    this._loadingStatus(true);
    this._service
      .postManualUploadFirstPage$(this.orderId, this.reportId, file)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          this._appSnackbarService.showSnackbar('COMMON.UPLOAD_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * Handle generate final report dialog result
   * @param {unknown} result - Dialog result
   * @private
   */
  private _handleGenerateFinalReportDialogResult(result: unknown): void {
    const typedResult = result as IGenerateFinalReportResult;

    if (typedResult?.action === EGenerateFinalReportDialogActionType.HIDE_AND_PREVIEW_LATER || typedResult?.action === EGenerateFinalReportDialogActionType.DECIDE_LATER) {
      this.finalReportPdfStatus = typedResult.pdfStatus || null;
      this._updateFinalReportVisibility();
      this._startFinalReportPollingIfNeeded();
    }

    if (typedResult?.action === EGenerateFinalReportDialogActionType.REJECT) {
      this._getFirstPageData(this.orderId, this.reportId);
      this._getActionKey();
    }

    // add another check to get the e-signature file
    if (typedResult?.action === EGenerateFinalReportDialogActionType.CONFIRM) {
      // Update status to show that e-signature is being processed
      this.finalReportPdfStatus = typedResult.pdfStatus || null;
      this._updateFinalReportVisibility();
      this.finalReportEsignatureStatus = EFinalReportEsignatureStatus.IN_PROGRESS;
      this.isShowRefreshButton = false;
      this._startFetchFinalReportWithEsignature(this.orderId, this.reportId);
      this._getActionKey();
      this._changeDetectorRef.detectChanges();
    }
  }

  private _updateFinalReportVisibility(): void {
    this.isShowGenerateFinalReport =
      this.finalReportPdfStatus === EFinalReportPdfStatus.GENERATING ||
      this.finalReportPdfStatus === EFinalReportPdfStatus.GENERATION_FAILED ||
      this.finalReportPdfStatus === EFinalReportPdfStatus.AWAITING_CONFIRMATION;
    this._changeDetectorRef.detectChanges();
  }

  private _scheduleRefreshButtonDisplay(): void {
    timer(10000)
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this.isShowRefreshButton = true;
        this._changeDetectorRef.detectChanges();
      });
  }

  private _startFetchFinalReportWithEsignature(orderId: string, reportId: string, isTriggerInitialFetch: boolean = false): void {
    // Fetch the e-signature status
    timer(isTriggerInitialFetch ? 0 : 15000)
      .pipe(
        switchMap((): Observable<IFinalReportWithEsignature> => this._service.getFinalReportWithEsignature$(orderId, reportId)),
        untilDestroyed(this)
      )
      .subscribe({
        next: (res: IFinalReportWithEsignature): void => {
          if (res.esignatureStatus === EFinalReportEsignatureStatus.FINISHED) {
            this._window.location.reload();
          } else if (res.esignatureStatus === EFinalReportEsignatureStatus.FAILED) {
            this.finalReportEsignatureStatus = EFinalReportEsignatureStatus.FAILED;
            this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_FINAL_REPORT.ESIGNATURE_FAILED', EQimaSnackbarType.ERROR);
          } else if (res.esignatureStatus === EFinalReportEsignatureStatus.IN_PROGRESS) {
            this.finalReportEsignatureStatus = EFinalReportEsignatureStatus.IN_PROGRESS;
            this._scheduleRefreshButtonDisplay();
          }

          this._changeDetectorRef.detectChanges();
        },
      });
  }

  /**
   * select files for manual upload
   * @private
   */
  private _manualUpload(): void {
    this._qimaInputFileSelect?.inputRef?.nativeElement.click();
  }

  private _downloadWordFile(file?: IReportFile): void {
    if (file?.sourceWordFileUrl) {
      const url = typeof file.sourceWordFileUrl === 'string' ? file.sourceWordFileUrl : file.sourceWordFileUrl.originalUrl;

      this._window.open(url, '_blank');
      this._service.recordDownloadFirstPage$(this.orderId, this.reportId).pipe(untilDestroyed(this)).subscribe();
    }
  }

  private _init(): void {
    // stop any ongoing polling to avoid memory leaks
    this._stopPolling$.next();

    this.orderId = this._activeRouter.parent?.snapshot.params['id'];
    this.reportId = this._activeRouter.snapshot.queryParams['id'];

    this._getFirstPageData(this.orderId, this.reportId);
    this._loadRejectReasons();
    this._loadHistoricalEmails();
    this._getActionKey();
  }

  private _setupRouteListener(): void {
    this._router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        untilDestroyed(this)
      )
      .subscribe((): void => {
        this._init();
      });
  }

  private _getFirstPageData(orderId: string, reportId: string, onComplete?: () => void): void {
    this._loadingStatus(true);

    this._service
      .getFirstPageData$(orderId, reportId)
      .pipe(
        switchMap((res: IFirstPage): Observable<IFirstPage> => {
          // handle the first page data response
          this._handleFirstPageDataResponse(res);

          this.firstPageStatusText = res.firstPageStatusText;
          this.finalReportPdfStatus = res.pdfStatus;
          this._updateFinalReportVisibility();

          // Determine whether to show manual upload button
          this._getManualUploadState();

          // Start final report polling if status is GENERATING
          this._startFinalReportPollingIfNeeded();

          // Check if any report file has esignatureStatus === 0 and trigger fetch
          const hasFinalReportWithEsignature = res.reportFiles?.some((file): boolean => file.fileType === 'REPORT_FINAL_REPORT_PDF');

          if (!hasFinalReportWithEsignature && this.finalReportPdfStatus === EFinalReportPdfStatus.AWAITING_CONFIRMATION) {
            this._startFetchFinalReportWithEsignature(orderId, reportId, true);
          }

          // Store finalReportWordStatus
          this.finalReportWordStatus = res.finalReportWordStatus || null;

          // if either firstPageStatus or finalReportWordStatus is GENERATING, start polling
          const isFirstPageGenerating = res.firstPageStatus === 'GENERATING';
          const isWordReportGenerating = res.finalReportWordStatus === 'GENERATING';

          if (isFirstPageGenerating || isWordReportGenerating) {
            return this._startPolling$(orderId, reportId);
          }

          // status is not GENERATING, return data
          return of(res);
        }),
        finalize((): void => {
          if (!onComplete) {
            this._loadingStatus(false);
          }
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next: (_res: IFirstPage): void => {
          // the response has been handled in _handleFirstPageDataResponse
          if (onComplete) {
            onComplete();
            this._loadingStatus(false);
          }
        },
        error: (): void => {
          this._handleFirstPageDataError();

          if (onComplete) {
            onComplete();
            this._loadingStatus(false);
          }
        },
      });
  }

  private _getManualUploadState(): void {
    this._loadingStatus(true);
    this._appOrderService
      .getUploadFPManualState$()
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isShowUploadButton): void => {
          this.isManualUploadVisible = isShowUploadButton;
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * start polling to get first page data
   * Polls when either firstPageStatus or finalReportWordStatus is GENERATING
   * @param {string} orderId - orderID
   * @param {string} reportId - reportID
   * @returns {Observable<IFirstPage>} polling Observable
   * @private
   */
  private _startPolling$(orderId: string, reportId: string): Observable<IFirstPage> {
    return timer(this._pollingInterval, this._pollingInterval).pipe(
      switchMap((): Observable<IFirstPage> => this._service.getFirstPageData$(orderId, reportId)),
      takeWhile((res: IFirstPage): boolean => {
        // Continue polling if either status is GENERATING
        const isFirstPageGenerating = res.firstPageStatus === 'GENERATING';
        const isWordReportGenerating = res.finalReportWordStatus === 'GENERATING';

        return isFirstPageGenerating || isWordReportGenerating;
      }, true),
      tap((res: IFirstPage): void => {
        // update file container related data during polling
        this._updateFileContainerData(res);
        // update finalReportWordStatus
        this.finalReportWordStatus = res.finalReportWordStatus || null;

        // Check if polling is complete (status is no longer GENERATING)
        const isFirstPageGenerating = res.firstPageStatus === 'GENERATING';
        const isWordReportGenerating = res.finalReportWordStatus === 'GENERATING';
        const isPollingComplete = !isFirstPageGenerating && !isWordReportGenerating;

        // Refresh action button states when polling completes
        if (isPollingComplete) {
          this._getActionKey();
        }

        this._changeDetectorRef.detectChanges();
      }),
      takeUntil(this._stopPolling$)
    );
  }

  /**
   * handle the response data for the first page
   * @param {IFirstPage} res - response data
   * @param {boolean} shouldUpdateLoading - whether to update loading state defaults to true
   * @private
   */
  private _handleFirstPageDataResponse(res: IFirstPage, shouldUpdateLoading: boolean = true): void {
    this._subscribeService.setData(res);
    this.firstPageData = this._handleDepartmentTest(res);
    this._processRecipientData(res.reportRecipient);
    this._updateComputedProperties();
    this.isGenerateFinalReportDisabled = res.departmentTests.some((test): boolean => test.departmentStatus !== EDepartmentStatus.FINAL_APPROVED);
    this.finalReportWordStatus = res.finalReportWordStatus || null;

    if (shouldUpdateLoading) {
      this._loadingStatus(false);
    }

    this._changeDetectorRef.detectChanges();
  }

  /**
   * handle the error when fetching first page data
   * @private
   */
  private _handleFirstPageDataError(): void {
    this.firstPageData = null;
    this.photoSections = [];
    this.recipientChips = [];
    this.additionalRecipientsCount = 0;
    this.remainingRecipients = [];
    this.formattedClientResultDueDate = '';
    this.formattedReportDueDate = '';
    this._loadingStatus(false);
  }

  private _handleDepartmentTest(data: IFirstPage): IFirstPage {
    if (data.departmentTests && data.departmentTests.length > 0) {
      data.departmentTests.forEach((test): void => {
        test.department = capitalize(test.department);

        if (test.tests && test.tests.length > 0) {
          test.tests.forEach((item): void => {
            item.department = capitalize(item.department);
          });
        }
      });
    }

    // reorder the report files, only keep the filetype=REPORT_FIRST_PAGE and REPORT_FINAL_REPORT_PDF and esignatureStatus=2
    data.reportFiles = data.reportFiles
      .filter((file): boolean => file.fileType === 'REPORT_FIRST_PAGE' || (file.fileType === 'REPORT_FINAL_REPORT_PDF' && file.esignatureStatus === 2))
      .sort((a, _b): number => {
        if (a.fileType === 'REPORT_FIRST_PAGE') {
          return -1;
        }

        return 1;
      });

    return data;
  }

  private _processRecipientData(recipient: string | null): void {
    if (!recipient) {
      this.recipientChips = [];
      this.additionalRecipientsCount = 0;
      this.remainingRecipients = [];

      return;
    }

    // Parse recipient string using semicolon as delimiter
    const recipients = recipient
      .split(';')
      .map((r: string): string => r.trim())
      .filter((r: string): boolean => r.length > 0);

    this.recipientChips = recipients.slice(0, 2);
    this.remainingRecipients = recipients.slice(2);
    this.additionalRecipientsCount = Math.max(0, recipients.length - 2);
  }

  private _updateComputedProperties(): void {
    if (this.firstPageData) {
      this.formattedReportDueDate = this.formatDate(this.firstPageData.reportDueDate);
      this.formattedClientResultDueDate = this.formatDate(this.firstPageData.clientResultDueDate);
      this._processReportPhotos();
    }
  }

  private _processReportPhotos(): void {
    if (!this.firstPageData?.reportPhotos || !Array.isArray(this.firstPageData.reportPhotos)) {
      this.photoSections = [];

      return;
    }

    this.photoSections = this.firstPageData.reportPhotos
      .filter((section): boolean => Array.isArray(section.photos) && section.photos.length > 0)
      .sort((sectionA, sectionB): number => {
        if (sectionA.sectionName.toLowerCase() === 'main photo') {
          return -1;
        }

        if (sectionB.sectionName.toLowerCase() === 'main photo') {
          return 1;
        }

        if (sectionA.sectionName.toLowerCase() === 'sample photo') {
          return -1;
        }

        if (sectionB.sectionName.toLowerCase() === 'sample photo') {
          return 1;
        }

        return sectionA.sectionName.localeCompare(sectionB.sectionName);
      })
      .map((section): { photos: IReportPhoto[]; sectionName: string } => ({
        photos: [...section.photos],
        sectionName: section.sectionName,
      }));
  }

  private _openDeleteDialog(isPdfType: boolean = false): void {
    const title: string = isPdfType ? 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DELETE_REPORT' : 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DELETE_TITLE';
    const content: string = isPdfType
      ? 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DELETE_CONFIRM_PDF'
      : 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DELETE_CONFIRM';
    const config: IDialogConfirm = {
      title,
      content,
      notCloseOnConfirm: true,
      confirmButtonLabel: 'COMMON.DELETE',
      confirmButtonStyle: this.qimaButton.buttonStyle.PRIMARY_DESTRUCTIVE,
      isLoading$: new BehaviorSubject<boolean>(false),
      hasCancel: true,
    };
    const dialogRef = this._dialog.open(DialogConfirmComponent, { data: config, stopCloseWhenClickBackdrop: true });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        if (isPdfType) {
          this._deletePdf(dialogRef, config);
        } else {
          this._deleteFirstPage(dialogRef, config);
        }
      });
  }

  private _deletePdf(dialogRef: DialogRef<unknown>, config: IDialogConfirm): void {
    config.isLoading$?.next?.(true);
    this._service
      .finalReportAction$(EGenerateFinalReportDialogActionType.REJECT, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          config.isLoading$?.next?.(false);
          dialogRef.close();
          this._appSnackbarService.showSnackbar('COMMON.DELETED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          config.isLoading$?.next?.(false);
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  private _deleteFirstPage(dialogRef: DialogRef<unknown>, config: IDialogConfirm): void {
    config.isLoading$?.next?.(true);
    this._service
      .deleteFirstPage$(this.orderId, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isSuccess: boolean): void => {
          config.isLoading$?.next?.(false);
          dialogRef.close();

          if (isSuccess) {
            this._appSnackbarService.showSnackbar('COMMON.DELETED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
            void this._router.navigate(['/report-generation/order-detail', this.orderId, 'overview']).then((): void => {
              this._subscribeService.setData({ refreshMenu: true });
            });
          }

          this._changeDetectorRef.detectChanges();
        },
        error: (): void => {
          config.isLoading$?.next?.(false);
          this._changeDetectorRef.detectChanges();
        },
      });
  }

  private _deactivateFirstPage(orderId: string, reportId: string): void {
    this._loadingStatus(true);
    this._service
      .deactivateFirstPage$(orderId, reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isDeactivated): void => {
          if (!isDeactivated) {
            this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DEACTIVATE_FAILED', EQimaSnackbarType.ERROR);

            return;
          }

          this._loadingStatus(false);

          void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, orderId, ERouters.FIRST_PAGE], { queryParams: { id: reportId } }).then((): void => {
            location.reload();
          });
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * update only the file container related data in first page
   * @param {IFirstPage} res - response data
   * @private
   */
  private _updateFileContainerData(res: IFirstPage): void {
    if (this.firstPageData) {
      // Process the complete response data to ensure all fields are updated
      const processedData = this._handleDepartmentTest(res);

      // only update the file container related fields
      this.firstPageData.reportFileName = processedData.reportFileName;
      this.firstPageData.reportFiles = processedData.reportFiles;
      this.firstPageData.firstPageStatus = processedData.firstPageStatus;
      this.firstPageData.firstPageStatusText = processedData.firstPageStatusText;
      this.firstPageData.pdfStatus = processedData.pdfStatus;
      this.firstPageData.reportType = processedData.reportType;
      this.firstPageData.finalReportWordStatus = processedData.finalReportWordStatus;
      this.firstPageData.departmentTests = processedData.departmentTests;
      this.firstPageData.reportRecipient = processedData.reportRecipient;
      this.firstPageData.reportDueDate = processedData.reportDueDate;
      this.firstPageData.clientResultDueDate = processedData.clientResultDueDate;
      this.firstPageData.reportPhotos = processedData.reportPhotos;

      this.firstPageStatusText = processedData.firstPageStatusText;
      this.finalReportPdfStatus = processedData.pdfStatus;
      this.finalReportWordStatus = processedData.finalReportWordStatus || null;

      // Process recipient data to update chips
      this._processRecipientData(processedData.reportRecipient);

      // Update computed properties (dates and photos)
      this._updateComputedProperties();

      this._updateFinalReportVisibility();

      // Start final report polling if status is GENERATING
      this._startFinalReportPollingIfNeeded();

      // broadcast the updated data to subscribers
      this._subscribeService.setData(this.firstPageData);

      this._changeDetectorRef.detectChanges();
    }
  }

  private _submitForApproval(): void {
    if (this.reportId) {
      this._loadingStatus(true);

      this._service
        .reportGenerationFirstPageAction$(EFirstPageAction.SUBMIT_FOR_APPROVAL, this.reportId)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (response): void => {
            const isSuccess = response.data as boolean;

            this._loadingStatus(false);

            if (isSuccess) {
              this._subscribeService.setData({ refreshMenu: true });
              this._getFirstPageData(this.orderId, this.reportId, (): void => {
                this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SUBMIT_FOR_APPROVAL_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
              });
              this._getActionKey();
              this._changeDetectorRef.markForCheck();
            }
          },
          error: (): void => {
            this._loadingStatus(false);
          },
        });
    }
  }

  /**
   * Open a confirm dialog with custom configuration
   * @param {string} title - Dialog title translation key
   * @param {string} content - Dialog content translation key
   * @param {string} confirmButtonLabel - Confirm button label translation key
   * @param {string} confirmButtonStyle - Confirm button style
   * @param {() => void} onConfirm - Callback function to execute when confirmed
   * @private
   */
  private _openConfirmDialog(title: string, content: string, confirmButtonLabel: string, confirmButtonStyle: string, onConfirm: () => void): void {
    const dialogData = {
      title,
      content,
      confirmButtonLabel,
      confirmButtonStyle,
      hasCancel: true,
      isLoading$: new BehaviorSubject<boolean>(false),
    };

    this._dialog
      .open(DialogConfirmComponent, { data: dialogData })
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result): void => {
        if (result === true) {
          onConfirm();
        }
      });
  }

  private _openApproveDialog(): void {
    this._openConfirmDialog(
      'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
      'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE_CONTENT',
      'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
      this.qimaButton.buttonStyle.PRIMARY_SUCCESS,
      (): void => this._performFirstPageAction(EFirstPageAction.APPROVE, 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVED_SUCCESS')
    );
  }

  private _openBackToReviewDialog(): void {
    this._openConfirmDialog(
      'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.BACK_TO_REVIEW_TITLE',
      'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.BACK_TO_REVIEW_CONTENT',
      'COMMON.CONFIRM',
      this.qimaButton.buttonStyle.PRIMARY_SUCCESS,
      (): void => this._performFirstPageAction(EFirstPageAction.FIRST_PAGE_BACK_TO_REVIEW_ACTION_KEY, 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.BACK_TO_REVIEW_SUCCESS')
    );
  }

  /**
   * Perform first page action with loading state and success message
   * @param {EFirstPageAction} action - First page action type
   * @param {string} successMessageKey - Success message translation key
   * @private
   */
  private _performFirstPageAction(action: EFirstPageAction, successMessageKey: string): void {
    if (this.reportId) {
      this._loadingStatus(true);
      this._service
        .reportGenerationFirstPageAction$(action, this.reportId)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (response): void => {
            const isSuccess = response.data as boolean;

            this._loadingStatus(false);

            if (isSuccess) {
              this._subscribeService.setData({ refreshMenu: true });
              this._changeDetectorRef.markForCheck();
              this._getFirstPageData(this.orderId, this.reportId, (): void => {
                this._appSnackbarService.showSnackbar(successMessageKey, EQimaSnackbarType.SUCCESS, 2000);
              });
              this._getActionKey();
            }
          },
          error: (): void => {
            this._loadingStatus(false);
          },
        });
    }
  }

  private _showRejectReasonDialog(): void {
    const dialogData = {
      rejectReasonOptions: this.rejectReasonOptions,
      requireDetailForOther: false,
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REJECT_REASON_TITLE',
    };
    const dialogRef = this._dialog.open<RejectReasonDialogComponent, IRejectReasonResult>(RejectReasonDialogComponent, {
      data: dialogData,
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result: QimaOptionalType<IRejectReasonResult>): void => {
        if (result) {
          this._performReject(result);
        }
      });
  }

  private _loadRejectReasons(): void {
    this._appOrderService
      .batchGetCategoryDataConfigByKey$(['FIRST_PAGE_REJECT_REASON'])
      .pipe(untilDestroyed(this))
      .subscribe((response: IDataConfigResponse[]): void => {
        if (response?.length) {
          const rejectReasonData = response.find((item): boolean => item.key === 'FIRST_PAGE_REJECT_REASON');

          if (rejectReasonData?.dataConfigValueList) {
            this.rejectReasonOptions = rejectReasonData.dataConfigValueList.map(
              (item): IRejectReasonOption => ({
                id: item.id,
                label: item.value, // Use value as label for translation
                text: item.value,
                value: item.id,
              })
            );
          }
        }
      });
  }

  private _performReject(rejectResult: IRejectReasonResult): void {
    this._loadingStatus(true);
    const actionRequest: IActionRequestFirstPage = {
      rejectReasonDetail: rejectResult.rejectReasonDetail,
      rejectReasonId: rejectResult.rejectReasonId,
      rejectReasonText: rejectResult.rejectReasonText,
    };

    if (rejectResult.rejectReasonId) {
      this._service
        .reportGenerationFirstPageAction$(EFirstPageAction.REJECT, this.reportId, actionRequest)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (response): void => {
            const isSuccess = response.data as boolean;

            this._loadingStatus(false);

            if (isSuccess) {
              this._subscribeService.setData({ refreshMenu: true });
              this._getFirstPageData(this.orderId, this.reportId, (): void => {
                this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REJECTED_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
              });
              this._getActionKey();
            }
          },
          error: (): void => {
            this._loadingStatus(false);
          },
        });
    }
  }

  private _loadFinalReportDialog(): void {
    const dialogData = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_FINAL_REPORT.TITLE',
      orderId: this.orderId,
      reportId: this.reportId,
    };

    this._dialog
      .open(GenerateFinalReportDialogComponent, {
        data: dialogData,
        customPanelClass: 'generate-final-report-dialog-cdk',
      })
      .afterClosed$()
      .pipe(
        tap((result: unknown): void => {
          this._handleGenerateFinalReportDialogResult(result);
        }),
        switchMap((): Observable<IFinalReportPreview> => this._startFinalReportPolling$()),
        untilDestroyed(this)
      )
      .subscribe();
  }

  private _generateFinalReport(isRegenerate: boolean = false): void {
    this._loadingStatus(true);
    this._service
      .generateFinalReport$(this.orderId, this.reportId, {}, isRegenerate)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isSuccess): void => {
          this._loadingStatus(false);

          if (isSuccess) {
            this._getFirstPageData(this.orderId, this.reportId);
          }
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _goToFinalReportPageDialog(): void {
    const dialogData = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_FINAL_REPORT.TITLE',
      orderId: this.orderId,
      reportId: this.reportId,
      goToStep2Directly: true,
    };

    this._dialog
      .open(GenerateFinalReportDialogComponent, {
        data: dialogData,
        customPanelClass: 'generate-final-report-dialog-cdk',
      })
      .afterClosed$()
      .pipe(
        tap((result): void => {
          this._handleGenerateFinalReportDialogResult(result);
        }),
        switchMap((): Observable<IFinalReportPreview> => this._startFinalReportPolling$()),
        untilDestroyed(this)
      )
      .subscribe();
  }

  /**
   * Start final report polling if status is GENERATING
   * @private
   */
  private _startFinalReportPollingIfNeeded(): void {
    // Stop any existing final report polling
    this._stopFinalReportPolling$.next();

    // Reset polling attempts counter
    this._currentFinalReportPollingAttempts = 0;

    // Only start polling if status is GENERATING
    if (this.finalReportPdfStatus === EFinalReportPdfStatus.GENERATING) {
      this._startFinalReportPolling$().pipe(untilDestroyed(this)).subscribe();
    }
  }

  /**
   * Start polling to get final report PDF status
   * @returns {Observable<IFinalReportPreview>} polling Observable
   * @private
   */
  private _startFinalReportPolling$(): Observable<IFinalReportPreview> {
    return timer(0, this._finalReportPollingInterval).pipe(
      tap((): void => {
        this._currentFinalReportPollingAttempts++;
      }),
      switchMap((): Observable<IFinalReportPreview> => this._service.getFinalReportPreview$(this.orderId, this.reportId)),
      takeWhile((res: IFinalReportPreview): boolean => {
        return res.pdfStatus === EFinalReportPdfStatus.GENERATING && this._currentFinalReportPollingAttempts < this._maxFinalReportPollingAttempts;
      }, true),
      tap((res: IFinalReportPreview): void => {
        const isPollingComplete = res.pdfStatus !== EFinalReportPdfStatus.GENERATING || this._currentFinalReportPollingAttempts >= this._maxFinalReportPollingAttempts;

        if (this._currentFinalReportPollingAttempts >= this._maxFinalReportPollingAttempts) {
          this.finalReportPdfStatus = EFinalReportPdfStatus.GENERATION_FAILED;
          this.isShowGenerateFinalReport = true;

          if (this.firstPageData) {
            this.firstPageData.pdfStatus = EFinalReportPdfStatus.GENERATION_FAILED;
            this.firstPageData.pdfStatusText = 'Generation failed';
          }
        } else {
          this.finalReportPdfStatus = res.pdfStatus;
          this._updateFinalReportVisibility();

          if (this.firstPageData) {
            this.firstPageData.pdfStatus = res.pdfStatus;
            this.firstPageData.pdfStatusText = res.pdfStatusText;
          }
        }

        // Refresh action button states when polling completes
        if (isPollingComplete) {
          this._getActionKey();
        }

        this._changeDetectorRef.detectChanges();
      }),
      takeUntil(this._stopFinalReportPolling$)
    );
  }

  private _sendReport(): void {
    this._loadingStatus(true);
    this._sendReportService
      .getEmailPreview$(this.reportId || '')
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response: ISendReportModal): void => {
          // Create new object with reports to avoid mutating response
          const sendReportData: ISendReportModal = {
            ...response,
            reports: this.firstPageData ? [this.firstPageData] : [],
          };

          this._openSendReportModal(sendReportData);
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _openSendReportModal(sendReportData?: ISendReportModal): void {
    // Create a subject for submit disabled state that will be connected later
    const submitDisabledSubject$ = new BehaviorSubject<boolean>(true);
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SEND_REPORT',
      component: SendReportModalComponent,
      width: '95vw',
      isLoading$: new BehaviorSubject<boolean>(false),
      submitCallback: this._onConfirm$.bind(this),
      originData: sendReportData,
      submitDisabled$: submitDisabledSubject$.asObservable(),
      masterDataId: this.orderId,
      confirmButtonLabel: 'COMMON.SEND',
      isBottomFixStyle: true,
    };
    const dialogRef: DialogRef<boolean> = this._dialog.open(BasicDialogModalComponent, {
      data: config,
      stopCloseWhenClickBackdrop: true,
      positionStrategy: EPositionStrategy.BOTTOM,
    });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((sendReportData: unknown): void => {
        this._sendReportData = sendReportData as unknown as ISendReportModal;
      });

    dialogRef
      .afterInit$()
      .pipe(
        switchMap((componentRef): Observable<boolean> => {
          const instance = componentRef?.instance as SendReportModalComponent;

          // Connect the submitDisabled$ stream from the component instance
          instance.submitDisabled$.pipe(untilDestroyed(this)).subscribe((isDisabled): void => {
            submitDisabledSubject$.next(isDisabled);
          });

          return instance.loadingStatus$.pipe(untilDestroyed(this));
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next(isLoading: boolean): void {
          config.isLoading$.next(isLoading);
        },
      });
  }

  private _onConfirm$(): Observable<boolean> {
    return this._sendReportFunction$();
  }

  private _sendReportFunction$(): Observable<boolean> {
    if (!this._sendReportData) {
      return of(false);
    }

    return this._sendReportService.sendEmail$(this.orderId || '', this._sendReportData).pipe(
      tap({
        next: (): void => {
          this._appSnackbarService.showSnackbar('COMMON.EMAIL_SEND_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
        },
      }),
      map((): boolean => true),
      catchError((): Observable<boolean> => of(false)),
      untilDestroyed(this)
    );
  }

  /**
   * Open history email preview modal
   * @param {IHistoricalEmailItem} emailData - The historical email data to preview
   * @private
   */
  private _openHistoryEmailPreviewModal(emailData: IHistoricalEmailItem): void {
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.VIEW_ORDER_NOTE',
      component: HistoryEmailPreviewComponent,
      width: '876px',
      originData: emailData,
      showConfirmButton: false,
      cancelButtonLabel: 'COMMON.CLOSE',
      isBottomFixStyle: true,
      isHiddenBottomButton: true,
    };

    this._dialog.open(BasicDialogModalComponent, {
      data: config,
      stopCloseWhenClickBackdrop: false,
      positionStrategy: EPositionStrategy.BOTTOM,
      customPanelClass: 'history-email-preview-dialog',
    });
  }

  private _loadHistoricalEmails(): void {
    if (!this.reportId) {
      return;
    }

    this._service
      .getHistoricalEmails$(this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (emails: IHistoricalEmailItem[]): void => {
          this.historicalEmails = emails;
          this._changeDetectorRef.detectChanges();
        },
        error: (error: unknown): void => {
          console.error('Failed to load historical emails:', error);
          this.historicalEmails = [];
          this._changeDetectorRef.detectChanges();
        },
      });
  }

  private _downloadFile(file: IReportFile): void {
    this._loadingStatus(true);
    const shouldRecordDownload = this.firstPageData?.pdfStatus !== EFinalReportPdfStatus.SENT;

    this._uploadService
      .downloadFile$(file.fileId)
      .pipe(
        tap((response: HttpResponse<Blob>): void => {
          if (response.body) {
            // Create blob URL and trigger download
            // eslint-disable-next-line no-restricted-globals
            const url = window.URL.createObjectURL(response.body);
            const a = document.createElement('a');

            a.href = url;
            a.download = file.fileName || 'download';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            // Clean up blob URL
            // eslint-disable-next-line no-restricted-globals
            window.URL.revokeObjectURL(url);
          }
        }),
        catchError((): Observable<void> => {
          // If download failed, use fallback method to open URL
          const url = typeof file.fileUrl === 'string' ? file.fileUrl : file.fileUrl.originalUrl;

          this._window.open(url, '_blank');

          return of(void 0);
        }),
        switchMap((): Observable<unknown> => {
          if (shouldRecordDownload) {
            return this._service.recordDownloadFirstPage$(this.orderId, this.reportId);
          }

          return of(void 0);
        }),
        finalize((): void => {
          this._loadingStatus(false);
        }),
        untilDestroyed(this)
      )
      .subscribe();
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }

  private _backToReview(): void {
    this._openBackToReviewDialog();
  }

  private _getActionKey(): void {
    const actionKeys = [
      EActionKeysType.RG_FIRST_PAGE_APPROVE,
      EActionKeysType.RG_FIRST_PAGE_BACK_TO_REVIEW,
      EActionKeysType.RG_FIRST_PAGE_DELETE,
      EActionKeysType.RG_FIRST_PAGE_EDIT,
      EActionKeysType.RG_FINAL_REPORT_GENERATE_PDF,
      EActionKeysType.RG_FIRST_PAGE_REJECT,
      EActionKeysType.RG_FIRST_PAGE_SUBMIT_FOR_APPROVAL,
      EActionKeysType.RG_FIRST_PAGE_MANUAL_UPLOAD,
      EActionKeysType.RG_FINAL_REPORT_DELETE_PDF,
      EActionKeysType.RG_FINAL_REPORT_DOWNLOAD_WORD,
      EActionKeysType.RG_FINAL_REPORT_SEND,
    ];

    this._actionKeyService
      .getActionStatus$(actionKeys, {
        parameter: { orderId: this.orderId, reportId: this.reportId },
      })
      .pipe(untilDestroyed(this))
      .subscribe((res): void => {
        this.actionStatus = res;
        this._changeDetectorRef.detectChanges();
      });
  }

  private _getActionStatus(key: EActionKeysType): { disabled: boolean; disabledTooltipText?: string } {
    const status: IActionStatus | undefined = this.actionStatus[key];

    if (!status) {
      return { disabled: true };
    }

    return {
      disabled: !status.executable,
      disabledTooltipText: status.reason || undefined,
    };
  }
}
