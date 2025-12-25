import { IRejectReasonOption, IRejectReasonResult, RejectReasonDialogComponent } from '../../components/reject-reason-dialog/reject-reason-dialog.component';
import { IActionRequest, IPreviewReportPictureDto, IPreviewTestResultTableDto } from '../../interfaces/test-page.interface';
import { OrderDetailSubscribeService } from '../../services/order-detail.subscrible.service';
import { TestResultService } from '../../services/test-result.service';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { EFileStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-table-report-status.enum';
import { IDataConfigResponse } from '@qima-labs/app/pages/test-assignment/shared/models/interfaces/data-config-response.interface';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaIconName, EQimaSnackbarType, QimaButtonModule, QimaIconModule, QimaOptionalType, QimaTabModule, QimaTabsModule } from '@qima/ngx-qima';
import { Observable, timer } from 'rxjs';
import { finalize, switchMap, takeWhile } from 'rxjs/operators';

// Mock data interface
interface ITestData {
  status: string;
  testId: string;
  testName: string;
}

@UntilDestroy()
@Component({
  selector: 'app-test-result-approval-preview',
  standalone: true,
  imports: [CommonModule, TranslateModule, QimaButtonModule, QimaTabsModule, QimaTabModule, QimaIconModule, EnumDotLabelComponent, UserPermissionDirective, LoadingDirective],
  templateUrl: './test-result-approval-preview.component.html',
  styleUrls: ['./test-result-approval-preview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TestResultApprovalPreviewComponent implements OnInit {
  public isLoading = false;

  // State parameters from navigation
  public orderTestId: string = '';
  public reportIds: string[] = [];
  public department: string = '';
  public urlMap: Record<string, IPreviewReportPictureDto> = {};
  public generatingGif: string = 'assets/images/generating.gif';
  public generationFailedGif: string = 'assets/images/generation-failed.gif';

  // Mock data for testing
  public testData: ITestData = {
    status: '',
    testId: '',
    testName: '',
  };

  // Mock tabs data for testing
  public reportTabs: ITabsData[] = [];

  public activeTabIndex = 0;

  // Button service for button properties
  public qimaButton = this._qimaButtonService;

  // Submit disabled state
  public isSubmitDisabled = true;

  public testResultStatus: number | null = null;

  // Show action buttons after confirm
  public isShowActionButtons = false;

  public isRejected = false;

  public isApproved = false;

  public rejectReasonOptions: IRejectReasonOption[] = [];
  public reportFileStatus = EFileStatus;
  public testResultRejectReason = '';

  private _isPolling = false;
  private readonly _pollingInterval = 5000; // 5 seconds

  public constructor(
    public readonly qimaIcon: QimaIconService,
    private readonly _qimaButtonService: QimaButtonService,
    private readonly _router: Router,
    private readonly _activatedRoute: ActivatedRoute,
    private readonly _testResultService: TestResultService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _snackbarService: AppSnackbarService,
    private readonly _dialogService: DialogService,
    private readonly _appOrderService: AppOrderService,
    private readonly _subscribeService: OrderDetailSubscribeService,
    @Inject(WINDOW) private readonly _window: IMyWindow
  ) {}

  public ngOnInit(): void {
    this._getStateParametersAndLoadData();
    this._loadRejectReasons();
  }

  public onConfirm(): void {
    this._loadingStatus(true);
    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.CONFIRM, this.orderTestId)
      .pipe(
        untilDestroyed(this),
        finalize((): void => {
          this._loadingStatus(false);
        })
      )
      .subscribe({
        next: (): void => {
          this._fetchTestResultData();
          this._subscribeService.setData({ refreshMenu: true });
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public onApprove(): void {
    this._loadingStatus(true);
    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.APPROVE, this.orderTestId, { regenerate: false })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          const isSuccess = response.data as boolean;

          if (isSuccess) {
            this._subscribeService.setData({ refreshMenu: true });
            this._fetchTestResultData();
            this._snackbarService.showSnackbar('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.APPROVED_SUCCESS', EQimaSnackbarType.SUCCESS, 4000);
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public onReject(): void {
    this._showRejectReasonDialog();
  }

  public onPreview(): void {
    // Handle preview logic
  }

  public onTabClick(tab: ITabsData): void {
    this.reportTabs.forEach((t): boolean => (t.isSelected = false));
    tab.isSelected = true;
    this.activeTabIndex = this.reportTabs.findIndex((t): boolean => t.key === tab.key);
  }

  public onDownload(fileUrl: string | null): void {
    if (fileUrl) {
      this._window.open(fileUrl, '_blank');
    }
  }

  public onBackToForm(isFromPreviewPage: boolean = true): void {
    this._navigateToTestPage(isFromPreviewPage);
  }

  public onCancel(): void {
    this.onBackToForm(false);
  }

  public getIconByFileStatus(fileStatus: number): EQimaIconName | null {
    return this._getIconByFileStatus(fileStatus);
  }

  private _navigateToTestPage(isFromPreviewPage: boolean = false): void {
    const { search } = this._window.location;
    const existingParams = new URLSearchParams(search);
    const existingQueryParams: { [key: string]: string } = {};

    existingParams.forEach((value, key): void => {
      existingQueryParams[key] = value;
    });

    void this._router
      .navigate(['..', ERouters.TEST_PAGE], {
        relativeTo: this._activatedRoute,
        queryParams: { ...existingQueryParams, isFromPreviewPage },
      })
      .then((): void => {
        location.reload();
      });
  }

  private _showRejectReasonDialog(): void {
    const dialogData = {
      rejectReasonOptions: this._getRejectReasonOptions(),
      title: 'QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECT_REASON_TITLE',
    };
    const dialogRef = this._dialogService.open<RejectReasonDialogComponent, IRejectReasonResult>(RejectReasonDialogComponent, {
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
      .batchGetCategoryDataConfigByKey$(['TEST_RESULT_REJECT_REASON'])
      .pipe(untilDestroyed(this))
      .subscribe((response: IDataConfigResponse[]): void => {
        if (response?.length) {
          const rejectReasonData = response.find((item): boolean => item.key === 'TEST_RESULT_REJECT_REASON');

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

  private _getRejectReasonOptions(): IRejectReasonOption[] {
    return this.rejectReasonOptions;
  }

  private _performReject(rejectResult: IRejectReasonResult): void {
    this._loadingStatus(true);
    const actionRequest: IActionRequest = {
      regenerate: false,
      rejectReasonDetail: rejectResult.rejectReasonDetail,
      rejectReasonId: rejectResult.rejectReasonId,
      rejectReasonText: rejectResult.rejectReasonText,
    };

    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.REJECT, this.orderTestId, actionRequest)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          const isSuccess = response.data as boolean;

          this._subscribeService.setData({ refreshMenu: true });

          if (isSuccess) {
            this._fetchTestResultData();
            this._snackbarService.showSnackbar('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECTED_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _getStateParametersAndLoadData(): void {
    const navigation = this._router.getCurrentNavigation();
    const state = navigation?.extras?.state;

    if (state) {
      this.orderTestId = state['orderTestId'] || '';
      this.reportIds = state['reportIds'] || [];
      this.department = state['department'] || '';
    } else {
      this._activatedRoute.queryParams.pipe(untilDestroyed(this)).subscribe((params): void => {
        this.orderTestId = params['orderTestId'] || '';
        this.reportIds = params['reportIds'] ? params['reportIds'].split(',') : [];
        this.department = params['department'] || '';
      });
    }

    this._loadTestResultData();
  }

  private _getIconByFileStatus(fileStatus: number): EQimaIconName | null {
    switch (fileStatus) {
      case EFileStatus.GENERATING:
        return EQimaIconName.LOADING;
      case EFileStatus.GENERATED:
        return null;
      case EFileStatus.GENERATING_FAILED:
        return EQimaIconName.ERROR_FILLED;
      default:
        return EQimaIconName.LOADING;
    }
  }

  private _loadTestResultData(): void {
    if (!this.orderTestId) {
      return;
    }

    if (!this._isPolling) {
      this._startPolling();
    }
  }

  private _startPolling(): void {
    this._isPolling = true;
    this._loadingStatus(true);

    // Initial load
    this._fetchTestResultData();

    // Start interval polling
    timer(this._pollingInterval, this._pollingInterval)
      .pipe(
        switchMap((): Observable<IPreviewTestResultTableDto> => this._testResultService.getPreviewData$(this.orderTestId, this.reportIds)),
        takeWhile((response: IPreviewTestResultTableDto): boolean => {
          return this._shouldContinuePolling() && this._hasGeneratingReports(response.previewResultPictures);
        }, true),
        untilDestroyed(this)
      )
      .subscribe({
        next: (response: IPreviewTestResultTableDto): void => {
          this._processTestResultData(response);
        },
        error: (): void => {
          this._stopPolling();
        },
        complete: (): void => {
          this._stopPolling();
        },
      });
  }

  private _fetchTestResultData(): void {
    this._testResultService
      .getPreviewData$(this.orderTestId, this.reportIds)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response: IPreviewTestResultTableDto): void => {
          this._processTestResultData(response);
          this.testResultRejectReason = response.testResultRejectReason || '';
          this._subscribeService.setData({ refreshMenu: true });
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this._stopPolling();
        },
      });
  }

  private _processTestResultData(response: IPreviewTestResultTableDto): void {
    if (response?.testId) {
      this.testResultStatus = response.testResultStatus || null;
      this.testData = {
        status: response.testResultStatusText || '',
        testName: response.testName || '',
        testId: response.testId || '',
      };
    }

    if (response.previewResultPictures.every((item): boolean => item.fileStatus === EFileStatus.GENERATED)) {
      this.isSubmitDisabled = false;
    }

    if (response.testResultStatus && response.testResultStatus === ETestResultStatus.RESULT_SUBMITTED) {
      this.isShowActionButtons = true;
      this.isApproved = true;
      this.isRejected = false;
    } else if (response.testResultStatus && (response.testResultStatus === ETestResultStatus.REJECTED || response.testResultStatus === ETestResultStatus.REQUIRES_RESUBMISSION)) {
      this.isShowActionButtons = true;
      this.isApproved = false;
      this.isRejected = true;
    } else if (response.testResultStatus && response.testResultStatus === ETestResultStatus.UNDER_TECHNICAL_REVIEW) {
      this.isShowActionButtons = true;
    }

    this.reportTabs = response.previewResultPictures.map(
      (tab, index): ITabsData => ({
        key: tab.reportId,
        label: tab.reportName,
        icon: this._getIconByFileStatus(tab.fileStatus),
        isSelected: index === 0,
        extraData: tab.fileStatus,
      })
    );

    this.urlMap = response.previewResultPictures.reduce(
      (acc, tab): Record<string, IPreviewReportPictureDto> => {
        acc[tab.reportId] = tab;

        return acc;
      },
      {} as Record<string, IPreviewReportPictureDto>
    );

    // Check if we should stop polling
    if (!this._hasGeneratingReports(response.previewResultPictures)) {
      this._stopPolling();
    }

    this._loadingStatus(false);
  }

  private _shouldContinuePolling(): boolean {
    return this._isPolling;
  }

  private _hasGeneratingReports(reports: { fileStatus?: number }[]): boolean {
    return reports.some((report): boolean => report.fileStatus === EFileStatus.GENERATING);
  }

  private _stopPolling(): void {
    this._isPolling = false;
    this._loadingStatus(false);
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }
}
