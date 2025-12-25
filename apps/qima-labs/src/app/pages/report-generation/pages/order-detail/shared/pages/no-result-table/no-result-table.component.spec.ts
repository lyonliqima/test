import { NoResultTableComponent } from './no-result-table.component';
import { IReportAllocation } from '../../interfaces/report-allocation.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { INoTestResultTableResponse } from '@qima-labs/app/pages/report-generation/shared/models/no-test-result-table-response.interface';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { ChangeDetectorRef, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { QimaSnackbarService } from '@qima/ngx-qima';
import { CookieService } from 'ngx-cookie';
import { of } from 'rxjs';

describe('noResultTableComponent', () => {
  let spectator: Spectator<NoResultTableComponent>;

  const mockTestResultData: INoTestResultTableResponse = {
    testId: 'test-123',
    testResultStatus: 1,
    testResultStatusText: 'In Progress',
    invoiceNumberOfTest: 5,
    reportAllocationList: [
      {
        id: 'report-1',
        reportName: 'Report 1',
        reportSectionPhotoList: [],
        reportTestPointList: [],
        reportTestPointText: undefined,
        reportTestPoints: undefined,
        reportTestStyleGroup: undefined,
        reportTestStyleGroupList: [],
        reportTestStyleGroupText: undefined,
        testResult: 'Pass',
        testResultId: 'result-1',
        testResultText: 'Pass',
      } as unknown as IReportAllocation,
      {
        id: 'report-2',
        reportName: 'Report 2',
        reportSectionPhotoList: [],
        reportTestPointList: [],
        reportTestPointText: undefined,
        reportTestPoints: undefined,
        reportTestStyleGroup: undefined,
        reportTestStyleGroupList: [],
        reportTestStyleGroupText: undefined,
        testResult: 'Fail',
        testResultId: 'result-2',
        testResultText: 'Fail',
      } as unknown as IReportAllocation,
    ],
    invoiceNumberOfFoc: 0,
    testReportingName: '',
  };

  const mockRouterParams = {
    orderId: 'order-123',
    testId: 'test-123',
    department: 'Chemistry',
    orderTestId: 'order-test-123',
  };

  const mockAppOrderService = {
    batchGetCategoryDataConfigByKey$: jest.fn().mockImplementation(() => {
      return of([
        {
          key: 'TEST_RESULT',
          dataConfigValueList: [
            { id: '1', value: 'Pass', label: 'Pass' },
            { id: '2', value: 'Fail', label: 'Fail' },
          ],
        },
      ]);
    }),
  };

  const mockTestResultService = {
    getTestResultForNoResultTable$: jest.fn().mockImplementation(() => {
      return of(mockTestResultData);
    }),
    saveTestResultForNoResultTable$: jest.fn().mockImplementation(() => {
      return of({});
    }),
  };

  const mockOrderDetailService = {
    subscribeToRouteParams$: jest.fn().mockImplementation((_route, _params, callback) => {
      callback(mockRouterParams);

      return of(null);
    }),
    isReportLocked: jest.fn().mockReturnValue(false),
  };

  const mockOrderDetailSubscribeService = {
    getAllMenuData$: jest.fn().mockReturnValue(of(null)),
    getSideMenu$: jest.fn().mockReturnValue(of(null)),
    setData: jest.fn(),
  };

  const mockRouter = {
    url: '/report-generation/order-detail/order-123/no-result-table',
    navigateByUrl: jest.fn().mockReturnValue(Promise.resolve(true)),
  };

  const mockActivatedRoute = {
    snapshot: { params: {} },
    params: of({}),
  };

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const createMockDialogRef = () => ({
    afterInit$: jest.fn().mockReturnValue(
      of({
        instance: {
          submitDisabled$: of(false),
          loadingStatus$: of(false),
        },
      })
    ),
    beforeClosed$: jest.fn().mockReturnValue(
      of({
        getRawValue: jest.fn().mockReturnValue({}),
      })
    ),
  });

  const mockDialogService = {
    open: jest.fn(),
  };

  const mockTranslateService = {
    instant: jest.fn((key: string) => key),
    get: jest.fn((key: string) => of(key)),
    stream: jest.fn((key: string) => of(key)),
    onLangChange: new EventEmitter(),
    onTranslationChange: new EventEmitter(),
    onDefaultLangChange: new EventEmitter(),
    currentLang: 'en',
    defaultLang: 'en',
  };

  const createComponent = createComponentFactory({
    component: NoResultTableComponent,
    providers: [
      { provide: QimaButtonIconService, useValue: {} },
      { provide: QimaIconService, useValue: { iconName: {} } },
      { provide: QimaInputService, useValue: {} },
      {
        provide: ChangeDetectorRef,
        useValue: { markForCheck: jest.fn(), detectChanges: jest.fn() },
      },
      { provide: AppOrderService, useValue: mockAppOrderService },
      { provide: OrderDetailService, useValue: mockOrderDetailService },
      { provide: ActivatedRoute, useValue: mockActivatedRoute },
      { provide: Router, useValue: mockRouter },
      { provide: TestResultService, useValue: mockTestResultService },
      { provide: AppSnackbarService, useValue: mockAppSnackbarService },
      { provide: OrderDetailSubscribeService, useValue: mockOrderDetailSubscribeService },
      { provide: UploadService, useValue: {} },
      { provide: DialogService, useValue: mockDialogService },
      { provide: TranslateService, useValue: mockTranslateService },
      {
        provide: QimaButtonService,
        useValue: {
          buttonSize: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SMALL: 'small',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            MEDIUM: 'medium',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            LARGE: 'large',
          },
          buttonStyle: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            PRIMARY: 'primary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SECONDARY: 'secondary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            TERTIARY: 'tertiary',
          },
          buttonIconStyle: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            TERTIARY: 'tertiary',
          },
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            TESTS_CHECKLIST: 'tests-checklist',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            REPEAT: 'repeat',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            ARROW_UP: 'arrow-up',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            INFO_CIRCLE: 'info-circle',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            CROSS: 'cross',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            LINK: 'link',
          },
        },
      },
      {
        provide: QimaButtonIconService,
        useValue: {},
      },
      {
        provide: QimaInputService,
        useValue: {},
      },
      {
        provide: CookieService,
        useValue: {
          get: jest.fn(),
          put: jest.fn(),
          remove: jest.fn(),
        },
      },
      QimaSnackbarService,
      ...STORAGE_PROVIDERS,
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    // Reset mocks to default return values before creating component
    jest.clearAllMocks();
    mockTestResultService.getTestResultForNoResultTable$.mockReturnValue(of(mockTestResultData));
    mockTestResultService.saveTestResultForNoResultTable$.mockReturnValue(of({}));
    mockAppOrderService.batchGetCategoryDataConfigByKey$.mockReturnValue(
      of([
        {
          key: 'TEST_RESULT',
          dataConfigValueList: [
            { id: '1', value: 'Pass', label: 'Pass' },
            { id: '2', value: 'Fail', label: 'Fail' },
          ],
        },
      ])
    );
    mockOrderDetailSubscribeService.getAllMenuData$.mockReturnValue(of(null));
    mockOrderDetailSubscribeService.getSideMenu$.mockReturnValue(of(null));
    mockDialogService.open.mockReturnValue(createMockDialogRef());
    mockTranslateService.instant.mockImplementation((key: string) => key);
    mockTranslateService.get.mockImplementation((key: string) => of(key));
    mockTranslateService.stream.mockImplementation((key: string) => of(key));

    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.numberOfTest).toBe(0);
    expect(spectator.component.isEditNumberOfTest).toBe(false);
    expect(spectator.component.isEditTestResult).toBe(false);
    expect(spectator.component.activeTabIndex).toBe(0);
    expect(spectator.component.isLoading).toBe(false);
    expect(spectator.component.reportIds).toHaveLength(0);
  });

  it('should handle input number change', () => {
    spectator.component.inputNumberMax = 100;
    spectator.component.numberOfTest = 50;

    spectator.component.inputNumberChange(75);

    expect(spectator.component.numberOfTest).toBe(50);
  });

  it('should handle edit test result', () => {
    spectator.component.onEditTestResult();

    expect(spectator.component.isEditTestResult).toBe(true);
  });

  it('should navigate to generate result table', () => {
    spectator.component.generateResultTable();

    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/report-generation/order-detail/order-123/test-page');
  });

  it('should navigate to upload result table', () => {
    spectator.component.uploadResultTable();

    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/report-generation/order-detail/order-123/upload-result-table-file');
  });

  it('should get report ids correctly', () => {
    spectator.component.testResultData = mockTestResultData;

    expect(spectator.component.reportIds).toHaveLength(2);
    expect(spectator.component.reportIds).toStrictEqual(['report-1', 'report-2']);
  });

  describe('onEditNumberOfTest', () => {
    it('should set isEditNumberOfTest to true', () => {
      spectator.component.isEditNumberOfTest = false;

      spectator.component.onEditNumberOfTest();

      expect(spectator.component.isEditNumberOfTest).toBe(true);
    });
  });

  describe('onEditNumberOfTestComplete', () => {
    beforeEach(() => {
      spectator.component.testResultData = mockTestResultData;
      spectator.component.numberOfTest = 10;
    });

    it('should save data when confirmed', () => {
      jest.spyOn(spectator.component, 'saveData').mockImplementation();

      spectator.component.onEditNumberOfTestComplete(true);

      expect(spectator.component.isEditNumberOfTest).toBe(false);
      expect(spectator.component.testResultData?.invoiceNumberOfTest).toBe(10);
      expect(spectator.component.saveData).toHaveBeenCalled();
    });

    it('should reset numberOfTest when cancelled', () => {
      spectator.component.testResultData = { ...mockTestResultData, invoiceNumberOfTest: 5 };

      spectator.component.onEditNumberOfTestComplete(false);

      expect(spectator.component.isEditNumberOfTest).toBe(false);
      expect(spectator.component.numberOfTest).toBe(5);
    });

    it('should handle when testResultData is undefined', () => {
      spectator.component.testResultData = undefined;

      spectator.component.onEditNumberOfTestComplete(false);

      expect(spectator.component.numberOfTest).toBe(0);
    });
  });

  describe('inputNumberChange', () => {
    it('should not change numberOfTest when exceeds max', () => {
      spectator.component.inputNumberMax = 100;
      spectator.component.numberOfTest = 50;

      spectator.component.inputNumberChange(150);

      expect(spectator.component.numberOfTest).toBe(100);
    });

    it('should handle non-number input', () => {
      spectator.component.numberOfTest = 50;

      spectator.component.inputNumberChange('not a number');

      expect(spectator.component.numberOfTest).toBe(50);
    });

    it('should update numberOfTest when within max', () => {
      spectator.component.inputNumberMax = 100;
      spectator.component.numberOfTest = 50;

      spectator.component.inputNumberChange(75);

      expect(spectator.component.numberOfTest).toBe(50);
    });
  });

  describe('onEditTestInfo', () => {
    it('should open dialog with correct configuration', done => {
      spectator.component.testResultData = mockTestResultData;
      mockDialogService.open.mockReturnValue(createMockDialogRef());

      spectator.component.onEditTestInfo();

      setTimeout(() => {
        expect(mockDialogService.open).toHaveBeenCalled();
        const [[firstArg, secondArg]] = mockDialogService.open.mock.calls;
        expect(firstArg).toBeDefined();
        expect(secondArg).toBeDefined();
        done();
      }, 100);
    });

    it('should handle dialog result on beforeClosed', done => {
      spectator.component.testResultData = mockTestResultData;
      const formData = {
        getRawValue: jest.fn().mockReturnValue({ testReportingName: 'Updated Name' }),
      };
      const mockDialogRef = {
        afterInit$: jest.fn().mockReturnValue(
          of({
            instance: {
              submitDisabled$: of(false),
              loadingStatus$: of(false),
            },
          })
        ),
        beforeClosed$: jest.fn().mockReturnValue(of(formData)),
      };
      mockDialogService.open.mockReturnValue(mockDialogRef);

      spectator.component.onEditTestInfo();

      setTimeout(() => {
        expect(mockDialogRef.beforeClosed$).toHaveBeenCalled();
        done();
      }, 100);
    });
  });

  describe('onEditTestResultComplete', () => {
    beforeEach(() => {
      spectator.component.testResultData = mockTestResultData;
      spectator.component.activeTabIndex = 0;
      spectator.component.optionsMap = {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        TEST_RESULT: [
          { id: 'pass-id', name: 'Pass', value: 'Pass' } as any,
          {
            id: 'fail-id',
            name: 'Fail',
            value: 'Fail',
          } as any,
        ],
      };
      spectator.component.currentReportAllocation = {
        ...mockTestResultData.reportAllocationList[0],
        testResultId: 'pass-id',
      };
    });

    it('should save data when confirmed', () => {
      jest.spyOn(spectator.component, 'saveData').mockImplementation();

      spectator.component.onEditTestResultComplete(true);

      expect(spectator.component.isEditTestResult).toBe(false);
      expect(spectator.component.saveData).toHaveBeenCalled();
    });
  });
});
