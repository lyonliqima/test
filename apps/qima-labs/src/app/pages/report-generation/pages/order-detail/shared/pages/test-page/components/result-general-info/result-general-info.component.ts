import { TestResultService } from '../../../../services/test-result.service';
import { ISubContractParameter } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/sub-contract-parameter.interface';
import { ISubContractTestPoint } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/sub-contract-test-point.interface';
import { ITestResultGeneralInfo } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-general-info.interface';
import {
  IAttachmentFile,
  ISubcontractReportTestPoint,
  ITestAnalyticalMethodItem,
  ITestMethodItem,
  ITestResultResponse,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-response.interface';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { EDepartmentLabel } from '@qima-labs/app/shared/models/enums/department-label.enum';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { EDocType } from '@qsp-ui-library/models/enums/doc-type.enum';
import { EOrientation } from '@qsp-ui-library/models/enums/orientation.enum';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ControlsOf, FormControl } from '@ngneat/reactive-forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  EQimaInputSize,
  EQimaMimeType,
  EQimaSnackbarType,
  IQimaFile,
  IQimaTreeNode,
  QimaButtonModule,
  QimaChipModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputDateModule,
  QimaInputFileSelectModule,
  QimaInputGroupModule,
  QimaInputLabelModule,
  QimaInputNumberModule,
  QimaInputRadioGroupModule,
  QimaInputRadioModule,
  QimaInputSearchSelectModule,
  QimaInputSelectModule,
  QimaInputSwitchModule,
  QimaInputTextareaModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
} from '@qima/ngx-qima';
import { cloneDeep, omit } from 'lodash/index';
import { finalize, forkJoin, Observable, of, Subject } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-result-general-info',
  standalone: true,
  providers: [TestResultService, UploadService, AppOrderService, AppSnackbarService],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    QimaInputTextModule,
    QimaInputNumberModule,
    QimaInputTextareaModule,
    QimaInputDateModule,
    QimaInputSelectModule,
    QimaInputSearchSelectModule,
    QimaInputFileSelectModule,
    QimaFileModule,
    QimaChipModule,
    QimaIconModule,
    FormItemModule,
    DropdownSelectComponent,
    DialogHeaderModule,
    QimaMenuModule,
    QimaMenuItemTextModule,
    QimaButtonModule,
    QimaInputSwitchModule,
    QimaInputRadioGroupModule,
    QimaInputGroupModule,
    QimaInputRadioModule,
    QimaInputLabelModule,
    LoadingDirective,
    QimaInputCheckboxModule,
  ],
  templateUrl: './result-general-info.component.html',
  styleUrl: './result-general-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ResultGeneralInfoComponent implements OnInit, OnDestroy {
  /**
   * @description
   * if is editMode
   * @type { boolean }
   * @default true
   */
  @Input('resultGeneralInfoIsEditMode')
  public isEditMode: boolean = true;

  /**
   * @description
   * Department
   * @type { string }
   * @default ''
   */
  @Input('resultGeneralInfoDepartment')
  public department: string = '';

  /**
   * @description
   * OrderId
   * @type { string }
   * @default ''
   */
  @Input('resultGeneralInfoOrderId')
  public orderId: string = '';

  /**
   * @description
   * OrderTestId
   * @type { string }
   * @default ''
   */
  @Input('resultGeneralInfoOrderTestId')
  public orderTestId: string = '';

  /**
   * @description
   * TestId
   * @type { string }
   * @default ''
   */
  @Input('resultGeneralInfoTestId')
  public testId: string = '';

  @Output() public readonly closeDialog = new EventEmitter<void>();

  public eQimaCheckboxState = EQimaCheckboxState;
  public testGeneralInfoForm: FormGroup<ControlsOf<ITestResultGeneralInfo>> | undefined = undefined;
  public readonly appForm = { formItemOrientation: EOrientation };
  public readonly inputSize = EQimaInputSize;
  public readonly eDepartmentLabel = EDepartmentLabel;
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
    // eslint-disable-next-line @typescript-eslint/naming-convention
    REPORT_NUMBER: [], // TODO: confirm REPORT_NUMBER how to get the dropdown list data
  };

  public subContractTestPointOptions: IQimaTreeNode[] = [];
  public subContractParameterOptions: IQimaTreeNode[] = [];

  public testResultData: ITestResultResponse | null = null;
  public accept: EQimaMimeType[] = '.doc,.docx'.split(',') as EQimaMimeType[];
  public noteAttachments: IAttachmentFile[] = [];
  public remarkAttachments: IAttachmentFile[] = [];
  public images = LOCAL_IMAGES;
  public isLoading: boolean = false;
  public isDisclaimerTransferStatementSelect: boolean = false;
  public switchType = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    DISCLAIMER: '1',
    // eslint-disable-next-line @typescript-eslint/naming-convention
    TRANSFER_RESULT: '2',
  };

  private readonly _destroy$: Subject<void> = new Subject<void>();
  private _subContractTestPointList: ISubContractTestPoint[] = [];
  private _subContractParameterList: ISubContractParameter[] = [];

  /**
   * Checkbox field mappings for validation
   */
  private readonly _checkboxFieldMappings = [
    {
      checkboxControl: 'dataInformationCheckbox',
      fieldControl: 'dataInformation',
      checkedField: 'dataInformationChecked',
    },
    {
      checkboxControl: 'defectDescriptionCheckbox',
      fieldControl: 'defectDescription',
      checkedField: 'defectDescriptionChecked',
    },
    {
      checkboxControl: 'disclaimerReportNumberCheckbox',
      fieldControl: 'disclaimerReportNumber',
      checkedField: 'disclaimerReportNumberChecked',
    },
  ] as const;

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA)
    public readonly dialogData: IAbstractTableDialog & {
      department?: string;
      orderId?: string;
      orderTestId?: string;
      testId: string;
      testResultData: ITestResultResponse;
    },
    public readonly qimaInput: QimaInputService,
    public readonly qimaButton: QimaButtonService,
    public readonly changeDetectorRef: ChangeDetectorRef,
    @Inject(WINDOW) private readonly _window: IMyWindow,
    private readonly _formBuilder: FormBuilder,
    private readonly _testResultService: TestResultService,
    private readonly _uploadService: UploadService,
    private readonly _appOrderService: AppOrderService,
    private readonly _snackbarService: AppSnackbarService
  ) {
    this.testId = this.dialogData.testId || '';
    this.orderTestId = this.dialogData.orderTestId || '';
    this.orderId = this.dialogData.orderId || '';
    this.testResultData = cloneDeep(this.dialogData.testResultData);
  }

  public ngOnInit(): void {
    this._initForm();
    this._initData();
  }

  public ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  public close(isReLoad: boolean = false): void {
    this.closeDialog.emit();
    this._dialogRef.close(isReLoad);
  }

  public submit(): void {
    this.testGeneralInfoForm?.markAllAsTouched();

    if (this.testGeneralInfoForm?.valid && this.testResultData) {
      this.isLoading = true;
      let saveData = {
        ...this.testResultData,
        testId: this.testId,
        orderId: this.orderId,
        ...this.testGeneralInfoForm?.value,
      };

      // Convert form data to proper structure
      this._convertToSaveData(saveData);

      // Remove fields that are not needed for general info save
      saveData = omit(saveData, ['testMethodIds', 'testAnalyticalMethodIds', 'subcontractReportTestPointIds', 'subContractParameter']);

      this._testResultService
        .saveTestGeneralInfo$(this.orderTestId, saveData as ITestResultGeneralInfo)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (_response): void => {
            this.isLoading = false;
            this._snackbarService.showSnackbar('COMMON.SAVE_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
            this.close(true);
          },
          error: (error): void => {
            this.isLoading = false;
            console.error('Save test general info failed:', error);
            this._snackbarService.showSnackbar('COMMON.SAVE_FAILED', EQimaSnackbarType.ERROR, 3000);
          },
        });
    }
  }

  public onSwitchClick(type: string): void {
    if (type === this.switchType.DISCLAIMER) {
      console.log(this.testGeneralInfoForm?.value);
      this.changeDetectorRef.markForCheck();
    }
  }

  public uploadFiles$(sourceId: string, file: IQimaFile[], fileType: EDocType): Observable<IFileResponse[]> {
    return this._uploadService.uploadFileBase$(sourceId, fileType, file);
  }

  public onNoteFileSelected(files: IQimaFile[]): void {
    if (files && files.length > 0) {
      const file = files[0];

      // Check file type
      if (!file.name.toLowerCase().endsWith('.doc') && !file.name.toLowerCase().endsWith('.docx')) {
        this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED', EQimaSnackbarType.WARNING);

        return;
      }

      // Upload file to server
      this.isLoading = true;
      const docType = EDocType.REPORT_TEST_RESULT_NOTE;

      this.uploadFiles$(this.testResultData?.id || '', files, docType)
        .pipe(
          untilDestroyed(this),
          finalize((): void => {
            this.isLoading = false;

            this.changeDetectorRef.markForCheck();
          })
        )
        .subscribe({
          next: (res: IFileResponse[]): void => {
            this.isLoading = false;

            if (res && res.length > 0) {
              const uploadedFile: IFileResponse = res[0] as IFileResponse;

              uploadedFile.s3Url = files[0].url;

              const attachment: IAttachmentFile = {
                fileId: uploadedFile.id || `file_${Date.now()}`,
                fileName: uploadedFile.fileName || files[0].name,
                fileType: 'REPORT_TEST_RESULT_NOTE',
                fileUrl: null,
                id: uploadedFile.id || `file_${Date.now()}`,
                sourceId: this.testResultData?.id || '',
                sourceType: 'REPORT',
              };

              // Replace existing file (only one file allowed)
              this.noteAttachments = [attachment];

              if (this.testResultData) {
                this.testResultData.noteAttachmentList = [attachment];
              }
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

  public onRemarkFileSelected(files: IQimaFile[]): void {
    if (files && files.length > 0) {
      const file = files[0];

      // Check file type
      if (!file.name.toLowerCase().endsWith('.doc') && !file.name.toLowerCase().endsWith('.docx')) {
        this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED', EQimaSnackbarType.WARNING);

        return;
      }

      // Upload file to server
      this.isLoading = true;
      const docType = EDocType.REPORT_TEST_RESULT_NOTE_MARK;

      this.uploadFiles$(this.testResultData?.id || '', files, docType)
        .pipe(
          untilDestroyed(this),
          finalize((): void => {
            this.isLoading = false;
            this.changeDetectorRef.markForCheck();
          })
        )
        .subscribe({
          next: (res: IFileResponse[]): void => {
            this.isLoading = false;

            if (res && res.length > 0) {
              const uploadedFile: IFileResponse = res[0] as IFileResponse;

              uploadedFile.s3Url = files[0].url;

              const attachment: IAttachmentFile = {
                fileId: uploadedFile.id || `file_${Date.now()}`,
                fileName: uploadedFile.fileName || files[0].name,
                fileType: 'REPORT_TEST_RESULT_NOTE_MARK',
                fileUrl: null,
                id: uploadedFile.id || `file_${Date.now()}`,
                sourceId: this.testResultData?.id || '',
                sourceType: 'REPORT',
              };

              // Replace existing file (only one file allowed)
              this.remarkAttachments = [attachment];

              if (this.testResultData) {
                this.testResultData.remarkAttachmentList = [attachment] as IAttachmentFile[];
              }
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

  public onRemoveClick(type: string, _attachment: IAttachmentFile, index: number): void {
    if (type === 'noteAttachments') {
      this.noteAttachments.splice(index, 1);
    } else if (type === 'remarkAttachments') {
      this.remarkAttachments.splice(index, 1);
    }
  }

  private _initForm(): void {
    this.testGeneralInfoForm = this._formBuilder.group<ControlsOf<ITestResultGeneralInfo>>({
      invoiceNumberOfTest: new FormControl(0, [Validators.required]),
      invoiceNumberOfFoc: new FormControl(0, [Validators.required]),
      subcontractReportTestPointIds: new FormControl(''),
      subContractParameter: new FormControl(''),
      testReportingName: new FormControl('', [Validators.required]),
      testMethodIds: new FormControl('', [Validators.required]),
      testAnalyticalMethodIds: new FormControl(''),
      resultTableTitle: new FormControl(''),
      simulantId: new FormControl(''),
      temperatureId: new FormControl(''),
      durationId: new FormControl(''),
      note: new FormControl(''),
      remark: new FormControl(''),
      reportDate: new FormControl(''),
      failureRemark: new FormControl(''),
      dataInformation: new FormControl(''),
      transferResult: new FormControl(false),
      disclaimerReportNumber: new FormControl(''),
      dataInformationChecked: new FormControl(false),
      defectDescription: new FormControl(''),
      defectDescriptionChecked: new FormControl(false),
      disclaimerChecked: new FormControl(false),
      disclaimerReportNumberChecked: new FormControl(false),
      dataInformationCheckbox: new FormControl(EQimaCheckboxState.UNCHECKED),
      defectDescriptionCheckbox: new FormControl(EQimaCheckboxState.UNCHECKED),
      disclaimerCheckbox: new FormControl(EQimaCheckboxState.UNCHECKED),
      disclaimerReportNumberCheckbox: new FormControl(EQimaCheckboxState.UNCHECKED),
    }) as unknown as FormGroup<ControlsOf<ITestResultGeneralInfo>>;

    // Subscribe to checkbox value changes for validation
    this._setupCheckboxValidation();
  }

  private _initData(): void {
    if (!this.orderId || !this.orderTestId || !this.testId) {
      this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.PARAMETER_ERROR');

      return;
    }

    this._fetchTestPointList();

    const categoryDataConfig$ = this._appOrderService.batchGetCategoryDataConfigByKey$('TEST_METHOD,ANALYTICAL_METHOD,SIMULANT,TEMPERATURE,DURATION,TEST_RESULT'.split(','));
    const subContractParameterOptions$ = this.orderTestId ? this._testResultService.getSubContractParameterOptionsList$(this.orderTestId) : of([]);

    forkJoin({
      // eslint-disable-next-line rxjs/finnish
      categoryDataConfig: categoryDataConfig$,
      // eslint-disable-next-line rxjs/finnish
      subContractParameterList: subContractParameterOptions$,
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ categoryDataConfig, subContractParameterList }): void => {
          // Process category data config
          if (categoryDataConfig?.length) {
            categoryDataConfig.forEach((item): void => {
              if (this.optionsMap[item.key]) {
                this.optionsMap[item.key] =
                  item.dataConfigValueList?.map(
                    (dataItem): ISimpleSelectItem => this._getTreeNode(dataItem.id as string, dataItem.value as string, dataItem.value) as ISimpleSelectItem
                  ) || [];
              }
            });
          }

          if (subContractParameterList?.length) {
            this._subContractParameterList = subContractParameterList;
            this.subContractParameterOptions = subContractParameterList.map(
              (o: ISubContractParameter): IQimaTreeNode => this._getTreeNode(o.id || '', o.reportingName || '', o.reportingName || '')
            );
          }

          if (this.testResultData) {
            this.testResultData.subContractParameter = this.testResultData.testReportSubContractTestParameterList
              .map((o: ISubContractParameter): string => o.parameterId)
              .join(',');
            this.testResultData.testMethodIds = this.testResultData.testMethodList.map((o: ITestMethodItem): string => o.value.id).join(',');
            this.testResultData.testAnalyticalMethodIds = this.testResultData.testAnalyticalMethodList.map((o: ITestAnalyticalMethodItem): string => o.value.id).join(',');
            this.testResultData.subcontractReportTestPointIds = this.testResultData.subcontractReportTestPointList
              .map((o: ISubcontractReportTestPoint): string => o.breakdownTestPointId)
              .join(',');
            this.testResultData.subContractParameterTexts = this.testResultData.testReportSubContractTestParameterList
              .map((o: ISubContractParameter): string => o.reportingName || '')
              .join(',');
            this.testResultData.testMethodTexts = this.testResultData.testMethodList.map((o: ITestMethodItem): string => o.value.value).join(',');
            this.testResultData.testAnalyticalMethodTexts = this.testResultData.testAnalyticalMethodList.map((o: ITestAnalyticalMethodItem): string => o.value.id).join(',');
            this.testResultData.subContractTestPointTexts = this.testResultData.subcontractReportTestPointList
              .map((o: ISubcontractReportTestPoint): string => o.breakdownTestPoint)
              .join(',');

            // Initialize note and remark attachments
            if (this.testResultData.noteAttachmentList && this.testResultData.noteAttachmentList.length > 0) {
              this.noteAttachments = this.testResultData.noteAttachmentList;
            }

            if (this.testResultData.remarkAttachmentList && this.testResultData.remarkAttachmentList.length > 0) {
              this.remarkAttachments = this.testResultData.remarkAttachmentList;
            }

            // fix some property is null from api
            this.testGeneralInfoForm?.patchValue({
              invoiceNumberOfTest: this.testResultData.invoiceNumberOfTest || 0,
              invoiceNumberOfFoc: this.testResultData.invoiceNumberOfFoc || 0,
              subcontractReportTestPointIds: this.testResultData.subcontractReportTestPointIds || '',
              subContractParameter: this.testResultData.subContractParameter || '',
              testReportingName: this.testResultData.testReportingName || '',
              testMethodIds: this.testResultData.testMethodIds || '',
              testAnalyticalMethodIds: this.testResultData.testAnalyticalMethodIds || '',
              resultTableTitle: this.testResultData.resultTableTitle || '',
              simulantId: this.testResultData.simulantId || '',
              temperatureId: this.testResultData.temperatureId || '',
              durationId: this.testResultData.durationId || '',
              note: this.testResultData.note || '',
              remark: this.testResultData.remark || '',
              reportDate: this.testResultData.reportDate || '',
              failureRemark: this.testResultData.failureRemark || '',
              dataInformation: this.testResultData.dataInformation || '',
              transferResult: this.testResultData.transferResult || false,
              disclaimerReportNumber: this.testResultData.disclaimerReportNumber || '',
              dataInformationChecked: this.testResultData.dataInformationChecked || false,
              defectDescription: this.testResultData.defectDescription || '',
              defectDescriptionChecked: this.testResultData.defectDescriptionChecked || false,
              disclaimerChecked: this.testResultData?.disclaimerChecked || false,
              disclaimerReportNumberChecked: this.testResultData.disclaimerReportNumberChecked || false,
              disclaimerCheckbox: this.testResultData.disclaimerChecked ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED,
              dataInformationCheckbox: this.testResultData.dataInformationChecked ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED,
              defectDescriptionCheckbox: this.testResultData.defectDescriptionChecked ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED,
              disclaimerReportNumberCheckbox: this.testResultData.disclaimerReportNumberChecked ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED,
            });

            // Re-apply validation after setting checkbox states
            this._reapplyCheckboxValidation();

            this.changeDetectorRef.markForCheck();
          }
        },
        error: (): void => {
          this.isLoading = false;
        },
      });
  }

  private _convertToSaveData(testResultData: ITestResultResponse | null): void {
    if (!this.testGeneralInfoForm || !testResultData) {
      return;
    }

    const formValue = this.testGeneralInfoForm.value;

    // 1. get subContractParameter to testReportSubContractTestParameterList
    // using subContractParameterOptions to find parameterId
    if (formValue.subContractParameter) {
      const parameterIds = formValue.subContractParameter.split(',');

      testResultData.testReportSubContractTestParameterList = parameterIds
        .map((parameterId: string): ISubContractParameter | null => {
          const foundParameter = this._subContractParameterList.find((option): boolean => option.id === parameterId);

          if (foundParameter) {
            return {
              id: '',
              testId: this.testId,
              testResultId: testResultData.id,
              orderTestParameterId: foundParameter.parameterId,
              limitUnit: '',
              limitValue: '',
              parameterName: foundParameter.reportingName || '',
              applicability: false,
              parameterId: foundParameter.id,
              assignmentDetailId: '',
              casNo: '',
              name: foundParameter.reportingName || '',
            } as ISubContractParameter;
          }

          return null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    } else {
      testResultData.testReportSubContractTestParameterList = [];
    }

    // 2. get testMethodIds to testMethodList
    if (formValue.testMethodIds) {
      const methodIds = formValue.testMethodIds.split(',');

      testResultData.testMethodList = methodIds
        .map((methodId: string): ITestMethodItem | null => {
          const foundMethod = this.optionsMap['TEST_METHOD'].find((option): boolean => option.id === methodId);

          if (foundMethod) {
            return {
              id: '',
              testId: this.testId,
              testResultId: testResultData.id,
              value: {
                categoryId: foundMethod.id,
                categoryKey: foundMethod.key || null,
                categoryName: foundMethod.name || null,
                description: foundMethod.name || null,
                id: foundMethod.id,
                isSynRelevantTestsOrders: false,
                key: foundMethod.key || '',
                num: null,
                sequence: '',
                synRelevantTestsOrders: false,
                value: foundMethod.value || '',
              },
            } as unknown as ITestMethodItem;
          }

          return null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    } else {
      testResultData.testMethodList = [];
    }

    // 3. get testAnalyticalMethodIds to testAnalyticalMethodList
    if (formValue.testAnalyticalMethodIds) {
      const analyticalMethodIds = formValue.testAnalyticalMethodIds.split(',');

      testResultData.testAnalyticalMethodList = analyticalMethodIds
        .map((analyticalMethodId: string): ITestAnalyticalMethodItem | null => {
          const foundMethod = this.optionsMap['ANALYTICAL_METHOD'].find((option): boolean => option.id === analyticalMethodId);

          if (foundMethod) {
            return {
              id: '',
              testId: this.testId,
              testResultId: testResultData.id,
              value: {
                categoryId: foundMethod.id,
                categoryKey: foundMethod.key || '',
                categoryName: foundMethod.name,
                description: foundMethod.name,
                id: foundMethod.id,
                isSynRelevantTestsOrders: false,
                key: foundMethod.key || '',
                num: null,
                sequence: '',
                synRelevantTestsOrders: false,
                value: foundMethod.value || '',
              },
            } as unknown as ITestAnalyticalMethodItem;
          }

          return null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    } else {
      testResultData.testAnalyticalMethodList = [];
    }

    // 4. get subcontractReportTestPointIds to subcontractReportTestPointList
    if (formValue.subcontractReportTestPointIds) {
      const testPointIds = formValue.subcontractReportTestPointIds.split(',');

      testResultData.subcontractReportTestPointList = testPointIds
        .map((testPointId: string): ISubcontractReportTestPoint | null => {
          const foundTestPoint = this._subContractTestPointList.find((item): boolean => item.id === testPointId);

          if (foundTestPoint) {
            return {
              id: '',
              reportTestId: '',
              breakdownId: foundTestPoint.breakdownId,
              breakdownTestPointId: foundTestPoint.id,
              breakdownTestPoint: foundTestPoint.testPoint || '',
            } as ISubcontractReportTestPoint;
          }

          return null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    } else {
      testResultData.subcontractReportTestPointList = [];
    }

    // 5.simulant text,temperature text,duration text
    testResultData.simulantText = this.optionsMap['SIMULANT'].find((o): boolean => o.id === testResultData.simulantId)?.name || '';
    testResultData.temperatureText = this.optionsMap['TEMPERATURE'].find((o): boolean => o.id === testResultData.temperatureId)?.name || '';
    testResultData.durationText = this.optionsMap['DURATION'].find((o): boolean => o.id === testResultData.durationId)?.name || '';

    testResultData.simulantId = testResultData.simulantId === null ? '' : testResultData.simulantId;
    testResultData.temperatureId = testResultData.temperatureId === null ? '' : testResultData.temperatureId;
    testResultData.durationId = testResultData.durationId === null ? '' : testResultData.durationId;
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
          this._subContractTestPointList = testPointList;
          this.subContractTestPointOptions = testPointList.map(
            (testPoint): IQimaTreeNode => this._getTreeNode(testPoint.id || '', testPoint.testPoint, testPoint.testPoint, testPoint.testPoint)
          );
        }
      });
  }

  private _getTreeNode(id: string, label: string, value: string, key?: string): IQimaTreeNode {
    return { id, label, value, key: key ?? value, name: value, level: 0 };
  }

  /**
   * Setup validation logic for checkbox-controlled fields
   */
  private _setupCheckboxValidation(): void {
    if (!this.testGeneralInfoForm) {
      return;
    }

    // Setup validation for each checkbox-field pair
    this._checkboxFieldMappings.forEach(({ checkboxControl, fieldControl, checkedField }): void => {
      this._setupFieldValidation(checkboxControl, fieldControl, checkedField);
    });
  }

  /**
   * Setup validation for a specific checkbox-field pair
   * @param {string} checkboxControlName - The name of the checkbox form control
   * @param {string} fieldControlName - The name of the field form control
   * @param {string} checkedFieldName - The name of the boolean checked field
   */
  private _setupFieldValidation(checkboxControlName: string, fieldControlName: string, checkedFieldName: string): void {
    const checkboxControl = this.testGeneralInfoForm?.get(checkboxControlName);
    const fieldControl = this.testGeneralInfoForm?.get(fieldControlName);

    if (!checkboxControl || !fieldControl) {
      return;
    }

    // Set initial validation based on current checkbox state
    const initialCheckboxState = checkboxControl.value;
    const isInitiallyChecked = initialCheckboxState === EQimaCheckboxState.CHECKED;

    fieldControl.setValidators(isInitiallyChecked ? [Validators.required] : []);
    fieldControl.updateValueAndValidity();

    checkboxControl.valueChanges.pipe(untilDestroyed(this)).subscribe((checkboxState: EQimaCheckboxState): void => {
      const isChecked = checkboxState === EQimaCheckboxState.CHECKED;

      // Add/remove validation based on checkbox state
      fieldControl.setValidators(isChecked ? [Validators.required] : []);
      // Update validation status
      fieldControl.updateValueAndValidity();

      // Update the corresponding boolean checked field
      this.testGeneralInfoForm?.patchValue({
        [checkedFieldName]: isChecked,
      });

      // Trigger change detection
      this.changeDetectorRef.markForCheck();
    });
  }

  /**
   * Re-apply validation for all checkbox-controlled fields
   */
  private _reapplyCheckboxValidation(): void {
    this._checkboxFieldMappings.forEach(({ checkboxControl, fieldControl }): void => {
      const checkboxCtrl = this.testGeneralInfoForm?.get(checkboxControl);
      const fieldCtrl = this.testGeneralInfoForm?.get(fieldControl);

      if (checkboxCtrl && fieldCtrl) {
        const isChecked = checkboxCtrl.value === EQimaCheckboxState.CHECKED;

        fieldCtrl.setValidators(isChecked ? [Validators.required] : []);
        fieldCtrl.updateValueAndValidity();
      }
    });
  }
}
