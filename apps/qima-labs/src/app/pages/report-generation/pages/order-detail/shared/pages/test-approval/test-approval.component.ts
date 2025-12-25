import { IDepartmentReport, IRejectHistory } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-approval.interface';
import { LastApprovalModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/last-approval-modal/last-approval-modal.component';
import {
  ITestApprovalModal,
  ITestResultFormData,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/last-approval-modal/last-approval-modal.interface';
import { RejectHistoryComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/reject-history/reject-history.component';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestApprovalService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-approval.sevice';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { IMenuItem } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { EActionType } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/enums/test-detail.enum';
import { TEST_SET_UP_DETAIL_STATUS } from '@qima-labs/app/pages/test-set-up/shared/constants/constantsData';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { EThumbnailSize, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogConfirmComponent } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/dialog-confirm.component';
import { DialogConfirmModule } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/dialog-confirm.module';
import { IDialogConfirm } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/shared/interfaces/dialog-confirm.interface';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaDividerService } from '@qsp-ui-library/services/exported-services/qima-divider/qima-divider.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { NgClass, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaSnackbarType,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaDividerModule,
  QimaIconModule,
  QimaTabModule,
  QimaTabsModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-test-approval',
  imports: [
    EnumDotLabelComponent,
    QimaTabModule,
    QimaTabsModule,
    NgClass,
    QimaButtonModule,
    TranslateModule,
    QimaDividerModule,
    LoadingDirective,
    DialogConfirmModule,
    QimaTooltipDirectiveModule,
    RejectHistoryComponent,
    QimaIconModule,
    ImagePreviewComponent,
    EmptyContentModule,
    UserPermissionDirective,
    NgIf,
    QimaButtonIconModule,
  ],
  providers: [TestApprovalService],
  templateUrl: './test-approval.component.html',
  styleUrl: './test-approval.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestApprovalComponent implements OnInit, OnDestroy {
  public readonly tabsStatus = TEST_SET_UP_DETAIL_STATUS;
  public readonly fpStatusMap: Record<string, number> = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    REVIEW_FILE_GENERATE_FAILED: 5,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    GENERATING_REVIEW_FILE: 6,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    AWAITING_FINAL_APPROVAL: 2,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    AWAITING_RESULT_OR_TECHNICAL_REVIEW: 1,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    FINAL_APPROVED: 3,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    REJECTED: 4,
  };

  public labType: string = '';
  public state: string = '';
  public tabsData: ITabsData[] = [];
  public isLoading: boolean = false;
  public currentValue: IDepartmentReport | undefined = undefined;

  // Reject History
  public isRejectHistoryExpanded: boolean = false;
  public isRejectHistoryLoading: boolean = false;
  public rejectHistoryData: IRejectHistory | undefined = undefined;

  public thumbnailSize: EThumbnailSize = EThumbnailSize.ORIGIN;
  public emptyImg: string = LOCAL_IMAGES.overViewEmpty;
  public generatingGif: string = LOCAL_IMAGES.generatingGif;
  public generationFailedGif: string = LOCAL_IMAGES.generationFailedGif;

  private _detailData: IDepartmentReport[] | undefined = undefined;
  private _currentIndex: number = 0;
  private _orderId: string = '';
  private _routeValue: IMenuItem | undefined = undefined;
  private _pollingInterval: number | undefined = undefined;
  // Track approval request loading state to prevent duplicate submissions
  private readonly _isApprovalLoading$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaDivide: QimaDividerService,
    private readonly _activeRoute: ActivatedRoute,
    private readonly _router: Router,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _testApprovalService: TestApprovalService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _dialog: DialogService
  ) {}

  public ngOnInit(): void {
    this._currentIndex = parseInt(this._activeRoute.snapshot.queryParams['index'] as string, 10) || 0;
    const target = this._activeRoute.parent;

    this._orderId = target?.snapshot.params['id'];

    this._watch();
  }

  public ngOnDestroy(): void {
    this._stopPolling();
  }

  public onTabClick(index: number): void {
    this._resetTabsData(index);

    // Update the route without triggering page reload
    void this._router.navigate([], {
      relativeTo: this._activeRoute,
      queryParams: { ...this._activeRoute.snapshot.queryParams, index },
      queryParamsHandling: 'merge',
      skipLocationChange: false, // Ensure the URL is updated
    });

    if (this.isRejectHistoryExpanded) {
      this._fetchRejectHistory();
    }

    this._checkAndStartPolling();

    this._changeDetectorRef.markForCheck();
  }

  public onRejectClick(): void {
    void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this._orderId, ERouters.TEST_REJECT, this.currentValue?.reportId], {
      queryParams: { ...this._activeRoute.snapshot.queryParams, index: this._currentIndex },
    });
  }

  /**
   * Toggles reject history panel expand/collapse
   */
  public onToggleRejectHistory(): void {
    this.isRejectHistoryExpanded = !this.isRejectHistoryExpanded;

    if (this.isRejectHistoryExpanded) {
      this._fetchRejectHistory();
    }

    this._changeDetectorRef.markForCheck();
  }

  public onDownload(fileUrl: string | null): void {
    if (fileUrl) {
      this._window.open(fileUrl, '_blank');
    }
  }

  public openApproveDialog(): void {
    this._loadingStatus(true);
    this._getOverallResult$(this.currentValue?.reportDepartmentId || '', this.currentValue?.reportId || '')
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (result): void => {
          this._openDialog(result);
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public onRegenerate(): void {
    if (this.currentValue?.reportDepartmentId) {
      this._reGenerateFile(this.currentValue?.reportDepartmentId);
    }
  }

  private _reGenerateFile(reportDepartmentId: string): void {
    this._loadingStatus(true);
    this._testApprovalService
      .retryGenerateFile$(reportDepartmentId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          this._loadingStatus(false);
          this._window.location.reload();
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * Fetches reject history data from API
   * @private
   */
  private _fetchRejectHistory(): void {
    if (!this.currentValue?.reportId || !this.currentValue?.department) {
      return;
    }

    this.isRejectHistoryLoading = true;
    this._changeDetectorRef.markForCheck();

    this._testApprovalService
      .getRejectReason$(this.currentValue.reportId, this.currentValue.department)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (data: IRejectHistory): void => {
          this.rejectHistoryData = data;
          this.isRejectHistoryLoading = false;
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this.rejectHistoryData = undefined;
          this.isRejectHistoryLoading = false;
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  private _resetTabsData(index: number): void {
    this.tabsData.forEach((t, i): void => {
      t.isSelected = i === index; // Select the clicked tab
    });
    this._currentIndex = index;
    this.currentValue = this._detailData?.[index];

    // Auto expand reject history if status is REJECTED, otherwise collapse it
    this.isRejectHistoryExpanded = this.currentValue?.approvalStatus === 'REJECTED';

    // Fetch reject history data if panel is expanded
    if (this.isRejectHistoryExpanded) {
      this._fetchRejectHistory();
    }
  }

  private _openDialog(result: ITestApprovalModal): void {
    if (result.isAllDepartmentApproved) {
      this._specialApprovalModal(result);
    } else {
      this._normalApprovalModal();
    }
  }

  private _specialApprovalModal(result: ITestApprovalModal): void {
    // Prevent opening dialog if approval request is already in progress
    if (this._isApprovalLoading$.value) {
      this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.APPROVAL_IN_PROGRESS', EQimaSnackbarType.WARNING, 2000);

      return;
    }

    // Create modal data for the independent dialog
    const config = {
      title: this.currentValue?.reportName,
      confirmButtonLabel: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
      submitCallback: this._submitCallback$.bind(this),
      width: '70vw',
      isLoading$: this._isApprovalLoading$,
      originData: result,
    };

    this._dialog.open(LastApprovalModalComponent, {
      data: config,
    });

    // Form data is now handled in _submitCallback$ method
    // beforeClosed$ subscription can be removed or used for other purposes if needed
  }

  /**
   * @description Submit callback for approval with form data
   * @param {ITestResultFormData} formData - Form data from test result selection
   * @returns {Observable<boolean>} Observable indicating success or failure
   * @private
   */
  private _submitCallback$(formData?: ITestResultFormData): Observable<boolean> {
    const result$ = new Subject<boolean>();

    // Set loading state to true at the start of the request
    this._isApprovalLoading$.next(true);

    this._testApprovalService
      .postRPActionTrigger$(EActionType.REPORT_DEPARTMENT_APPROVE, {
        objectId: this.currentValue?.reportDepartmentId || '',
        data: formData,
      })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          this._isApprovalLoading$.next(false);
          result$.next(true);
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
          this._appSnackbarService.showSnackbar('QIMA-LABS.TEST_SET_UP.APPROVED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
        },
        error: (): void => {
          this._isApprovalLoading$.next(false);
          result$.next(false);
        },
      });

    return result$.asObservable();
  }

  private _normalApprovalModal(): void {
    const dialogData: IDialogConfirm = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
      content: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.APPROVE_CONTENT',
      confirmButtonLabel: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
      confirmButtonStyle: this.qimaButton.buttonStyle.PRIMARY_SUCCESS,
      hasCancel: true,
      notCloseOnConfirm: true,
      isLoading$: new BehaviorSubject<boolean>(false),
    };
    const dialogRef = this._dialog.open(DialogConfirmComponent, { data: dialogData });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this._approveFunction(dialogRef, dialogData);
      });
  }

  private _getOverallResult$(reportDepartmentId: string, reportId: string): Observable<ITestApprovalModal> {
    return this._testApprovalService.getOverallResult$(reportDepartmentId, reportId);
  }

  private _approveFunction(dialogRef: DialogRef<unknown>, config: IDialogConfirm): void {
    config.isLoading$?.next(true);
    this._testApprovalService
      .postRPActionTrigger$(EActionType.REPORT_DEPARTMENT_APPROVE, { objectId: this.currentValue?.reportDepartmentId || '' })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
          this._appSnackbarService.showSnackbar('QIMA-LABS.TEST_SET_UP.APPROVED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
          config.isLoading$?.next(false);
          dialogRef.close();
        },
        error: (): void => {
          this._appSnackbarService.showSnackbar('QIMA-LABS.TEST_SET_UP.APPROVED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
          config.isLoading$?.next(false);
        },
      });
  }

  private _watch(): void {
    this._subscribeService
      .getSideMenu$()
      .pipe(untilDestroyed(this))
      .subscribe((menu): void => {
        if (menu) {
          // Check if status is 'Awaiting result/technical review', redirect to overview page
          // if (menu.status === EDepartmentStatus.AWAITING_RESULT_OR_TECHNICAL_REVIEW) {
          //   void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this._orderId, ERouters.OVERVIEW]);
          //
          //   return;
          // }

          const index = parseInt(this._activeRoute.snapshot.queryParams['index'] as string, 10);

          if ((index || index === 0) && this._detailData) {
            return;
          }

          if (index || index === 0) {
            this._resetTabsData(index);
          } else {
            this._resetTabsData(0);
          }

          this.labType = menu.label;
          this._routeValue = menu;

          this._getDepartmentReportsData();

          this._changeDetectorRef.markForCheck();
        }
      });
  }

  private _getDepartmentReportsData(): void {
    this._loadingStatus(true);
    this._testApprovalService
      .getDepartmentReports$(this._orderId, this._routeValue?.id ? this._routeValue.id.toUpperCase() : '')
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (res): void => {
          this.state = res.departmentStatus;
          this._detailData = res.departmentReports;
          this._setTabsData(this._detailData);
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _setTabsData(data: IDepartmentReport[]): void {
    this.tabsData = data.map((item, index): ITabsData => {
      return {
        icon: this.tabsStatus[this.fpStatusMap[item.approvalStatus]].icon,
        isSelected: index === this._currentIndex,
        key: item.reportId,
        label: item.reportName || '',
      };
    });
    this.currentValue = this._detailData?.[this._currentIndex];

    // Auto expand reject history if status is REJECTED, otherwise collapse it
    this.isRejectHistoryExpanded = this.currentValue?.approvalStatus === 'REJECTED';

    // Fetch reject history data if panel is expanded
    if (this.isRejectHistoryExpanded) {
      this._fetchRejectHistory();
    }

    this._checkAndStartPolling();
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Check current tab status and start polling if needed
   * @private
   */
  private _checkAndStartPolling(): void {
    this._stopPolling();

    if (this.currentValue?.approvalStatus === 'GENERATING_REVIEW_FILE') {
      this._startPolling();
    }
  }

  /**
   * Start polling for department reports data
   * @private
   */
  private _startPolling(): void {
    this._pollingInterval = this._window.setInterval((): void => {
      this._pollingDepartmentReportsData();
    }, 5000);
  }

  /**
   * Stop polling
   * @private
   */
  private _stopPolling(): void {
    if (this._pollingInterval) {
      this._window.clearInterval(this._pollingInterval);
      this._pollingInterval = undefined;
    }
  }

  /**
   * Polling method to fetch department reports data without loading status
   * @private
   */
  private _pollingDepartmentReportsData(): void {
    this._testApprovalService
      .getDepartmentReports$(this._orderId, this._routeValue?.id ? this._routeValue.id.toUpperCase() : '')
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (res): void => {
          this.state = res.departmentStatus;
          this._detailData = res.departmentReports;

          const updatedTabsData = res.departmentReports.map((item, index): ITabsData => {
            return {
              icon: this.tabsStatus[this.fpStatusMap[item.approvalStatus]].icon,
              isSelected: index === this._currentIndex,
              key: item.reportId,
              label: item.reportName || '',
            };
          });

          this.tabsData = updatedTabsData;
          this.currentValue = this._detailData?.[this._currentIndex];

          if (this.currentValue?.approvalStatus !== 'GENERATING_REVIEW_FILE') {
            this._stopPolling();
            this._window.location.reload();
          }

          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this._stopPolling();
        },
      });
  }
}
