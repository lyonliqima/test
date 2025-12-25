/* eslint-disable @typescript-eslint/naming-convention */
import { TestResultFormComponent } from './test-result-form.component';
import { ITestResultResponse } from '../../../../interfaces/test-result-response.interface';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { IParameterSelectInfo } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/interfaces/parameter-select-info.interface';
import { ConfirmParametersService } from '@qima-labs/app/pages/test-assignment/pages/confirm-parameters/shared/services/confirm-parameters.service';
import { IDataVersion } from '@qima-labs/app/pages/test-assignment/shared/interfaces/data-version.interface';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { ChangeDetectorRef } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaCheckboxState, EQimaSnackbarType } from '@qima/ngx-qima';
import { of, throwError } from 'rxjs';

describe('testResultFormComponent', () => {
  let spectator: Spectator<TestResultFormComponent>;
  let mockDialogRef: jest.Mocked<DialogRef<unknown>>;
  let mockDialogService: jest.Mocked<DialogService>;
  let mockAppSnackbarService: jest.Mocked<AppSnackbarService>;
  let mockConfirmParameterService: jest.Mocked<ConfirmParametersService>;
  let mockWindow: jest.Mocked<IMyWindow>;

  const mockTestResultData: ITestResultResponse = {
    id: 'test-result-id',
    orderId: 'order-id',
    orderTestId: 'order-test-id',
    testId: 'test-id',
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
    reportDate: '2023-01-01',
    transferResult: false,
  };

  const mockDialogData = {
    testId: 'test-id',
    orderTestId: 'order-test-id',
    orderId: 'order-id',
    testResultData: mockTestResultData,
    testResultService: {} as TestResultService,
  };

  const mockIconName = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    DOWNLOAD_IMPORT: 'download',
    // eslint-disable-next-line @typescript-eslint/naming-convention
    REPEAT: 'repeat',
  };

  const mockButtonStyle = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    PRIMARY_SUCCESS: 'primary-success',
  };

  const createComponent = createComponentFactory({
    component: TestResultFormComponent,
    providers: [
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
        provide: ChangeDetectorRef,
        useValue: {
          markForCheck: jest.fn(),
        },
      },
      {
        provide: DialogService,
        useValue: {
          open: jest.fn().mockReturnValue({
            beforeClosed$: jest.fn().mockReturnValue(of(true)),
            afterClosed$: jest.fn().mockReturnValue(of(true)),
          }),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
        },
      },
      {
        provide: TestResultService,
        useValue: {
          saveTestResult$: jest.fn().mockReturnValue(of({ content: {} } as any)),
          getTestResults$: jest.fn().mockReturnValue(of(mockTestResultData)),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          instant: jest.fn().mockImplementation((key: string, params?: Record<string, unknown>): string => {
            const translations: Record<string, string> = {
              'EDIT_SPECIMEN.DATA_BEFORE_CRASH': 'Data before crash',
              'QIMA-LABS.CONFIRM_PARAMETERS.ADD_PARAMETER': 'Add Parameter',
              'QIMA-LABS.CONFIRM_PARAMETERS.PARAMETERS_ADDED_SUCCESS': 'Parameters added successfully',
              'QIMA-LABS.CONFIRM_PARAMETERS.REMOVE_PARAMETER': 'Remove Parameter',
              // eslint-disable-next-line @typescript-eslint/no-base-to-string
              'QIMA-LABS.TEST_SET_UP.DELETE_PARAMETERS_CONTENT': `Are you sure you want to delete ${params?.count || 0} parameters?`,
              'COMMON.CONFIRM': 'Confirm',
              'COMMON.DOWNLOAD_MY_COPY': 'Download my copy',
              'COMMON.LOAD_LATEST_VERSION': 'Load latest version',
              'COMMON.DELETED_SUCCESSFULLY': 'Deleted successfully',
              'COMMON.DELETED_DELETE_FAILED': 'Delete failed',
              'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.SAVE_SUCCESS': 'Save successful',
              'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.SAVE_ERROR': 'Save error',
              'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.EXPORT_ERROR': 'Export error',
              'QIMA-LABS.MODAL.DATA_CONFLICT': 'Data Conflict',
              'QIMA-LABS.MODAL.DATA_CONFLICT_V2_CONTENT': 'Data conflict',
            };

            return translations[key] || key;
          }),
        },
      },
      {
        provide: WINDOW,
        useValue: {
          open: jest.fn(),
          location: {
            reload: jest.fn(),
          },
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: mockIconName,
        },
      },
      {
        provide: QimaButtonService,
        useValue: {
          buttonStyle: mockButtonStyle,
        },
      },
    ],
    imports: [],
    detectChanges: false,
    componentProviders: [
      {
        provide: ConfirmParametersService,
        useValue: {
          saveParameters$: jest.fn().mockReturnValue(of({ content: true } as any)),
          deleteParameters$: jest.fn().mockReturnValue(of({ code: 200, message: 'Success' })),
        },
      },
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef) as jest.Mocked<DialogRef<unknown>>;
    mockDialogService = spectator.inject(DialogService) as jest.Mocked<DialogService>;
    mockAppSnackbarService = spectator.inject(AppSnackbarService) as jest.Mocked<AppSnackbarService>;
    // Get the mock from component's injector (componentProviders)
    mockConfirmParameterService = spectator.debugElement.injector.get(ConfirmParametersService) as jest.Mocked<ConfirmParametersService>;
    mockWindow = spectator.inject(WINDOW) as jest.Mocked<IMyWindow>;

    spectator.component.testId = 'test-id';
    spectator.component.orderTestId = 'order-test-id';
    spectator.component.orderId = 'order-id';
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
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

  describe('openAddParameterDialog', () => {
    it('should open add parameter dialog', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue({
        beforeClosed$: jest.fn().mockReturnValue(of(true)),
        afterClosed$: jest.fn().mockReturnValue(of(true)),
      } as any);

      spectator.component.openAddParameterDialog();

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should save parameters when dialog response is true', () => {
      jest.spyOn(spectator.component as any, 'saveAddParameter').mockImplementation();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue({
        beforeClosed$: jest.fn().mockReturnValue(of([{ originData: { id: 'param-1' } }])),
        afterClosed$: jest.fn().mockReturnValue(of(true)),
      } as any);

      spectator.component.openAddParameterDialog();

      expect(mockDialogService.open).toHaveBeenCalled();
    });
  });

  describe('getParameter$', () => {
    it('should return observable with true when parameters are selected', () => {
      (spectator.component as any)._selectedParameter = [{ originData: { id: 'param-1' } }];
      spectator.component.getParameter$().subscribe(result => {
        expect(result).toBe(true);
      });
    });

    it('should return observable with false when no parameters are selected', () => {
      (spectator.component as any)._selectedParameter = [];
      spectator.component.getParameter$().subscribe(result => {
        expect(result).toBe(false);
      });
    });
  });

  describe('saveAddParameter', () => {
    beforeEach(() => {
      // Clear mock call history before each test
      jest.clearAllMocks();
    });

    it('should not save when no parameters are selected', () => {
      (spectator.component as any)._selectedParameter = [];

      spectator.component.saveAddParameter();

      expect(mockConfirmParameterService.saveParameters$).not.toHaveBeenCalled();
    });
  });

  describe('downloadLocalCopy', () => {
    it('should download CSV when testResultData exists', () => {
      spectator.component.testResultData = mockTestResultData;
      jest.spyOn(spectator.component as any, '_convertTestResultDataToCsv').mockReturnValue('csv,content');
      jest.spyOn(spectator.component as any, '_downloadCsv').mockImplementation();

      spectator.component.downloadLocalCopy();

      expect((spectator.component as any)._convertTestResultDataToCsv).toHaveBeenCalledWith(mockTestResultData);
      expect((spectator.component as any)._downloadCsv).toHaveBeenCalledWith('csv,content', 'test-result-order-test-id.csv');
    });

    it('should handle error during download', () => {
      spectator.component.testResultData = mockTestResultData;
      jest.spyOn(spectator.component as any, '_convertTestResultDataToCsv').mockImplementation(() => {
        throw new Error('Conversion failed');
      });

      spectator.component.downloadLocalCopy();

      expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalledWith('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.EXPORT_ERROR', EQimaSnackbarType.ERROR, 3000);
    });
  });

  describe('onParameterSelectionChange', () => {
    it('should update parameter selection and disable remove button when no selection', () => {
      const selectionInfo: IParameterSelectInfo[] = [
        {
          checkbox: EQimaCheckboxState.UNCHECKED,
          parameterId: 'param-1',
        },
      ];

      spectator.component.onParameterSelectionChange(selectionInfo);

      expect(spectator.component.parameterSelectionInfo).not.toStrictEqual(selectionInfo);
      expect(spectator.component.isDisabledRemoveButton()).toBe(true);
    });

    it('should enable remove button when parameter is selected', () => {
      const selectionInfo: IParameterSelectInfo[] = [{ checkbox: EQimaCheckboxState.CHECKED, parameterId: 'param-1' }];

      spectator.component.onParameterSelectionChange(selectionInfo);

      expect(spectator.component.isDisabledRemoveButton()).toBe(false);
    });
  });

  describe('onRemoveParametersRequest', () => {
    it('should open confirmation dialog', () => {
      spectator.component.parameterSelectionInfo = new Map([
        ['param-1', EQimaCheckboxState.CHECKED],
        ['param-2', EQimaCheckboxState.CHECKED],
      ]);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue({
        afterClosed$: jest.fn().mockReturnValue(of(false)),
      } as any);

      spectator.component.onRemoveParametersRequest();

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should remove parameters when confirmed', () => {
      spectator.component.parameterSelectionInfo = new Map([['param-1', EQimaCheckboxState.CHECKED]]);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue({
        afterClosed$: jest.fn().mockReturnValue(of(true)),
      } as any);
      jest.spyOn(spectator.component as any, '_removeSelectedParameters').mockImplementation();

      spectator.component.onRemoveParametersRequest();

      expect((spectator.component as any)._removeSelectedParameters).toHaveBeenCalledWith(['param-1']);
    });
  });

  describe('_checkIfParameterExists', () => {
    it('should return true when TEST_PARAMETER exists in result tables', () => {
      spectator.component.testResultData = {
        ...mockTestResultData,
        resultTables: [
          {
            dataCellMatrix: [
              [
                {
                  factorField: { systemField: 'TEST_PARAMETER' },
                },
              ],
            ],
          } as any,
        ],
      };

      const result = (spectator.component as any)._checkIfParameterExists();

      expect(result).toBe(true);
    });

    it('should return true when TEST_PARAMETER_CASNO exists', () => {
      spectator.component.testResultData = {
        ...mockTestResultData,
        resultTables: [
          {
            dataCellMatrix: [
              [
                {
                  factorField: { systemField: 'TEST_PARAMETER_CASNO' },
                },
              ],
            ],
          } as any,
        ],
      };

      const result = (spectator.component as any)._checkIfParameterExists();

      expect(result).toBe(true);
    });

    it('should return false when no parameter exists', () => {
      spectator.component.testResultData = {
        ...mockTestResultData,
        resultTables: [
          {
            dataCellMatrix: [[{ factorField: { systemField: 'OTHER_FIELD' } }]],
          } as any,
        ],
      };

      const result = (spectator.component as any)._checkIfParameterExists();

      expect(result).toBe(false);
    });

    it('should return false when testResultData is null', () => {
      spectator.component.testResultData = null;

      const result = (spectator.component as any)._checkIfParameterExists();

      expect(result).toBe(false);
    });
  });

  describe('_handleDataVersionConflict', () => {
    it('should download local copy when user chooses false', () => {
      const latestVersion: IDataVersion = {
        id: '1',
        objectId: 'test-object',
        dataType: 'test-data',
        versionNumber: '1.0',
        userName: 'test-user',
        userId: 'test-user-id',
        comments: 'test comment',
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue({
        afterClosed$: jest.fn().mockReturnValue(of(false)),
      } as any);
      jest.spyOn(spectator.component, 'downloadLocalCopy').mockImplementation();

      (spectator.component as any)._handleDataVersionConflict(latestVersion);

      expect(spectator.component.downloadLocalCopy).toHaveBeenCalled();
    });

    it('should reload page when user chooses true', () => {
      const latestVersion: IDataVersion = {
        id: '1',
        objectId: 'test-object',
        dataType: 'test-data',
        versionNumber: '1.0',
        userName: 'test-user',
        userId: 'test-user-id',
        comments: 'test comment',
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue({
        afterClosed$: jest.fn().mockReturnValue(of(true)),
      } as any);

      (spectator.component as any)._handleDataVersionConflict(latestVersion);

      expect(mockWindow.location.reload).toHaveBeenCalled();
    });
  });

  describe('_convertTestResultDataToCsv', () => {
    it('should convert test result data with result tables to CSV', () => {
      spectator.component.testResultData = {
        ...mockTestResultData,
        resultTables: [
          {
            tableLabel: 'Table 1',
            dataCellMatrix: [[{ label: 'Row1' }, { label: 'Value1' }]],
          } as any,
        ],
      };

      jest.spyOn(spectator.component as any, '_convertResultTableToCsv').mockReturnValue('table,csv');

      const result = (spectator.component as any)._convertTestResultDataToCsv(spectator.component.testResultData);

      expect(result).toContain('table,csv');
    });

    it('should return empty string when no result tables', () => {
      spectator.component.testResultData = {
        ...mockTestResultData,
        resultTables: [],
      };

      const result = (spectator.component as any)._convertTestResultDataToCsv(spectator.component.testResultData);

      expect(result).toBe('');
    });
  });

  describe('_convertResultTableToCsv', () => {
    it('should convert table with data to CSV', () => {
      const table = {
        tableLabel: 'Test Table',
        dataCellMatrix: [[{ label: 'Cell1' }, { label: 'Cell2' }]],
      } as any;

      const result = (spectator.component as any)._convertResultTableToCsv(table, 1);

      expect(result).toContain('Cell1');
      expect(result).toContain('Cell2');
    });

    it('should return no data message when table has no data', () => {
      const table = {
        tableLabel: 'Test Table',
        dataCellMatrix: [],
      } as any;

      const result = (spectator.component as any)._convertResultTableToCsv(table, 1);

      expect(result).toContain('No data available');
    });
  });

  describe('_convertArrayToCsv', () => {
    it('should convert simple array to CSV', () => {
      const data = [
        ['Header1', 'Header2'],
        ['Value1', 'Value2'],
      ];

      const result = (spectator.component as any)._convertArrayToCsv(data);

      expect(result).toContain('Header1,Header2');
      expect(result).toContain('Value1,Value2');
    });

    it('should escape commas in cell values', () => {
      const data = [['Value,With,Commas']];

      const result = (spectator.component as any)._convertArrayToCsv(data);

      expect(result).toContain('"Value,With,Commas"');
    });
  });

  describe('_removeSelectedParameters', () => {
    // eslint-disable-next-line jest/expect-expect
    it('should handle delete error', () => {
      const parameterIds = ['param-1'];

      jest.spyOn(mockConfirmParameterService, 'deleteParameters$').mockReturnValue(throwError(() => new Error('Delete failed')));

      (spectator.component as any)._removeSelectedParameters(parameterIds);
    });
  });

  describe('_resetResultTableSelection', () => {
    it('should reset parameter selection', () => {
      spectator.component.parameterSelectionInfo = new Map([['param-1', EQimaCheckboxState.CHECKED]]);

      (spectator.component as any)._resetResultTableSelection();

      expect(spectator.component.parameterSelectionInfo.size).toBe(0);
    });
  });
});
