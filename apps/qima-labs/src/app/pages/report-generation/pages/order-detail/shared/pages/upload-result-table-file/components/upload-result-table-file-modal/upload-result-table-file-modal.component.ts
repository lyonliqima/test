import { IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IAttachment } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-response.interface';
import {
  IReportTestPoint,
  ITestPointList,
  IUploadResultTableAttachment,
  IUploadResultTableFileData,
  IUploadResultTableFileDataInterface,
  RESULT_STATUS_CODE,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-result-table-file.inerface';
import { AttachmentFileDisplayComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/upload-result-table-file/components/attachment-file-display/attachment-file-display.component';
import { OnlineEditService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/online-edit.service';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { IMenuItem, IResponseMenuDataDepartmentTest } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { getSelectListDataNew$ } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/functions/get-select-list-data.function';
import { IGeneralInfoTestInfoNew, ISpecificFormControl } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { ISelectItem, ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { SpecificFormControlComponent } from '@qima-labs/app/shared/components/specific-form-control/specific-form-control.component';
import { TgTabsComponent } from '@qima-labs/app/shared/components/tg-tabs/tg-tabs.component';
import { IBasicFile } from '@qima-labs/app/shared/models/interfaces/file.interface';
import { MasterDataService } from '@qima-labs/app/shared/services/master-data-services/master-data.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadModule } from '@qsp-ui-library/components/file-upload/file-upload.module';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppFileDownloadService } from '@qsp-ui-library/services/file-services/app-file-download.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { NumbersValidators } from '@qsp-ui-library/validators/numbers.validators';
import { NgClass, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  EQimaMimeType,
  IQimaFile,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputDateModule,
  QimaInputFileSelectModule,
  QimaInputNumberModule,
  QimaInputSearchSelectModule,
  QimaInputSwitchModule,
  QimaInputTextareaModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaTabModule,
  QimaTabsModule,
} from '@qima/ngx-qima';
import dayjs from 'dayjs';
import { cloneDeep, omit } from 'lodash/index';
import { Observable, timer } from 'rxjs';

/**
 * Enum for checkbox types
 */
enum ECheckboxType {
  DATA_INFORMATION = 'dataInformation',
  DEFECT_DESCRIPTION = 'defectDescription',
  DISCLAIMER_REPORT_NUMBER = 'disclaimerReportNumber',
  EMPTY_VALUE_DESCRIPTION = 'emptyValueDescription',
}

@UntilDestroy()
@Component({
  selector: 'app-upload-result-table-file-modal',
  standalone: true,
  imports: [
    DialogCommonModule,
    FormsModule,
    NgIf,
    QimaButtonIconModule,
    QimaButtonModule,
    QimaIconModule,
    QimaInputFileSelectModule,
    LoadingDirective,
    TranslateModule,
    ReactiveFormsModule,
    QimaInputNumberModule,
    QimaTabModule,
    QimaTabsModule,
    QimaInputSwitchModule,
    FileUploadModule,
    SpecificFormControlComponent,
    DropdownSelectComponent,
    QimaInputTextModule,
    QimaInputTextareaModule,
    QimaInputSearchSelectModule,
    QimaMenuModule,
    QimaMenuItemTextModule,
    QimaInputCheckboxModule,
    FormItemModule,
    NgClass,
    DialogHeaderModule,
    QimaInputDateModule,
    TgTabsComponent,
    AttachmentFileDisplayComponent,
  ],
  providers: [OrderDetailService, UploadService, FileUploadUtilService, OnlineEditService, MasterDataService, AppFileDownloadService],
  templateUrl: './upload-result-table-file-modal.component.html',
  styleUrl: './upload-result-table-file-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadResultTableFileModalComponent implements OnInit {
  public detailData: IUploadResultTableFileData | null = null;
  public isLoading: boolean = false;
  public isConfirmButtonLoading: boolean = false;
  public isDataInit: boolean = false;
  public formGroup: FormGroup = new FormGroup({
    invoiceNumberOfFoc: new FormControl<number>(0, [Validators.required, Validators.min(0), NumbersValidators.positiveIntegerOrZeroValidator]),
    invoiceNumberOfTest: new FormControl<number>(0, [Validators.required, Validators.min(0), NumbersValidators.positiveIntegerOrZeroValidator]),
    testReportingName: new FormControl<string>('', [Validators.required]),
    reportAllocationList: new FormArray([]),
  });

  public tabsData: ITabsData[] = [];
  public testResultObject: ISpecificFormControl = {
    label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.MODAL.TEST_RESULT',
    value: '',
    key: 'testResult',
    keyInForm: 'testResultId',
    type: 'select',
  };

  public appendixStatementObject: ISpecificFormControl = {
    label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.MODAL.APPENDIX_STATEMENT',
    value: '',
    key: 'appendixStatement',
    keyInForm: 'appendixStatementId',
    type: 'select',
  };

  public testPointList: ISimpleSelectItem[] = [];
  public currentReportAllocationFormGroup: FormGroup | null = null;
  public currentIndex: number = 0;
  public isSpecificFormControlVisible: boolean = true;
  public accept: EQimaMimeType[] = this._fileUploadUtilService.getAcceptType('doc,docx');
  public eQimaCheckboxState = EQimaCheckboxState;
  public eCheckboxType = ECheckboxType;

  /** Current attachments data */
  public currentAttachments: IAttachment[] = [];
  /** Whether there are attachments */
  public hasAttachments: boolean = false;
  /** Current custom disclaimer attachments data */
  public currentCustomDisclaimerAttachments: IAttachment[] = [];
  /** Whether there are custom disclaimer attachments */
  public hasCustomDisclaimerAttachments: boolean = false;
  /** Selected existing subContract report */
  public selectedExistingReport: string = '';
  /** Subcontract report list for dropdown */
  public subcontractReportList: ISelectItem[] = [];
  /** Whether form validation is enabled */
  public isValidationEnabled: boolean = true;
  /** Whether to mark controls as touched and dirty on initialization */
  public isMarkControlsAsTouchedOnInit: boolean = true;
  /** Track the last processed existingReport value to prevent duplicate processing */
  private _lastProcessedExistingReportValue: string = '';

  private _orderId: string = '';
  private _routeValue: IMenuItem | undefined = undefined;
  private _initialCurrentIndex: number = 0;
  private _appendixStatementList: ISelectItem[] = [];

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA) public readonly dialogData: IAbstractTableDialog,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaIcon: QimaIconService,
    private readonly _fileUploadUtilService: FileUploadUtilService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _onlineEditService: OnlineEditService,
    private readonly _appOverLayService: AppOverlayService,
    private readonly _fileDownloadService: AppFileDownloadService,
    private readonly _masterDataService: MasterDataService
  ) {}

  public ngOnInit(): void {
    this._init();
  }

  /**
   * Handle input change to filter out decimal numbers
   * @param {Event} event - The input event
   * @param {string} controlName - The form control name
   * @private
   */
  public onInputNumberChange(event: Event, controlName: string): void {
    const data = (event.target as HTMLInputElement).value;
    const regResult: number | string = data.replace(/[^0-9]/g, '');

    // when the value is empty, set it to 0
    if (regResult === '') {
      this.formGroup.get(controlName)?.setValue(0);
    } else {
      this.formGroup.get(controlName)?.setValue(parseInt(regResult as string, 10));
    }

    // Mark the form as dirty since number input has changed
    this.formGroup.markAsDirty();
  }

  /**
   * Handle focusout event to ensure data consistency
   * @param {Event} event - The focusout event
   * @param {string} controlName - The form control name
   * @private
   */
  public onFocusoutNumberChange(event: Event, controlName: string): void {
    this.onInputNumberChange(event, controlName);
  }

  public onSelectFilesChange(files: IQimaFile[]): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    const sourceId: string = this.detailData?.reportAllocationList[this.currentIndex].reportTestId || '';

    this.isLoading = true;
    this._orderDetailService
      .uploadResultFile$(sourceId, files)
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        this.isLoading = false;

        // Replace the url of the uploaded file with the local url
        files.forEach((file): void => {
          response.forEach((item): void => {
            if (item.fileName === file.name && item.fileSize === file.size) {
              item.s3Url = file.url;
            }
          });
        });

        // Set attachments data after successful upload
        if (response.length > 0 && files.length > 0) {
          const newAttachments: IAttachment[] = response.map(
            (uploadedFile, index): IAttachment => ({
              fileId: uploadedFile.id || '',
              fileName: files[index].name,
              fileUrl: files[index].url,
              id: '', // Empty for new uploads
            })
          );

          // Add new attachments to existing ones
          this.currentAttachments = [...this.currentAttachments, ...newAttachments];
          this.hasAttachments = this.currentAttachments.length > 0;

          // Add attachments to the current form group
          if (this.currentReportAllocationFormGroup) {
            this.currentReportAllocationFormGroup.get('attachments')?.setValue(this.currentAttachments);
          }

          // Mark the form as dirty since attachments have changed
          this.formGroup.markAsDirty();
        }

        this._changeDetectorRef.markForCheck();
      });
  }

  /**
   * Handle custom disclaimer attachment file selection change
   * @param {IQimaFile[]} files - The selected files
   * @public
   */
  public onSelectCustomDisclaimerFilesChange(files: IQimaFile[]): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    const id: string = this.detailData?.reportAllocationList[this.currentIndex].id || '';

    this.isLoading = true;
    this._orderDetailService
      .uploadResultFile$(id, files)
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        this.isLoading = false;

        // Replace the url of the uploaded file with the local url
        files.forEach((file): void => {
          response.forEach((item): void => {
            if (item.fileName === file.name && item.fileSize === file.size) {
              item.s3Url = file.url;
            }
          });
        });

        // Set custom disclaimer attachments data after successful upload
        if (response.length > 0 && files.length > 0) {
          const newAttachments: IAttachment[] = response.map(
            (uploadedFile, index): IAttachment => ({
              fileId: uploadedFile.id || '',
              fileName: files[index].name,
              fileUrl: files[index].url,
              id: '', // Empty for new uploads
            })
          );

          // Add new attachments to existing ones
          this.currentCustomDisclaimerAttachments = [...this.currentCustomDisclaimerAttachments, ...newAttachments];
          this.hasCustomDisclaimerAttachments = this.currentCustomDisclaimerAttachments.length > 0;

          // Add attachments to the current form group
          if (this.currentReportAllocationFormGroup) {
            this.currentReportAllocationFormGroup.get('customDisclaimerAttachments')?.setValue(this.currentCustomDisclaimerAttachments);
          }

          // Mark the form as dirty since attachments have changed
          this.formGroup.markAsDirty();
        }

        this._changeDetectorRef.markForCheck();
      });
  }

  /**
   * Remove a specific custom disclaimer attachment by index
   * @param {number} index - The index of the attachment to remove
   * @public
   */
  public removeCustomDisclaimerAttachment(index: number): void {
    if (index >= 0 && index < this.currentCustomDisclaimerAttachments.length) {
      this.currentCustomDisclaimerAttachments.splice(index, 1);
      this.hasCustomDisclaimerAttachments = this.currentCustomDisclaimerAttachments.length > 0;

      // Update attachments in the current form group
      if (this.currentReportAllocationFormGroup) {
        this.currentReportAllocationFormGroup.get('customDisclaimerAttachments')?.setValue(this.currentCustomDisclaimerAttachments);
      }

      // Mark the form as dirty since attachments have changed
      this.formGroup.markAsDirty();

      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Download a specific custom disclaimer attachment file
   * @param {number} index - The index of the attachment to download
   * @public
   */
  public downloadCustomDisclaimerAttachment(index: number): void {
    if (index < 0 || index >= this.currentCustomDisclaimerAttachments.length) {
      return;
    }

    const attachment = this.currentCustomDisclaimerAttachments[index];

    if (!attachment?.fileUrl) {
      return;
    }

    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    const fileUrl = attachment.fileUrl as unknown as IThumbnailImage | string;

    // Handle both IThumbnailImage and string types for fileUrl
    link.href = typeof fileUrl === 'string' ? fileUrl : fileUrl.originalUrl;
    link.download = attachment.fileName || 'download';
    link.target = '_blank';

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Remove a specific attachment by index
   * @param {number} index - The index of the attachment to remove
   * @public
   */
  public removeAttachment(index: number): void {
    if (index >= 0 && index < this.currentAttachments.length) {
      this.currentAttachments.splice(index, 1);
      this.hasAttachments = this.currentAttachments.length > 0;

      // Update attachments in the current form group
      if (this.currentReportAllocationFormGroup) {
        this.currentReportAllocationFormGroup.get('attachments')?.setValue(this.currentAttachments);
        // Reset the existingReport FormControl value
        this.currentReportAllocationFormGroup.get('existingReport')?.setValue('');
      }

      // Mark the form as dirty since attachments have changed
      this.formGroup.markAsDirty();

      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Download a specific attachment file
   * @param {number} index - The index of the attachment to download
   * @public
   */
  public downloadAttachment(index: number): void {
    if (index < 0 || index >= this.currentAttachments.length) {
      return;
    }

    const attachment = this.currentAttachments[index];

    this._getManualUploadUrl(attachment.fileId);
  }

  /**
   * Close the dialog without saving
   * @public
   */
  public close(): void {
    this._dialogRef.close(false);
  }

  /**
   * Handle test point selection change
   * @param {ISelectItem[]} selectedItems - The selected test point items
   * @public
   */
  public onTestPointSelectionChange(selectedItems: ISelectItem[]): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    // Check if selectedItems is valid
    if (!selectedItems || !Array.isArray(selectedItems)) {
      return;
    }

    // Extract breakdownTestPointId from selected items and join as comma-separated string
    const selectedIds: string[] = [];

    selectedItems.forEach((item): void => {
      // Try to get breakdownTestPointId from the item, fallback to id if not available
      const itemWithBreakdown = item as ISelectItem & { breakdownTestPointId?: string };
      // const breakdownId = itemWithBreakdown.breakdownTestPointId || item.id;
      const breakdownId = itemWithBreakdown.id || item.id;

      if (breakdownId) {
        selectedIds.push(breakdownId);
      }
    });

    const selectedIdsString = selectedIds.join(',');

    // Update the reportTestPointIdList control with string value
    this.currentReportAllocationFormGroup.get('reportTestPointIdList')?.setValue(selectedIdsString);

    // Find corresponding test point objects from testPointList
    const selectedTestPoints = this.testPointList.filter((item): boolean => selectedIds.includes(item.breakdownTestPointId as string));

    // Update the reportTestPointList control with the full objects
    this.currentReportAllocationFormGroup.get('reportTestPointList')?.setValue(selectedTestPoints);

    // Mark the form as dirty since test point selection has changed
    this.formGroup.markAsDirty();
  }

  public onAppendixStatementSelectionChange(event: { key: string; selectedItem: ISelectItem | null }): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    if (event.selectedItem) {
      this.currentReportAllocationFormGroup.get('appendixStatementText')?.setValue(event.selectedItem.name || '');
      const appendixStatementKey = event.selectedItem?.key || null;

      this._updateSubContractReportNumberControlState(this.currentReportAllocationFormGroup, appendixStatementKey, true);
    } else {
      this.currentReportAllocationFormGroup.get('appendixStatementText')?.setValue('');
    }

    this.formGroup.markAsDirty();

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle test result selection change from specific form control
   * @param {object} event - The selection change event
   * @param {string} event.key - The form control key
   * @param {ISelectItem | null} event.selectedItem - The selected item data
   * @public
   */
  public onTestResultSelectionChange(event: { key: string; selectedItem: ISelectItem | null }): void {
    if (!this.currentReportAllocationFormGroup || !event.selectedItem) {
      return;
    }

    // Update testResultText with the selected item's name
    this.currentReportAllocationFormGroup.get('testResultText')?.setValue(event.selectedItem.name || '');

    // Mark the form as dirty since test result has changed
    this.formGroup.markAsDirty();

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle use existing subContract report selection change
   * @param {string} selectedValue - The selected subContract report value
   * @public
   */
  public onUseExistingSubcontractReportChange(selectedValue: string): void {
    if (!this.currentReportAllocationFormGroup || !selectedValue) {
      return;
    }

    // Find the selected item from subcontractReportList
    const selectedItem = this.subcontractReportList.find((item): boolean => item.value === selectedValue);

    if (!selectedItem) {
      return;
    }

    // Set attachment data from existing subContract report
    const { fileUrl } = selectedItem as unknown as IBasicFile;
    const fileUrlString = typeof fileUrl === 'string' ? fileUrl : fileUrl?.originalUrl || '';
    const newAttachment: IAttachment = {
      fileId: (selectedItem.fileId as string) || '',
      fileName: selectedItem.name || '',
      fileUrl: fileUrlString,
      id: '',
    };
    // Check if attachment already exists to prevent duplicates
    const hasAttachmentExists = this.currentAttachments.some((attachment): boolean => attachment.fileId === newAttachment.fileId);

    if (!hasAttachmentExists) {
      // Add new attachment to existing ones
      this.currentAttachments = [...this.currentAttachments, newAttachment];
      this.hasAttachments = this.currentAttachments.length > 0;

      // Add attachments to the current form group
      this.currentReportAllocationFormGroup.get('attachments')?.setValue(this.currentAttachments);

      // Mark the form as dirty since attachments have changed
      this.formGroup.markAsDirty();

      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Submit the form and close dialog with processed panels data
   * @public
   */
  public submit(): void {
    // Allow submission if validation is disabled or form is valid
    if ((!this.isValidationEnabled || this.formGroup.valid) && this.detailData) {
      // Ensure current form group values are saved to FormArray
      this._saveCurrentFormGroupToArray();

      // Get updated values
      const updatedFormValue = this.formGroup.getRawValue();

      this.detailData.invoiceNumberOfFoc = updatedFormValue.invoiceNumberOfFoc;
      this.detailData.invoiceNumberOfTest = updatedFormValue.invoiceNumberOfTest;
      this.detailData.testReportingName = updatedFormValue.testReportingName;

      // Update reportAllocationList with form values
      this._updateReportAllocationData();

      this._dialogRef.close(this.detailData);
    }
  }

  /**
   * Handle tab click to switch between different report allocations
   * @param {ITabsData} tab - The clicked tab
   * @param {number} index - The tab index
   * @public
   */
  public onTabClick(tab: ITabsData, index: number): void {
    // Update tab selection
    this.tabsData.forEach((t): void => {
      t.isSelected = false;

      if (t.key === tab.key) {
        t.isSelected = true;
      }
    });

    this.currentIndex = index;

    // Update current form group
    this.currentReportAllocationFormGroup = this.getCurrentReportAllocationFormGroup();

    // Reset the last processed existingReport value for the new tab
    this._lastProcessedExistingReportValue = '';

    if (this.currentReportAllocationFormGroup) {
      const appendixStatementIdControl = this.currentReportAllocationFormGroup.get('appendixStatementId');

      if (appendixStatementIdControl) {
        const appendixStatementIdValue = (appendixStatementIdControl.value as string | null) || null;

        this._updateSubContractReportNumberControlState(this.currentReportAllocationFormGroup, appendixStatementIdValue);
      }
    }

    this._updateCurrentAttachmentsFromFormGroup();

    // Update current custom disclaimer attachments information
    this._updateCurrentCustomDisclaimerAttachmentsFromFormGroup();

    // Force re-render of app-specific-form-control component by briefly hiding and showing it
    this.isSpecificFormControlVisible = false;
    timer(0)
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this.isSpecificFormControlVisible = true;
        this._changeDetectorRef.markForCheck();
      });

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Get test point list from the service
   * @public
   */
  public getTestPointList(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .getTestPointList$(this._orderId, (this._routeValue?.extraData as IResponseMenuDataDepartmentTest).testId)
      .pipe(untilDestroyed(this))
      .subscribe((res): void => {
        this.testPointList = res.map(
          (item: ITestPointList): ISimpleSelectItem => ({
            id: item.id,
            // breakdownTestPointId: item.breakdownId, // Use breakdownId as breakdownTestPointId
            breakdownTestPointId: item.id, // Use breakdownId as breakdownTestPointId
            level: 0,
            breakdownTestPoint: item.testPoint,
            name: item.testPoint,
            value: item.testPoint,
          })
        );

        // After testPointList is loaded, update reportTestPointIdList for all form groups
        this._updateReportTestPointIdLists();

        // Re-apply validators for all form groups after testPointList is loaded
        this._reapplyValidatorsForAllFormGroups();

        this._loadingStatus(false);
      });
  }

  /**
   * Get the current report allocation form group
   * @returns {FormGroup | null} The current form group or null if not found
   * @public
   */
  public getCurrentReportAllocationFormGroup(): FormGroup | null {
    if (this.tabsData.length === 0 || this.currentIndex >= this.tabsData.length) {
      return null;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    return reportAllocationArray.at(this.currentIndex) as FormGroup;
  }

  /**
   * Get the subContract FormControl for the current tab
   * @returns {FormControl<boolean> | null} The subContract FormControl or null if not found
   * @public
   */
  public getCurrentSubcontractControl(): FormControl<boolean> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    this.accept = currentFormGroup?.get('subContract')?.value ? this._fileUploadUtilService.getAcceptType('doc,docx,pdf') : this._fileUploadUtilService.getAcceptType('doc,docx');

    return (currentFormGroup?.get('subContract') as FormControl<boolean>) || null;
  }

  public getCurrentTestReportingNameControl(): FormControl<string> | null {
    const currentFormGroup = this.formGroup.get('testReportingName');

    return (currentFormGroup as FormControl<string>) || null;
  }

  /**
   * Get the subContract FormControl for the current tab
   * @returns {FormControl<boolean> | null} The subContract FormControl or null if not found
   * @public
   */
  public getCurrentDisclaimerTransferControl(): FormControl<boolean> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('disclaimerChecked') as FormControl<boolean>) || null;
  }

  public getCurrentDataInformationCheckboxControl(): FormControl<EQimaCheckboxState> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('dataInformationChecked') as FormControl<EQimaCheckboxState>) || null;
  }

  public getCurrentDataInformationControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('dataInformation') as FormControl<string>) || null;
  }

  public getCurrentDefectDescriptionCheckboxControl(): FormControl<EQimaCheckboxState> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('defectDescriptionChecked') as FormControl<EQimaCheckboxState>) || null;
  }

  public getCurrentDefectDescriptionControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('defectDescription') as FormControl<string>) || null;
  }

  public getCurrentDisclaimerReportNumberCheckboxControl(): FormControl<EQimaCheckboxState> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('disclaimerReportNumberChecked') as FormControl<EQimaCheckboxState>) || null;
  }

  public getCurrentDisclaimerReportNumberControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('disclaimerReportNumber') as FormControl<string>) || null;
  }

  public getCurrentEmptyValueDescriptionCheckedControl(): FormControl<EQimaCheckboxState> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('emptyValueDescriptionChecked') as FormControl<EQimaCheckboxState>) || null;
  }

  public getCurrentCustomDisclaimerCheckedControl(): FormControl<EQimaCheckboxState> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('customDisclaimerChecked') as FormControl<EQimaCheckboxState>) || null;
  }

  public getCurrentCustomDisclaimerTextControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('customDisclaimerText') as FormControl<string>) || null;
  }

  public getCurrentCustomDisclaimerAttachmentCheckedControl(): FormControl<EQimaCheckboxState> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('customDisclaimerAttachmentChecked') as FormControl<EQimaCheckboxState>) || null;
  }

  public getCurrentCustomDisclaimerAttachmentsControl(): FormControl<IAttachment[]> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('customDisclaimerAttachments') as FormControl<IAttachment[]>) || null;
  }

  /**
   * Toggle checkbox state based on type
   * @param {ECheckboxType} checkboxType - The type of checkbox to toggle
   * @public
   */
  public onDescTextClick(checkboxType: ECheckboxType): void {
    let checkboxControl: FormControl<EQimaCheckboxState> | null = null;

    switch (checkboxType) {
      case ECheckboxType.DATA_INFORMATION:
        checkboxControl = this.getCurrentDataInformationCheckboxControl();
        break;
      case ECheckboxType.DEFECT_DESCRIPTION:
        checkboxControl = this.getCurrentDefectDescriptionCheckboxControl();
        break;
      case ECheckboxType.DISCLAIMER_REPORT_NUMBER:
        checkboxControl = this.getCurrentDisclaimerReportNumberCheckboxControl();
        break;
      case ECheckboxType.EMPTY_VALUE_DESCRIPTION:
        checkboxControl = this.getCurrentEmptyValueDescriptionCheckedControl();
        break;
    }

    if (checkboxControl) {
      const currentValue = checkboxControl.value;
      const newValue = currentValue === this.eQimaCheckboxState.CHECKED ? this.eQimaCheckboxState.UNCHECKED : this.eQimaCheckboxState.CHECKED;

      checkboxControl.setValue(newValue);
    }
  }

  /**
   * Toggle customDisclaimerChecked when clicking on disabled input
   * @param {Event} event - The click event
   * @public
   */
  public onCustomDisclaimerTextClick(event?: Event): void {
    this._toggleCheckboxOnDisabledClick(this.getCurrentCustomDisclaimerCheckedControl(), event);
  }

  /**
   * Toggle customDisclaimerAttachmentChecked when clicking on disabled file upload
   * @param {Event} event - The click event
   * @public
   */
  public onCustomDisclaimerAttachmentClick(event?: Event): void {
    this._toggleCheckboxOnDisabledClick(this.getCurrentCustomDisclaimerAttachmentCheckedControl(), event);
  }

  /**
   * Get the subContract FormControl for the current tab
   * @returns {FormControl<boolean> | null} The subContract FormControl or null if not found
   * @public
   */
  public getCurrentTransferResultControl(): FormControl<boolean> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('transferResult') as FormControl<boolean>) || null;
  }

  /**
   * Get the transferResultTestName FormControl for the current tab
   * @returns {FormControl<string> | null} The transferResultTestName FormControl or null if not found
   * @public
   */
  public getCurrentTransferResultTestNameControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('transferResultTestName') as FormControl<string>) || null;
  }

  /**
   * Get the transferResultTestReportNumber FormControl for the current tab
   * @returns {FormControl<string> | null} The transferResultTestReportNumber FormControl or null if not found
   * @public
   */
  public getCurrentTransferResultTestReportNumberControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('transferResultTestReportNumber') as FormControl<string>) || null;
  }

  /**
   * Get the transferResultDate FormControl for the current tab
   * @returns {FormControl<string> | null} The transferResultDate FormControl or null if not found
   * @public
   */
  public getCurrentTransferResultDateControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('transferResultDate') as FormControl<string>) || null;
  }

  /**
   * Get the appendixStatement FormControl for the current tab
   * @returns {FormControl<string> | null} The appendixStatement FormControl or null if not found
   * @public
   */
  public getCurrentAppendixStatementControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('appendixStatementId') as FormControl<string>) || null;
  }

  /**
   * Get the current appendixStatementKey for the current tab
   * @returns {string | null} The appendixStatementKey or null if not found
   * @public
   */
  public getCurrentAppendixStatementKey(): string | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    if (!currentFormGroup) {
      return null;
    }

    const appendixStatementIdControl = currentFormGroup.get('appendixStatementId');
    const appendixStatementIdValue = (appendixStatementIdControl?.value as string | null) || null;

    if (!appendixStatementIdValue) {
      return null;
    }

    const foundItem = this._appendixStatementList.find((item): boolean => item.id === appendixStatementIdValue);

    return foundItem?.key || null;
  }

  /**
   * Get the nameOfSubContractLab FormControl for the current tab
   * @returns {FormControl<string> | null} The nameOfSubContractLab FormControl or null if not found
   * @public
   */
  public getNameOfSubContractLabControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('nameOfSubContractLab') as FormControl<string>) || null;
  }

  /**
   * Get the nameOfSubContractLab FormControl for template binding
   * @returns {FormControl<string> | null} The nameOfSubContractLab FormControl or null if not found
   * @public
   */
  public get nameOfSubContractLabControl(): FormControl<string> | null {
    return this.getNameOfSubContractLabControl();
  }

  /**
   * Check if nameOfSubContractLab control has required error
   * @returns {boolean} True if the control has required error
   * @public
   */
  public get nameOfSubContractLabHasRequiredError(): boolean {
    const control = this.getNameOfSubContractLabControl();

    return control?.hasError('required') ?? false;
  }

  /**
   * Check if nameOfSubContractLab control has maxlength error
   * @returns {boolean} True if the control has maxlength error
   * @public
   */
  public get nameOfSubContractLabHasMaxlengthError(): boolean {
    const control = this.getNameOfSubContractLabControl();

    return control?.hasError('maxlength') ?? false;
  }

  /**
   * Get the subContractReportNumber FormControl for the current tab
   * @returns {FormControl<string> | null} The subContractReportNumber FormControl or null if not found
   * @public
   */
  public getSubcontractReportNumberControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('subContractReportNumber') as FormControl<string>) || null;
  }

  /**
   * Get the existingReport FormControl for the current tab
   * @returns {FormControl<string> | null} The existingReport FormControl or null if not found
   * @public
   */
  public getCurrentExistingReportControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('existingReport') as FormControl<string>) || null;
  }

  /**
   * Get the reportTestPointIdList FormControl for the current tab
   * @returns {FormControl<string> | null} The reportTestPointIdList FormControl or null if not found
   * @public
   */
  public getCurrentReportTestPointIdListControl(): FormControl<string> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('reportTestPointIdList') as FormControl<string>) || null;
  }

  /**
   * Get the reportTestPointList FormControl for the current tab
   * @returns {FormControl<IReportTestPoint[]> | null} The reportTestPointList FormControl or null if not found
   * @public
   */
  public getCurrentReportTestPointListControl(): FormControl<IReportTestPoint[]> | null {
    const currentFormGroup = this.getCurrentReportAllocationFormGroup();

    return (currentFormGroup?.get('reportTestPointList') as FormControl<IReportTestPoint[]>) || null;
  }

  /**
   * Check if current report is locked (resultStatusCode >= 40)
   * @returns {boolean} True if report is locked and cannot be edited
   * @public
   */
  public get isCurrentReportLocked(): boolean {
    if (!this.detailData?.reportAllocationList || this.currentIndex >= this.detailData.reportAllocationList.length) {
      return false;
    }

    const currentReport = this.detailData.reportAllocationList[this.currentIndex];

    return this._orderDetailService.isReportLocked(currentReport?.resultStatusCode);
  }

  /**
   * Toggle checkbox control when clicking on disabled input/file upload
   * @param {FormControl | null | undefined} checkboxControl - The checkbox control to toggle
   * @param {Event} event - The click event
   * @private
   */
  private _toggleCheckboxOnDisabledClick(checkboxControl: FormControl | null | undefined, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (checkboxControl && !this.isCurrentReportLocked) {
      const currentValue = checkboxControl.value;
      const newValue = currentValue === this.eQimaCheckboxState.CHECKED ? this.eQimaCheckboxState.UNCHECKED : this.eQimaCheckboxState.CHECKED;

      checkboxControl.setValue(newValue);
    }
  }

  private _updateSubContractReportNumberControlState(formGroup: FormGroup, appendixStatementValue: string | null, isKey: boolean = false): void {
    const subContractReportNumberControl = formGroup.get('subContractReportNumber');
    let appendixStatementKey: string | null = null;

    if (isKey) {
      appendixStatementKey = appendixStatementValue;
    } else {
      appendixStatementKey = this._appendixStatementList.find((item): boolean => item.id === appendixStatementValue)?.key || '';

      if (!appendixStatementKey && appendixStatementValue) {
        appendixStatementKey = appendixStatementValue;
      }
    }

    const isExternalLabWithoutReportNumber = appendixStatementKey === 'EXTERNAL_LAB_WITHOUT_REPORT_NUMBER';
    const isExternalLabWithQimaDisclaimer = appendixStatementKey === 'EXTERNAL_LAB_WITH_QIMA_DISCLAIMER';

    if (subContractReportNumberControl) {
      if (isExternalLabWithoutReportNumber || isExternalLabWithQimaDisclaimer) {
        subContractReportNumberControl.setValue('');
        subContractReportNumberControl.disable();
        subContractReportNumberControl.clearValidators();
        subContractReportNumberControl.updateValueAndValidity();
      } else {
        subContractReportNumberControl.enable();
        const isSubContract = Boolean(formGroup.get('subContract')?.value);

        if (isSubContract && this.isValidationEnabled) {
          subContractReportNumberControl.setValidators([Validators.required]);
          subContractReportNumberControl.updateValueAndValidity();
        } else {
          subContractReportNumberControl.clearValidators();
          subContractReportNumberControl.updateValueAndValidity();
        }
      }
    }

    this._changeDetectorRef.markForCheck();
  }

  private _getSubContractReportList(): void {
    this._orderDetailService
      .getSubContractReportList$(this._orderId)
      .pipe(untilDestroyed(this))
      .subscribe((res): void => {
        this.subcontractReportList = res.map(
          (
            item
          ): ISelectItem & {
            fileUrl?: string | { originalUrl: string; thumbnails?: { large: string; medium: string; small: string } };
          } => ({
            ...item,
            name: item.fileName,
            label: item.fileName,
            value: item.id,
            level: 0,
          })
        );
      });
  }

  private _getAppendixStatementList$(): Observable<void> {
    const appendixStatementIds: string[] = [];

    // Collect existing appendixStatementIds from reportAllocationList if available
    if (this.detailData?.reportAllocationList && this.detailData.reportAllocationList.length > 0) {
      this.detailData.reportAllocationList.forEach((item): void => {
        if (item.appendixStatementId && !appendixStatementIds.includes(item.appendixStatementId)) {
          appendixStatementIds.push(item.appendixStatementId);
        }
      });
    }

    // Always call getSelectListDataNew$ to get all appendix statement options
    // If no existing IDs, pass empty array to get all options
    const selectConfigValueList =
      appendixStatementIds.length > 0
        ? appendixStatementIds.map(
            (
              id
            ): {
              id: string;
            } => ({ id })
          )
        : [{ id: '' }];
    const requestPayload: IGeneralInfoTestInfoNew[] = [
      {
        key: 'APPENDIX_STATEMENT',
        selectConfigValueList,
      },
    ];
    // eslint-disable-next-line @typescript-eslint/naming-convention
    const dictionary: Record<string, string> = { APPENDIX_STATEMENT: 'appendixStatement' };

    return new Observable<void>((observer): void => {
      getSelectListDataNew$(requestPayload, dictionary, this._masterDataService)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (response: Record<string, ISelectItem[]>): void => {
            this._appendixStatementList = response['appendixStatement'] || [];
            this._changeDetectorRef.markForCheck();
            observer.next();
            observer.complete();
          },
          error: (): void => {
            this._appendixStatementList = [];
            this._changeDetectorRef.markForCheck();
            observer.next();
            observer.complete();
          },
        });
    });
  }

  private _convertBooleanToCheckboxState(isChecked: boolean | undefined): EQimaCheckboxState {
    return isChecked === true ? this.eQimaCheckboxState.CHECKED : this.eQimaCheckboxState.UNCHECKED;
  }

  /**
   * convert EQimaCheckboxState to boolean
   * @param {EQimaCheckboxState} state - checkbox state
   * @returns {boolean}  The corresponding boolean value
   * @private
   */
  private _convertCheckboxStateToBoolean(state: EQimaCheckboxState): boolean {
    return state === this.eQimaCheckboxState.CHECKED;
  }

  /**
   * Update conditional validators based on subContract value and validation switch
   * When isSubContract is true: all fields including reportTestPointIdList are required
   * When isSubContract is false: reportTestPointIdList is not required
   * When validation is disabled: no validators are applied
   * When testPointList is empty: reportTestPointListControl and reportTestPointIdListControl are not required
   * @param {FormGroup} formGroup - The form group to update validators for
   * @param {boolean} isSubContract - Whether subContract is true or false
   * @private
   */
  private _updateConditionalValidators(formGroup: FormGroup, isSubContract: boolean): void {
    const testResultIdControl = formGroup.get('testResultId');
    const reportTestPointListControl = formGroup.get('reportTestPointList');
    const reportTestPointIdListControl = formGroup.get('reportTestPointIdList');
    const appendixStatementIdControl = formGroup.get('appendixStatementId');
    const nameOfSubContractLabControl = formGroup.get('nameOfSubContractLab');
    const subContractReportNumberControl = formGroup.get('subContractReportNumber');
    const attachmentsControl = formGroup.get('attachments');
    const dataInformationControl = formGroup.get('dataInformation');
    const defectDescriptionControl = formGroup.get('defectDescription');
    const disclaimerReportNumberControl = formGroup.get('disclaimerReportNumber');
    // Check if testPointList is empty
    const isTestPointListEmpty = !this.testPointList || this.testPointList.length === 0;

    // If validation is disabled, clear all validators
    if (!this.isValidationEnabled) {
      testResultIdControl?.clearValidators();
      reportTestPointListControl?.clearValidators();
      reportTestPointIdListControl?.clearValidators();
      appendixStatementIdControl?.clearValidators();
      nameOfSubContractLabControl?.clearValidators();
      subContractReportNumberControl?.clearValidators();
      attachmentsControl?.clearValidators();

      dataInformationControl?.clearValidators();
      defectDescriptionControl?.clearValidators();
      disclaimerReportNumberControl?.clearValidators();
    } else {
      // Apply validators based on subContract value and testPointList availability
      if (isSubContract) {
        // When subContract is true, these fields are required:
        // appendixStatementId, nameOfSubContractLab, subContractReportNumber, testResultId, attachments
        testResultIdControl?.setValidators([Validators.required]);
        appendixStatementIdControl?.setValidators([Validators.required]);
        nameOfSubContractLabControl?.setValidators([Validators.required, Validators.maxLength(200)]);

        const appendixStatementIdValue = (appendixStatementIdControl?.value as string | null) || null;

        this._updateSubContractReportNumberControlState(formGroup, appendixStatementIdValue, false);

        attachmentsControl?.setValidators([Validators.required, this._attachmentsValidator]);

        // Only require reportTestPointList and reportTestPointIdList if testPointList is not empty
        if (!isTestPointListEmpty) {
          reportTestPointListControl?.setValidators([Validators.required, this._reportTestPointListValidator]);
          reportTestPointIdListControl?.setValidators([Validators.required]);
        } else {
          reportTestPointListControl?.clearValidators();
          reportTestPointIdListControl?.clearValidators();
        }
      } else {
        // When subContract is false, these fields are required: testResultId, attachments
        testResultIdControl?.setValidators([Validators.required]);
        attachmentsControl?.setValidators([Validators.required, this._attachmentsValidator]);

        // Only require reportTestPointList if testPointList is not empty
        if (!isTestPointListEmpty) {
          reportTestPointListControl?.setValidators([Validators.required, this._reportTestPointListValidator]);
        } else {
          reportTestPointListControl?.clearValidators();
        }

        // reportTestPointIdList is NOT required when subContract is false
        reportTestPointIdListControl?.clearValidators();
        appendixStatementIdControl?.clearValidators();
        nameOfSubContractLabControl?.clearValidators();
        subContractReportNumberControl?.clearValidators();

        const appendixStatementIdValue = (appendixStatementIdControl?.value as string | null) || null;

        this._updateSubContractReportNumberControlState(formGroup, appendixStatementIdValue, false);
      }
    }

    // Update validity for all modified controls and mark as touched to show validation errors
    testResultIdControl?.updateValueAndValidity();
    testResultIdControl?.markAsTouched();
    reportTestPointListControl?.updateValueAndValidity();
    reportTestPointListControl?.markAsTouched();
    reportTestPointIdListControl?.updateValueAndValidity();
    reportTestPointIdListControl?.markAsTouched();
    appendixStatementIdControl?.updateValueAndValidity();
    appendixStatementIdControl?.markAsTouched();
    nameOfSubContractLabControl?.updateValueAndValidity();
    nameOfSubContractLabControl?.markAsTouched();
    subContractReportNumberControl?.updateValueAndValidity();
    subContractReportNumberControl?.markAsTouched();
    attachmentsControl?.updateValueAndValidity();
    attachmentsControl?.markAsTouched();
  }

  /**
   * Update validators for checkbox controlled fields based on checkbox states and validation switch
   * When checkbox is checked: corresponding field is required
   * When checkbox is unchecked: corresponding field is not required
   * When validation is disabled: no validators are applied
   * @param {FormGroup} formGroup - The form group to update validators for
   * @private
   */
  private _updateCheckboxValidators(formGroup: FormGroup): void {
    // Define checkbox control pairs: [checkboxControlName, targetControlName, shouldUseCustomValidator]
    const checkboxControlPairs: [string, string, boolean][] = [
      ['dataInformationChecked', 'dataInformation', false],
      ['defectDescriptionChecked', 'defectDescription', false],
      ['disclaimerReportNumberChecked', 'disclaimerReportNumber', false],
      ['customDisclaimerChecked', 'customDisclaimerText', false],
      ['customDisclaimerAttachmentChecked', 'customDisclaimerAttachments', true],
    ];

    checkboxControlPairs.forEach(([checkboxControlName, targetControlName, shouldUseCustomValidator]): void => {
      const checkboxControl = formGroup.get(checkboxControlName);
      const targetControl = formGroup.get(targetControlName);

      if (checkboxControl && targetControl) {
        const isChecked = checkboxControl.value === this.eQimaCheckboxState.CHECKED;

        // If validation is disabled, clear all validators
        if (!this.isValidationEnabled) {
          targetControl.clearValidators();
        } else {
          // Apply validators based on checkbox state
          if (isChecked) {
            if (shouldUseCustomValidator) {
              // For customDisclaimerAttachments, use custom validator
              targetControl.setValidators([Validators.required, this._attachmentsValidator]);
            } else {
              // For text fields, use standard required validator
              targetControl.setValidators([Validators.required]);
            }
          } else {
            targetControl.clearValidators();
          }
        }

        // Update validity and mark as touched to show validation errors
        targetControl.markAsTouched();
        targetControl.markAsDirty();
        targetControl.updateValueAndValidity();
      }
    });
  }

  /**
   * Update validators for transferResult related fields based on transferResult value and validation switch
   * When isTransferResult is true: transferResult related fields are required
   * When isTransferResult is false: transferResult related fields are not required
   * When validation is disabled: no validators are applied
   * @param {FormGroup} formGroup - The form group to update validators for
   * @param {boolean} isTransferResult - Whether transferResult is true or false
   * @private
   */
  private _updateTransferResultValidators(formGroup: FormGroup, isTransferResult: boolean): void {
    const transferResultTestNameControl = formGroup.get('transferResultTestName');
    const transferResultTestReportNumberControl = formGroup.get('transferResultTestReportNumber');
    const transferResultDateControl = formGroup.get('transferResultDate');

    // If validation is disabled, clear all validators
    if (!this.isValidationEnabled) {
      transferResultTestNameControl?.clearValidators();
      transferResultTestReportNumberControl?.clearValidators();
      transferResultDateControl?.clearValidators();
    } else {
      // Apply validators based on transferResult value
      if (isTransferResult) {
        // When transferResult is true, these fields are required:
        // transferResultTestName, transferResultTestReportNumber, transferResultDate
        transferResultTestNameControl?.setValidators([Validators.required]);
        transferResultTestReportNumberControl?.setValidators([Validators.required]);
        transferResultDateControl?.setValidators([Validators.required]);
      } else {
        // When transferResult is false, clear validators for these fields
        transferResultTestNameControl?.clearValidators();
        transferResultTestReportNumberControl?.clearValidators();
        transferResultDateControl?.clearValidators();
      }
    }

    // Update validity for transferResult related controls and mark as touched to show validation errors
    transferResultTestNameControl?.updateValueAndValidity();
    transferResultTestNameControl?.markAsTouched();
    transferResultTestReportNumberControl?.updateValueAndValidity();
    transferResultTestReportNumberControl?.markAsTouched();
    transferResultDateControl?.updateValueAndValidity();
    transferResultDateControl?.markAsTouched();
  }

  /**
   * Custom validator for reportTestPointList to ensure it's not empty array
   * @param {FormControl<IReportTestPoint[]>} control - The form control to validate
   * @returns {object | null} Validation error object or null if valid
   * @private
   */
  private _reportTestPointListValidator(control: FormControl<IReportTestPoint[]>): { [key: string]: boolean } | null {
    if (!control.value || !Array.isArray(control.value) || control.value.length === 0) {
      return { required: true };
    }

    return null;
  }

  /**
   * Custom validator for attachments to ensure it has at least one item
   * @param {FormControl<IAttachment[]>} control - The form control to validate
   * @returns {object | null} Validation error object or null if valid
   * @private
   */
  private _attachmentsValidator(control: FormControl<IAttachment[]>): { [key: string]: boolean } | null {
    if (!control.value || !Array.isArray(control.value) || control.value.length === 0) {
      return { required: true };
    }

    return null;
  }

  /**
   * Save current form group values to the FormArray
   * @private
   */
  private _saveCurrentFormGroupToArray(): void {
    if (!this.currentReportAllocationFormGroup || this.currentIndex >= this.tabsData.length) {
      return;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;
    const currentFormGroup = reportAllocationArray.at(this.currentIndex) as FormGroup;

    if (currentFormGroup) {
      // Copy current form group values to the corresponding position in FormArray
      const currentValue = this.currentReportAllocationFormGroup.getRawValue();

      currentFormGroup.patchValue(currentValue as Record<string, unknown>);
    }
  }

  /**
   * Initialize form array for report allocation list
   * @private
   */
  private _initializeReportAllocationForms(): void {
    if (!this.detailData?.reportAllocationList) {
      return;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    // Clear existing form array
    while (reportAllocationArray.length !== 0) {
      reportAllocationArray.removeAt(0);
    }

    // Add form groups for each report allocation
    this.detailData.reportAllocationList.forEach((item, _index): void => {
      // Note: We need to wait for testPointList to load before setting correct IDs
      // Temporarily set as empty array, update after testPointList is loaded
      const formGroup = new FormGroup({
        transferResult: new FormControl<boolean>(item.transferResult || false),
        subContract: new FormControl<boolean>(item.subContract || false),
        testResultId: new FormControl<string>(item.testResultId || ''),
        testResultText: new FormControl<string>(item.testResultText || ''),
        reportTestPointIdList: new FormControl<string>(''), // Added required validator
        reportTestPointList: new FormControl<IReportTestPoint[]>(item.reportTestPointList || []),
        attachments: new FormControl<IAttachment[]>(item.attachments ? item.attachments.map((att): IAttachment => this._convertToAttachment(att)) : []), // Add attachments field with existing data
        appendixStatementId: new FormControl<string>(item.appendixStatementId || ''),
        appendixStatementText: new FormControl<string>(item.appendixStatementText || ''),
        nameOfSubContractLab: new FormControl<string>(item.nameOfSubContractLab || ''),
        subContractReportNumber: new FormControl<string>(item.subContractReportNumber || ''),
        existingReport: new FormControl<string>(''),
        // new add disclaimer related fields
        disclaimerChecked: new FormControl<boolean>(item.disclaimerChecked || false),
        dataInformationChecked: new FormControl<EQimaCheckboxState>(this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).dataInformationChecked)),
        dataInformation: new FormControl<string>((item as unknown as Record<string, string>).dataInformation || ''),
        defectDescriptionChecked: new FormControl<EQimaCheckboxState>(this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).defectDescriptionChecked)),
        defectDescription: new FormControl<string>((item as unknown as Record<string, string>).defectDescription || ''),
        disclaimerReportNumberChecked: new FormControl<EQimaCheckboxState>(
          this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).disclaimerReportNumberChecked)
        ),
        disclaimerReportNumber: new FormControl<string>((item as unknown as Record<string, string>).disclaimerReportNumber || ''),
        // new add transfer result related fields
        transferResultTestName: new FormControl<string>(item.transferResultTestName || ''),
        transferResultTestReportNumber: new FormControl<string>(item.transferResultTestReportNumber || ''),
        transferResultDate: new FormControl<string>(item.transferResultDate || ''),
        // new add custom disclaimer related fields
        emptyValueDescriptionChecked: new FormControl<EQimaCheckboxState>(
          this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).emptyValueDescriptionChecked)
        ),
        customDisclaimerChecked: new FormControl<EQimaCheckboxState>(this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).customDisclaimerChecked)),
        customDisclaimerText: new FormControl<string>((item as unknown as Record<string, string>).customDisclaimerText || ''),
        customDisclaimerAttachmentChecked: new FormControl<EQimaCheckboxState>(
          this._convertBooleanToCheckboxState((item as unknown as Record<string, boolean>).customDisclaimerAttachmentChecked)
        ),
        customDisclaimerAttachments: new FormControl<IAttachment[]>(
          (item as unknown as Record<string, IUploadResultTableAttachment[]>).customDisclaimerAttachments
            ? (item as unknown as Record<string, IUploadResultTableAttachment[]>).customDisclaimerAttachments.map((att): IAttachment => this._convertToAttachment(att))
            : []
        ),
      });

      // Set initial conditional validators based on subContract and transferResult values
      this._updateConditionalValidators(formGroup, item.subContract || false);
      this._updateTransferResultValidators(formGroup, item.transferResult || false);
      // Set initial checkbox validators based on checkbox states
      this._updateCheckboxValidators(formGroup);

      // Mark controls as touched and dirty on initialization
      this._markReportAllocationControlsAsTouchedAndDirty(formGroup);

      // Add listener for subContract value changes to update validators dynamically
      const subContractControl = formGroup.get('subContract');

      if (subContractControl) {
        subContractControl.valueChanges.pipe(untilDestroyed(this)).subscribe((isSubContract: boolean | null): void => {
          this._updateConditionalValidators(formGroup, isSubContract || false);
        });
      }

      // Add listener for transferResult value changes to update validators dynamically
      const transferResultControl = formGroup.get('transferResult');

      if (transferResultControl) {
        transferResultControl.valueChanges.pipe(untilDestroyed(this)).subscribe((isTransferResult: boolean | null): void => {
          this._updateTransferResultValidators(formGroup, isTransferResult || false);
        });
      }

      // Add listener for existingReport value changes
      const existingReportControl = formGroup.get('existingReport');

      if (existingReportControl) {
        existingReportControl.valueChanges.pipe(untilDestroyed(this)).subscribe((value: string | null): void => {
          if (value && value !== this._lastProcessedExistingReportValue) {
            this._lastProcessedExistingReportValue = value;
            this.onUseExistingSubcontractReportChange(value);
          }
        });
      }

      const appendixStatementIdControl = formGroup.get('appendixStatementId');

      if (appendixStatementIdControl) {
        const initialValue = (appendixStatementIdControl.value as string | null) || null;

        if (initialValue) {
          const foundItem = this._appendixStatementList.find((item): boolean => item.id === initialValue);
          const appendixStatementKey = foundItem?.key || null;

          if (appendixStatementKey) {
            this._updateSubContractReportNumberControlState(formGroup, appendixStatementKey, true);
          } else {
            this._updateSubContractReportNumberControlState(formGroup, initialValue, false);
          }
        } else {
          this._updateSubContractReportNumberControlState(formGroup, null, false);
        }

        appendixStatementIdControl.valueChanges.pipe(untilDestroyed(this)).subscribe((value: string | null): void => {
          this._updateSubContractReportNumberControlState(formGroup, value, false);
        });
      }

      const checkboxControlNames = [
        'dataInformationChecked',
        'defectDescriptionChecked',
        'disclaimerReportNumberChecked',
        'customDisclaimerChecked',
        'customDisclaimerAttachmentChecked',
      ];

      checkboxControlNames.forEach((controlName): void => {
        const checkboxControl = formGroup.get(controlName);

        if (checkboxControl) {
          checkboxControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
            this._updateCheckboxValidators(formGroup);
          });
        }
      });

      reportAllocationArray.push(formGroup);
    });

    // Set initial current form group
    if (this.tabsData.length > 0) {
      // Ensure current index is within valid range
      if (this._initialCurrentIndex >= 0 && this._initialCurrentIndex < this.tabsData.length) {
        this.currentIndex = this._initialCurrentIndex;
      } else {
        this.currentIndex = 0;
      }

      this.currentReportAllocationFormGroup = this.getCurrentReportAllocationFormGroup();

      // Initialize current attachments if exist
      this._initializeCurrentAttachments();
    }
  }

  /**
   * Initialize current attachments from the first tab's data
   * @private
   */
  private _initializeCurrentAttachments(): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    const attachmentsValue = this.currentReportAllocationFormGroup.get('attachments')?.value;

    if (attachmentsValue && Array.isArray(attachmentsValue)) {
      this.currentAttachments = attachmentsValue;
      this.hasAttachments = attachmentsValue.length > 0;
    } else {
      this.currentAttachments = [];
      this.hasAttachments = false;
    }

    // Initialize custom disclaimer attachments
    const customDisclaimerAttachmentsValue = this.currentReportAllocationFormGroup.get('customDisclaimerAttachments')?.value;

    if (customDisclaimerAttachmentsValue && Array.isArray(customDisclaimerAttachmentsValue)) {
      this.currentCustomDisclaimerAttachments = customDisclaimerAttachmentsValue;
      this.hasCustomDisclaimerAttachments = customDisclaimerAttachmentsValue.length > 0;
    } else {
      this.currentCustomDisclaimerAttachments = [];
      this.hasCustomDisclaimerAttachments = false;
    }
  }

  /**
   * Convert IUploadResultTableAttachment to IAttachment
   * @param {IUploadResultTableAttachment} attachment - The attachment from detailData
   * @returns {IAttachment} The converted attachment
   * @private
   */
  private _convertToAttachment(attachment: IUploadResultTableAttachment): IAttachment {
    const fileUrl = attachment.fileUrl as unknown as IThumbnailImage;
    const fileUrlString = typeof fileUrl === 'string' ? fileUrl : fileUrl?.originalUrl || '';

    return {
      fileId: attachment.fileId || '',
      fileName: attachment.fileName || '',
      fileUrl: fileUrlString,
      id: attachment.id || '',
    };
  }

  /**
   * Mark specific controls as touched and dirty based on configuration
   * This method provides centralized control over whether controls should be marked as touched and dirty on initialization
   * Set isMarkControlsAsTouchedOnInit to false to disable this behavior globally
   * @param {FormControl[]} controls - Array of form controls to mark
   * @private
   */
  private _markControlsAsTouchedAndDirty(controls: FormControl[]): void {
    if (!this.isMarkControlsAsTouchedOnInit) {
      return;
    }

    controls.forEach((control): void => {
      if (control) {
        control.markAsTouched();
        control.markAsDirty();
      }
    });
  }

  /**
   * Mark main form controls as touched and dirty on initialization
   * @private
   */
  private _markMainFormControlsAsTouchedAndDirty(): void {
    const mainControls = [this.formGroup.get('invoiceNumberOfFoc'), this.formGroup.get('invoiceNumberOfTest'), this.formGroup.get('testReportingName')].filter(
      (control): control is FormControl => control !== null
    );

    this._markControlsAsTouchedAndDirty(mainControls);
  }

  /**
   * Mark report allocation form controls as touched and dirty on initialization
   * @param {FormGroup} formGroup - The form group to mark controls for
   * @private
   */
  private _markReportAllocationControlsAsTouchedAndDirty(formGroup: FormGroup): void {
    const reportAllocationControls = [
      formGroup.get('testResultId'),
      formGroup.get('reportTestPointList'),
      formGroup.get('reportTestPointIdList'),
      formGroup.get('appendixStatementId'),
      formGroup.get('nameOfSubContractLab'),
      formGroup.get('subContractReportNumber'),
      formGroup.get('attachments'),
      formGroup.get('transferResultTestName'),
      formGroup.get('transferResultTestReportNumber'),
      formGroup.get('transferResultDate'),
      formGroup.get('dataInformation'),
      formGroup.get('defectDescription'),
      formGroup.get('disclaimerReportNumber'),
    ].filter((control): control is FormControl => control !== null);

    this._markControlsAsTouchedAndDirty(reportAllocationControls);
  }

  /**
   * Re-apply validators for all form groups after testPointList is loaded
   * @private
   */
  private _reapplyValidatorsForAllFormGroups(): void {
    if (!this.detailData?.reportAllocationList) {
      return;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    this.detailData.reportAllocationList.forEach((_item, index): void => {
      const formGroup = reportAllocationArray.at(index) as FormGroup;

      if (formGroup) {
        // Re-apply conditional validators based on current subContract value
        const isSubContract = Boolean(formGroup.get('subContract')?.value);

        this._updateConditionalValidators(formGroup, isSubContract);
        // Re-apply transfer result validators
        const isTransferResult = Boolean(formGroup.get('transferResult')?.value);

        this._updateTransferResultValidators(formGroup, isTransferResult);

        // Re-apply checkbox validators
        this._updateCheckboxValidators(formGroup);
      }
    });
  }

  /**
   * Update reportTestPointIdList for all form groups based on loaded testPointList
   * @private
   */
  private _updateReportTestPointIdLists(): void {
    if (!this.detailData?.reportAllocationList) {
      return;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    this.detailData.reportAllocationList.forEach((item, _index): void => {
      const formGroup = reportAllocationArray.at(_index) as FormGroup;

      if (!formGroup) {
        return;
      }

      // Get breakdownTestPointId from current item's reportTestPointList
      const currentBreakdownTestPointIds = item.reportTestPointList?.map((point): string => point.breakdownTestPointId) || [];
      // Find matching IDs in testPointList
      const matchingIds: string[] = [];

      currentBreakdownTestPointIds.forEach((breakdownId): void => {
        const matchingItem = this.testPointList.find((testPoint): boolean => testPoint.breakdownTestPointId === breakdownId);

        if (matchingItem) {
          matchingIds.push(matchingItem.breakdownTestPointId as string);
        }
      });

      // Update form group's reportTestPointIdList as comma-separated string
      const matchingIdsString = matchingIds.join(',');

      formGroup.get('reportTestPointIdList')?.setValue(matchingIdsString);
    });

    // If there's a currently selected form group, update it
    if (this.currentReportAllocationFormGroup) {
      this.currentReportAllocationFormGroup = this.getCurrentReportAllocationFormGroup();

      // Update current attachments information after form group update
      this._updateCurrentAttachmentsFromFormGroup();
      // Update current custom disclaimer attachments information after form group update
      this._updateCurrentCustomDisclaimerAttachmentsFromFormGroup();
    }

    // Ensure current index is within valid range, reset to initial index or 0 if not
    if (this.currentIndex >= this.tabsData.length) {
      this.currentIndex = this._initialCurrentIndex < this.tabsData.length ? this._initialCurrentIndex : 0;
      this.currentReportAllocationFormGroup = this.getCurrentReportAllocationFormGroup();
      this._updateCurrentAttachmentsFromFormGroup();
      this._updateCurrentCustomDisclaimerAttachmentsFromFormGroup();
    }
  }

  /**
   * Update current attachments information from the current form group
   * @private
   */
  private _updateCurrentAttachmentsFromFormGroup(): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    const attachmentsValue = this.currentReportAllocationFormGroup.get('attachments')?.value;

    if (attachmentsValue && Array.isArray(attachmentsValue)) {
      this.currentAttachments = attachmentsValue;
      this.hasAttachments = attachmentsValue.length > 0;
    } else {
      this.currentAttachments = [];
      this.hasAttachments = false;
    }
  }

  /**
   * Update current custom disclaimer attachments information from the current form group
   * @private
   */
  private _updateCurrentCustomDisclaimerAttachmentsFromFormGroup(): void {
    if (!this.currentReportAllocationFormGroup) {
      return;
    }

    const attachmentsValue = this.currentReportAllocationFormGroup.get('customDisclaimerAttachments')?.value;

    if (attachmentsValue && Array.isArray(attachmentsValue)) {
      this.currentCustomDisclaimerAttachments = attachmentsValue;
      this.hasCustomDisclaimerAttachments = attachmentsValue.length > 0;
    } else {
      this.currentCustomDisclaimerAttachments = [];
      this.hasCustomDisclaimerAttachments = false;
    }
  }

  /**
   * Initialize the component
   * @private
   */
  private _init(): void {
    this.detailData = cloneDeep(this.dialogData.originData?.detailData) as IUploadResultTableFileData;
    this._routeValue = this.dialogData.originData?.routeValue as IMenuItem;
    this._orderId = this.dialogData?.extraIds?.[0] || '';
    // Get the passed current index, default to 0 if not provided
    this._initialCurrentIndex = (this.dialogData.originData?.currentIndex as number) || 0;
    this.isDataInit = true;

    // Initialize form values
    if (this.detailData) {
      this.formGroup.patchValue({
        invoiceNumberOfFoc: this.detailData.invoiceNumberOfFoc || 0,
        invoiceNumberOfTest: this.detailData.invoiceNumberOfTest || 0,
        testReportingName: this.detailData.testReportingName || '',
      });
    }

    this._setTabsData((this.detailData?.reportAllocationList as IUploadResultTableFileDataInterface[]) || []);

    this._getAppendixStatementList$()
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this._initializeReportAllocationForms();

        this.getTestPointList();
      });
    this._getSubContractReportList();

    // Mark main form controls as touched and dirty on initialization
    this._markMainFormControlsAsTouchedAndDirty();

    this._changeDetectorRef.detectChanges();
  }

  /**
   * Set tabs data from report allocation list
   * @param {IUploadResultTableFileDataInterface[]} data - The report allocation data
   * @private
   */
  private _setTabsData(data: IUploadResultTableFileDataInterface[]): void {
    this.tabsData = data.map(
      (item, index): ITabsData => ({
        key: item.id,
        label: item.reportName,
        isSelected: index === this._initialCurrentIndex, // Use the passed index to set selected state
        isShowLockedIcon: this._orderDetailService.isReportLocked(item.resultStatusCode),
      })
    );

    // Set current index to the passed index, ensure it's within valid range
    this.currentIndex = this._initialCurrentIndex < data.length ? this._initialCurrentIndex : 0;
  }

  /**
   * Update report allocation data from form values
   * @private
   */
  private _updateReportAllocationData(): void {
    if (!this.detailData?.reportAllocationList) {
      return;
    }

    const reportAllocationArray = this.formGroup.get('reportAllocationList') as FormArray;

    // Update all report allocation data from form array
    this.detailData.reportAllocationList.forEach((item, index): void => {
      const formGroup = reportAllocationArray.at(index) as FormGroup;

      if (formGroup) {
        const formValue = formGroup.getRawValue();

        // Update subContract property
        if ('subContract' in formValue) {
          (item as unknown as Record<string, unknown>).subContract = formValue.subContract;
        }

        if ('disclaimerChecked' in formValue) {
          (item as unknown as Record<string, unknown>).disclaimerChecked = formValue.disclaimerChecked;
        }

        if ('transferResult' in formValue) {
          (item as unknown as Record<string, unknown>).transferResult = formValue.transferResult;
        }

        item.testResultId = formValue.testResultId;
        item.testResultText = formValue.testResultText || '';
        item.reportTestPointList = formValue.reportTestPointList.map((point: IReportTestPoint): IReportTestPoint => {
          return {
            ...point,
            id: '',
          };
        });

        // Update attachments data
        // Always update attachments, even if it's empty array (for removal)
        (item as unknown as Record<string, unknown>).attachments = formValue.attachments.map((att: IAttachment): IUploadResultTableAttachment => {
          return omit(att, 'fileUrl');
        });

        // Update new subContract related fields
        if (formValue.subContract) {
          // If subContract is true, save the values
          (item as unknown as Record<string, unknown>).appendixStatementId = formValue.appendixStatementId;
          (item as unknown as Record<string, unknown>).appendixStatementText = formValue.appendixStatementText;
          (item as unknown as Record<string, unknown>).nameOfSubContractLab = formValue.nameOfSubContractLab;
          (item as unknown as Record<string, unknown>).subContractReportNumber = formValue.subContractReportNumber;
        } else {
          // If subContract is false, clear the subContract-related fields
          (item as unknown as Record<string, unknown>).appendixStatementId = '';
          (item as unknown as Record<string, unknown>).appendixStatementText = '';
          (item as unknown as Record<string, unknown>).nameOfSubContractLab = '';
          (item as unknown as Record<string, unknown>).subContractReportNumber = '';
        }

        // save disclaimer related fields only if disclaimerChecked is true
        if (formValue.disclaimerChecked) {
          (item as unknown as Record<string, unknown>).dataInformationChecked = this._convertCheckboxStateToBoolean(formValue.dataInformationChecked as EQimaCheckboxState);
          (item as unknown as Record<string, unknown>).dataInformation = item.dataInformationChecked ? formValue.dataInformation || '' : '';
          (item as unknown as Record<string, unknown>).defectDescriptionChecked = this._convertCheckboxStateToBoolean(formValue.defectDescriptionChecked as EQimaCheckboxState);
          (item as unknown as Record<string, unknown>).defectDescription = item.defectDescriptionChecked ? formValue.defectDescription || '' : '';
          (item as unknown as Record<string, unknown>).disclaimerReportNumberChecked = this._convertCheckboxStateToBoolean(
            formValue.disclaimerReportNumberChecked as EQimaCheckboxState
          );
          (item as unknown as Record<string, unknown>).disclaimerReportNumber = item.disclaimerReportNumberChecked ? formValue.disclaimerReportNumber || '' : '';
        } else {
          (item as unknown as Record<string, unknown>).dataInformationChecked = false;
          (item as unknown as Record<string, unknown>).dataInformation = '';
          (item as unknown as Record<string, unknown>).defectDescriptionChecked = false;
          (item as unknown as Record<string, unknown>).defectDescription = '';
          (item as unknown as Record<string, unknown>).disclaimerReportNumberChecked = false;
          (item as unknown as Record<string, unknown>).disclaimerReportNumber = '';
        }

        // Save custom disclaimer related fields (always save, not dependent on disclaimerChecked)
        (item as unknown as Record<string, unknown>).emptyValueDescriptionChecked = this._convertCheckboxStateToBoolean(
          formValue.emptyValueDescriptionChecked as EQimaCheckboxState
        );

        const isCustomDisclaimerChecked = this._convertCheckboxStateToBoolean(formValue.customDisclaimerChecked as EQimaCheckboxState);

        (item as unknown as Record<string, unknown>).customDisclaimerChecked = isCustomDisclaimerChecked;

        // Update customDisclaimerText only if customDisclaimerChecked is true, otherwise clear it
        if (isCustomDisclaimerChecked) {
          (item as unknown as Record<string, unknown>).customDisclaimerText = formValue.customDisclaimerText || '';
        } else {
          (item as unknown as Record<string, unknown>).customDisclaimerText = '';
        }

        const isCustomDisclaimerAttachmentChecked = this._convertCheckboxStateToBoolean(formValue.customDisclaimerAttachmentChecked as EQimaCheckboxState);

        (item as unknown as Record<string, unknown>).customDisclaimerAttachmentChecked = isCustomDisclaimerAttachmentChecked;

        // Update customDisclaimerAttachments only if customDisclaimerAttachmentChecked is true, otherwise clear it
        if (isCustomDisclaimerAttachmentChecked) {
          (item as unknown as Record<string, unknown>).customDisclaimerAttachments = (formValue.customDisclaimerAttachments as IAttachment[]).map(
            (att: IAttachment): IUploadResultTableAttachment => omit(att, 'fileUrl')
          );
        } else {
          (item as unknown as Record<string, unknown>).customDisclaimerAttachments = [];
        }

        if (formValue.transferResult) {
          (item as unknown as Record<string, unknown>).transferResultTestName = formValue.transferResultTestName || '';
          (item as unknown as Record<string, unknown>).transferResultTestReportNumber = formValue.transferResultTestReportNumber || '';
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          (item as unknown as Record<string, unknown>).transferResultDate = dayjs(formValue.transferResultDate).format('DD-MMM-YYYY') || '';
        } else {
          (item as unknown as Record<string, unknown>).transferResultTestName = '';
          (item as unknown as Record<string, unknown>).transferResultTestReportNumber = '';
          (item as unknown as Record<string, unknown>).transferResultDate = null;
        }

        // Clear text fields if corresponding ID fields are empty
        if (!item.appendixStatementId) {
          item.appendixStatementText = '';
        }

        if (!item.testResultId) {
          item.testResultText = '';
        }
      }
    });
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }

  private _getManualUploadUrl(wordFileId: string): void {
    const currentData = this.detailData?.reportAllocationList[this.currentIndex];

    // If resultStatusCode is resultSubmitted, directly download the file without calling the API
    if (currentData?.resultStatusCode === RESULT_STATUS_CODE.resultSubmitted || this._orderDetailService.isReportLocked(currentData?.resultStatusCode)) {
      // Find the attachment matching the fileId
      const attachment = this.currentAttachments.find((att): boolean => att.fileId === wordFileId);

      if (attachment?.fileUrl) {
        this._fileDownloadService.downloadFileWithThumbnail(attachment.fileName || 'download', attachment.fileUrl);
      } else if (this.currentAttachments[0]?.fileUrl) {
        // Fallback to first attachment if exact match not found
        this._fileDownloadService.downloadFileWithThumbnail(this.currentAttachments[0].fileName || 'download', this.currentAttachments[0].fileUrl);
      }

      return;
    }

    this._appOverLayService.updateIsLoading(true);
    this._onlineEditService
      .getManualUploadOnlineEditUrl$(currentData?.id || '', currentData?.reportTestId || '', wordFileId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (url: string): void => {
          this._window.open(url, '_blank');
          this._appOverLayService.updateIsLoading(false);
        },
        error: (): void => {
          this._fileDownloadService.downloadFileWithThumbnail(this.currentAttachments[0]?.fileName || 'download', this.currentAttachments[0]?.fileUrl);
        },
      });
  }
}
