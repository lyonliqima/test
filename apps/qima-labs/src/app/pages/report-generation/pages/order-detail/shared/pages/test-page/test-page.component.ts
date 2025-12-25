import { ReportAllocationComponent } from './components/report-allocation/report-allocation.component';
import { ResultGeneralInfoComponent } from './components/result-general-info/result-general-info.component';
import { TestResultTableDialogComponent } from '../../components/test-result-table-dialog/test-result-table-dialog.component';
import { IReportAllocation } from '../../interfaces/report-allocation.interface';
import { IActionRequest, IReportGenerationActionResponse } from '../../interfaces/test-page.interface';
import { IAttachmentFile, ITestResultResponse } from '../../interfaces/test-result-response.interface';
import { IRouteParams, OrderDetailService } from '../../services/order-detail.service';
import { TestResultService } from '../../services/test-result.service';
import { AbstractTestResultComponent } from '../abstract-test-result.component';
import { PhotoManageComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.component';
import { TestResultFormComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-page/components/test-result-form/test-result-form.component';
import { StyleTextPipe } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pipes/style-text.pipe';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { ResultTablesComponent } from '@qima-labs/app/pages/report-generation/shared/components/result-tables/result-tables.component';
import { TestPageHeaderComponent } from '@qima-labs/app/pages/report-generation/shared/components/test-page-header/test-page-header.component';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { EFileStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-table-report-status.enum';
import { ETestResultType } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-type.enum';
import { IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ITestPageHeaderButton } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { ILockComponentConfig } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-lock/shared/interfaces/lock-component-config.interface';
import { ILockInfo } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-lock/shared/interfaces/lock-info.interface';
import { TestAssignmentLockComponent } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-lock/test-assignment-lock.component';
import { IGeneralInfoDetail, ITestLinkedResultTable } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { TgTabsComponent } from '@qima-labs/app/shared/components/tg-tabs/tg-tabs.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { ReplacePipe } from '@qima-labs/app/shared/pipes/replace.pipe';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { EPositionStrategy } from '@qsp-ui-library/components/modal/shared/models/enums/position-strategy.enum';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { EDocType } from '@qsp-ui-library/models/enums/doc-type.enum';
import { EOrientation } from '@qsp-ui-library/models/enums/orientation.enum';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { QimaTooltipService } from '@qsp-ui-library/services/exported-services/qima-tooltip/qima-tooltip.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { AppAuthenticationService } from '@qsp-ui-library/services/user-services/app-authentication/app-authentication.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EQimaMimeType,
  EQimaSnackbarType,
  IQimaFile,
  IQimaTreeNode,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaChipModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputDateModule,
  QimaInputFileSelectModule,
  QimaInputNumberModule,
  QimaInputSearchSelectModule,
  QimaInputSelectModule,
  QimaInputTextareaModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaOptionalType,
  QimaTabModule,
  QimaTabsModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { EMPTY, finalize, forkJoin, Observable, of, Subject, switchMap } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-test-page',
  standalone: true,
  providers: [OrderDetailService, UploadService],
  imports: [
    EmptyContentModule,
    TranslateModule,
    LoadingDirective,
    QimaIconModule,
    QimaButtonModule,
    ReactiveFormsModule,
    QimaInputTextModule,
    QimaMenuModule,
    QimaInputTextareaModule,
    QimaInputDateModule,
    QimaInputSelectModule,
    QimaInputSearchSelectModule,
    QimaMenuItemTextModule,
    NgIf,
    QimaButtonIconModule,
    QimaChipModule,
    NgForOf,
    QimaInputFileSelectModule,
    QimaFileModule,
    QimaInputNumberModule,
    QimaTabsModule,
    QimaTabModule,
    QimaTooltipDirectiveModule,
    TrackByUuidDirective,
    TestPageHeaderComponent,
    FormItemModule,
    FormsModule,
    ResultTablesComponent,
    PhotoManageComponent,
    TestAssignmentLockComponent,
    UserPermissionDirective,
    StyleTextPipe,
    TgTabsComponent,
    ReplacePipe,
  ],
  templateUrl: './test-page.component.html',
  styleUrl: './test-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TestPageComponent extends AbstractTestResultComponent implements OnInit, OnDestroy {
  public orderId: string = '';
  public orderTestId: string = '';
  public department: string = '';
  public testId: string = '';
  public isLoading: boolean = false;
  public menuData: IResponseMenuData | undefined = undefined;
  public isExpanded: boolean = false;
  public isEditMode: boolean = false;
  public actionButtons: ITestPageHeaderButton[] = [];

  public readonly appForm = { formItemOrientation: EOrientation };
  public optionsMap: { [key: string]: ISimpleSelectItem[] } = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    TEST_METHOD: [],
    // eslint-disable-next-line @typescript-eslint/naming-convention
    ANALYTICAL_METHOD: [],
    // eslint-disable-next-line @typescript-eslint/naming-convention
    SIMULANT: [],
    // eslint-disable-next-line @typescript-eslint/naming-convention
    TEMPERATURE: [],
    // eslint-disable-next-line @typescript-eslint/naming-convention
    DURATION: [],
    // eslint-disable-next-line @typescript-eslint/naming-convention
    TEST_RESULT: [],
  };

  public subContractTestPointOptions: IQimaTreeNode[] = [];

  public subContractParameterOptions: IQimaTreeNode[] = [];

  public testResultData: ITestResultResponse | null = null;
  public reportAllocationList: IReportAllocation[] = [];
  public currentReportAllocation: IReportAllocation | undefined = undefined;

  public reportTabs: ITabsData[] = [];

  public activeTabIndex = 0;

  public accept: EQimaMimeType[] = '.doc,.docx'.split(',') as EQimaMimeType[];
  public noteAttachments: IAttachmentFile[] = [];
  public remarkAttachments: IAttachmentFile[] = [];
  public images = LOCAL_IMAGES;
  public isFullScreen: boolean = false;
  @ViewChild('resultTables', { static: true })
  public resultTablesRef: ElementRef | undefined = undefined;

  @ViewChild(ResultTablesComponent)
  public resultTablesComponent: ResultTablesComponent | undefined = undefined;

  @ViewChild(TestAssignmentLockComponent)
  public resultTableLockComponent: TestAssignmentLockComponent | undefined = undefined;

  @ViewChild('testPageHeader')
  public testPageHeaderComponent: TestPageHeaderComponent | undefined = undefined;

  public currentLockInfo: ILockInfo | undefined = undefined;
  public isCurrentUserLocked: boolean = false;
  public isResultTableLocked: boolean = false;
  public readonly lockSelf: string = LOCAL_IMAGES.lockSelf;

  public isFromPreviewPage: boolean | undefined = undefined;

  public lockConfig: ILockComponentConfig = {
    lockType: 'ResultFormLock',
    permissionKey: 'REPORTGENERATION:RESULTTABLE:UNLOCK',
    lockMessages: {
      locked: 'QIMA-LABS.RESULT_TABLE_LOCKED',
      currentUserLocked: 'QIMA-LABS.CURRENT_USER_RESULT_TABLE_LOCKED',
      unlock: 'QIMA-LABS.UNLOCK',
      unlocked: 'QIMA-LABS.UNLOCKED',
    },
  };

  public testIdInModal: string = '';

  /**
   * @description
   * Get report IDs for submit for approval action
   * @returns {string[]} Array of report IDs
   */
  public get reportIds(): string[] {
    return this.reportAllocationList.map((report): string => report.id);
  }

  /**
   * Check if current report is locked (resultStatusCode >= RESULT_STATUS_CODE.approved)
   * @returns {boolean} True if report is locked and cannot be edited
   * @public
   */
  public get isCurrentReportLocked(): boolean {
    return this._orderDetailService.isReportLocked(this.currentReportAllocation?.resultStatusCode);
  }

  private readonly _destroy$: Subject<void> = new Subject<void>();
  private readonly _routeParams: IRouteParams = {
    orderId: '',
    testId: '',
    department: '',
    orderTestId: '',
  };

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    qimaIcon: QimaIconService,
    qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaTooltip: QimaTooltipService,
    public readonly qimaColor: QimaColorService,
    public readonly appOrderService: AppOrderService,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _testResultService: TestResultService,
    private readonly _uploadService: UploadService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _snackbarService: AppSnackbarService,
    private readonly _dialog: DialogService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _router: Router,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _appAuthenticationService: AppAuthenticationService,
    private readonly _translateService: TranslateService
  ) {
    super(qimaButton, qimaIcon);
  }

  public get lockTooltipText(): string {
    if (!this.currentLockInfo) {
      return '';
    }

    if (this.isCurrentUserLocked) {
      return this._translateService.instant('QIMA-LABS.CURRENT_USER_LOCKED');
    }

    return this._translateService.instant('QIMA-LABS.LOCKED', { user: this.currentLockInfo.userName });
  }

  public ngOnInit(): void {
    this._initData();
    this._subscribeToRouteParams();
    this._subscribeMenuData();
    // Add keyboard event listener for Escape key to exit fullscreen mode
    this._window.addEventListener('keydown', this._handleKeydown.bind(this));
  }

  public ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();

    // Clean up keyboard event listener
    this._window.removeEventListener('keydown', this._handleKeydown.bind(this));
  }

  public fullScreen(): void {
    const fullscreenDiv = this.resultTablesRef?.nativeElement;

    if (fullscreenDiv?.requestFullscreen) {
      fullscreenDiv.requestFullscreen();
    } else if (fullscreenDiv?.mozRequestFullScreen) {
      fullscreenDiv.mozRequestFullScreen();
    } else if (fullscreenDiv?.webkitRequestFullscreen) {
      fullscreenDiv.webkitRequestFullscreen();
    } else if (fullscreenDiv?.msRequestFullscreen) {
      fullscreenDiv.msRequestFullscreen();
    }
  }

  public exitFullScreen(): void {
    if (document.exitFullscreen) {
      void document.exitFullscreen();
    }
  }

  public onTabClick(tab: ITabsData): void {
    this.reportTabs.forEach((t): boolean => (t.isSelected = false));
    tab.isSelected = true;
    this.activeTabIndex = this.reportTabs.findIndex((t): boolean => t.key === tab.key);
    this.currentReportAllocation = this.reportAllocationList[this.activeTabIndex];
    this._changeDetectorRef.detectChanges();
  }

  // File upload methods
  public uploadFiles$(sourceId: string, file: IQimaFile[], fileType: EDocType): Observable<IFileResponse[]> {
    return this._uploadService.uploadFileBase$(sourceId, fileType, file);
  }

  // File methods
  public onDownloadClick(attachment: IAttachmentFile): void {
    // Simulate download by opening in new tab
    if (attachment.fileUrl?.originalUrl) {
      this._window.open(attachment.fileUrl.originalUrl, '_blank');
    }
  }

  public onFileClick(attachment: IAttachmentFile): void {
    // Simulate file click by opening in new tab
    if (attachment.fileUrl?.originalUrl) {
      this._window.open(attachment.fileUrl.originalUrl, '_blank');
    }
  }

  // Note: this method will be called by test-page-header component
  public onSubmit(): void {
    this._loadingStatus(true);

    const reportIds = this.reportAllocationList.map((report): string => report.id);
    // Prepare the action request data
    const actionRequest: IActionRequest = {
      regenerate: false,
      reportIds,
    };

    // Call the submit for approval action
    this._testResultService
      .reportGenerationTestReportAction$(ETestPageAction.SUBMIT_FOR_APPROVAL, this.orderTestId, actionRequest)
      .pipe(
        untilDestroyed(this),
        finalize((): void => {
          this._loadingStatus(false);
        })
      )
      .subscribe({
        next: (response): void => {
          const responseData = response.data as IReportGenerationActionResponse;

          if (responseData.code === 5001 || responseData.code === 3355) {
            this._snackbarService.showSnackbar(responseData.message as string, EQimaSnackbarType.WARNING, 3000);
          } else if (responseData.code === 0) {
            this._navigateToPreviewPage(reportIds);
          }
        },
      });
  }

  public generateResultTable(): void {
    this._loadingStatus(true);

    this._orderDetailService
      .getTestGeneralInfo$(this.testId)
      .pipe(
        switchMap((res: IGeneralInfoDetail): Observable<ITestLinkedResultTable> => {
          if (res.workflowStatus !== '3333') {
            this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.NO_RESULT_TABLE', EQimaSnackbarType.WARNING);
            this._loadingStatus(false);

            return EMPTY;
          }

          return this._orderDetailService.getTestResultTables$(this.testId);
        }),
        finalize((): void => {
          this._loadingStatus(false);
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
            },
          });

          this.afterDialogClose(dialogRef);

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public afterDialogClose(dialogRef: DialogRef<boolean>): void {
    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((isConfirmed: QimaOptionalType<boolean>): void => {
        if (isConfirmed) {
          this._refreshComponent();
        }
      });
  }

  public uploadResultTable(): void {
    const { pathname, search } = this._window.location;
    const decodedSearch = decodeURIComponent(search);
    const newUrl = `${pathname.replace(ERouters.TEST_PAGE, ERouters.UPLOAD_RESULT_TABLE_FILE)}${decodedSearch}`;

    void this._router.navigateByUrl(newUrl);
  }

  public openResultGeneralInfoDialog(): void {
    this._loadingStatus(true);
    const dialogRef = this._dialog.open(ResultGeneralInfoComponent, {
      data: {
        testResultData: this.testResultData,
        department: this.department,
        orderId: this.orderId,
        orderTestId: this.orderTestId,
        testId: this.testId,
      },
      stopCloseWhenClickBackdrop: true,
      positionStrategy: EPositionStrategy.BOTTOM,
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result: unknown): void => {
        this._loadingStatus(false);

        if (result as boolean) {
          this._refreshComponent();
        }
      });
  }

  public openReportAllocationDialog(): void {
    this._loadingStatus(true);
    this._changeDetectorRef.markForCheck();
    const dialogRef = this._dialog.open(ReportAllocationComponent, {
      data: {
        orderId: this.orderId,
        orderTestId: this.orderTestId,
        testId: this.testId,
        department: this.department,
        reportAllocationList: this.reportAllocationList,
        currentReportAllocation: this.currentReportAllocation,
        resultObjectType: this.testResultData?.reportTemplate.resultTableObjectType,
        activeTabIndex: this.activeTabIndex,
      },
      stopCloseWhenClickBackdrop: true,
      positionStrategy: EPositionStrategy.BOTTOM,
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result: unknown): void => {
        this._loadingStatus(false);

        if (result as boolean) {
          this._refreshComponent();
        }
      });
  }

  public openResultTableFormDialog(): void {
    if (this.resultTableLockComponent) {
      this.resultTableLockComponent.lockObject();
    }

    this._loadingStatus(true);
    const dialogRef = this._dialog.open(TestResultFormComponent, {
      data: {
        orderId: this.orderId,
        orderTestId: this.orderTestId,
        testId: this.testId,
        department: this.department,
        testResultData: this.testResultData,
        testResultService: this._testResultService,
      },
      stopCloseWhenClickBackdrop: true,
      positionStrategy: EPositionStrategy.BOTTOM,
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result: unknown): void => {
        this._loadingStatus(false);

        if (this.resultTableLockComponent) {
          this.resultTableLockComponent.releaseLock();
        }

        const payload = result as ITestResultResponse | null | undefined;

        if (payload && typeof payload === 'object') {
          this.testResultData = null;
          this._changeDetectorRef.markForCheck();
          this._refreshComponent();
          // Use micro-task to ensure proper change detection cycle
          void Promise.resolve().then((): void => {
            this._changeDetectorRef.detectChanges();
          });
        }
      });
  }

  public afterSave(): void {
    location.reload();
  }

  public onLockInfoChange($event: ILockInfo | undefined): void {
    this.currentLockInfo = $event;
    this.isResultTableLocked = !!$event;
    this.isCurrentUserLocked = $event ? $event.userId === this._appAuthenticationService.getCurrentUser().userId : false;
    this._changeDetectorRef.markForCheck();
  }

  private _subscribeToRouteParams(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .subscribeToRouteParams$(this._activeRouter, this._routeParams, (params: IRouteParams): void => {
        this.orderId = params.orderId;
        this.testId = params.testId;
        this.department = params.department;
        this.orderTestId = params.orderTestId;
        this.isFromPreviewPage = params.isFromPreviewPage;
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

  private _resetActionButtons(testResultStatus?: ETestResultStatus | undefined, hasPreviewResultTable: boolean = false, testResultType?: ETestResultType): void {
    if (testResultStatus) {
      this.actionButtons = [];

      if (testResultType !== ETestResultType.GENERATE) {
        if (testResultStatus === ETestResultStatus.REQUIRES_RESUBMISSION) {
          this.actionButtons = [this._getActionButton('rejected')];
        } else if (testResultStatus === ETestResultStatus.RESULT_SUBMITTED) {
          this.actionButtons = [this._getActionButton('approved')];
        } else if (testResultStatus === ETestResultStatus.UNDER_TECHNICAL_REVIEW) {
          this.actionButtons = [this._getActionButton('reject'), this._getActionButton('approve')];
        }
      }

      this.actionButtons = [
        ...this.actionButtons,
        this._getActionButton('reGenerateResultTable'),
        this._getActionButton('uploadResultTable'),
        this._getActionButton('noResultTableNeeded'),
        this._getActionButton('viewBreakdown'),
      ];

      if (testResultStatus === ETestResultStatus.AWAITING_RESULT && !hasPreviewResultTable) {
        this.actionButtons = [...this.actionButtons, this._getActionButton('submitForApproval')];
      }

      if (hasPreviewResultTable) {
        this.actionButtons = [...this.actionButtons, this._getActionButton('previewResultTable')];
      }
    }
  }

  private _initData(isKeepTabIndex: boolean = false): void {
    if (!this.orderTestId || !this.orderId) {
      return;
    }

    this._loadingStatus(true);
    // Initialize header configuration
    this._initHeaderConfig();

    const categoryDataConfig$ = this.appOrderService.batchGetCategoryDataConfigByKey$('TEST_METHOD,ANALYTICAL_METHOD,SIMULANT,TEMPERATURE,DURATION,TEST_RESULT'.split(','));
    const testResultData$ = this.orderTestId ? this._testResultService.getTestResults$(this.orderTestId) : of(null);
    const reportAllocationList$ = this.orderId && this.orderTestId ? this._testResultService.getReportAllocationList$(this.orderId, this.orderTestId) : of([]);
    const subContractParameterOptions$ = this.orderTestId ? this._testResultService.getSubContractParameterOptionsList$(this.orderTestId) : of([]);

    forkJoin({
      // eslint-disable-next-line rxjs/finnish
      categoryDataConfig: categoryDataConfig$,
      // eslint-disable-next-line rxjs/finnish
      subContractParameterList: subContractParameterOptions$,
      // eslint-disable-next-line rxjs/finnish
      testResultData: testResultData$,
      // eslint-disable-next-line rxjs/finnish
      reportAllocationList: reportAllocationList$,
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (result): void => {
          // Process category data config (existing logic)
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

          if (result.subContractParameterList?.length) {
            this.subContractParameterOptions = result.subContractParameterList.map((o): IQimaTreeNode => this._getTreeNode(o.id || '', o.parameterName, o.parameterName || ''));
            this._changeDetectorRef.markForCheck();
          }

          if (result.reportAllocationList.length > 0) {
            this.reportAllocationList = result.reportAllocationList;
            // track the edit button disabled status,
            console.info('result.reportAllocationList', result.reportAllocationList);
            this.reportAllocationList.forEach((report): void => {
              report.reportTestPointText = report.reportTestPointList.map((o): string => o.breakdownTestPoint).join(', ');
            });

            if (result.reportAllocationList.length > 0 && !isKeepTabIndex) {
              this.reportTabs = result.reportAllocationList.map(
                (report, index): ITabsData => ({
                  key: report.id,
                  isSelected: index === 0, // First one is true, others are false
                  label: report.reportName,
                  isShowLockedIcon: this._orderDetailService.isReportLocked(report.resultStatusCode),
                })
              );

              this.activeTabIndex = 0;
            }

            this.currentReportAllocation = this.reportAllocationList[this.activeTabIndex];
            // track the edit button disabled status,
            console.info('this.currentReportAllocation', this.currentReportAllocation, this.reportAllocationList);

            if (result?.testResultData?.testResultStatus !== ETestResultStatus.REQUIRES_RESUBMISSION) {
              this.currentReportAllocation?.reportSectionPhotoList.map((o): void => {
                o.photos.map((p): void => {
                  p.rejectReason = undefined;
                });
              });
            }
          } else {
            this.reportAllocationList = [];
            this.reportTabs = [];
            this.activeTabIndex = 0;
            this.currentReportAllocation = undefined;
          }

          const hasPreviewResultTable = result.reportAllocationList?.every(
            (report): boolean => report.fileStatus === EFileStatus.GENERATED || report.fileStatus === EFileStatus.GENERATING || report.fileStatus === EFileStatus.GENERATING_FAILED
          );

          this._resetActionButtons(result.testResultData?.testResultStatus, hasPreviewResultTable, result.testResultData?.testResultType as ETestResultType);
          this.testResultData = result.testResultData;

          if (this.testResultData?.testResultStatus === ETestResultStatus.UNDER_TECHNICAL_REVIEW && !this.isFromPreviewPage) {
            this.isEditMode = false;
            const reportIds = this.reportAllocationList.map((report): string => report.id);

            this._navigateToPreviewPage(reportIds);

            return;
          }

          // Process test result data fields and attachments
          this._processTestResultData();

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

  /**
   * Process test result data by mapping fields and initializing attachments
   */
  private _processTestResultData(): void {
    if (!this.testResultData) {
      return;
    }

    // Map complex data to simple string fields for display
    this.testResultData.subContractParameter = this.testResultData.testReportSubContractTestParameterList.map((o): string => o.orderTestParameterId).join(', ');
    this.testResultData.testMethodIds = this.testResultData.testMethodList
      .map((o): string => o.value?.id || '')
      .filter((o): boolean => !!o)
      .join(',');
    this.testResultData.testAnalyticalMethodIds = this.testResultData.testAnalyticalMethodList
      .map((o): string => o.value?.id || '')
      .filter((o): boolean => !!o)
      .join(',');
    this.testResultData.subcontractReportTestPointIds = this.testResultData.subcontractReportTestPointList.map((o): string => o.breakdownTestPointId).join(', ');
    this.testResultData.subContractParameterTexts = this.testResultData.testReportSubContractTestParameterList.map((o): string => o.parameterName).join(', ');
    this.testResultData.testMethodTexts = this.testResultData.testMethodList
      .map((o): string => o.value?.value || '')
      .filter((o): boolean => !!o)
      .join(',');
    this.testResultData.testAnalyticalMethodTexts = this.testResultData.testAnalyticalMethodList
      .map((o): string => o.value?.key || '')
      .filter((o): boolean => !!o)
      .join(',');
    this.testResultData.subContractTestPointTexts = this.testResultData.subcontractReportTestPointList.map((o): string => o.breakdownTestPoint).join(', ');

    // Initialize attachments
    this.noteAttachments = this.testResultData.noteAttachmentList || [];
    this.remarkAttachments = this.testResultData.remarkAttachmentList || [];
  }

  private _initHeaderConfig(): void {
    if (!this.testResultData) {
      return;
    }

    this.actionButtons = [
      this._getActionButton('reGenerateResultTable'),
      this._getActionButton('uploadResultTable'),
      this._getActionButton('noResultTableNeeded'),
      this._getActionButton('viewBreakdown'),
      this._getActionButton('previewResultTable'),
    ];

    if (this.testResultData.testResultStatus === ETestResultStatus.AWAITING_RESULT) {
      const submitButton = this._getActionButton('submitForApproval');

      // submitButton.isDisabled = this.testResultData.testResultStatus === ETestResultStatus.RESULT_SUBMITTED;
      this.actionButtons.push(submitButton);
    }
  }

  private _handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isFullScreen) {
      this.exitFullScreen();
    }
  }

  private _refreshComponent(isKeepTabIndex: boolean = false): void {
    this._subscribeService.setData({ refreshMenu: true });

    this._initData(isKeepTabIndex);

    // Reload test-page-header component
    if (this.testPageHeaderComponent) {
      this.testPageHeaderComponent.refresh();
    }
  }

  private _navigateToPreviewPage(reportIds: string[]): void {
    const { pathname } = this._window.location;
    const newUrl = `${pathname.replace(ERouters.TEST_PAGE, ERouters.TEST_RESULT_APPROVAL_PREVIEW)}`;
    const { search } = this._window.location;
    const existingParams = new URLSearchParams(search);
    const existingQueryParams: { [key: string]: string } = {};

    existingParams.forEach((value, key): void => {
      existingQueryParams[key] = value;
    });

    if (reportIds.length > 0) {
      void this._router.navigate([newUrl], {
        queryParams: {
          id: this.orderTestId, // add id parameter to let menu find the corresponding test item
          orderTestId: this.orderTestId,
          reportIds: reportIds.join(','),
          testCategory: this.department,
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

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }
}
