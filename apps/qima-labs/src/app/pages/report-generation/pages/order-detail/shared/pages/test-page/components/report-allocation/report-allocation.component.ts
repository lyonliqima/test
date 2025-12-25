import { IReportAllocation, IReportTestPoint, IStyleGroupResponse } from '../../../../interfaces/report-allocation.interface';
import { IAttachmentFile } from '../../../../interfaces/test-result-response.interface';
import { OrderDetailService } from '../../../../services/order-detail.service';
import { TestResultService } from '../../../../services/test-result.service';
import { IStyleGroup } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-page.interface';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { TgTabsComponent } from '@qima-labs/app/shared/components/tg-tabs/tg-tabs.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { EDocType } from '@qsp-ui-library/models/enums/doc-type.enum';
import { EOrientation } from '@qsp-ui-library/models/enums/orientation.enum';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, computed, EventEmitter, Inject, OnDestroy, OnInit, Output, Signal, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  EQimaMimeType,
  EQimaSnackbarType,
  IQimaFile,
  IQimaTreeNode,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputDateModule,
  QimaInputFileSelectModule,
  QimaInputSearchSelectModule,
  QimaInputSelectModule,
  QimaInputSwitchModule,
  QimaInputTextareaModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaTabModule,
  QimaTabsModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash/index';
import { finalize, Subject } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-report-allocation',
  standalone: true,
  providers: [TestResultService, OrderDetailService, UploadService],
  imports: [
    CommonModule,
    TranslateModule,
    QimaButtonIconModule,
    QimaButtonModule,
    QimaIconModule,
    DialogHeaderModule,
    ReactiveFormsModule,
    QimaInputTextModule,
    QimaInputTextareaModule,
    QimaInputSelectModule,
    FormItemModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    QimaTabsModule,
    QimaTabModule,
    QimaInputSearchSelectModule,
    DropdownSelectComponent,
    FormsModule,
    QimaTooltipDirectiveModule,
    QimaInputCheckboxModule,
    QimaInputSwitchModule,
    QimaInputDateModule,
    QimaInputFileSelectModule,
    QimaFileModule,
    TgTabsComponent,
  ],
  templateUrl: './report-allocation.component.html',
  styleUrl: './report-allocation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
// TODO: change the group to formGroup and use  <app-form-item>
export class ReportAllocationComponent implements OnInit, OnDestroy {
  @Output() public readonly allocateReport = new EventEmitter<void>();
  @Output() public readonly closeDialog = new EventEmitter<void>();

  public formGroup: FormGroup = new FormGroup({
    reportAllocationList: new FormArray([]),
  });

  public currentReportAllocationFormGroup: FormGroup | null = null;

  public reportAllocationList: IReportAllocation[] = [];
  public currentReportAllocation: IReportAllocation;
  public isLoading: boolean = false;
  public readonly appForm = { formItemOrientation: EOrientation };
  public reportTabs: ITabsData[] = [];
  public subContractTestPointOptions: IQimaTreeNode[] = [];
  public styleGroupOptions: IQimaTreeNode[] = [];
  public styleGroups: IStyleGroup[] = [];
  public activeTabIndex = 0;
  public optionsMap: { [key: string]: ISimpleSelectItem[] } = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    TEST_RESULT: [],
  };

  public testId: string = '';
  public orderTestId: string = '';
  public orderId: string = '';
  public department: string = '';
  public resultObjectType: string = '';
  public readonly images = LOCAL_IMAGES;

  // Validation states
  public isDataInformationInvalid: boolean = false;
  public isDefectDescriptionInvalid: boolean = false;
  public isDisclaimerReportNumberInvalid: boolean = false;
  public isTransferResultTestNameInvalid: boolean = false;
  public isTransferResultTestReportNumberInvalid: boolean = false;
  public isTransferResultDateInvalid: boolean = false;
  public isCustomDisclaimerTextInvalid: boolean = false;
  public isEditAdditionalRemarkTitle: boolean = false;
  public readonly eQimaCheckboxState = EQimaCheckboxState;

  // File upload properties
  public accept: EQimaMimeType[] = '.doc,.docx'.split(',') as EQimaMimeType[];
  public customDisclaimerAttachments: IAttachmentFile[] = [];
  public additionalRemarkAttachments: IAttachmentFile[] = [];

  // Create signal to track formGroup dirty state
  public readonly formGroupDirty = signal<boolean>(false);

  public readonly hasErrorMessage = signal<boolean>(false);

  public readonly isSubmitButtonDisabled: Signal<boolean> = computed((): boolean => {
    return !this.formGroupDirty() || this.hasErrorMessage();
  });

  /**
   * Check if current report is locked (resultStatusCode >= RESULT_STATUS_CODE.approved)
   * @returns {boolean} True if report is locked and cannot be edited
   * @public
   */
  public get isCurrentReportLocked(): boolean {
    return this._orderDetailService.isReportLocked(this.currentReportAllocation?.resultStatusCode);
  }

  private readonly _destroy$: Subject<void> = new Subject<void>();
  private _originalAdditionalRemarkTitle: string = '';

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA)
    public readonly dialogData: {
      activeTabIndex?: number;
      department?: string;
      orderId?: string;
      orderTestId?: string;
      reportAllocationList?: IReportAllocation[];
      resultObjectType?: string;
      testId?: string;
    },
    public readonly qimaIcon: QimaIconService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaButtonIcon: QimaButtonIconService,
    private readonly _testResultService: TestResultService,
    private readonly _snackbarService: AppSnackbarService,
    private readonly _appOrderService: AppOrderService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _translateService: TranslateService,
    private readonly _orderDetailService: OrderDetailService,
    @Inject(WINDOW) private readonly _window: IMyWindow,
    private readonly _uploadService: UploadService
  ) {
    this.reportAllocationList = cloneDeep(this.dialogData.reportAllocationList || []);
    this.activeTabIndex = this.dialogData.activeTabIndex || 0;
    this.currentReportAllocation = this.reportAllocationList[this.activeTabIndex];
    this.testId = this.dialogData.testId || '';
    this.orderTestId = this.dialogData.orderTestId || '';
    this.orderId = this.dialogData.orderId || '';
    this.department = this.dialogData.department || '';
    this.resultObjectType = this.dialogData.resultObjectType || '';
  }

  public ngOnInit(): void {
    this._initData();
  }

  public ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  public onTabClick(tab: ITabsData): void {
    this.reportTabs.forEach((t): boolean => (t.isSelected = false));
    tab.isSelected = true;
    this.activeTabIndex = this.reportTabs.findIndex((t): boolean => t.key === tab.key);
    this.currentReportAllocation = this.reportAllocationList[this.activeTabIndex];
    // UI not detect the change when the api return disclaimerChecked=null;
    this.currentReportAllocation.disclaimerChecked = this.currentReportAllocation.disclaimerChecked ?? false;

    // Initialize custom disclaimer attachments
    this.customDisclaimerAttachments = this.currentReportAllocation.customDisclaimerAttachments || [];

    // Initialize additional remark attachments
    this.additionalRemarkAttachments = this.currentReportAllocation.additionalRemarkAttachments || [];

    // Reset edit states
    this.isEditAdditionalRemarkTitle = false;

    // Update current form group
    this.currentReportAllocationFormGroup = this.getCurrentReportAllocationFormGroup();
    this._resetValidationStates();
    this._validateReportAllocationData();
    this._changeDetectorRef.markForCheck();
  }

  public dataChange(): void {
    // Mark form group as dirty when any data changes
    this._markFormGroupDirty();
    this._validateReportAllocationData();
    this._changeDetectorRef.markForCheck();
  }

  public onDataInformationChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.dataInformationChecked = $event == (this.eQimaCheckboxState.CHECKED as string);
    this.isDataInformationInvalid =
      this.currentReportAllocation.dataInformationChecked && (!this.currentReportAllocation.dataInformation || this.currentReportAllocation.dataInformation.trim() === '');

    // Update form group to mark as dirty
    this._markFormGroupDirty();
    this._changeDetectorRef.markForCheck();
  }

  public onDefectDescriptionChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.defectDescriptionChecked = $event == (this.eQimaCheckboxState.CHECKED as string);
    this.isDefectDescriptionInvalid =
      this.currentReportAllocation.defectDescriptionChecked && (!this.currentReportAllocation.defectDescription || this.currentReportAllocation.defectDescription.trim() === '');

    // Update form group to mark as dirty
    this._markFormGroupDirty();
    this._changeDetectorRef.markForCheck();
  }

  public onDisclaimerReportNumberChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.disclaimerReportNumberChecked = $event == (this.eQimaCheckboxState.CHECKED as string);
    this.isDisclaimerReportNumberInvalid =
      this.currentReportAllocation.disclaimerReportNumberChecked &&
      (!this.currentReportAllocation.disclaimerReportNumber || this.currentReportAllocation.disclaimerReportNumber.trim() === '');

    // Update form group to mark as dirty
    this._markFormGroupDirty();
    this._changeDetectorRef.markForCheck();
  }

  public onTransferResultTestNameChange(): void {
    this.isTransferResultTestNameInvalid =
      this.currentReportAllocation.transferResult && (!this.currentReportAllocation.transferResultTestName || this.currentReportAllocation.transferResultTestName.trim() === '');

    // Call dataChange to mark form group as dirty and validate
    this.dataChange();
  }

  public onTransferResultTestReportNumberChange(): void {
    this.isTransferResultTestReportNumberInvalid =
      this.currentReportAllocation.transferResult &&
      (!this.currentReportAllocation.transferResultTestReportNumber || this.currentReportAllocation.transferResultTestReportNumber.trim() === '');

    // Call dataChange to mark form group as dirty and validate
    this.dataChange();
  }

  public onTransferResultDateChange(): void {
    this.isTransferResultDateInvalid = this.currentReportAllocation.transferResult && !this.currentReportAllocation.transferResultDate;

    // Call dataChange to mark form group as dirty and validate
    this.dataChange();
  }

  public onEmptyValueDescriptionChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.emptyValueDescriptionChecked = $event == (this.eQimaCheckboxState.CHECKED as string);

    this.dataChange();
  }

  public onCustomDisclaimerChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.customDisclaimerChecked = $event == (this.eQimaCheckboxState.CHECKED as string);
    this.isCustomDisclaimerTextInvalid =
      this.currentReportAllocation.customDisclaimerChecked &&
      (!this.currentReportAllocation.customDisclaimerText || this.currentReportAllocation.customDisclaimerText.trim() === '');

    // Update form group to mark as dirty
    this.dataChange();
  }

  public onCustomDisclaimerAttachmentChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.customDisclaimerAttachmentChecked = $event == (this.eQimaCheckboxState.CHECKED as string);

    this.dataChange();
  }

  public onCustomDisclaimerTextChange(): void {
    // Ensure data is synchronized with reportAllocationList
    if (this.reportAllocationList[this.activeTabIndex]) {
      this.reportAllocationList[this.activeTabIndex].customDisclaimerText = this.currentReportAllocation.customDisclaimerText;
    }

    this.isCustomDisclaimerTextInvalid =
      this.currentReportAllocation.customDisclaimerChecked &&
      (!this.currentReportAllocation.customDisclaimerText || this.currentReportAllocation.customDisclaimerText.trim() === '');

    // Call dataChange to mark form group as dirty and validate
    this.dataChange();
  }

  public onShowOnFinalReportChange($event: unknown): void {
    if ($event === '') {
      return;
    }

    this.currentReportAllocation.failureRemarkShowOnFinalReportChecked = $event == (this.eQimaCheckboxState.CHECKED as string);

    this.dataChange();
  }

  public onEditAdditionalRemarkTitle(): void {
    // Save original value before editing
    this._originalAdditionalRemarkTitle =
      this.currentReportAllocation?.additionalRemarkTitle || this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ADDITIONAL_REMARK');

    if (!this.currentReportAllocation?.additionalRemarkTitle) {
      this.currentReportAllocation.additionalRemarkTitle = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ADDITIONAL_REMARK');
    }

    this.isEditAdditionalRemarkTitle = true;
    this._changeDetectorRef.markForCheck();
  }

  public onEditAdditionalRemarkTitleComplete(isConfirm: boolean = false): void {
    this.isEditAdditionalRemarkTitle = false;

    if (isConfirm) {
      // Update the original value in the list
      if (this.reportAllocationList[this.activeTabIndex]) {
        this.reportAllocationList[this.activeTabIndex].additionalRemarkTitle = this.currentReportAllocation.additionalRemarkTitle;
      }

      this.dataChange();
    } else {
      // Revert to original value if cancelled
      this.currentReportAllocation.additionalRemarkTitle = this._originalAdditionalRemarkTitle;
    }

    this._changeDetectorRef.markForCheck();
  }

  public onAdditionalRemarkAttachmentsSelected(files: IQimaFile[]): void {
    if (files && files.length > 0) {
      const file = files[0];

      // Check file type
      if (!file.name.toLowerCase().endsWith('.doc') && !file.name.toLowerCase().endsWith('.docx')) {
        this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED', EQimaSnackbarType.WARNING);

        return;
      }

      // Upload file to server
      this.isLoading = true;
      const docType = EDocType.REPORT_TEST_RESULT_CUSTOM_DISCLAIMER_WORD;

      this._uploadService
        .uploadFileBase$(this.currentReportAllocation.reportTestId || '', docType, files)
        .pipe(
          untilDestroyed(this),
          finalize((): void => {
            this.isLoading = false;
            this._changeDetectorRef.markForCheck();
          })
        )
        .subscribe({
          next: (res: IFileResponse[]): void => {
            this.isLoading = false;

            if (res && res.length > 0) {
              const [uploadedFile] = res;

              uploadedFile.s3Url = files[0].url;

              const attachment: IAttachmentFile = {
                fileId: uploadedFile.id || `file_${Date.now()}`,
                fileName: uploadedFile.fileName || files[0].name,
                fileType: 'REPORT_ADDITIONAL_REMARK',
                fileUrl: null,
                id: uploadedFile.id || `file_${Date.now()}`,
                sourceId: this.currentReportAllocation.reportTestId || '',
                sourceType: 'REPORT',
              };

              // Replace existing file (only one file allowed)
              this.additionalRemarkAttachments = [attachment];
              this.currentReportAllocation.additionalRemarkAttachments = [attachment];

              this.dataChange();
            }
          },
          error: (): void => {
            this.isLoading = false;
            this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.FILE_UPLOAD_ERROR', EQimaSnackbarType.ERROR, 3000);
          },
        });
    }
  }

  public onCustomDisclaimerAttachmentsSelected(files: IQimaFile[]): void {
    if (files && files.length > 0) {
      const file = files[0];

      // Check file type
      if (!file.name.toLowerCase().endsWith('.doc') && !file.name.toLowerCase().endsWith('.docx')) {
        this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED', EQimaSnackbarType.WARNING);

        return;
      }

      // Upload file to server
      this.isLoading = true;
      const docType = EDocType.REPORT_TEST_RESULT_CUSTOM_DISCLAIMER_WORD;

      this._uploadService
        .uploadFileBase$(this.currentReportAllocation.reportTestId || '', docType, files)
        .pipe(
          untilDestroyed(this),
          finalize((): void => {
            this.isLoading = false;
            this._changeDetectorRef.markForCheck();
          })
        )
        .subscribe({
          next: (res: IFileResponse[]): void => {
            this.isLoading = false;

            if (res && res.length > 0) {
              const [uploadedFile] = res;

              uploadedFile.s3Url = files[0].url;

              const attachment: IAttachmentFile = {
                fileId: uploadedFile.id || `file_${Date.now()}`,
                fileName: uploadedFile.fileName || files[0].name,
                fileType: 'REPORT_CUSTOM_DISCLAIMER',
                fileUrl: null,
                id: uploadedFile.id || `file_${Date.now()}`,
                sourceId: this.currentReportAllocation.reportTestId || '',
                sourceType: 'REPORT',
              };

              // Replace existing file (only one file allowed)
              this.customDisclaimerAttachments = [attachment];
              this.currentReportAllocation.customDisclaimerAttachments = [attachment];

              this.dataChange();
            }
          },
          error: (error: unknown): void => {
            this.isLoading = false;
            console.error('File upload failed:', error);
            this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.FILE_UPLOAD_ERROR', EQimaSnackbarType.ERROR, 3000);
          },
        });
    }
  }

  public onDownloadClick(attachment: IAttachmentFile): void {
    if (attachment.fileUrl?.originalUrl) {
      this._window.open(attachment.fileUrl.originalUrl, '_blank');
    }
  }

  public onRemoveClick(type: string, _attachment: IAttachmentFile, index: number): void {
    if (type === 'customDisclaimerAttachments') {
      this.customDisclaimerAttachments.splice(index, 1);
      this.currentReportAllocation.customDisclaimerAttachments = this.customDisclaimerAttachments;
      this.dataChange();
    } else if (type === 'additionalRemarkAttachments') {
      this.additionalRemarkAttachments.splice(index, 1);
      this.currentReportAllocation.additionalRemarkAttachments = this.additionalRemarkAttachments;
      this.dataChange();
    }
  }

  // Validation getter methods for template
  public getCurrentDataInformationControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.dataInformationChecked && (!this.currentReportAllocation.dataInformation || this.currentReportAllocation.dataInformation.trim() === '')
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCurrentDefectDescriptionControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.defectDescriptionChecked &&
      (!this.currentReportAllocation.defectDescription || this.currentReportAllocation.defectDescription.trim() === '')
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCurrentDisclaimerReportNumberControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.disclaimerReportNumberChecked &&
      (!this.currentReportAllocation.disclaimerReportNumber || this.currentReportAllocation.disclaimerReportNumber.trim() === '')
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCurrentCustomDisclaimerTextControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.customDisclaimerChecked &&
      (!this.currentReportAllocation.customDisclaimerText || this.currentReportAllocation.customDisclaimerText.trim() === '')
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCustomDisclaimerAttachmentControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.customDisclaimerAttachmentChecked && this.currentReportAllocation.customDisclaimerAttachments.length == 0
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCurrentTransferResultTestNameControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.transferResult &&
      (!this.currentReportAllocation.transferResultTestName || this.currentReportAllocation.transferResultTestName.trim() === '')
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCurrentTransferResultTestReportNumberControl(): {
    dirty: boolean;
    invalid: boolean;
    touched: boolean;
  } | null {
    return this.currentReportAllocation.transferResult &&
      (!this.currentReportAllocation.transferResultTestReportNumber || this.currentReportAllocation.transferResultTestReportNumber.trim() === '')
      ? { dirty: true, invalid: true, touched: true }
      : null;
  }

  public getCurrentTransferResultDateControl(): { dirty: boolean; invalid: boolean; touched: boolean } | null {
    return this.currentReportAllocation.transferResult && !this.currentReportAllocation.transferResultDate
      ? {
          dirty: true,
          invalid: true,
          touched: true,
        }
      : null;
  }

  /**
   * Get the current report allocation form group
   * @returns {FormGroup | null} The current form group or null if not found
   * @private
   */
  public getCurrentReportAllocationFormGroup(): FormGroup | null {
    if (this.reportTabs.length === 0 || this.activeTabIndex >= this.reportTabs.length) {
      return null;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    return reportAllocationArray.at(this.activeTabIndex) as FormGroup;
  }

  public close(isReload: boolean = false): void {
    this.closeDialog.emit();
    this._dialogRef.close(isReload);
  }

  public submit(): void {
    this.isLoading = true;

    this.reportAllocationList.forEach((report): void => {
      report.testResultText = this.optionsMap['TEST_RESULT'].find((o): boolean => o.id === report.testResultId)?.name || '';

      // Custom disclaimer attachments are already set in the report object

      if (report.reportTestPoints) {
        report.reportTestPointList = report.reportTestPoints
          .split(',')
          .map((testPointId): IReportTestPoint | null => {
            const foundTestPoint = this.subContractTestPointOptions.find((option): boolean => option.id === testPointId);

            if (foundTestPoint) {
              return {
                id: '',
                reportTestId: '',
                breakdownId: foundTestPoint.id,
                breakdownTestPointId: foundTestPoint.id,
                breakdownTestPoint: foundTestPoint.name || '',
              } as IReportTestPoint;
            }

            return null;
          })
          .filter((item): item is NonNullable<typeof item> => item !== null);
      } else {
        report.reportTestPointList = [];
        report.reportTestPointText = '';
      }

      if (!report.customDisclaimerAttachmentChecked) {
        report.customDisclaimerAttachments = [];
      }

      if (report.reportTestStyleGroup) {
        report.reportTestStyleGroupList = report.reportTestStyleGroup
          .split(',')
          .map((groupId): IStyleGroupResponse | null => {
            const styleGroup = this.styleGroups.find((group): boolean => group.id === groupId);

            if (styleGroup) {
              return {
                styleGroupId: styleGroup.id,
              } as unknown as IStyleGroupResponse;
            }

            return null;
          })
          .filter((item): item is NonNullable<typeof item> => item !== null);
      } else {
        report.reportTestStyleGroupList = [];
      }

      if (report.transferResult) {
        // for  the save datetime  field ,should use null replace ''  ,from backend@10/28/2025
        report.transferResultDate = report.transferResultDate ? dayjs(report.transferResultDate as string).format('DD-MMM-YYYY') : null;
      }
    });

    const validationErrors = this._validateReportAllocationData();

    if (validationErrors.length > 0) {
      this.isLoading = false;
      this._snackbarService.showSnackbar(validationErrors.join(', '), EQimaSnackbarType.ERROR, 3000);
      this._changeDetectorRef.markForCheck();

      return;
    }

    this._testResultService
      .saveReportAllocationList$(this.orderId, this.orderTestId, this.reportAllocationList)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (_response): void => {
          this.isLoading = false;
          this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.SAVE_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          this._dialogRef.close(true);
        },
        error: (error): void => {
          this.isLoading = false;
          console.error('Save report allocation failed:', error);
        },
      });
  }

  private _initData(): void {
    // Initialize report tabs if reportAllocationList exists
    if (this.reportAllocationList && this.reportAllocationList.length > 0) {
      this.reportTabs = this.reportAllocationList.map(
        (report, index): ITabsData => ({
          key: report.id,
          isSelected: index === this.activeTabIndex,
          label: report.reportName,
          isShowLockedIcon: this._orderDetailService.isReportLocked(report.resultStatusCode),
        })
      );
    }

    // Initialize custom disclaimer attachments for current report
    if (this.currentReportAllocation) {
      this.customDisclaimerAttachments = this.currentReportAllocation.customDisclaimerAttachments || [];
      this.additionalRemarkAttachments = this.currentReportAllocation.additionalRemarkAttachments || [];
    }

    this.reportAllocationList.forEach((report): void => {
      report.reportTestPoints = report.reportTestPointList.map((o): string => o.breakdownTestPointId).join(',');
      report.reportTestStyleGroup = report.reportTestStyleGroupList.map((o): string => o.styleGroupId).join(',');
    });

    this._initializeReportAllocationForms();

    if (this.dialogData.orderId && this.dialogData.orderTestId) {
      const categoryDataConfig$ = this._appOrderService.batchGetCategoryDataConfigByKey$(['TEST_RESULT']);

      this.isLoading = true;
      categoryDataConfig$.pipe(untilDestroyed(this)).subscribe({
        next: (result): void => {
          this.isLoading = false;

          if (result?.length) {
            result.forEach((item): void => {
              if (this.optionsMap[item.key]) {
                this.optionsMap[item.key] =
                  item.dataConfigValueList?.map(
                    (dataItem): ISimpleSelectItem => this._getTreeNode(dataItem.id as string, dataItem.value as string, dataItem.value) as ISimpleSelectItem
                  ) || [];
              }
            });
          }
        },
        error: (error): void => {
          console.error(`Failed to get category data config:${error}`);
          this.isLoading = false;
        },
      });
    }

    if (this.resultObjectType === 'STYLE') {
      this._fetchStyleGroupList();
    } else {
      this._fetchTestPointList();
    }
  }

  private _fetchStyleGroupList(): void {
    if (!this.orderId || !this.testId) {
      return;
    }

    this._testResultService
      .getExistStyleGroup$(this.orderTestId)
      .pipe(untilDestroyed(this))
      .subscribe((styleGroups): void => {
        if (styleGroups?.length) {
          this.styleGroups = styleGroups;
          this.styleGroupOptions = styleGroups.map((group): IQimaTreeNode => this._getTreeNode(group.id || '', group.groupName, group.groupName, group.groupName));
          this._changeDetectorRef.markForCheck();
        }
      });
  }

  private _fetchTestPointList(): void {
    if (!this.orderId || !this.testId) {
      return;
    }

    this._testResultService
      .getSubContractTestPointOptionsList$(this.orderId, this.testId)
      .pipe(untilDestroyed(this))
      .subscribe((testPointList): void => {
        if (testPointList?.length) {
          this.subContractTestPointOptions = testPointList.map(
            (testPoint): IQimaTreeNode => this._getTreeNode(testPoint.id || '', testPoint.testPoint, testPoint.testPoint, testPoint.testPoint)
          );
          this._changeDetectorRef.markForCheck();
        }
      });
  }

  private _getTreeNode(id: string, label: string, value: string, key?: string): IQimaTreeNode {
    return { id, label, value, key: key ?? value, name: value, level: 0 };
  }

  private _resetValidationStates(): void {
    this.isDataInformationInvalid = false;
    this.isDefectDescriptionInvalid = false;
    this.isDisclaimerReportNumberInvalid = false;
    this.isTransferResultTestNameInvalid = false;
    this.isTransferResultTestReportNumberInvalid = false;
    this.isTransferResultDateInvalid = false;
    this.isCustomDisclaimerTextInvalid = false;
  }

  private _markFormGroupDirty(): void {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    if (currentFormGroup) {
      currentFormGroup.markAsDirty();
      this.formGroup.markAsDirty();
      this.formGroupDirty.set(true);
    }
  }

  private _convertBooleanToCheckboxState(isChecked: boolean | undefined): EQimaCheckboxState {
    return isChecked === true ? this.eQimaCheckboxState.CHECKED : this.eQimaCheckboxState.UNCHECKED;
  }

  private _validateReportAllocationData(): string[] {
    const errors: string[] = [];

    this.reportAllocationList.forEach((report, index): void => {
      const reportName = report.reportName || `Report ${index + 1}`;

      if (report.disclaimerChecked) {
        const hasAtLeastOneOptionChecked =
          report.dataInformationChecked ||
          report.defectDescriptionChecked ||
          report.disclaimerReportNumberChecked ||
          report.customDisclaimerChecked ||
          report.emptyValueDescriptionChecked ||
          report.customDisclaimerAttachmentChecked;

        if (!hasAtLeastOneOptionChecked) {
          errors.push(
            this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.DISCLAIMER_INVALID', {
              reportName,
            }) as string
          );
        }

        if (report.dataInformationChecked) {
          if (!report.dataInformation || report.dataInformation.trim() === '') {
            errors.push(
              this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.DATA_INFORMATION_INVALID', {
                reportName,
              }) as string
            );
          }
        }

        if (report.defectDescriptionChecked) {
          if (!report.defectDescription || report.defectDescription.trim() === '') {
            errors.push(
              this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.DEFECT_DESCRIPTION_INVALID', { reportName }) as string
            );
          }
        }

        if (report.disclaimerReportNumberChecked) {
          if (!report.disclaimerReportNumber || report.disclaimerReportNumber.trim() === '') {
            errors.push(this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.REPORT_NUMBER_INVALID', { reportName }) as string);
          }
        }

        if (report.customDisclaimerChecked) {
          if (!report.customDisclaimerText || report.customDisclaimerText.trim() === '') {
            errors.push(
              this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.CUSTOM_DISCLAIMER_TEXT_INVALID', { reportName }) as string
            );
          }
        }

        if (report.customDisclaimerAttachmentChecked) {
          if (!report.customDisclaimerAttachments.length) {
            errors.push(
              this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.CUSTOM_DISCLAIMER_ATTACHMENTS_INVALID', {
                reportName,
              }) as string
            );
          }
        }
      }

      if (report.transferResult) {
        if (!report.transferResultTestName || report.transferResultTestName.trim() === '') {
          errors.push(this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.TEST_NAME_REQUIRED', { reportName }) as string);
        }

        if (!report.transferResultTestReportNumber || report.transferResultTestReportNumber.trim() === '') {
          errors.push(
            this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.TRANSFER_RESULT_REPORT_NUMBER_REQUIRED', { reportName }) as string
          );
        }

        if (!report.transferResultDate) {
          errors.push(
            this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REPORT_ALLOCATION_ERROR.TRANSFER_RESULT_DATE_REQUIRED', { reportName }) as string
          );
        }
      }

      // Update validation state for current report
      if (this.currentReportAllocation && report.id === this.currentReportAllocation.id) {
        this.isCustomDisclaimerTextInvalid = report.customDisclaimerChecked && (!report.customDisclaimerText || report.customDisclaimerText.trim() === '');
      }
    });

    // Update hasErrorMessage signal based on validation results
    if (errors.length > 0) {
      this.hasErrorMessage.set(true);
    } else {
      this.hasErrorMessage.set(false);
    }

    return errors;
  }

  private _initializeReportAllocationForms(): void {
    if (!this.reportAllocationList || this.reportAllocationList.length === 0) {
      return;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    while (reportAllocationArray.length !== 0) {
      reportAllocationArray.removeAt(0);
    }

    this.reportAllocationList.forEach((item): void => {
      const formGroup = new FormGroup({
        testResultId: new FormControl<string>(item.testResultId || ''),
        reportTestPoints: new FormControl<string>(item.reportTestPoints || ''),
        reportTestStyleGroup: new FormControl<string>(item.reportTestStyleGroup || ''),
        resultTableTitle: new FormControl<string>(item.resultTableTitle || ''),
        disclaimerChecked: new FormControl<boolean>(item.disclaimerChecked || false),
        dataInformationChecked: new FormControl<EQimaCheckboxState>(this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).dataInformationChecked)),
        dataInformation: new FormControl<string>((item as unknown as Record<string, string>).dataInformation || ''),
        defectDescriptionChecked: new FormControl<EQimaCheckboxState>(this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).defectDescriptionChecked)),
        defectDescription: new FormControl<string>((item as unknown as Record<string, string>).defectDescription || ''),
        disclaimerReportNumberChecked: new FormControl<EQimaCheckboxState>(
          this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).disclaimerReportNumberChecked)
        ),
        disclaimerReportNumber: new FormControl<string>((item as unknown as Record<string, string>).disclaimerReportNumber || ''),
        transferResult: new FormControl<boolean>(item.transferResult || false),
        transferResultTestName: new FormControl<string>(item.transferResultTestName || ''),
        transferResultTestReportNumber: new FormControl<string>(item.transferResultTestReportNumber || ''),
        transferResultDate: new FormControl<string>(item.transferResultDate || ''),
        failureRemark: new FormControl<string>(item.failureRemark || ''),
        failureRemarkShowOnFinalReportChecked: new FormControl<boolean>((item as unknown as Record<string, boolean>).failureRemarkShowOnFinalReportChecked || false),
        additionalRemark: new FormControl<string>((item as unknown as Record<string, string>).additionalRemark || ''),
        additionalRemarkTitle: new FormControl<string>((item as unknown as Record<string, string>).additionalRemarkTitle || ''),
      });

      reportAllocationArray.push(formGroup);
    });

    if (this.reportTabs.length > 0 && this.activeTabIndex < reportAllocationArray.length) {
      this.currentReportAllocationFormGroup = this.getCurrentReportAllocationFormGroup();
    }

    this._validateReportAllocationData();
  }
}
