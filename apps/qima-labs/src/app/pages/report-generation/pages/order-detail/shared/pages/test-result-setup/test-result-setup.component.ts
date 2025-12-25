import { IRouteParams, OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { ITestDepartmentStatus, TestDepartmentStatusService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-department-status.service';
import { TestPageHeaderComponent } from '@qima-labs/app/pages/report-generation/shared/components/test-page-header/test-page-header.component';
import { ITestPageHeaderButton } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { ETestAssignmentStatusCode } from '@qima-labs/app/shared/models/enums/test-assignment-status.enum';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { UserService } from '@qima-labs/app/shared/services/user-services/user.service';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { PageHeaderModule } from '@qsp-ui-library/components/page-header/page-header.module';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonModule, QimaIconModule } from '@qima/ngx-qima';
import { take } from 'rxjs/operators';

@UntilDestroy()
@Component({
  selector: 'app-test-result-setup',
  standalone: true,
  providers: [OrderDetailService, UploadService, TestDepartmentStatusService],
  imports: [CommonModule, TranslateModule, QimaButtonModule, QimaIconModule, EmptyContentModule, LoadingDirective, PageHeaderModule, TestPageHeaderComponent],
  templateUrl: './test-result-setup.component.html',
  styleUrl: './test-result-setup.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResultSetupComponent implements OnInit {
  public isLoading = false;
  public testId: string = '';
  public orderId: string = '';
  public orderTestId: string = '';
  public department: string = '';
  public testDepartmentStatusData: ITestDepartmentStatus | undefined = undefined;
  public url: string = '';
  public hasEditPermission: boolean = false;
  public readonly noPermissionImage = LOCAL_IMAGES.noPermission;

  private readonly _routeParams: IRouteParams = {
    orderId: '',
    testId: '',
    department: '',
    orderTestId: '',
  };

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService,
    private readonly _service: OrderDetailService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _testDepartmentStatusService: TestDepartmentStatusService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _userService: UserService
  ) {}

  public ngOnInit(): void {
    this._checkPermission();
    this._subscribeToRouteParams();
  }

  /**
   * @description
   * Get action buttons for test page header
   * @returns {ITestPageHeaderButton[]} Action buttons array
   */
  public get actionButtons(): ITestPageHeaderButton[] {
    return [
      {
        id: 'generateResultTable',
        iconName: this.qimaIcon.iconName.TESTS_CHECKLIST,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.GENERATE_RESULT_TABLE',
        buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
        isDisabled: this.testDepartmentStatusData?.testAssignmentStatus !== ETestAssignmentStatusCode.SUBMITTED,
        isNoExtraAction: true,
      },
      {
        id: 'uploadResultTable',
        iconName: this.qimaIcon.iconName.UPLOAD,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.UPLOAD_RESULT_TABLE_FILE',
        buttonSize: this.qimaButton.buttonSize.SMALL,
        buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
        isDisabled: this.testDepartmentStatusData?.testAssignmentStatus !== ETestAssignmentStatusCode.SUBMITTED,
        isNoExtraAction: true,
      },
      {
        id: 'noResultTableNeeded',
        iconName: this.qimaIcon.iconName.TEXT,
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.NO_RESULT_TABLE_NEEDED',
        buttonSize: this.qimaButton.buttonSize.SMALL,
        buttonStyle: this.qimaButton.buttonStyle.TERTIARY,
        isDisabled: this.testDepartmentStatusData?.testAssignmentStatus !== ETestAssignmentStatusCode.SUBMITTED,
        isNoExtraAction: true,
      },
    ];
  }

  /**
   * @description
   * Check if test assignment status is not ready for actions
   * @returns {boolean} True if status is not '20'
   */
  public get isStatusNotReady(): boolean {
    return this.testDepartmentStatusData?.testAssignmentStatus !== ETestAssignmentStatusCode.SUBMITTED;
  }

  /**
   * @description
   * Get empty content message based on test assignment status
   * @returns {string} Empty content message
   */
  public get emptyContentMessage(): string {
    return this.isStatusNotReady ? '' : 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.EMPTY_TIP';
  }

  /**
   * @description
   * Open URL in new window
   * @returns {void}
   */
  public openUrl(): void {
    this._window.open(`${this.url}`, '_blank');
  }

  /**
   * @description
   * Handle click event to open URL
   * @param {Event} event - Click event
   * @returns {void}
   */
  public onUrlClick(event: Event): void {
    event.preventDefault();
    this.openUrl();
  }

  /**
   * @description
   * Set URL based on test assignment status
   * @returns {void}
   * @private
   */
  private _setUrl(): void {
    if (this.testDepartmentStatusData?.testAssignmentStatus !== ETestAssignmentStatusCode.SUBMITTED) {
      this.url = `${this._window.location.origin}/${ERouters.REPORT_PREPARATION}/${ERouters.CONFIRM_PARAMETERS}/${this.testDepartmentStatusData?.testAssignmentId}/${this.orderId}`;
    }
  }

  /**
   * @description
   * Subscribe to route parameters
   * @returns {void}
   * @private
   */
  private _subscribeToRouteParams(): void {
    this._loadingStatus(true);
    this._service
      .subscribeToRouteParams$(this._activeRouter, this._routeParams, (params: IRouteParams): void => {
        this.orderId = params.orderId;
        this.testId = params.testId;
        this.department = params.department;
        this.orderTestId = params.orderTestId;
        this._loadingStatus(false);
      })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (): void => {
          this._getTestDepartmentStatus();
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * @description
   * Get test department status
   * @returns {void}
   * @private
   */
  private _getTestDepartmentStatus(): void {
    this._loadingStatus(true);
    this._testDepartmentStatusService
      .getTestDepartmentStatus$(this.orderTestId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this.testDepartmentStatusData = response;
          this._setUrl();
          this._loadingStatus(false);
        },
        error: (): void => {
          this.url = '';
          this._loadingStatus(false);
        },
      });
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }

  /**
   * @description
   * Check if user has edit permission for result table
   * @returns {void}
   * @private
   */
  private _checkPermission(): void {
    this._userService
      .getUserPermissionsArray$()
      .pipe(take(1), untilDestroyed(this))
      .subscribe((permissions: string[]): void => {
        this.hasEditPermission = permissions.includes('REPORTGENERATION:RESULTTABLE:EDIT');
        this._changeDetectorRef.markForCheck();
      });
  }
}
