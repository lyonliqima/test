import {
  ITestApprovalData,
  ITestApprovalModal,
  ITestGroupData,
  ITestResultFormData,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/last-approval-modal/last-approval-modal.interface';
import { OVERALL_RESULT_MAP } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-reject/test-reject.constant';
import { ISpecificFormControl } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { ISelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { SpecificFormControlComponent } from '@qima-labs/app/shared/components/specific-form-control/specific-form-control.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserService } from '@qima-labs/app/shared/services/user-services/user.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaIconName, QimaButtonModule, QimaIconModule } from '@qima/ngx-qima';
import { Observable } from 'rxjs';

/**
 * @description Internal interface for processed modal data used by template
 */
interface IProcessedModalData {
  allowUpdateResult: boolean;
  overallResult: keyof typeof OVERALL_RESULT_MAP;
  testGroups: ITestGroupData[];
  title: string;
}

@UntilDestroy()
@Component({
  selector: 'app-last-approval-modal',
  standalone: true,
  imports: [CommonModule, TranslateModule, QimaIconModule, QimaButtonModule, SpecificFormControlComponent, DialogCommonModule],
  templateUrl: './last-approval-modal.component.html',
  styleUrl: './last-approval-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LastApprovalModalComponent implements OnInit {
  /**
   * @description Modal data containing title, status and test groups
   * @type {ITestApprovalModal}
   * @default undefined
   */
  public data!: ITestApprovalModal;

  /**
   * @description Processed data for template use
   * @type {IProcessedModalData}
   * @default undefined
   */
  public processedData!: IProcessedModalData;

  public overallResultMap = OVERALL_RESULT_MAP;

  public readonly iconName = EQimaIconName;

  public successIcon = LOCAL_IMAGES.successFull;
  public errorIcon = LOCAL_IMAGES.errorFull;

  public isChangeState: boolean = false;

  public testResultObject: ISpecificFormControl = {
    label: '',
    value: '',
    key: 'testResult',
    keyInForm: 'newOverallRating',
    type: 'select',
    matchField: 'name',
    returnField: 'name',
  };

  public testResultFormGroup: FormGroup<{
    allowUpdateResult: FormControl<boolean | null>;
    newOverallRating: FormControl<string | null>;
  }> = new FormGroup({
    allowUpdateResult: new FormControl<boolean>(false),
    newOverallRating: new FormControl<string>('', [Validators.required]),
  });

  /**
   * @description Loading state for submit button
   * @type {boolean}
   * @default false
   */
  public isLoading: boolean = false;

  /**
   * @description Modal title
   * @type {string}
   * @default ''
   */
  public modalTitle: string = '';

  /**
   * @description Confirm button label
   * @type {string}
   * @default ''
   */
  public confirmButtonLabel: string = '';

  /**
   * @description Modal width
   * @type {string}
   * @default ''
   */
  public modalWidth: string = '';

  public isShowReviseButton: boolean = false;

  /**
   * @description Check if user has REPORTGENERATION:ADMIN permission
   * @type {boolean}
   * @default false
   * @private
   */
  private _hasAdminPermission: boolean = false;

  /**
   * @description Track if user has changed the test result selection
   * @type {boolean}
   * @default false
   * @private
   */
  private _hasUserChangedResult: boolean = false;

  /**
   * @description Submit callback function
   * @type {(data?: ITestResultFormData) => Observable<boolean>}
   * @default undefined
   */
  private _submitCallback?: (data?: ITestResultFormData) => Observable<boolean>;

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService,
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA)
    private readonly _dialogData: IAbstractTableDialog & {
      submitCallback?: (data?: ITestResultFormData) => Observable<boolean>;
    },
    private readonly _cdr: ChangeDetectorRef,
    private readonly _user: UserService
  ) {}

  public ngOnInit(): void {
    this._initializeModalData();
    this._initializeTestResultObject();
    this._processTestData();
    this._initializePermissions();
    this._initializeFormControls();
  }

  /**
   * @description Close the modal dialog
   * @returns {void}
   */
  public close(): void {
    this._dialogRef.close(false);
  }

  /**
   * @description Confirm and submit the modal
   * @returns {void}
   */
  public confirm(): void {
    // Get form data to pass to callback
    // Only pass allowUpdateResult as true if user has actually changed the result
    // Backend requires: if allowUpdateResult is true, newOverallRating must not be empty
    const hasChangedResult = Boolean(this._hasUserChangedResult && this.testResultFormGroup.value.newOverallRating);
    const formData: ITestResultFormData = {
      allowUpdateResult: hasChangedResult,
      newOverallRating: hasChangedResult ? this.testResultFormGroup.value.newOverallRating || '' : '',
    };

    // Pass testResultFormGroup data to parent component via beforeClosed
    this._dialogRef.confirmBeforeClose(formData);

    if (this._submitCallback) {
      this._submitCallback(formData)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (isSuccess): void => {
            if (isSuccess) {
              this._dialogRef.close(true);
            }
          },
        });
    } else {
      this._dialogRef.close(true);
    }
  }

  /**
   * @description Get the CSS class for status badge based on rating
   * @param {string} rating - The test rating
   * @returns {string} CSS class name
   */
  public getStatusClass(rating: string): string {
    const passRatings = ['Pass', 'Pass with information', 'Conditional pass'];
    const failRatings = ['Fail', 'Fail with information', 'Fail-accepted'];

    if (passRatings.includes(rating)) {
      return 'status-pass';
    }

    if (failRatings.includes(rating)) {
      return 'status-fail';
    }

    return 'status-default';
  }

  /**
   * @description Get overall status CSS class
   * @returns {string} CSS class name
   */
  public get overallStatusClass(): string {
    if (this.data?.hasConflictResult) {
      return 'overall-conflict';
    }

    if (!this.processedData?.overallResult) {
      return 'overall-fail';
    }

    return `overall-${OVERALL_RESULT_MAP[this.processedData.overallResult]}`;
  }

  /**
   * @description Determine if submit button should be disabled
   * @returns {boolean} True if button should be disabled
   */
  public get isSubmitDisabled(): boolean {
    // If there is a conflict result, only enable button when form validation passes
    if (this.data?.hasConflictResult) {
      return this.testResultFormGroup.invalid;
    }

    // If no conflict result but user changed state, need form validation to pass
    if (this.isChangeState) {
      return this.testResultFormGroup.invalid;
    }

    // If no conflict result and no state change, button is always enabled
    return false;
  }

  /**
   * @description Get allowUpdateResult value based on user permission
   * @returns {boolean} allowUpdateResult value
   */
  public get allowUpdateResult(): boolean {
    // If user has REPORTGENERATION:ADMIN permission, always return true
    if (this._hasAdminPermission) {
      return true;
    }

    // Otherwise, return the value from data
    return this.data?.allowUpdateResult ?? false;
  }

  public changeState(): void {
    this.isChangeState = !this.isChangeState;
  }

  public onTestResultSelectionChange(_$event: { key: string; selectedItem: ISelectItem | null }): void {
    this._hasUserChangedResult = true;
  }

  /**
   * @description Initialize modal data from dialog data
   * @returns {void}
   * @private
   */
  private _initializeModalData(): void {
    if (!this._dialogData) {
      return;
    }

    this.data = this._dialogData.originData as unknown as ITestApprovalModal;
    this.modalTitle = this._dialogData.title || this.data?.overallResult || '';
    this.confirmButtonLabel = this._dialogData.confirmButtonLabel || 'COMMON.APPROVE';
    this.modalWidth = this._dialogData.width || '';
    this._submitCallback = this._dialogData.submitCallback;

    // Subscribe to loading state if provided
    if (this._dialogData.isLoading$) {
      this._dialogData.isLoading$.pipe(untilDestroyed(this)).subscribe((isLoading): void => {
        this.isLoading = isLoading;
        this._cdr.markForCheck();
      });
    }
  }

  /**
   * @description Initialize test result object value from data
   * @returns {void}
   * @private
   */
  private _initializeTestResultObject(): void {
    if (this.data?.overallResult) {
      this.testResultObject.value = this.data.overallResult;
    }
  }

  /**
   * @description Process and convert test data for template use
   * @returns {void}
   * @private
   */
  private _processTestData(): void {
    if (!this.data) {
      return;
    }

    // Convert ITestApprovalModal to template-compatible format
    this.processedData = this._convertToProcessedData(this.data);
    // Preprocess data to avoid function calls in template
    this.processedData.testGroups.forEach((group): void => {
      group.tests.forEach((test): void => {
        test.ratingClass = this.getStatusClass(test.rating);
      });
    });
  }

  /**
   * @description Initialize user permissions and related flags
   * @returns {void}
   * @private
   */
  private _initializePermissions(): void {
    this._hasAdminPermission = this._getUserPermission(['REPORTGENERATION:ADMIN']);
    const hasDepartmentApproverPermission = this._getUserPermission(['REPORTGENERATION:DEPARTMENT:APPROVER']);

    // If user has ADMIN permission, isShowReviseButton is always true
    if (this._hasAdminPermission) {
      this.isShowReviseButton = true;

      return;
    }

    // If data.allowUpdateResult is true and user has DEPARTMENT:APPROVER permission, isShowReviseButton is true
    this.isShowReviseButton = !!(this.data?.allowUpdateResult && hasDepartmentApproverPermission);
  }

  /**
   * @description Initialize form controls with default values
   * @returns {void}
   * @private
   */
  private _initializeFormControls(): void {
    this.testResultFormGroup.patchValue({
      allowUpdateResult: this.allowUpdateResult,
      newOverallRating: this.data?.overallResult || '',
    });
  }

  /**
   * @description Convert ITestApprovalModal to template-compatible format
   * @param {ITestApprovalModal} data - Original data
   * @returns {IProcessedModalData} Processed data for template
   * @private
   */
  private _convertToProcessedData(data: ITestApprovalModal): IProcessedModalData {
    const testGroups: ITestGroupData[] = [];
    const departmentMap = new Map<string, ITestApprovalData[]>();

    // Group tests by department - testMap has arrays of test items
    Object.entries(data.testMap).forEach(([_key, testItemArray]): void => {
      testItemArray.forEach((testItem): void => {
        const department = testItem.department || 'Other';

        if (!departmentMap.has(department)) {
          departmentMap.set(department, []);
        }

        const testData: ITestApprovalData = {
          rating: testItem.testResultText || '--',
          test: testItem.testName || testItem.testReportingName || 'Unknown Test',
        };

        departmentMap.get(department)?.push(testData);
      });
    });

    // Convert map to array format
    departmentMap.forEach((tests, department): void => {
      testGroups.push({
        groupName: this._capitalizeFirstLetter(department),
        tests,
      });
    });

    return {
      allowUpdateResult: data.allowUpdateResult,
      overallResult: data.overallResult,
      testGroups,
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.TEST_APPROVAL_TITLE', // Default title since ITestApprovalModal doesn't have title
    };
  }

  /**
   * @description Capitalize the first letter of a string
   * @param {string} str - String to capitalize
   * @returns {string} String with first letter capitalized
   * @private
   */
  private _capitalizeFirstLetter(str: string): string {
    if (!str) {
      return str;
    }

    return str.charAt(0).toUpperCase() + str.toLowerCase().slice(1);
  }

  private _getUserPermission(permissions: string[]): boolean {
    return this._user.hasPermissions(permissions);
  }
}
