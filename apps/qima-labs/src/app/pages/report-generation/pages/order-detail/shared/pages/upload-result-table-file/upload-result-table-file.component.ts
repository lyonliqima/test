import { AbstractTestResultComponent } from '../abstract-test-result.component';
import { PhotoManageComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.component';
import {
  ITestResultData,
  IUploadResultTableAttachment,
  IUploadResultTableFileData,
  IUploadResultTableFileDataInterface,
  RESULT_STATUS_CODE,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-result-table-file.inerface';
import { AttachmentFileDisplayComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/upload-result-table-file/components/attachment-file-display/attachment-file-display.component';
import { UploadResultTableFileModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/upload-result-table-file/components/upload-result-table-file-modal/upload-result-table-file-modal.component';
import { OnlineEditService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/online-edit.service';
import { IRouteParams, OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestPageHeaderComponent } from '@qima-labs/app/pages/report-generation/shared/components/test-page-header/test-page-header.component';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { IMenuItem, IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ITestPageHeaderButton } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { getSelectListDataNew$ } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/functions/get-select-list-data.function';
import { IGeneralInfoTestInfoNew } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { TestDetailService } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/services/test-detail.service';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { DepartmentArrayLabelComponent } from '@qima-labs/app/shared/components/department-array-label/department-array-label.component';
import { TgTabsComponent } from '@qima-labs/app/shared/components/tg-tabs/tg-tabs.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { LineClampDirective } from '@qima-labs/app/shared/directives/line-clamp.directive';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ReplacePipe } from '@qima-labs/app/shared/pipes/replace.pipe';
import { EPositionStrategy } from '@qsp-ui-library/components/modal/shared/models/enums/position-strategy.enum';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppFileDownloadService } from '@qsp-ui-library/services/file-services/app-file-download.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EQimaSnackbarType, QimaButtonModule, QimaIconModule, QimaTabModule, QimaTabsModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';
import { forkJoin } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-upload-result-table-file',
  standalone: true,
  imports: [
    QimaButtonModule,
    QimaIconModule,
    TranslateModule,
    QimaTooltipDirectiveModule,
    NgIf,
    ReplacePipe,
    PhotoManageComponent,
    TestPageHeaderComponent,
    LoadingDirective,
    LineClampDirective,
    UserPermissionDirective,
    DepartmentArrayLabelComponent,
    TgTabsComponent,
    QimaTabModule,
    QimaTabsModule,
    AttachmentFileDisplayComponent,
  ],
  providers: [TestDetailService, AppSnackbarService, OnlineEditService],
  templateUrl: './upload-result-table-file.component.html',
  styleUrl: './upload-result-table-file.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadResultTableFileComponent extends AbstractTestResultComponent implements OnInit {
  public readonly reportAllocationIcon = LOCAL_IMAGES.reportAllocation;
  public readonly testInfoIcon = LOCAL_IMAGES.testSection;
  public currentValue: IUploadResultTableFileDataInterface | null = null;
  public isLoading: boolean = false;

  public tabsData: ITabsData[] = [];

  public detailData: IUploadResultTableFileData | null = null;
  public actionButtons: ITestPageHeaderButton[] = [];

  public disclaimerText: string = '';
  public transferResultText: string = '';

  public testResultList: ITestResultData[] = [];
  public orderId: string = '';
  public testId: string = '';
  public orderTestId: string = '';
  public menuData: IResponseMenuData | undefined = undefined;
  public routeValue: IMenuItem | undefined = undefined;
  public testIdInModal: string = '';
  private _currentIndex: number = 0;

  /**
   * @description
   * Get report IDs for submit for approval action
   * @returns {string[]} Array of report IDs
   */
  public get reportIds(): string[] {
    return this.detailData?.reportAllocationList?.map((report): string => report.id) || [];
  }

  private readonly _routeParams: IRouteParams = {
    orderId: '',
    testId: '',
    department: '',
    orderTestId: '',
  };

  public constructor(
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _activeRoute: ActivatedRoute,
    private readonly _appOverlay: AppOverlayService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _dialog: DialogService,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _service: TestDetailService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _translate: TranslateService,
    private readonly _onlineEditService: OnlineEditService,
    private readonly _fileDownloadService: AppFileDownloadService,
    @Inject(WINDOW) private readonly _window: IMyWindow
  ) {
    super(qimaButton, qimaIcon);
  }

  public get testPointLabel(): string[] {
    return this.currentValue?.reportTestPointList.map((item): string => item.breakdownTestPoint) || [];
  }

  /**
   * Check if current tab has attachments
   * @returns {boolean} True if current tab has attachments
   * @public
   */
  public get hasAttachments(): boolean {
    return !!(this.currentValue?.attachments && this.currentValue.attachments.length > 0);
  }

  /**
   * Check if current report is locked (resultStatusCode >= 10)
   * @returns {boolean} True if report is locked and cannot be edited
   * @public
   */
  public get isCurrentReportLocked(): boolean {
    return this._orderDetailService.isReportLocked(this.currentValue?.resultStatusCode);
  }

  /**
   * Download a specific attachment file
   * @param {number} index - The index of the attachment to download
   * @public
   */
  public downloadAttachment(index: number): void {
    if (!this.currentValue?.attachments || index < 0 || index >= this.currentValue.attachments.length) {
      return;
    }

    const attachment = this.currentValue.attachments[index];

    this._getManualUploadUrl(attachment.fileId);
  }

  public ngOnInit(): void {
    this._subscribeToRouteParams();
    this._watch();
  }

  public onTabClick(tab: ITabsData, index: number): void {
    this.tabsData.forEach((t): void => {
      t.isSelected = false; // Deselect all tabs

      if (t.key === tab.key) {
        t.isSelected = true; // Select the clicked tab
      }
    });
    this._currentIndex = index;
    this._setCurrentValue(this.detailData?.reportAllocationList || [], this._currentIndex); // Set the current value based on the clicked tab
    this._changeDetectorRef.markForCheck();
  }

  public onEditClick(): void {
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.MODAL.TITLE',
      originData: {
        detailData: this.detailData,
        routeValue: this.routeValue,
        currentIndex: this._currentIndex, // Pass the currently selected index
      },
      extraIds: [this.orderId, this.orderTestId],
    };
    const dialogRef = this._dialog.open(UploadResultTableFileModalComponent, {
      data: config,
      stopCloseWhenClickBackdrop: true,
      positionStrategy: EPositionStrategy.BOTTOM,
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result): void => {
        if (result) {
          this.detailData = result as IUploadResultTableFileData;

          // Process testResultText in reportAllocationList
          this._processTestResultText(this.detailData);

          this._setCurrentValue(this.detailData.reportAllocationList || [], this._currentIndex);
          this._modelSave();
          this._changeDetectorRef.markForCheck();
        }
      });
  }

  public afterSave(): void {
    location.reload();
  }

  private _modelSave(): void {
    // Clone the detailData and remove fileUrl from each reportAllocationList item
    const clonedDetailData = this.detailData ? { ...this.detailData } : null;

    if (clonedDetailData?.reportAllocationList) {
      clonedDetailData.reportAllocationList = clonedDetailData.reportAllocationList.map((item): IUploadResultTableFileDataInterface => {
        const clonedItem = { ...item };

        if (clonedItem.attachments && clonedItem.attachments.length > 0) {
          // Remove fileUrl from each attachment
          clonedItem.attachments = clonedItem.attachments.map((attachment): IUploadResultTableAttachment => {
            const clonedAttachment = { ...attachment };
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { fileUrl, ...attachmentWithoutFileUrl } = clonedAttachment;

            return attachmentWithoutFileUrl as IUploadResultTableAttachment;
          });
        }

        clonedItem.reportSectionPhotoList = [];

        return clonedItem;
      });
    }

    this._appOverlay.updateIsLoading(true);
    this._orderDetailService
      .uploadResultTable$(this.orderId, this.orderTestId, clonedDetailData as IUploadResultTableFileData)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (_response): void => {
          this._appOverlay.updateIsLoading(false);

          // Show success message
          this._appSnackbarService.showSnackbar('QIMA-LABS.SNACKBAR.SAVE_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);

          this._changeDetectorRef.markForCheck();

          // Refresh the page after successful submission with 1000ms delay
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
        },
        error: (_error): void => {
          this._changeDetectorRef.markForCheck();
        },
      });
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Process testResultText for reportAllocationList items
   * @param {IUploadResultTableFileData} data - The data to process
   * @private
   */
  private _processTestResultText(data: IUploadResultTableFileData | null): void {
    if (data?.reportAllocationList && this.testResultList.length > 0) {
      data.reportAllocationList.forEach((item): void => {
        if (item.testResultId) {
          // Find corresponding name in testResultList
          const testResultItem = this.testResultList.find((testResult): boolean => testResult.id === item.testResultId);

          if (testResultItem) {
            item.testResultText = testResultItem.name;
          }
        } else if (item.testResultText && !item.testResultId) {
          // When testResultId is empty but testResultText has value, find corresponding id based on testResultText
          const testResultItem = this.testResultList.find((testResult): boolean => testResult.name === item.testResultText);

          if (testResultItem) {
            item.testResultId = testResultItem.id;
          }
        }
      });
    }
  }

  private _init(): void {
    this._getUploadResultTableFileData();
  }

  private _watch(): void {
    this._subscribeService
      .getSideMenu$()
      .pipe(untilDestroyed(this))
      .subscribe((menu): void => {
        if (menu) {
          this.routeValue = menu;

          const testIdInModal = (this.routeValue?.extraData as { testId?: string })?.testId ?? '';

          if (testIdInModal) {
            this.testIdInModal = testIdInModal;
          }
        }
      });

    this._subscribeService
      .getAllMenuData$()
      .pipe(untilDestroyed(this))
      .subscribe((menuData): void => {
        if (menuData) {
          this.menuData = menuData;
          this._changeDetectorRef.markForCheck();
        }
      });
  }

  private _getUploadResultTableFileData(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .getUploadResultTableFileData$(this.orderId, this.orderTestId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (data): void => {
          this.detailData = data;

          // Process reportAllocationList testResultText
          this._getSelectListData();

          // Initialize header configuration
          this._initHeaderConfig();
          this._resetActionButtons(this.detailData?.testResultStatus as unknown as ETestResultStatus);

          this._setTabsData((data.reportAllocationList as IUploadResultTableFileDataInterface[]) || []);
          this._setCurrentValue((data.reportAllocationList as IUploadResultTableFileDataInterface[]) || []);
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _setCurrentValue(data: IUploadResultTableFileDataInterface[], targetIndex?: number): void {
    if (targetIndex) {
      this.currentValue = data[targetIndex] || null;
    } else {
      this.currentValue = data[0] || null; // Set the first item as the current value by default
    }

    this._setCurrentDisclaimerText(this.currentValue);
    this._setCurrentTransferResultText(this.currentValue);
  }

  private _resetActionButtons(testResultStatus?: ETestResultStatus | undefined): void {
    if (testResultStatus) {
      this.actionButtons = [];

      if (testResultStatus === ETestResultStatus.REQUIRES_RESUBMISSION) {
        this.actionButtons = [this._getActionButton('rejected')];
      } else if (testResultStatus === ETestResultStatus.RESULT_SUBMITTED) {
        this.actionButtons = [this._getActionButton('approved')];
      } else if (testResultStatus === ETestResultStatus.UNDER_TECHNICAL_REVIEW) {
        this.actionButtons = [this._getActionButton('reject'), this._getActionButton('approve')];
      }

      this.actionButtons = [
        ...this.actionButtons,
        this._getActionButton('generateResultTable'),
        this._getActionButton('noResultTableNeeded'),
        this._getActionButton('viewBreakdown'),
      ];

      if (testResultStatus === ETestResultStatus.AWAITING_RESULT) {
        this.actionButtons = [...this.actionButtons, this._getActionButton('submitForApproval')];
      }
    }
  }

  private _setCurrentDisclaimerText(currentValue: IUploadResultTableFileDataInterface | null): void {
    this.disclaimerText = '';

    const textParts: string[] = [];

    // First line: emptyValueDescriptionChecked
    if (currentValue?.emptyValueDescriptionChecked) {
      textParts.push(`${this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.EMPTY_VALUE_DESCRIPTION_TEXT')}`);
    }

    // Middle parts: disclaimerChecked related content
    if (currentValue?.disclaimerChecked) {
      if (currentValue.dataInformationChecked && currentValue.dataInformation) {
        textParts.push(
          `${
            this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DISCLAIMER_TEXT_1_1') +
            currentValue.dataInformation +
            this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DISCLAIMER_TEXT_1_3')
          }`
        );
      }

      if (currentValue.defectDescriptionChecked && currentValue.defectDescription) {
        textParts.push(
          `${
            this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DISCLAIMER_TEXT_2_1') +
            currentValue.defectDescription +
            this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DISCLAIMER_TEXT_2_3')
          }`
        );
      }

      if (currentValue.disclaimerReportNumberChecked && currentValue.disclaimerReportNumber) {
        textParts.push(
          this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DISCLAIMER_TEXT_3_1') +
            currentValue.disclaimerReportNumber +
            this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DISCLAIMER_TEXT_3_3')
        );
      }
    }

    // Second to last line: customDisclaimerText
    if (currentValue?.customDisclaimerChecked && currentValue.customDisclaimerText) {
      // Replace \n with <br> for proper HTML line breaks
      const formattedText = currentValue.customDisclaimerText.replace(/\n/g, '<br>');

      textParts.push(`${formattedText}`);
    }

    // Last line: customDisclaimerAttachments
    if (currentValue?.customDisclaimerAttachmentChecked && currentValue.customDisclaimerAttachments?.length > 0) {
      const attachmentTexts = currentValue.customDisclaimerAttachments.map(
        (attachment): string => `${this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.FILE_NAME')}: ${attachment.fileName}`
      );

      textParts.push(`${attachmentTexts.join('</br>')}`);
    }

    // Join all parts with </br></br>
    this.disclaimerText = textParts.join('</br></br>');
  }

  private _setCurrentTransferResultText(currentValue: IUploadResultTableFileDataInterface | null): void {
    this.transferResultText = '';

    if (currentValue?.transferResult) {
      this.transferResultText = `${this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TRANSFER_RESULT_TEST_1')} ${
        currentValue.transferResultTestName
      } ${this._translate.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TRANSFER_RESULT_TEST_3')} ${currentValue.transferResultTestReportNumber} ${this._translate.instant(
        'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TRANSFER_RESULT_TEST_5'
      )} ${currentValue.transferResultDate}`;
    }
  }

  private _setTabsData(data: IUploadResultTableFileDataInterface[]): void {
    this.tabsData = data.map(
      (item, index): ITabsData => ({
        key: item.id,
        label: item.reportName,
        isSelected: index === 0,
        isShowLockedIcon: this._orderDetailService.isReportLocked(item.resultStatusCode),
      })
    );
  }

  private _subscribeToRouteParams(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .subscribeToRouteParams$(this._activeRoute, this._routeParams, (params: IRouteParams): void => {
        this.orderId = params.orderId;
        this.testId = params.testId;
        this.orderTestId = params.orderTestId;
        this._loadingStatus(false);
        this._init();
      })
      .pipe(untilDestroyed(this))
      .subscribe({
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _getSelectListData(): void {
    const keyArray = ['TEST_RESULT'];
    const dictionary: { [key: string]: string } = {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      TEST_RESULT: 'testResultId',
    };
    const test = keyArray.map((item): IGeneralInfoTestInfoNew => {
      const target: string = dictionary[item];
      const ids = (this.detailData as unknown as { [key: string]: string[] })[target] ?? [];
      const selectConfigValueList: { id: string }[] = [];

      if (ids.length) {
        ids.forEach((id: string): void => {
          selectConfigValueList.push({ id });
        });
      }

      return {
        key: item,
        selectConfigValueList,
      };
    });

    this._loadingStatus(true);

    const selectListData$ = getSelectListDataNew$(test, dictionary, this._service);

    forkJoin({
      selectList$: selectListData$,
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this._loadingStatus(false);
          this.testResultList = (response.selectList$.testResultId as unknown as ITestResultData[]) || [];
          this._processTestResultText(this.detailData);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _initHeaderConfig(): void {
    if (!this.detailData) {
      return;
    }

    this.actionButtons = [
      this._getActionButton('generateResultTable'),
      this._getActionButton('noResultTableNeeded'),
      this._getActionButton('viewBreakdown'),
      this._getActionButton('submitForApproval'),
    ];
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }

  private _getManualUploadUrl(wordFileId: string): void {
    const currentData = this.currentValue;
    const currentAttachments: IUploadResultTableAttachment | undefined = this.currentValue?.attachments[0];

    // If resultStatusCode is resultSubmitted, directly download the file without calling the API
    if (currentData?.resultStatusCode === RESULT_STATUS_CODE.resultSubmitted || this._orderDetailService.isReportLocked(currentData?.resultStatusCode)) {
      // Find the attachment matching the fileId
      const attachment = this.currentValue?.attachments?.find((att): boolean => att.fileId === wordFileId);

      if (attachment?.fileUrl) {
        this._fileDownloadService.downloadFileWithThumbnail(attachment.fileName || 'download', attachment.fileUrl);
      } else if (currentAttachments?.fileUrl) {
        // Fallback to first attachment if exact match not found
        this._fileDownloadService.downloadFileWithThumbnail(currentAttachments.fileName || 'download', currentAttachments.fileUrl);
      }

      return;
    }

    this._appOverlay.updateIsLoading(true);
    this._onlineEditService
      .getManualUploadOnlineEditUrl$(currentData?.id || '', currentData?.reportTestId || '', wordFileId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (url: string): void => {
          this._window.open(url, '_blank');
          this._appOverlay.updateIsLoading(false);
        },
        error: (): void => {
          if (!currentAttachments?.fileUrl) {
            return;
          }

          this._fileDownloadService.downloadFileWithThumbnail(currentAttachments?.fileName || 'download', currentAttachments?.fileUrl);
        },
      });
  }
}
