import { ResultGeneralInfoComponent } from './result-general-info.component';
import { TestResultService } from '../../../../services/test-result.service';
import { ISubContractParameter } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/sub-contract-parameter.interface';
import { ISubContractTestPoint } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/sub-contract-test-point.interface';
import { ITestResultGeneralInfo } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-general-info.interface';
import { IAttachmentFile, ITestResultResponse } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-response.interface';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { EDocType } from '@qsp-ui-library/models/enums/doc-type.enum';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { ChangeDetectorRef } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaSnackbarType, IQimaFile, QimaSnackbarService } from '@qima/ngx-qima';
import { of, throwError } from 'rxjs';

describe('resultGeneralInfoComponent', () => {
  let spectator: Spectator<ResultGeneralInfoComponent>;
  let mockDialogRef: jest.Mocked<DialogRef<unknown>>;
  let mockChangeDetectorRef: jest.Mocked<ChangeDetectorRef>;
  let mockUploadService: jest.Mocked<UploadService>;
  let mockWindow: jest.Mocked<IMyWindow>;
  let mockFormBuilder: jest.Mocked<FormBuilder>;

  const mockTestResultData: ITestResultResponse = {
    id: 'test-result-id',
    orderId: 'order-id',
    orderTestId: 'order-test-id',
    testId: 'test-id',
    testMethodIds: '',
    testAnalyticalMethodIds: '',
    subcontractReportTestPointIds: '',
    invoiceNumberOfTest: 10,
    invoiceNumberOfFoc: 5,
    testReportingName: 'Test Reporting',
    resultTableTitle: 'Result Table',
    note: 'Test note',
    remark: 'Test remark',
    failureRemark: 'Failure remark',
    dataInformation: 'Data info',
    dataInformationChecked: false,
    defectDescription: 'Defect desc',
    defectDescriptionChecked: false,
    disclaimerChecked: false,
    disclaimerReportNumber: '',
    disclaimerReportNumberChecked: false,
    simulantId: '',
    temperatureId: '',
    durationId: '',
    formId: '',
    formInstruction: '',
    formLabel: '',
    formName: '',
    overallResult: '',
    templateId: '',
    reportTemplateId: '',
    testAssignmentDetailId: '',
    testName: '',
    testResult: 0,
    testRound: 1,
    webFormId: '',
    testAnalyticalMethodList: [],
    testMethodList: [],
    subcontractReportTestPointList: [],
    testReportSubContractTestParameterList: [],
    records: [],
    resultTables: [],
    standaloneFields: [],
    reportAllocationList: null,
    reportTemplate: {} as any,
    noteAttachmentList: [],
    remarkAttachmentList: [],
    testResultStatus: 0,
    reportDate: '2024-01-01',
    transferResult: false,
  };

  const mockDialogData = {
    testId: 'test-id',
    orderTestId: 'order-test-id',
    orderId: 'order-id',
    testResultData: mockTestResultData,
    dialogFormData: {},
    title: 'Dialog Title',
  };

  const mockFileResponse: IFileResponse = {
    id: 'file-123',
    fileName: 'test-file.doc',
    s3Url: 'https://example.com/test-file.doc',
    fileSize: 1024,
    bucket: 'test-bucket',
    comments: '',
    content: '',
    contentType: 'application/msword',
    createBy: 'user',
    createTime: '2024-01-01',
    fileMd5: 'abc123',
    fileType: 'doc',
    objectKey: 'test-file.doc',
    srcId: 'src-123',
    updateTime: '2024-01-01',
    version: 1,
  };

  const mockQimaFile: IQimaFile = {
    name: 'test-file.doc',
    size: 1024,
    type: 'application/msword',
    url: 'https://example.com/test-file.doc',
    lastModified: 1761880654913,
  } as IQimaFile;

  const mockSubContractTestPoint: ISubContractTestPoint = {
    id: 'test-point-1',
    breakdownId: 'breakdown-1',
    testPoint: 'Test Point 1',
    overallResult: null,
  };

  const mockSubContractParameter: ISubContractParameter = {
    id: 'parameter-1',
    parameterId: 'param-id-1',
    reportingName: 'Parameter 1',
    name: 'Parameter 1',
    applicability: true,
    assignmentDetailId: 'assign-1',
    casNo: '',
    limitUnit: '',
    limitValue: '',
    orderTestParameterId: 'order-param-1',
    parameterName: 'Parameter 1',
  };
  const mockQimaSnackbarService = {
    showSnackbar: jest.fn(),
    open: jest.fn(),
  };
  const createComponent = createComponentFactory({
    component: ResultGeneralInfoComponent,
    providers: [
      {
        provide: QimaSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
          open: jest.fn(),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          instant: jest.fn().mockImplementation((key: string) => {
            /* eslint-disable @typescript-eslint/naming-convention */
            const translations: Record<string, string> = {
              'COMMON.SAVE_SUCCESS': 'Save successful',
              'COMMON.SAVE_FAILED': 'Save failed',
              'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_ONE_FILE_ALLOWED': 'Only one file is allowed',
              'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED': 'Only DOC files are allowed',
              'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.FILE_UPLOAD_ERROR': 'File upload error',
            };
            /* eslint-enable @typescript-eslint/naming-convention */

            return translations[key] || key;
          }),
        },
      },
      {
        provide: DialogRef,
        useValue: {
          close: jest.fn(),
        },
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      },
      {
        provide: FormBuilder,
        useValue: {
          group: jest.fn().mockReturnValue({
            get: jest.fn().mockReturnValue({
              value: '',
              setValue: jest.fn(),
              setValidators: jest.fn(),
              updateValueAndValidity: jest.fn(),
              valueChanges: of(''),
            }),
            patchValue: jest.fn(),
            markAllAsTouched: jest.fn(),
            valid: true,
            value: {},
          }),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          markForCheck: jest.fn(),
        },
      },
      {
        provide: WINDOW,
        useValue: {
          open: jest.fn(),
        },
      },
      {
        provide: TestResultService,
        useValue: {
          saveTestGeneralInfo$: jest.fn(),
          getSubContractTestPointOptionsList$: jest.fn().mockReturnValue(of([mockSubContractTestPoint])),
          getSubContractParameterOptionsList$: jest.fn().mockReturnValue(of([mockSubContractParameter])),
        },
      },
      {
        provide: UploadService,
        useValue: {
          uploadFileBase$: jest.fn().mockReturnValue(of([mockFileResponse])),
        },
      },
      {
        provide: AppOrderService,
        useValue: {
          batchGetCategoryDataConfigByKey$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
        },
      },
      {
        provide: QimaInputService,
        useValue: {},
      },
      {
        provide: QimaButtonService,
        useValue: {},
      },
    ],
    detectChanges: false,
  });

  beforeEach(() => {
    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef) as jest.Mocked<DialogRef<unknown>>;
    mockChangeDetectorRef = spectator.inject(ChangeDetectorRef) as jest.Mocked<ChangeDetectorRef>;
    mockUploadService = spectator.inject(UploadService) as jest.Mocked<UploadService>;
    mockWindow = spectator.inject(WINDOW) as jest.Mocked<IMyWindow>;
    mockFormBuilder = spectator.inject(FormBuilder) as jest.Mocked<FormBuilder>;

    // Setup default mocks for service methods
    jest.spyOn(mockUploadService, 'uploadFileBase$').mockImplementation(() => of([mockFileResponse]));
    jest.spyOn(mockQimaSnackbarService, 'open').mockImplementation();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should initialize form and data', () => {
      jest.spyOn(spectator.component as any, '_initForm' as any).mockImplementation();
      jest.spyOn(spectator.component as any, '_initData' as any).mockImplementation();
      spectator.component.ngOnInit();
      expect((spectator.component as any)._initForm).toHaveBeenCalled();
      expect((spectator.component as any)._initData).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete destroy subject', () => {
      spectator.component.ngOnDestroy();
      expect(spectator.component['_destroy$'].isStopped).toBe(true);
    });
  });

  describe('close', () => {
    it('should emit closeDialog and call dialogRef.close', () => {
      spectator.component.close(true);
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should close dialog with false by default', () => {
      spectator.component.close();
      expect(mockDialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('submit', () => {
    beforeEach(() => {
      spectator.component.testGeneralInfoForm = {
        markAllAsTouched: jest.fn(),
        valid: true,
        value: {},
      } as any;
      spectator.component.testResultData = mockTestResultData;
    });

    it('should mark form as touched when invalid', () => {
      spectator.component.testGeneralInfoForm = {
        markAllAsTouched: jest.fn(),
        valid: false,
        value: {},
      } as any;
      spectator.component.submit();
      expect(spectator.component.testGeneralInfoForm?.markAllAsTouched).toHaveBeenCalled();
    });

    it('should save test general info successfully', () => {
      const mockResponse: ITestResultGeneralInfo = {} as ITestResultGeneralInfo;
      const saveServiceSpy = jest.spyOn(spectator.component['_testResultService'], 'saveTestGeneralInfo$').mockReturnValue(of(mockResponse));
      const snackbarSpy = jest.spyOn(spectator.component['_snackbarService'], 'showSnackbar');

      // Ensure component has required properties
      spectator.component.orderTestId = 'order-test-id';
      spectator.component.testId = 'test-id';
      spectator.component.orderId = 'order-id';

      spectator.component.submit();

      expect(saveServiceSpy).toHaveBeenCalled();
      expect(snackbarSpy).toHaveBeenCalledWith('COMMON.SAVE_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
    });
  });

  describe('onSwitchClick', () => {
    it('should not do anything when type is not DISCLAIMER', () => {
      mockChangeDetectorRef.markForCheck.mockClear();
      spectator.component.onSwitchClick('2');
      expect(mockChangeDetectorRef.markForCheck).not.toHaveBeenCalled();
    });
  });

  describe('uploadFiles$', () => {
    it('should call upload service with correct parameters', () => {
      // Spy on the component's actual upload service instance
      const uploadSpy = jest.spyOn(spectator.component['_uploadService'], 'uploadFileBase$').mockReturnValue(of([mockFileResponse]));

      spectator.component.uploadFiles$('source-id', [mockQimaFile], EDocType.REPORT_TEST_RESULT_NOTE).subscribe();

      expect(uploadSpy).toHaveBeenCalledWith('source-id', EDocType.REPORT_TEST_RESULT_NOTE, [mockQimaFile]);
    });
  });

  describe('onNoteFileSelected', () => {
    it('should show warning when file is not doc or docx', () => {
      const snackbarSpy = jest.spyOn(spectator.component['_snackbarService'], 'showSnackbar');
      const pdfFile = { ...mockQimaFile, name: 'test.pdf' };

      spectator.component.onNoteFileSelected([pdfFile]);

      expect(snackbarSpy).toHaveBeenCalledWith('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED', EQimaSnackbarType.WARNING);
    });

    it('should upload file successfully', () => {
      spectator.component.testId = 'test-id';
      const uploadSpy = jest.spyOn(spectator.component['_uploadService'], 'uploadFileBase$').mockReturnValue(of([mockFileResponse]));
      spectator.component.onNoteFileSelected([mockQimaFile]);
      expect(uploadSpy).toHaveBeenCalled();
      expect(spectator.component.noteAttachments).toHaveLength(1);
    });

    it('should handle upload error', () => {
      const snackbarSpy = jest.spyOn(spectator.component['_snackbarService'], 'showSnackbar');
      jest.spyOn(spectator.component['_uploadService'], 'uploadFileBase$').mockReturnValue(throwError(() => new Error('Upload failed')));

      spectator.component.onNoteFileSelected([mockQimaFile]);

      expect(snackbarSpy).toHaveBeenCalledWith('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.FILE_UPLOAD_ERROR', EQimaSnackbarType.ERROR, 3000);
    });
  });

  describe('onRemarkFileSelected', () => {
    it('should show warning when file is not doc or docx', () => {
      const snackbarSpy = jest.spyOn(spectator.component['_snackbarService'], 'showSnackbar');
      const pdfFile = { ...mockQimaFile, name: 'test.pdf' };

      spectator.component.onRemarkFileSelected([pdfFile]);

      expect(snackbarSpy).toHaveBeenCalledWith('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.ONLY_DOC_FILES_ALLOWED', EQimaSnackbarType.WARNING);
    });

    it('should upload file successfully', () => {
      spectator.component.testId = 'test-id';
      const uploadSpy = jest.spyOn(spectator.component['_uploadService'], 'uploadFileBase$').mockReturnValue(of([mockFileResponse]));
      spectator.component.onRemarkFileSelected([mockQimaFile]);
      expect(uploadSpy).toHaveBeenCalled();
      expect(spectator.component.remarkAttachments).toHaveLength(1);
    });

    it('should handle upload error', () => {
      const snackbarSpy = jest.spyOn(spectator.component['_snackbarService'], 'showSnackbar');
      jest.spyOn(spectator.component['_uploadService'], 'uploadFileBase$').mockReturnValue(throwError(() => new Error('Upload failed')));

      spectator.component.onRemarkFileSelected([mockQimaFile]);

      expect(snackbarSpy).toHaveBeenCalledWith('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.FILE_UPLOAD_ERROR', EQimaSnackbarType.ERROR, 3000);
    });
  });

  describe('onDownloadClick', () => {
    it('should open attachment url in new tab', () => {
      const attachment: IAttachmentFile = {
        id: 'attach-1',
        fileId: 'file-1',
        fileName: 'test.doc',
        fileType: 'doc',
        fileUrl: { originalUrl: 'https://example.com/test.doc' },
        sourceId: 'source-1',
        sourceType: 'REPORT',
      };
      spectator.component.onDownloadClick(attachment);
      expect(mockWindow.open).toHaveBeenCalledWith('https://example.com/test.doc', '_blank');
    });
  });

  describe('onFileClick', () => {
    it('should open attachment url in new tab', () => {
      const attachment: IAttachmentFile = {
        id: 'attach-1',
        fileId: 'file-1',
        fileName: 'test.doc',
        fileType: 'doc',
        fileUrl: { originalUrl: 'https://example.com/test.doc' },
        sourceId: 'source-1',
        sourceType: 'REPORT',
      };
      spectator.component.onFileClick(attachment);
      expect(mockWindow.open).toHaveBeenCalledWith('https://example.com/test.doc', '_blank');
    });
  });

  describe('onRemoveClick', () => {
    it('should remove note attachment', () => {
      spectator.component.noteAttachments = [
        {
          id: 'attach-1',
          fileId: 'file-1',
          fileName: 'test.doc',
          fileType: 'doc',
          fileUrl: { originalUrl: 'https://example.com/test.doc' },
          sourceId: 'source-1',
          sourceType: 'REPORT',
        },
      ];
      spectator.component.onRemoveClick('noteAttachments', spectator.component.noteAttachments[0], 0);
      expect(spectator.component.noteAttachments).toHaveLength(0);
    });

    it('should remove remark attachment', () => {
      spectator.component.remarkAttachments = [
        {
          id: 'attach-1',
          fileId: 'file-1',
          fileName: 'test.doc',
          fileType: 'doc',
          fileUrl: { originalUrl: 'https://example.com/test.doc' },
          sourceId: 'source-1',
          sourceType: 'REPORT',
        },
      ];
      spectator.component.onRemoveClick('remarkAttachments', spectator.component.remarkAttachments[0], 0);
      expect(spectator.component.remarkAttachments).toHaveLength(0);
    });
  });

  describe('_initForm', () => {
    it('should initialize form with controls', () => {
      (spectator.component as any)._initForm();
      expect(mockFormBuilder.group).toHaveBeenCalled();
    });
  });

  describe('_initData', () => {
    beforeEach(() => {
      spectator.component.orderId = 'order-id';
      spectator.component.orderTestId = 'order-test-id';
      spectator.component.testId = 'test-id';
    });

    it('should fetch test point list', () => {
      const testPointSpy = jest.spyOn(spectator.component['_testResultService'], 'getSubContractTestPointOptionsList$').mockReturnValue(of([mockSubContractTestPoint]));

      (spectator.component as any)._initData();

      expect(testPointSpy).toHaveBeenCalledWith('order-id', 'test-id');
    });

    it('should load category data config and parameter options', () => {
      const categoryDataSpy = jest.spyOn(spectator.component['_appOrderService'], 'batchGetCategoryDataConfigByKey$').mockReturnValue(of([]));
      const parameterOptionsSpy = jest.spyOn(spectator.component['_testResultService'], 'getSubContractParameterOptionsList$').mockReturnValue(of([mockSubContractParameter]));
      jest.spyOn(spectator.component['_testResultService'], 'getSubContractTestPointOptionsList$').mockReturnValue(of([mockSubContractTestPoint]));

      (spectator.component as any)._initData();

      expect(categoryDataSpy).toHaveBeenCalled();
      expect(parameterOptionsSpy).toHaveBeenCalledWith('order-test-id');
    });

    it('should handle error when loading data fails', () => {
      jest.spyOn(spectator.component['_appOrderService'], 'batchGetCategoryDataConfigByKey$').mockReturnValue(throwError(() => new Error('Load failed')));
      jest.spyOn(spectator.component['_testResultService'], 'getSubContractTestPointOptionsList$').mockReturnValue(of([mockSubContractTestPoint]));

      (spectator.component as any)._initData();

      expect(spectator.component.isLoading).toBe(false);
    });
  });

  describe('_convertToSaveData', () => {
    it('should convert subContractParameter to testReportSubContractTestParameterList', () => {
      spectator.component.testGeneralInfoForm = {
        value: {
          subContractParameter: 'parameter-1',
        },
      } as any;
      const testData = { ...mockTestResultData };
      (spectator.component as any)._subContractParameterList = [mockSubContractParameter];
      (spectator.component as any)._convertToSaveData(testData);
      expect(testData.testReportSubContractTestParameterList).toHaveLength(1);
    });

    it('should convert testMethodIds to testMethodList', () => {
      spectator.component.testGeneralInfoForm = {
        value: {
          testMethodIds: 'method-1',
        },
      } as any;
      spectator.component.optionsMap['TEST_METHOD'] = [{ id: 'method-1', name: 'Method 1', value: 'Method 1' }] as any;
      const testData = { ...mockTestResultData };
      (spectator.component as any)._convertToSaveData(testData);
      expect(testData.testMethodList).toHaveLength(1);
    });

    it('should convert testAnalyticalMethodIds to testAnalyticalMethodList', () => {
      spectator.component.testGeneralInfoForm = {
        value: {
          testAnalyticalMethodIds: 'analytical-1',
        },
      } as any;
      spectator.component.optionsMap['ANALYTICAL_METHOD'] = [
        {
          id: 'analytical-1',
          name: 'Analytical 1',
          value: 'Analytical 1',
          key: 'key-1',
        },
      ] as any;
      const testData = { ...mockTestResultData };
      (spectator.component as any)._convertToSaveData(testData);
      expect(testData.testAnalyticalMethodList).toHaveLength(1);
    });

    it('should convert subcontractReportTestPointIds to subcontractReportTestPointList', () => {
      spectator.component.testGeneralInfoForm = {
        value: {
          subcontractReportTestPointIds: 'test-point-1',
        },
      } as any;
      (spectator.component as any)._subContractTestPointList = [mockSubContractTestPoint];
      const testData = { ...mockTestResultData };
      (spectator.component as any)._convertToSaveData(testData);
      expect(testData.subcontractReportTestPointList).toHaveLength(1);
    });

    it('should set simulantText, temperatureText, and durationText', () => {
      // Setup form so _convertToSaveData doesn't return early
      spectator.component.testGeneralInfoForm = {
        value: {},
      } as any;

      spectator.component.optionsMap['SIMULANT'] = [{ id: 'sim-1', name: 'Simulant 1' }] as any;
      spectator.component.optionsMap['TEMPERATURE'] = [{ id: 'temp-1', name: 'Temperature 1' }] as any;
      spectator.component.optionsMap['DURATION'] = [{ id: 'dur-1', name: 'Duration 1' }] as any;
      const testData = { ...mockTestResultData, simulantId: 'sim-1', temperatureId: 'temp-1', durationId: 'dur-1' };
      (spectator.component as any)._convertToSaveData(testData);
      expect(testData.simulantText).toBe('Simulant 1');
      expect(testData.temperatureText).toBe('Temperature 1');
      expect(testData.durationText).toBe('Duration 1');
    });
  });

  describe('_fetchTestPointList', () => {
    it('should fetch test point list', () => {
      const testPointSpy = jest.spyOn(spectator.component['_testResultService'], 'getSubContractTestPointOptionsList$').mockReturnValue(of([mockSubContractTestPoint]));

      spectator.component.orderId = 'order-id';
      spectator.component.testId = 'test-id';
      (spectator.component as any)._fetchTestPointList();

      expect(testPointSpy).toHaveBeenCalledWith('order-id', 'test-id');
    });

    it('should not fetch when orderId is missing', () => {
      const testPointSpy = jest.spyOn(spectator.component['_testResultService'], 'getSubContractTestPointOptionsList$');

      spectator.component.orderId = '';
      (spectator.component as any)._fetchTestPointList();

      expect(testPointSpy).not.toHaveBeenCalled();
    });
  });

  describe('_getTreeNode', () => {
    it('should create tree node with provided parameters', () => {
      const node = (spectator.component as any)._getTreeNode('id-1', 'Label 1', 'value-1', 'key-1');
      expect(node.id).toBe('id-1');
      expect(node.label).toBe('Label 1');
      expect(node.value).toBe('value-1');
      expect(node.key).toBe('key-1');
      expect(node.level).toBe(0);
    });

    it('should use value as key when key is not provided', () => {
      const node = (spectator.component as any)._getTreeNode('id-1', 'Label 1', 'value-1');
      expect(node.key).toBe('value-1');
    });
  });

  describe('_setupCheckboxValidation', () => {
    it('should setup validation for checkbox-controlled fields', () => {
      spectator.component.testGeneralInfoForm = {
        get: jest.fn().mockReturnValue({
          value: 0,
          valueChanges: of(0),
          setValidators: jest.fn(),
          updateValueAndValidity: jest.fn(),
        }),
        patchValue: jest.fn(),
      } as any;
      (spectator.component as any)._setupCheckboxValidation();
      expect(spectator.component.testGeneralInfoForm?.get).toHaveBeenCalled();
    });
  });

  describe('_reapplyCheckboxValidation', () => {
    it('should reapply validation for all checkbox-controlled fields', () => {
      spectator.component.testGeneralInfoForm = {
        get: jest.fn().mockReturnValue({
          value: 0,
          setValidators: jest.fn(),
          updateValueAndValidity: jest.fn(),
        }),
      } as any;
      (spectator.component as any)._reapplyCheckboxValidation();
      expect(spectator.component.testGeneralInfoForm?.get).toHaveBeenCalled();
    });
  });
});
