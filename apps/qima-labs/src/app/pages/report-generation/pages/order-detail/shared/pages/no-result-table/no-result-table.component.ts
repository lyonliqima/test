import { AbstractTestResultComponent } from '../abstract-test-result.component';
import { PhotoManageComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.component';
import { IReportAllocation } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/report-allocation.interface';
import { NoResultTableEditModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/no-result-table/components/no-result-table-edit-modal/no-result-table-edit-modal.component';
import { IRouteParams, OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { TestPageHeaderComponent } from '@qima-labs/app/pages/report-generation/shared/components/test-page-header/test-page-header.component';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { INoTestResultTableResponse } from '@qima-labs/app/pages/report-generation/shared/models/no-test-result-table-response.interface';
import { IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ITestPageHeaderButton } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { BasicDialogModalComponent } from '@qima-labs/app/shared/components/basic-dialog-modal/basic-dialog-modal.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { TgTabsComponent } from '@qima-labs/app/shared/components/tg-tabs/tg-tabs.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaSnackbarType,
  IQimaTreeNode,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaIconModule,
  QimaInputNumberModule,
  QimaInputSelectModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaTabModule,
  QimaTabsModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { cloneDeep } from 'lodash/index';
import { BehaviorSubject, forkJoin, Observable, Subject, switchMap } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-no-result-table',
  standalone: true,
  providers: [OrderDetailService, UploadService, TestResultService],
  imports: [
    CommonModule,
    TranslateModule,
    QimaIconModule,
    FormItemModule,
    FormsModule,
    QimaButtonIconModule,
    LoadingDirective,
    QimaButtonModule,
    QimaTabsModule,
    QimaTabModule,
    QimaInputNumberModule,
    ReactiveFormsModule,
    QimaTooltipDirectiveModule,
    QimaInputSelectModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    TestPageHeaderComponent,
    PhotoManageComponent,
    UserPermissionDirective,
    TgTabsComponent,
  ],
  templateUrl: './no-result-table.component.html',
  styleUrls: ['./no-result-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoResultTableComponent extends AbstractTestResultComponent implements OnInit {
  // Mock data for testResultData
  public numberOfTest = 0;
  public isEditNumberOfTest: boolean = false;
  public isEditTestResult: boolean = false;
  public currentReportAllocation: IReportAllocation | undefined = undefined;
  public activeTabIndex: number = 0;
  public inputNumberMax: number = 1000;

  public menuData: IResponseMenuData | undefined = undefined;
  public orderId: string = '';
  public testId: string = '';
  public orderTestId: string = '';
  public department: string = '';
  public testResultData: INoTestResultTableResponse | undefined = undefined;

  public isLoading: boolean = false;
  public images = LOCAL_IMAGES;
  public actionButtons: ITestPageHeaderButton[] | null = null;
  public optionsMap: { [key: string]: ISimpleSelectItem[] } = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    TEST_RESULT: [],
  };

  public expandedSections = {
    reportAllocationSection: true,
  };

  public reportTabs: ITabsData[] = [];

  public testIdInModal: string = '';

  @ViewChild('testPageHeader')
  public testPageHeaderComponent: TestPageHeaderComponent | undefined = undefined;

  /**
   * @description
   * Get report IDs for submit for approval action
   * @returns {string[]} Array of report IDs
   */
  public get reportIds(): string[] {
    return this.testResultData?.reportAllocationList?.map((report): string => report.id) || [];
  }

  /**
   * Check if current report is locked (resultStatusCode >= RESULT_STATUS_CODE.approved)
   * @returns {boolean} True if report is locked and cannot be edited
   * @public
   */
  public get isCurrentReportLocked(): boolean {
    return this._orderDetailService.isReportLocked(this.currentReportAllocation?.resultStatusCode);
  }

  private readonly _routeParams: IRouteParams = {
    orderId: '',
    testId: '',
    department: '',
    orderTestId: '',
  };

  public constructor(
    qimaIcon: QimaIconService,
    qimaButton: QimaButtonService,
    public readonly qimaButtonIcon: QimaButtonIconService,
    public readonly qimaInput: QimaInputService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _appOrderService: AppOrderService,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _router: Router,
    private readonly _testResultService: TestResultService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _dialog: DialogService
  ) {
    super(qimaButton, qimaIcon);
  }

  public ngOnInit(): void {
    this._watch();
    this._initData();
  }

  public onEditNumberOfTest(): void {
    this.isEditNumberOfTest = true;
  }

  public onEditNumberOfTestComplete(isConfirm: boolean = false): void {
    this.isEditNumberOfTest = false;

    if (isConfirm && this.testResultData) {
      this.testResultData.invoiceNumberOfTest = this.numberOfTest;
      this.saveData();
    } else {
      this.numberOfTest = this.testResultData?.invoiceNumberOfTest || 0;
    }
  }

  public inputNumberChange(numberOfTest: unknown): void {
    if (typeof numberOfTest === 'number') {
      this.numberOfTest = numberOfTest > this.inputNumberMax ? this.inputNumberMax : this.numberOfTest;

      this._changeDetectorRef.markForCheck();
    }
  }

  public onEditTestInfo(): void {
    // Create a subject for submit disabled state that will be connected later
    const submitDisabledSubject$ = new BehaviorSubject<boolean>(true);
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.MODAL.EDIT_TEST_INFO',
      component: NoResultTableEditModalComponent,
      isLoading$: new BehaviorSubject<boolean>(false),
      submitCallback: this._onConfirm$.bind(this),
      originData: this.testResultData,
      submitDisabled$: submitDisabledSubject$.asObservable(),
      masterDataId: '',
    };
    const dialogRef: DialogRef<boolean> = this._dialog.open(BasicDialogModalComponent, {
      data: config,
      stopCloseWhenClickBackdrop: true,
    });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((postData: unknown): void => {
        const formData = postData as FormGroup;

        this.testResultData = { ...this.testResultData, ...formData.getRawValue() };
      });

    dialogRef
      .afterInit$()
      .pipe(
        switchMap((componentRef): Observable<boolean> => {
          const instance = componentRef?.instance as NoResultTableEditModalComponent;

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

  public onEditTestResult(): void {
    this.isEditTestResult = true;
  }

  public onEditTestResultComplete(isConfirm: boolean = false): void {
    this.isEditTestResult = false;

    if (this.testResultData?.reportAllocationList && this.testResultData.reportAllocationList?.length > 0) {
      if (isConfirm) {
        const id = this.currentReportAllocation?.testResultId || '';

        this.testResultData.reportAllocationList[this.activeTabIndex].testResultId = id;
        this.testResultData.reportAllocationList[this.activeTabIndex].testResultText = this.optionsMap['TEST_RESULT'].find((o): boolean => o.id === id)?.name || '';
        this.saveData();
      }

      this.currentReportAllocation = cloneDeep(this.testResultData.reportAllocationList[this.activeTabIndex]);
    }

    this._changeDetectorRef.detectChanges();
  }

  /**
   * @description
   * Save test result data
   * @param {Subject<boolean> | undefined} resultSubject$ - Optional subject to emit save result
   * @returns {void}
   */
  public saveData(resultSubject$?: Subject<boolean>): void {
    this._loadingStatus(true);

    if (this.testResultData) {
      const saveData = cloneDeep(this.testResultData);

      saveData.reportAllocationList = [{ ...saveData.reportAllocationList[this.activeTabIndex] }];

      this._testResultService
        .saveTestResultForNoResultTable$(this.orderId, this.orderTestId, saveData)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (): void => {
            this._initData(true);
            this._subscribeService.setData({ refreshMenu: true }); // update side-menu

            if (this.testPageHeaderComponent) {
              this.testPageHeaderComponent.refresh();
            }

            this._appSnackbarService.showSnackbar('COMMON.EDITED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
            this._loadingStatus(false);

            if (resultSubject$) {
              resultSubject$.next(true);
              resultSubject$.complete();
              this._initData();
            }
          },
          error: (): void => {
            this._loadingStatus(false);

            if (resultSubject$) {
              resultSubject$.next(false);
              resultSubject$.complete();
            }
          },
        });
    } else {
      this._loadingStatus(false);

      if (resultSubject$) {
        resultSubject$.next(false);
        resultSubject$.complete();
      }
    }
  }

  public generateResultTable(): void {
    const currentUrl = this._router.url;
    const newUrl = currentUrl.replace(ERouters.NO_RESULT_TABLE, ERouters.TEST_PAGE);

    void this._router.navigateByUrl(newUrl);
  }

  public uploadResultTable(): void {
    // Navigate to upload result table page
    const currentUrl = this._router.url;
    const newUrl = currentUrl.replace(ERouters.NO_RESULT_TABLE, ERouters.UPLOAD_RESULT_TABLE_FILE);

    void this._router.navigateByUrl(newUrl);
  }

  public viewBreakdown(): void {
    // TODO: Implement view breakdown logic
    console.log('View breakdown clicked');
  }

  public onTabClick(tab: ITabsData): void {
    this.isEditTestResult = false;
    this.reportTabs.forEach((t): boolean => (t.isSelected = false));
    tab.isSelected = true;
    this.activeTabIndex = this.reportTabs.findIndex((t): boolean => t.key === tab.key);
    this.currentReportAllocation = cloneDeep(this.testResultData?.reportAllocationList?.[this.activeTabIndex]);
    this._changeDetectorRef.detectChanges();
  }

  public afterSave(): void {
    location.reload();
  }

  // Note: submitForApproval method is now handled by test-page-header component
  public submitForApproval(): void {
    // This method is now handled by test-page-header component
    // The reportIds are passed as input to the header component
  }

  /**
   * @description
   * Handle confirm action and return observable of save result
   * @returns {Observable<boolean>} Observable that emits true if save succeeds, false otherwise
   * @private
   */
  private _onConfirm$(): Observable<boolean> {
    const resultSubject$ = new Subject<boolean>();

    this.saveData(resultSubject$);

    return resultSubject$.asObservable();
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
        this._getActionButton('uploadResultTable'),
        this._getActionButton('viewBreakdown'),
      ];

      if (testResultStatus === ETestResultStatus.AWAITING_RESULT) {
        this.actionButtons = [...this.actionButtons, this._getActionButton('submitForApproval')];
      }
    }
  }

  private _watch(): void {
    this._subscribeToRouteParams();
    this._subscribeMenuData();
  }

  private _subscribeToRouteParams(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .subscribeToRouteParams$(this._activeRouter, this._routeParams, (params: IRouteParams): void => {
        this.orderId = params.orderId;
        this.testId = params.testId;
        this.department = params.department;
        this.orderTestId = params.orderTestId;

        this._loadingStatus(false);
        this._initData();
      })
      .pipe(untilDestroyed(this))
      .subscribe({
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _subscribeMenuData(): void {
    this._subscribeService
      .getAllMenuData$()
      .pipe(untilDestroyed(this))
      .subscribe((menuData): void => {
        if (menuData) {
          this.menuData = menuData;
          this._changeDetectorRef.markForCheck();
        }
      });

    this._subscribeService
      .getSideMenu$()
      .pipe(untilDestroyed(this))
      .subscribe((menu): void => {
        if (menu) {
          const testIdInModal = (menu.extraData as { testId?: string })?.testId ?? '';

          if (testIdInModal) {
            this.testIdInModal = testIdInModal;
          }
        }
      });
  }

  private _initData(isKeepTabIndex: boolean = false): void {
    this._loadingStatus(true);
    this._initHeaderConfig();

    const categoryDataConfig$ = this._appOrderService.batchGetCategoryDataConfigByKey$(['TEST_RESULT']);
    const testResultData$ = this._testResultService.getTestResultForNoResultTable$(this.orderId, this.orderTestId);

    forkJoin({
      // eslint-disable-next-line rxjs/finnish
      categoryDataConfig: categoryDataConfig$,
      // eslint-disable-next-line rxjs/finnish
      testResultData: testResultData$,
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (result): void => {
          // Process category data config
          if (result.categoryDataConfig?.length) {
            result.categoryDataConfig.forEach((item): void => {
              if (this.optionsMap[item.key]) {
                this.optionsMap[item.key] =
                  item.dataConfigValueList?.map(
                    (dataItem): ISimpleSelectItem => this._getTreeNode(dataItem.id as string, dataItem.value as string, dataItem.value) as ISimpleSelectItem
                  ) || [];
              }
            });
          }

          if (result.testResultData) {
            this._resetActionButtons(result.testResultData.testResultStatus);
            this.testResultData = result.testResultData;
            this.numberOfTest = this.testResultData?.invoiceNumberOfTest || 0;

            if (this.testResultData && this.testResultData.reportAllocationList.length > 0 && !isKeepTabIndex) {
              this.reportTabs = this.testResultData.reportAllocationList.map(
                (report, index): ITabsData => ({
                  key: report.id,
                  isSelected: index === 0, // First one is true, others are false
                  label: report.reportName,
                  isShowLockedIcon: this._orderDetailService.isReportLocked(report.resultStatusCode),
                })
              );

              this.activeTabIndex = 0;
            }

            this.currentReportAllocation = this.testResultData?.reportAllocationList?.[this.activeTabIndex];
          } else {
            this.testResultData = undefined;
            this.numberOfTest = 0;
            this.reportTabs = [];
            this.currentReportAllocation = undefined;
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _getTreeNode(id: string, label: string, value: string, key?: string): IQimaTreeNode {
    return { id, label, value, key: key ?? value, name: value, level: 0 };
  }

  private _initHeaderConfig(): void {
    this.actionButtons = [this._getActionButton('generateResultTable'), this._getActionButton('uploadResultTable'), this._getActionButton('viewBreakdown')];
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }
}
