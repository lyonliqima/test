import { ResultTablesComponent } from './result-tables.component';
import { ITestResultResponse } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-response.interface';
import { IParameterSelectInfo } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/interfaces/parameter-select-info.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { ChangeDetectorRef, ElementRef, Renderer2 } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaCheckboxState } from '@qima/ngx-qima';

describe('resultTablesComponent', () => {
  let spectator: Spectator<ResultTablesComponent>;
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
    reportDate: '2024-01-01',
    transferResult: false,
  };

  const createComponent = createComponentFactory({
    component: ResultTablesComponent,
    providers: [
      {
        provide: ElementRef,
        useValue: {
          nativeElement: {
            querySelector: jest.fn().mockReturnValue({
              style: {},
            }),
            parentElement: {
              classList: { contains: jest.fn() },
              parentElement: {
                classList: { contains: jest.fn().mockReturnValue(true) },
                offsetHeight: 500,
              },
            },
          },
        },
      },
      {
        provide: Renderer2,
        useValue: {
          setStyle: jest.fn(),
          removeStyle: jest.fn(),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          markForCheck: jest.fn(),
          detectChanges: jest.fn(),
        },
      },
      {
        provide: WINDOW,
        useValue: {
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        },
      },
    ],
    detectChanges: false,
  });

  beforeEach(() => {
    spectator = createComponent();
    mockWindow = spectator.inject(WINDOW) as jest.Mocked<IMyWindow>;
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should initialize data', () => {
      jest.spyOn(spectator.component as any, '_initData').mockImplementation();
      spectator.component.ngOnInit();
      expect((spectator.component as any)._initData).toHaveBeenCalled();
    });
  });

  describe('ngAfterViewInit', () => {
    it('should set dynamic height and setup resize listener', () => {
      jest.spyOn(spectator.component as any, '_setDynamicHeight').mockImplementation();
      jest.spyOn(spectator.component as any, '_setupResizeListener').mockImplementation();

      spectator.component.ngAfterViewInit();

      expect((spectator.component as any)._setDynamicHeight).toHaveBeenCalled();
      expect((spectator.component as any)._setupResizeListener).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should remove resize listener', () => {
      jest.spyOn(spectator.component as any, '_removeResizeListener').mockImplementation();

      spectator.component.ngOnDestroy();

      expect((spectator.component as any)._removeResizeListener).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should update height when resultData changes', () => {
      spectator.component.resultData = mockTestResultData;
      jest.spyOn(spectator.component as any, '_removeResizeListener').mockImplementation();
      jest.spyOn(spectator.component as any, '_setDynamicHeight').mockImplementation();
      jest.spyOn(spectator.component as any, '_setupResizeListener').mockImplementation();

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      spectator.component.ngOnChanges({
        resultData: {
          currentValue: mockTestResultData,
          previousValue: null,
          firstChange: true,
          isFirstChange: jest.fn(),
        },
      } as any);

      expect((spectator.component as any)._removeResizeListener).toHaveBeenCalled();
    });
  });

  describe('onParameterSelectionChange', () => {
    it('should emit parameter selection change event', () => {
      const selectionInfo: IParameterSelectInfo[] = [{ checkbox: EQimaCheckboxState.CHECKED, parameterId: 'param-1' }];
      const emitSpy = jest.spyOn(spectator.component.parameterSelectionChange, 'emit');

      spectator.component.onParameterSelectionChange(selectionInfo);

      expect(emitSpy).toHaveBeenCalledWith(selectionInfo);
    });
  });

  describe('_initData', () => {
    it('should initialize data', () => {
      (spectator.component as any)._initData();
      expect(spectator.component.resultData).toBeNull();
    });
  });

  describe('_setDynamicHeight', () => {
    it('should reset dynamic height when not single table', () => {
      spectator.component.resultData = {
        ...mockTestResultData,
        resultTables: [
          { tableLabel: 'Table 1', dataCellMatrix: [] } as any,
          {
            tableLabel: 'Table 2',
            dataCellMatrix: [],
          } as any,
        ],
      };

      (spectator.component as any)._setDynamicHeight();

      expect(spectator.component.dynamicTableHeight).toBeNull();
    });
  });

  describe('_findDialogBodyElement', () => {
    it('should find dialog body element', () => {
      const result = (spectator.component as any)._findDialogBodyElement();
      expect(result).toBeDefined();
    });
  });

  describe('_setupResizeListener', () => {
    it('should setup resize listener for single table', () => {
      spectator.component.resultData = {
        ...mockTestResultData,
        resultTables: [{ tableLabel: 'Table 1', dataCellMatrix: [] } as any],
      };

      (spectator.component as any)._setupResizeListener();

      expect(mockWindow.addEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
    });

    it('should not setup resize listener for multiple tables', () => {
      spectator.component.resultData = {
        ...mockTestResultData,
        resultTables: [
          { tableLabel: 'Table 1', dataCellMatrix: [] } as any,
          {
            tableLabel: 'Table 2',
            dataCellMatrix: [],
          } as any,
        ],
      };

      (spectator.component as any)._setupResizeListener();

      expect(mockWindow.addEventListener).not.toHaveBeenCalled();
    });
  });

  describe('_removeResizeListener', () => {
    it('should remove resize listener', () => {
      spectator.component['_resizeListener'] = jest.fn() as any;

      (spectator.component as any)._removeResizeListener();

      expect(mockWindow.removeEventListener).toHaveBeenCalled();
      expect(spectator.component['_resizeListener']).toBeUndefined();
    });

    it('should not throw error when no listener is set', () => {
      spectator.component['_resizeListener'] = undefined;

      expect(() => {
        (spectator.component as any)._removeResizeListener();
      }).not.toThrow();
    });
  });
});
