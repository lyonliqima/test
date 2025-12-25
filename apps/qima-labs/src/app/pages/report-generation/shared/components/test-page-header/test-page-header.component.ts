import { ETestPageValidation } from '../../enum/test-page-validation.enum';
import {
  IRejectReasonOption,
  IRejectReasonResult,
  RejectReasonDialogComponent,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/reject-reason-dialog/reject-reason-dialog.component';
import { TestResultTableDialogComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/test-result-table-dialog/test-result-table-dialog.component';
import { IActionRequest, IReportGenerationActionResponse } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-page.interface';
import { NoResultTableComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/no-result-table/no-result-table.component';
import { TestPageComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-page/test-page.component';
import { TestResultSetupComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-result-setup/test-result-setup.component';
import { UploadResultTableFileComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/upload-result-table-file/upload-result-table-file.component';
import { IRouteParams, OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { ETestResultType } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-type.enum';
import { ITestPageHeaderButton, ITestPageHeaderData } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { IDataConfigResponse } from '@qima-labs/app/pages/test-assignment/shared/models/interfaces/data-config-response.interface';
import { IGeneralInfoDetail, ITestLinkedResultTable } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { TestNameComponent } from '@qima-labs/app/shared/components/test-name/test-name.component';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogConfirmComponent } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/dialog-confirm.component';
import { IDialogConfirm } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/shared/interfaces/dialog-confirm.interface';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { HttpResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Inject, Input, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaButtonSize,
  EQimaButtonStyle,
  EQimaIconName,
  EQimaSnackbarType,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaIconModule,
  QimaOptionalType,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { BehaviorSubject, EMPTY, finalize, Observable, switchMap, timer } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-test-page-header',
  standalone: true,
  imports: [EnumDotLabelComponent, QimaButtonModule, QimaButtonIconModule, QimaIconModule, QimaTooltipDirectiveModule, TranslateModule, UserPermissionDirective, TestNameComponent],
  templateUrl: './test-page-header.component.html',
  styleUrl: './test-page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [OrderDetailService, UploadService],
})
export class TestPageHeaderComponent implements OnInit {
  /**
   * @description
   * parent component
   * @type { TestResultSetupComponent | TestPageComponent | UploadResultTableFileComponent | NoResultTableComponent }
   * @default null
   */
  @Input('testPageHeaderParent')
  public parent: TestResultSetupComponent | TestPageComponent | UploadResultTableFileComponent | NoResultTableComponent | null = null;

  /**
   * @description
   * testPage Header Actions
   * @type { ITestPageHeaderButton[] }
   * @default null
   */
  @Input('testPageHeaderActions')
  public actions: ITestPageHeaderButton[] = [];

  /**
   * @description
   * OrderId
   * @type { string }
   * @default ''
   */
  @Input('testPageHeaderOrderId')
  public orderId: string = '';

  /**
   * @description
   * OrderTestId
   * @type { string }
   * @default ''
   */
  @Input('testPageHeaderOrderTestId')
  public orderTestId: string = '';

  /**
   * @description
   * report IDs for submit for approval action
   * @type { string[] }
   * @default []
   */
  @Input('testPageHeaderReportIds')
  public reportIds: string[] = [];

  /**
   * @description
   * if show the header
   * @type { boolean }
   * @default true
   */
  @Input('testPageHeaderIsShowHeader')
  public isShowHeader: boolean = true;

  @Output()
  public readonly buttonClick = new EventEmitter<string>();

  public testName: string = '';
  public testResultStatusText = '';
  public isRegenerate: boolean = false;
  public department: string = '';
  public testId: string = '';
  public readonly testResultStatusEnum = ETestResultStatus;
  public tesResultHeaderData: ITestPageHeaderData | null = null;
  public rejectReasonOptions: IRejectReasonOption[] = [];
  private readonly _routeParams: IRouteParams = {
    orderId: '',
    testId: '',
    department: '',
    orderTestId: '',
  };

  private _cachedTestAssignmentId: string = '';
  private _lastPreloadKey: string = '';

  public constructor(
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _service: OrderDetailService,
    private readonly _snackbarService: AppSnackbarService,
    private readonly _router: Router,
    private readonly _dialog: DialogService,
    @Inject(WINDOW) private readonly _window: IMyWindow,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _overlay: AppOverlayService,
    private readonly _testResultService: TestResultService,
    private readonly _appOrderService: AppOrderService
  ) {}

  public ngOnInit(): void {
    this._initData();
  }

  /**
   * Public method to refresh the component data
   * This can be called from parent components to reload the header data
   */
  public refresh(): void {
    this._initData();
  }

  public onButtonClick(buttonId: string, button?: ITestPageHeaderButton): void {
    switch (buttonId) {
      case 'reGenerateResultTable':
        this.isRegenerate = true;
        this.onGenerateResultTable();
        break;
      case 'generateResultTable':
        this.onGenerateResultTable();
        break;
      case 'uploadResultTable':
        this.onUploadResultTable(button);
        break;
      case 'noResultTableNeeded':
        this.onNoNeedResultTable(button);
        break;
      case 'viewBreakdown':
        this.viewBreakdown();
        break;
      case 'reject':
        this.onReject();
        break;
      case 'approve':
        this.onApprove();
        break;
      case 'submitForApproval':
        this.submitForApproval();
        break;
      case 'previewResultTable':
        this.previewResultTable();
        break;
      default:
        console.warn(`Unknown button ID: ${buttonId}`);
    }
  }

  public submitForApproval(): void {
    this._appOverLayIsShow(true);

    // Prepare the action request data
    const actionRequest: IActionRequest = {
      regenerate: false,
      reportIds: this.reportIds,
    };

    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.SUBMIT_FOR_APPROVAL, this.orderTestId, actionRequest)
      .pipe(
        untilDestroyed(this),
        finalize((): void => {
          this._appOverLayIsShow(false);
        })
      )
      .subscribe({
        next: (response): void => {
          const responseData = response.data as IReportGenerationActionResponse;
          const currentUrl = this._window.location.pathname.toLowerCase();

          if (responseData.code === ETestPageValidation.TEST_RESULT_AND_TEST_POINT_EMPTY || responseData.code === ETestPageValidation.TEST_RESULT_NOT_FOUND) {
            this._snackbarService.showSnackbar(responseData.message as string, EQimaSnackbarType.WARNING, 3000);
          } else if (responseData.code === ETestPageValidation.SUCCESS && currentUrl.includes(ERouters.TEST_PAGE.toLowerCase())) {
            this._navigateToPreviewPage(this.reportIds);
          } else {
            this.refresh();
            this._refreshParentPage();
          }
        },
        error(error): void {
          console.error('Submit for approval failed:', error);
        },
      });
  }

  public onUploadResultTable(button?: ITestPageHeaderButton): void {
    this._openSwitchConfirmModal(ERouters.UPLOAD_RESULT_TABLE_FILE, button);
  }

  public onNoNeedResultTable(button?: ITestPageHeaderButton): void {
    this._openSwitchConfirmModal(ERouters.NO_RESULT_TABLE, button);
  }

  public onReject(): void {
    this._showRejectReasonDialog();
  }

  public onApprove(): void {
    this._appOverLayIsShow(true);
    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.APPROVE, this.orderTestId, { regenerate: false })
      .pipe(
        untilDestroyed(this),
        finalize((): void => {
          this._appOverLayIsShow(false);
        })
      )
      .subscribe({
        next: (response): void => {
          const isSuccess = response.data as boolean;

          if (isSuccess) {
            this._snackbarService.showSnackbar('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.APPROVED_SUCCESS', EQimaSnackbarType.SUCCESS, 4000);
            this.refresh();
            this._refreshParentPage();
          }
        },
        error: (error): void => {
          console.error('Approve failed:', error);
          this._snackbarService.showSnackbar('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.APPROVE_FAILED', EQimaSnackbarType.ERROR, 3000);
        },
      });
  }

  public onGenerateResultTable(): void {
    this._appOverLayIsShow(true);

    this._service
      .getTestGeneralInfo$(this.testId)
      .pipe(
        switchMap((res: IGeneralInfoDetail): Observable<ITestLinkedResultTable> => {
          if (res.workflowStatus !== '3333') {
            this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.NO_RESULT_TABLE', EQimaSnackbarType.WARNING);
            this._appOverLayIsShow(false);

            return EMPTY;
          }

          return this._service.getTestResultTables$(this.orderTestId);
        }),
        finalize((): void => {
          this._appOverLayIsShow(false);
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next: (res): void => {
          const dialogRef: DialogRef<boolean> = this._dialog.open(TestResultTableDialogComponent, {
            data: {
              orderId: this.orderId,
              orderTestId: this.orderTestId,
              resultTables: res.resultTables,
              testCategory: this.department,
              testId: this.testId,
              isRegenerate: this.isRegenerate,
            },
          });

          this.afterDialogClose(dialogRef);

          this._appOverLayIsShow(false);
        },
      });
  }

  public viewBreakdown(): void {
    if (!this.orderId || !this.testId) {
      return;
    }

    this._appOverLayIsShow(true);

    this._service
      .getTestAssignmentDetail$(this.orderId, this.testId)
      .pipe(
        switchMap((res): Observable<HttpResponse<Blob>> => {
          const testAssignmentId = res?.testAssignmentId || '';

          if (!testAssignmentId) {
            this._appOverLayIsShow(false);

            return EMPTY;
          }

          return this._testResultService.downloadBreakdownChecklist$(testAssignmentId, 'pdf', 'Horizontal');
        }),
        finalize((): void => {
          this._appOverLayIsShow(false);
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next(response): void {
          let url = '';

          if (response.body) {
            // eslint-disable-next-line no-restricted-globals
            url = window.URL.createObjectURL(response.body);
          }

          const a = document.createElement('a');

          a.href = url;
          a.target = '_blank';
          document.body.appendChild(a);
          a.click();
        },
        error: (): void => {
          this._snackbarService.showSnackbar('QIMA-LABS.GENERATE_BREAKDOWN_LIST.VIEW_FAILED', EQimaSnackbarType.ERROR, 2000);
        },
      });
  }

  public afterDialogClose(dialogRef: DialogRef<boolean>): void {
    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((isConfirmed: QimaOptionalType<boolean>): void => {
        if (isConfirmed) {
          if (!this.isRegenerate) {
            this._subscribeService.setData({ refreshMenu: true });
            this._navTo(ERouters.TEST_PAGE);
          } else {
            this.refresh();
            this._refreshParentPage();
          }
        }
      });
  }

  public getButtonIconName(iconName: string): EQimaIconName {
    return iconName as EQimaIconName;
  }

  public getButtonSize(buttonSize: string | undefined, defaultSize: EQimaButtonSize = EQimaButtonSize.LARGE): EQimaButtonSize {
    return (buttonSize || defaultSize) as EQimaButtonSize;
  }

  public getButtonStyle(buttonStyle: string | undefined, defaultStyle: EQimaButtonStyle = EQimaButtonStyle.PRIMARY): EQimaButtonStyle {
    return (buttonStyle || defaultStyle) as EQimaButtonStyle;
  }

  public previewResultTable(): void {
    this._navigateToPreviewPage(this.reportIds);
  }

  /**
   * Navigate to report preparation confirm parameters page
   */
  public navigateToReportPreparation(): void {
    // Use cached testAssignmentId if available
    if (this._cachedTestAssignmentId) {
      const url = `${this._window.location.origin}/${ERouters.REPORT_PREPARATION}/${ERouters.CONFIRM_PARAMETERS}/${this._cachedTestAssignmentId}/${this.orderId}`;

      this._window.open(url, '_blank');

      return;
    }

    // Fallback: fetch testAssignmentId in real-time
    if (!this.orderId || !this.testId) {
      this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.NAVIGATION_FAILED', EQimaSnackbarType.WARNING, 2000);

      return;
    }

    this._appOverLayIsShow(true);

    this._service
      .getTestAssignmentDetail$(this.orderId, this.testId)
      .pipe(
        untilDestroyed(this),
        finalize((): void => {
          this._appOverLayIsShow(false);
        })
      )
      .subscribe({
        next: (result): void => {
          const url = `${this._window.location.origin}/${ERouters.REPORT_PREPARATION}/${ERouters.CONFIRM_PARAMETERS}/${result.testAssignmentId}/${this.orderId}`;

          this._window.open(url, '_blank');
        },
        error: (error): void => {
          console.error('Failed to get test assignment details:', error);
          this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.NAVIGATION_FAILED', EQimaSnackbarType.ERROR, 2000);
        },
      });
  }

  private _initData(): void {
    this._appOverLayIsShow(true);

    this.orderId = this._activeRouter.parent?.snapshot.params['id'] || '';

    if (this.isShowHeader && this.orderId && this.orderTestId) {
      this._service
        .getTestPageHeaderData$(this.orderId, this.orderTestId)
        .pipe(untilDestroyed(this))
        .subscribe((data: ITestPageHeaderData): void => {
          if (data) {
            this.tesResultHeaderData = data;
          }

          this._appOverLayIsShow(false);
        });
    }

    this._loadRejectReasons();
    this._watch();
  }

  private _watch(): void {
    this._service
      .subscribeToRouteParams$(this._activeRouter, this._routeParams, (params: IRouteParams): void => {
        this.orderId = params.orderId;
        this.testId = params.testId;
        this.department = params.department;
        this.orderTestId = params.orderTestId;

        this._initData();
        this._preloadTestAssignmentId();
      })
      .pipe(untilDestroyed(this))
      .subscribe();
  }

  /**
   * Preload testAssignmentId for faster navigation
   * @private
   */
  private _preloadTestAssignmentId(): void {
    if (!this.orderId || !this.testId) {
      return;
    }

    // Skip if we're preloading the same data
    const preloadKey = `${this.orderId}-${this.testId}`;

    if (this._cachedTestAssignmentId && this._lastPreloadKey === preloadKey) {
      return;
    }

    this._lastPreloadKey = preloadKey;

    this._service
      .getTestAssignmentDetail$(this.orderId, this.testId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (result): void => {
          this._cachedTestAssignmentId = result.testAssignmentId || '';
        },
        error(error): void {
          console.warn('Failed to preload testAssignmentId:', error);
          // Preload failure does not affect other functionalities
        },
      });
  }

  private _navTo(targetPage: string): void {
    const { pathname, search } = this._window.location;
    const newPath = this._replacePathSegment(pathname, targetPage);
    const newUrl = `${newPath}${decodeURIComponent(search)}`;

    void this._router.navigateByUrl(newUrl);
  }

  private _replacePathSegment(url: string, replacement: string): string {
    const [base, query] = url.includes('?') ? [url.substring(0, url.indexOf('?')), url.substring(url.indexOf('?'))] : [url, ''];
    const segments = base.split('/').filter(Boolean);

    if (segments.length === 0) {
      return url;
    }

    segments[segments.length - 1] = replacement;

    return segments.join('/') + query;
  }

  private _showRejectReasonDialog(): void {
    const dialogData = {
      rejectReasonOptions: this._getRejectReasonOptions(),
      title: 'QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECT_REASON_TITLE',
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
    this._appOverLayIsShow(true);

    const actionRequest: IActionRequest = {
      regenerate: false,
      rejectReasonDetail: rejectResult.rejectReasonDetail,
      rejectReasonId: rejectResult.rejectReasonId,
      rejectReasonText: rejectResult.rejectReasonText,
    };

    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.REJECT, this.orderTestId, actionRequest)
      .pipe(
        untilDestroyed(this),
        finalize((): void => {
          this._appOverLayIsShow(false);
        })
      )
      .subscribe({
        next: (response): void => {
          const isSuccess = response.data as boolean;

          if (isSuccess) {
            this.refresh();
            this._refreshParentPage();

            this._snackbarService.showSnackbar('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECTED_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          }
        },
        error: (error): void => {
          console.error('Reject failed:', error);
          this._snackbarService.showSnackbar('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECT_FAILED', EQimaSnackbarType.ERROR, 3000);
        },
      });
  }

  private _refreshParentPage(): void {
    timer(1000)
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        if (this.parent) {
          (this.parent as TestPageComponent | UploadResultTableFileComponent | NoResultTableComponent).afterSave();
        }

        this._subscribeService.setData({ refreshMenu: true });
      });
  }

  private _navigateToPreviewPage(reportIds: string[]): void {
    const { pathname, search } = this._window.location;
    const newUrl = `${pathname.replace(ERouters.TEST_PAGE, ERouters.TEST_RESULT_APPROVAL_PREVIEW)}`;

    if (reportIds.length > 0) {
      const existingParams = new URLSearchParams(search);
      const existingQueryParams: { [key: string]: string } = {};

      existingParams.forEach((value, key): void => {
        existingQueryParams[key] = value;
      });

      void this._router.navigate([newUrl], {
        queryParams: {
          id: this.orderTestId, // add id parameter to let menu find the corresponding test item
          orderTestId: this.orderTestId,
          reportIds: reportIds.join(','),
          testCategory: this.department,
          // Preserve existing query parameters
          ...existingQueryParams,
        },
        state: {
          orderTestId: this.orderTestId,
          reportIds,
          testCategory: this.department,
        },
      });
    }
  }

  private _appOverLayIsShow(isShow: boolean): void {
    this._overlay.updateIsLoading(isShow);
    this._changeDetectorRef.markForCheck();
  }

  private _openSwitchConfirmModal(navigateUrl: string, button?: ITestPageHeaderButton): void {
    if (button?.isNoExtraAction) {
      this._switchConfirm(navigateUrl);

      return;
    }

    const config: IDialogConfirm = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.EDIT_TEST',
      content: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.EDIT_TEST_CONTENT',
      notCloseOnConfirm: true,
      confirmButtonLabel: 'COMMON.CONFIRM',
      isLoading$: new BehaviorSubject<boolean>(false),
      hasCancel: true,
    };
    const dialogRef = this._dialog.open(DialogConfirmComponent, {
      data: config,
    });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this._switchConfirm(navigateUrl, config, dialogRef);
      });
  }

  private _switchConfirm(navigateUrl: string, config?: IDialogConfirm, dialogRef?: DialogRef<unknown>): void {
    if (config) {
      config.isLoading$?.next(true);
    } else {
      this._overlay.updateIsLoading(true);
    }

    this._service
      .switchTestType$(this.orderId, this.orderTestId, this._urlToType(navigateUrl))
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          this._subscribeService.setData({ refreshMenu: true });
          this._navTo(navigateUrl);

          if (config) {
            config.isLoading$?.next(false);
          } else {
            this._overlay.updateIsLoading(false);
          }

          if (dialogRef) {
            dialogRef.close();
          }
        },
        error(): void {
          if (config) {
            config.isLoading$?.next(false);
          }
        },
      });
  }

  private _urlToType(url: string): ETestResultType {
    let type: ETestResultType;

    switch (url) {
      case ERouters.UPLOAD_RESULT_TABLE_FILE:
        type = ETestResultType.MANUAL_UPLOAD;
        break;
      case ERouters.NO_RESULT_TABLE:
        type = ETestResultType.NO_NEED;
        break;
      default:
        type = ETestResultType.INITIAL;
        break;
    }

    return type;
  }
}
