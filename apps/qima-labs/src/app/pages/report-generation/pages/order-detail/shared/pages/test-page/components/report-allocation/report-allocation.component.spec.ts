import { ReportAllocationComponent } from './report-allocation.component';
import { IReportAllocation } from '../../../../interfaces/report-allocation.interface';
import { TestResultService } from '../../../../services/test-result.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { Overlay, OverlayModule, OverlayPositionBuilder } from '@angular/cdk/overlay';
import { ChangeDetectorRef, ElementRef, EventEmitter, ViewContainerRef } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaCheckboxState, EQimaSnackbarType, QimaKeyboardService } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('reportAllocationComponent', () => {
  let spectator: Spectator<ReportAllocationComponent>;
  let mockDialogRef: jest.Mocked<DialogRef<unknown>>;
  let mockAppSnackbarService: jest.Mocked<AppSnackbarService>;
  let mockAppOrderService: jest.Mocked<AppOrderService>;
  let mockTranslateService: jest.Mocked<TranslateService>;

  const mockDialogData = {
    department: 'test-department',
    orderId: 'test-order-id',
    orderTestId: 'test-order-test-id',
    reportAllocationList: [
      {
        id: 'report-1',
        reportName: 'Test Report 1',
        testResultId: 'result-1',
        reportTestPoints: 'point-1,point-2',
        reportTestStyleGroup: 'group-1',
        resultTableTitle: 'Test Title',
        disclaimerChecked: true,
        dataInformationChecked: false,
        dataInformation: 'Test data info',
        defectDescriptionChecked: false,
        defectDescription: 'Test defect',
        disclaimerReportNumberChecked: false,
        disclaimerReportNumber: 'RPT-123',
        transferResult: false,
        transferResultTestName: '',
        transferResultTestReportNumber: '',
        transferResultDate: null,
        failureRemark: 'Test remark',
        reportTestPointList: [
          {
            id: '1',
            reportTestId: 'rt-1',
            breakdownId: 'point-1',
            breakdownTestPointId: 'point-1',
            breakdownTestPoint: 'Point 1',
          },
        ],
        reportTestStyleGroupList: [{ styleGroupId: 'group-1' }],
      } as IReportAllocation,
    ],
    resultObjectType: 'STYLE',
    testId: 'test-id',
  };

  const createComponent = createComponentFactory({
    component: ReportAllocationComponent,
    imports: [...TRANSLATE_IMPORTS, OverlayModule, NoopAnimationsModule],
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
        provide: QimaButtonService,
        useValue: {
          buttonStyle: {},
          buttonSize: {},
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {},
        },
      },
      {
        provide: QimaInputService,
        useValue: {
          inputSize: {},
          inputStyle: {},
        },
      },
      {
        provide: TestResultService,
        useValue: {
          saveReportAllocationList$: jest.fn().mockReturnValue(of([])),
          getExistStyleGroup$: jest.fn().mockReturnValue(of([])),
          getSubContractTestPointOptionsList$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
        },
      },
      {
        provide: AppOrderService,
        useValue: {
          batchGetCategoryDataConfigByKey$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          detectChanges: jest.fn(),
          markForCheck: jest.fn(),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          instant: jest.fn().mockReturnValue('Translated Text'),
          get: jest.fn().mockReturnValue(of('Translated Text')),
          stream: jest.fn().mockReturnValue(of('Translated Text')),
          onTranslationChange: new EventEmitter(),
          onLangChange: new EventEmitter(),
          onDefaultLangChange: new EventEmitter(),
          setDefaultLang: jest.fn(),
          use: jest.fn().mockReturnValue(of('Translated Text')),
          currentLang: 'en',
          defaultLang: 'en',
        },
      },
      {
        provide: QimaKeyboardService,
        useValue: {
          isC: jest.fn(),
          isV: jest.fn(),
          isDelete: jest.fn(),
          isLeftArrow: jest.fn(),
          isRightArrow: jest.fn(),
          isUpArrow: jest.fn(),
          isDownArrow: jest.fn(),
          isEnter: jest.fn(),
          isEscape: jest.fn(),
          isTab: jest.fn(),
        },
      },
      {
        provide: Overlay,
        useValue: {
          create: jest.fn().mockReturnValue({
            backdropClick: jest.fn().mockReturnValue(of({})),
            attach: jest.fn(),
            dispose: jest.fn(),
            overlayElement: document.createElement('div'),
          }),
          scrollStrategies: {
            reposition: jest.fn(),
          },
          position: jest.fn().mockReturnValue({
            global: jest.fn().mockReturnValue({
              centerHorizontally: jest.fn().mockReturnValue({
                centerVertically: jest.fn(),
              }),
            }),
          }),
        },
      },
      {
        provide: OverlayPositionBuilder,
        useValue: {
          flexibleConnectedTo: jest.fn().mockReturnValue({
            withPositions: jest.fn().mockReturnValue({
              withPush: jest.fn().mockReturnValue({
                withViewportMargin: jest.fn(),
              }),
            }),
          }),
        },
      },
      {
        provide: ViewContainerRef,
        useValue: {
          createEmbeddedView: jest.fn(),
        },
      },
      {
        provide: ElementRef,
        useValue: {
          nativeElement: {
            offsetWidth: 200,
          },
        },
      },
      {
        provide: WINDOW,
        useValue: {
          getSelection: jest.fn().mockReturnValue({
            toString: jest.fn().mockReturnValue(''),
          }),
          open: jest.fn(),
        } as any,
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef) as jest.Mocked<DialogRef<unknown>>;
    mockAppSnackbarService = spectator.inject(AppSnackbarService) as jest.Mocked<AppSnackbarService>;
    mockAppOrderService = spectator.inject(AppOrderService) as jest.Mocked<AppOrderService>;
    mockTranslateService = spectator.inject(TranslateService) as unknown as jest.Mocked<TranslateService>;
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize component properties from dialog data', () => {
    expect(spectator.component.reportAllocationList).toHaveLength(1);
    expect(spectator.component.testId).toBe('test-id');
    expect(spectator.component.orderTestId).toBe('test-order-test-id');
    expect(spectator.component.orderId).toBe('test-order-id');
    expect(spectator.component.department).toBe('test-department');
    expect(spectator.component.resultObjectType).toBe('STYLE');
  });

  it('should initialize default properties correctly', () => {
    expect(spectator.component.formGroup).toBeInstanceOf(FormGroup);
    expect(spectator.component.currentReportAllocationFormGroup).toBeNull();
    expect(spectator.component.isLoading).toBe(false);
    expect(spectator.component.reportTabs).toHaveLength(0);
    expect(spectator.component.subContractTestPointOptions).toHaveLength(0);
    expect(spectator.component.styleGroupOptions).toHaveLength(0);
    expect(spectator.component.styleGroups).toHaveLength(0);
    expect(spectator.component.activeTabIndex).toBe(0);
    expect(spectator.component.optionsMap['TEST_RESULT']).toHaveLength(0);
    expect(spectator.component.formGroupDirty()).toBe(false);
    expect(spectator.component.hasErrorMessage()).toBe(false);
    expect(spectator.component.isSubmitButtonDisabled()).toBe(true);
  });

  it('should complete destroy subject on ngOnDestroy', () => {
    const destroySubjectSpy = jest.spyOn(spectator.component['_destroy$'], 'next');
    const destroyCompleteSpy = jest.spyOn(spectator.component['_destroy$'], 'complete');

    spectator.component.ngOnDestroy();

    expect(destroySubjectSpy).toHaveBeenCalled();
    expect(destroyCompleteSpy).toHaveBeenCalled();
  });

  it('should handle tab click correctly', () => {
    spectator.component.reportTabs = [
      { key: 'report-1', isSelected: true, label: 'Report 1' },
      { key: 'report-2', isSelected: false, label: 'Report 2' },
    ];
    spectator.component.reportAllocationList = [
      mockDialogData.reportAllocationList[0],
      {
        ...mockDialogData.reportAllocationList[0],
        id: 'report-2',
      },
    ];
    const resetValidationStatesSpy = jest.spyOn(spectator.component as any, '_resetValidationStates');
    const validateReportAllocationDataSpy = jest.spyOn(spectator.component as any, '_validateReportAllocationData').mockReturnValue([]);

    const [, secondTab] = spectator.component.reportTabs;
    spectator.component.onTabClick(secondTab);

    expect(spectator.component.reportTabs[0].isSelected).toBe(false);
    expect(spectator.component.reportTabs[1].isSelected).toBe(true);
    expect(spectator.component.activeTabIndex).toBe(1);
    expect(resetValidationStatesSpy).toHaveBeenCalled();
    expect(validateReportAllocationDataSpy).toHaveBeenCalled();
  });

  it('should handle data change correctly', () => {
    const markFormGroupDirtySpy = jest.spyOn(spectator.component as any, '_markFormGroupDirty');
    const validateReportAllocationDataSpy = jest.spyOn(spectator.component as any, '_validateReportAllocationData').mockReturnValue([]);

    spectator.component.dataChange();

    expect(markFormGroupDirtySpy).toHaveBeenCalled();
    expect(validateReportAllocationDataSpy).toHaveBeenCalled();
  });

  it('should handle data information change when not empty', () => {
    const [firstReportAllocation] = mockDialogData.reportAllocationList;
    spectator.component.currentReportAllocation = firstReportAllocation;
    const markFormGroupDirtySpy = jest.spyOn(spectator.component as any, '_markFormGroupDirty');

    spectator.component.onDataInformationChange(EQimaCheckboxState.CHECKED);

    expect(spectator.component.currentReportAllocation.dataInformationChecked).toBe(true);
    expect(spectator.component.isDataInformationInvalid).toBe(false);
    expect(markFormGroupDirtySpy).toHaveBeenCalled();
  });

  it('should handle data information change when empty string', () => {
    const [firstReportAllocation] = mockDialogData.reportAllocationList;
    spectator.component.currentReportAllocation = firstReportAllocation;
    const markFormGroupDirtySpy = jest.spyOn(spectator.component as any, '_markFormGroupDirty');

    spectator.component.onDataInformationChange('');

    expect(markFormGroupDirtySpy).not.toHaveBeenCalled();
  });

  it('should handle defect description change correctly', () => {
    const [firstReportAllocation] = mockDialogData.reportAllocationList;
    spectator.component.currentReportAllocation = firstReportAllocation;
    const markFormGroupDirtySpy = jest.spyOn(spectator.component as any, '_markFormGroupDirty');

    spectator.component.onDefectDescriptionChange(EQimaCheckboxState.CHECKED);

    expect(spectator.component.currentReportAllocation.defectDescriptionChecked).toBe(true);
    expect(spectator.component.isDefectDescriptionInvalid).toBe(false);
    expect(markFormGroupDirtySpy).toHaveBeenCalled();
  });

  it('should handle disclaimer report number change correctly', () => {
    const [firstReportAllocation] = mockDialogData.reportAllocationList;
    spectator.component.currentReportAllocation = firstReportAllocation;
    const markFormGroupDirtySpy = jest.spyOn(spectator.component as any, '_markFormGroupDirty');

    spectator.component.onDisclaimerReportNumberChange(EQimaCheckboxState.CHECKED);

    expect(spectator.component.currentReportAllocation.disclaimerReportNumberChecked).toBe(true);
    expect(spectator.component.isDisclaimerReportNumberInvalid).toBe(false);
    expect(markFormGroupDirtySpy).toHaveBeenCalled();
  });

  it('should handle transfer result test name change correctly', () => {
    const [firstReportAllocation] = mockDialogData.reportAllocationList;
    spectator.component.currentReportAllocation = {
      ...firstReportAllocation,
      transferResult: true,
      transferResultTestName: 'Test Name',
    };
    const dataChangeSpy = jest.spyOn(spectator.component, 'dataChange');

    spectator.component.onTransferResultTestNameChange();

    expect(spectator.component.isTransferResultTestNameInvalid).toBe(false);
    expect(dataChangeSpy).toHaveBeenCalled();
  });

  it('should handle transfer result test report number change correctly', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      transferResult: true,
      transferResultTestReportNumber: 'RPT-123',
    };
    const dataChangeSpy = jest.spyOn(spectator.component, 'dataChange');

    spectator.component.onTransferResultTestReportNumberChange();

    expect(spectator.component.isTransferResultTestReportNumberInvalid).toBe(false);
    expect(dataChangeSpy).toHaveBeenCalled();
  });

  it('should handle transfer result date change correctly', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      transferResult: true,
      transferResultDate: '2024-01-01',
    };
    const dataChangeSpy = jest.spyOn(spectator.component, 'dataChange');

    spectator.component.onTransferResultDateChange();

    expect(spectator.component.isTransferResultDateInvalid).toBe(false);
    expect(dataChangeSpy).toHaveBeenCalled();
  });

  it('should return correct validation state for data information control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      dataInformationChecked: true,
      dataInformation: '',
    };

    const result = spectator.component.getCurrentDataInformationControl();

    expect(result).toStrictEqual({ dirty: true, invalid: true, touched: true });
  });

  it('should return null for valid data information control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      dataInformationChecked: false,
    };

    const result = spectator.component.getCurrentDataInformationControl();

    expect(result).toBeNull();
  });

  it('should return correct validation state for defect description control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      defectDescriptionChecked: true,
      defectDescription: '',
    };

    const result = spectator.component.getCurrentDefectDescriptionControl();

    expect(result).toStrictEqual({ dirty: true, invalid: true, touched: true });
  });

  it('should return correct validation state for disclaimer report number control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      disclaimerReportNumberChecked: true,
      disclaimerReportNumber: '',
    };

    const result = spectator.component.getCurrentDisclaimerReportNumberControl();

    expect(result).toStrictEqual({ dirty: true, invalid: true, touched: true });
  });

  it('should return correct validation state for transfer result test name control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      transferResult: true,
      transferResultTestName: '',
    };

    const result = spectator.component.getCurrentTransferResultTestNameControl();

    expect(result).toStrictEqual({ dirty: true, invalid: true, touched: true });
  });

  it('should return correct validation state for transfer result test report number control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      transferResult: true,
      transferResultTestReportNumber: '',
    };

    const result = spectator.component.getCurrentTransferResultTestReportNumberControl();

    expect(result).toStrictEqual({ dirty: true, invalid: true, touched: true });
  });

  it('should return correct validation state for transfer result date control', () => {
    spectator.component.currentReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      transferResult: true,
      transferResultDate: null,
    };

    const result = spectator.component.getCurrentTransferResultDateControl();

    expect(result).toStrictEqual({ dirty: true, invalid: true, touched: true });
  });

  it('should return current report allocation form group correctly', () => {
    spectator.component.reportTabs = [{ key: 'report-1', isSelected: true, label: 'Report 1' }];
    spectator.component.activeTabIndex = 0;
    const mockFormArray = new FormArray([new FormGroup({})]);
    jest.spyOn(spectator.component.formGroup, 'get').mockReturnValue(mockFormArray);

    const result = spectator.component.getCurrentReportAllocationFormGroup();

    expect(result).toBeInstanceOf(FormGroup);
  });

  it('should return null when no tabs exist', () => {
    spectator.component.reportTabs = [];

    const result = spectator.component.getCurrentReportAllocationFormGroup();

    expect(result).toBeNull();
  });

  it('should return null when active tab index is out of bounds', () => {
    spectator.component.reportTabs = [{ key: 'report-1', isSelected: true, label: 'Report 1' }];
    spectator.component.activeTabIndex = 5;

    const result = spectator.component.getCurrentReportAllocationFormGroup();

    expect(result).toBeNull();
  });

  it('should close dialog correctly', () => {
    const closeDialogSpy = jest.spyOn(spectator.component.closeDialog, 'emit');

    spectator.component.close();

    expect(closeDialogSpy).toHaveBeenCalled();
    expect(mockDialogRef.close).toHaveBeenCalledWith(false);
  });

  it('should close dialog with reload when specified', () => {
    const closeDialogSpy = jest.spyOn(spectator.component.closeDialog, 'emit');

    spectator.component.close(true);

    expect(closeDialogSpy).toHaveBeenCalled();
    expect(mockDialogRef.close).toHaveBeenCalledWith(true);
  });

  it('should handle submit with validation errors', () => {
    spectator.component.reportAllocationList = mockDialogData.reportAllocationList;
    spectator.component.optionsMap = {};
    spectator.component.optionsMap['TEST_RESULT'] = [{ id: 'result-1', name: 'Test Result', level: 0 }];
    spectator.component.subContractTestPointOptions = [
      { id: 'point-1', name: 'Test Point 1', level: 0 },
      { id: 'point-2', name: 'Test Point 2', level: 0 },
    ];
    jest.spyOn(spectator.component as any, '_validateReportAllocationData').mockReturnValue(['Error 1', 'Error 2']);

    spectator.component.submit();

    expect(spectator.component.isLoading).toBe(false);
    expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalledWith('Error 1, Error 2', EQimaSnackbarType.ERROR, 3000);
  });

  it('should validate report allocation data and return errors', () => {
    const mockReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      disclaimerChecked: true,
      dataInformationChecked: false,
      defectDescriptionChecked: false,
      disclaimerReportNumberChecked: false,
    };
    spectator.component.reportAllocationList = [mockReportAllocation];
    mockTranslateService.instant.mockReturnValue('Error message');

    const result = (spectator.component as any)._validateReportAllocationData();

    expect(result).toHaveLength(1);
    expect(spectator.component.hasErrorMessage()).toBe(true);
  });

  it('should validate report allocation data with no errors', () => {
    const mockReportAllocation = {
      ...mockDialogData.reportAllocationList[0],
      disclaimerChecked: false,
      transferResult: false,
    };
    spectator.component.reportAllocationList = [mockReportAllocation];

    const result = (spectator.component as any)._validateReportAllocationData();

    expect(result).toHaveLength(0);
    expect(spectator.component.hasErrorMessage()).toBe(false);
  });

  it('should initialize report allocation forms correctly', () => {
    spectator.component.reportAllocationList = mockDialogData.reportAllocationList;
    spectator.component.reportTabs = [{ key: 'report-1', isSelected: true, label: 'Report 1' }];
    spectator.component.activeTabIndex = 0;
    const validateReportAllocationDataSpy = jest.spyOn(spectator.component as any, '_validateReportAllocationData').mockReturnValue([]);

    (spectator.component as any)._initializeReportAllocationForms();

    const reportAllocationArray = spectator.component.formGroup.get('reportAllocationList') as FormArray;
    expect(reportAllocationArray.controls).toHaveLength(1);
    expect(validateReportAllocationDataSpy).toHaveBeenCalled();
  });
  it('should initialize data correctly in _initData', () => {
    spectator.component.reportAllocationList = mockDialogData.reportAllocationList;
    const initializeReportAllocationFormsSpy = jest.spyOn(spectator.component as any, '_initializeReportAllocationForms');
    const fetchStyleGroupListSpy = jest.spyOn(spectator.component as any, '_fetchStyleGroupList');
    mockAppOrderService.batchGetCategoryDataConfigByKey$.mockReturnValue(of([]));

    (spectator.component as any)._initData();

    expect(spectator.component.reportTabs).toHaveLength(1);
    expect(spectator.component.reportTabs[0].key).toBe('report-1');
    expect(spectator.component.reportTabs[0].isSelected).toBe(true);
    expect(initializeReportAllocationFormsSpy).toHaveBeenCalled();
    expect(fetchStyleGroupListSpy).toHaveBeenCalled();
  });
});
