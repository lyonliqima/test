import { TestResultApprovalPreviewComponent } from './test-result-approval-preview.component';
import { OrderDetailSubscribeService } from '../../services/order-detail.subscrible.service';
import { TestResultService } from '../../services/test-result.service';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { EFileStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-table-report-status.enum';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { WINDOW_PROVIDERS } from '@qsp-ui-library/test/helpers/window.provider';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaIconName } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';
import { EMPTY, of } from 'rxjs';

describe('testResultApprovalPreviewComponent', () => {
  let spectator: Spectator<TestResultApprovalPreviewComponent>;
  let mockQimaButtonService: jest.Mocked<QimaButtonService>;
  let mockQimaIconService: jest.Mocked<QimaIconService>;

  const mockTestResultService = {
    reportGenerationTestReportAction$: jest.fn().mockReturnValue(of({ success: true })),
    getPreviewData$: jest.fn().mockReturnValue(EMPTY),
  };

  const createComponent = createComponentFactory({
    component: TestResultApprovalPreviewComponent,
    imports: [CookieModule.forRoot(), TranslateModule.forRoot(), HttpClientTestingModule],
    providers: [
      ...WINDOW_PROVIDERS,
      ...STORAGE_PROVIDERS,
      {
        provide: QimaButtonService,
        useValue: {
          getButtonConfig: jest.fn(),
          buttonStyle: {} as any,
          buttonSize: {} as any,
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {},
        },
      },
      {
        provide: TestResultService,
        useValue: mockTestResultService,
      },
      {
        provide: AppOrderService,
        useValue: {
          batchGetCategoryDataConfigByKey$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: Router,
        useValue: {
          navigate: jest.fn(),
          getCurrentNavigation: jest.fn().mockReturnValue(null),
          url: '/test-url',
        },
      },
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            queryParams: {},
          },
          queryParams: of({}),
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
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
        },
      },
      {
        provide: DialogService,
        useValue: {
          open: jest.fn(),
        },
      },
      {
        provide: OrderDetailSubscribeService,
        useValue: {
          setData: jest.fn(),
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    // Reset mocks before each test
    mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(of({ success: true }));
    mockTestResultService.getPreviewData$.mockReturnValue(EMPTY);

    spectator = createComponent();
    mockQimaButtonService = spectator.inject(QimaButtonService) as jest.Mocked<QimaButtonService>;
    mockQimaIconService = spectator.inject(QimaIconService) as jest.Mocked<QimaIconService>;
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
    expect(spectator.component).toBeInstanceOf(TestResultApprovalPreviewComponent);
  });

  it('should have all required services injected', () => {
    expect(spectator.component.qimaIcon).toBeDefined();
    expect(spectator.component.qimaButton).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should call _getStateParametersAndLoadData and _loadRejectReasons', () => {
      const getStateParametersSpy = jest.spyOn(spectator.component as any, '_getStateParametersAndLoadData').mockImplementation(() => undefined);
      const loadRejectReasonsSpy = jest.spyOn(spectator.component as any, '_loadRejectReasons').mockImplementation(() => undefined);

      spectator.component.ngOnInit();

      expect(getStateParametersSpy).toHaveBeenCalled();
      expect(loadRejectReasonsSpy).toHaveBeenCalled();

      getStateParametersSpy.mockRestore();
      loadRejectReasonsSpy.mockRestore();
    });
  });

  describe('onReject', () => {
    it('should call _showRejectReasonDialog', () => {
      const showRejectReasonDialogSpy = jest.spyOn(spectator.component as any, '_showRejectReasonDialog').mockImplementation(() => undefined);

      spectator.component.onReject();

      expect(showRejectReasonDialogSpy).toHaveBeenCalled();
      showRejectReasonDialogSpy.mockRestore();
    });
  });

  describe('onPreview', () => {
    it('should handle preview logic', () => {
      // Currently onPreview method is empty, just verify it can be called without errors
      expect(() => spectator.component.onPreview()).not.toThrow();
    });
  });

  describe('onTabClick', () => {
    beforeEach(() => {
      // Set up mock tabs data for testing
      spectator.component.reportTabs = [
        { key: 'tab1', isSelected: true, label: 'T-25006751-06-1', icon: EQimaIconName.LOADING },
        { key: 'tab2', isSelected: false, label: 'T-25006751-06-22222', icon: EQimaIconName.LOADING },
        { key: 'tab3', isSelected: false, label: 'T-25006751-06-3', icon: EQimaIconName.LOADING },
      ];
    });

    it('should update tab selection and active index', () => {
      const mockTab: ITabsData = {
        key: 'tab3',
        isSelected: false,
        label: 'T-25006751-06-3',
        icon: EQimaIconName.LOADING,
      };

      spectator.component.onTabClick(mockTab);

      // Verify the clicked tab is selected
      expect(mockTab.isSelected).toBe(true);
      // Verify other tabs are deselected
      expect(spectator.component.reportTabs[0].isSelected).toBe(false);
      expect(spectator.component.reportTabs[1].isSelected).toBe(false);
      // Verify active index is updated
      expect(spectator.component.activeTabIndex).toBe(2);
    });
  });

  describe('onCancel', () => {
    it('should call onBackToForm', () => {
      const onBackToFormSpy = jest.spyOn(spectator.component, 'onBackToForm').mockImplementation(() => undefined);

      spectator.component.onCancel();

      expect(onBackToFormSpy).toHaveBeenCalled();
      onBackToFormSpy.mockRestore();
    });
  });

  describe('component properties', () => {
    it('should have correct initial values', () => {
      expect(spectator.component.activeTabIndex).toBe(0);
      expect(spectator.component.isSubmitDisabled).toBe(true);
      expect(spectator.component.isShowActionButtons).toBe(false);
      expect(spectator.component.isRejected).toBe(false);
      expect(spectator.component.isApproved).toBe(false);
      expect(spectator.component.rejectReasonOptions).toStrictEqual([]);
    });

    it('should have qimaButton service available', () => {
      expect(spectator.component.qimaButton).toBeDefined();
    });

    it('should have qimaIcon service available', () => {
      expect(spectator.component.qimaIcon).toBeDefined();
    });
  });

  describe('service integration', () => {
    it('should have access to qima button service', () => {
      expect(spectator.component.qimaButton).toBe(mockQimaButtonService);
    });

    it('should have access to qima icon service', () => {
      expect(spectator.component.qimaIcon).toBe(mockQimaIconService);
    });
  });

  describe('master data integration', () => {
    it('should call AppOrderService to load reject reasons', () => {
      const loadRejectReasonsSpy = jest.spyOn(spectator.component as any, '_loadRejectReasons').mockImplementation(() => undefined);

      spectator.component.ngOnInit();

      expect(loadRejectReasonsSpy).toHaveBeenCalled();
      loadRejectReasonsSpy.mockRestore();
    });
  });

  describe('onConfirm', () => {
    it('should call test result service with CONFIRM action', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const fetchDataSpy = jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      spectator.component.onConfirm();

      expect(testResultService.reportGenerationTestReportAction$).toHaveBeenCalledWith('TestResultTableConfirmAction', 'test-id-123');
      fetchDataSpy.mockRestore();
    });

    it('should refresh menu after successful confirm', () => {
      const subscribeService = spectator.inject(OrderDetailSubscribeService);
      const setDataSpy = jest.spyOn(subscribeService, 'setData');
      spectator.component.orderTestId = 'test-id-123';
      jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      spectator.component.onConfirm();

      expect(setDataSpy).toHaveBeenCalledWith({ refreshMenu: true });
      setDataSpy.mockRestore();
    });

    it('should set loading status to false after confirm completes', () => {
      spectator.component.orderTestId = 'test-id-123';
      jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      spectator.component.onConfirm();

      expect(spectator.component.isLoading).toBe(false);
    });
  });

  describe('onApprove', () => {
    it('should call test result service with APPROVE action', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const reportActionSpy = testResultService.reportGenerationTestReportAction$ as jest.Mock;
      reportActionSpy.mockReturnValue(of({ data: true }));

      spectator.component.onApprove();

      expect(reportActionSpy).toHaveBeenCalledWith('TestResultTableApproveAction', 'test-id-123', { regenerate: false });
    });

    it('should show success message after successful approval', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const snackbarService = spectator.inject(AppSnackbarService);
      const reportActionSpy = testResultService.reportGenerationTestReportAction$ as jest.Mock;
      reportActionSpy.mockReturnValue(of({ data: true }));
      jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      spectator.component.onApprove();

      expect(snackbarService.showSnackbar).toHaveBeenCalledWith('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.APPROVED_SUCCESS', expect.anything(), 4000);
    });

    it('should not show success message if approval fails', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const snackbarService = spectator.inject(AppSnackbarService);
      const reportActionSpy = testResultService.reportGenerationTestReportAction$ as jest.Mock;
      reportActionSpy.mockReturnValue(of({ data: false }));

      spectator.component.onApprove();

      expect(snackbarService.showSnackbar).not.toHaveBeenCalled();
    });

    it('should refresh menu after approval', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const subscribeService = spectator.inject(OrderDetailSubscribeService);
      const reportActionSpy = testResultService.reportGenerationTestReportAction$ as jest.Mock;
      reportActionSpy.mockReturnValue(of({ data: true }));
      const setDataSpy = jest.spyOn(subscribeService, 'setData');
      jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      spectator.component.onApprove();

      expect(setDataSpy).toHaveBeenCalledWith({ refreshMenu: true });
    });
  });

  describe('onBackToForm', () => {
    it('should navigate to test page with isFromPreviewPage=true by default', () => {
      const navigateSpy = jest.spyOn(spectator.component as any, '_navigateToTestPage').mockImplementation(() => undefined);

      spectator.component.onBackToForm();

      expect(navigateSpy).toHaveBeenCalledWith(true);
      navigateSpy.mockRestore();
    });

    it('should navigate to test page with custom isFromPreviewPage parameter', () => {
      const navigateSpy = jest.spyOn(spectator.component as any, '_navigateToTestPage').mockImplementation(() => undefined);

      spectator.component.onBackToForm(false);

      expect(navigateSpy).toHaveBeenCalledWith(false);
      navigateSpy.mockRestore();
    });
  });

  describe('getIconByFileStatus', () => {
    it('should return LOADING icon for GENERATING status', () => {
      const icon = spectator.component.getIconByFileStatus(EFileStatus.GENERATING);

      expect(icon).toBe(EQimaIconName.LOADING);
    });

    it('should return null for GENERATED status', () => {
      const icon = spectator.component.getIconByFileStatus(EFileStatus.GENERATED);

      expect(icon).toBeNull();
    });

    it('should return ERROR_FILLED icon for GENERATING_FAILED status', () => {
      const icon = spectator.component.getIconByFileStatus(EFileStatus.GENERATING_FAILED);

      expect(icon).toBe(EQimaIconName.ERROR_FILLED);
    });

    it('should return LOADING icon for unknown status', () => {
      const icon = spectator.component.getIconByFileStatus(999);

      expect(icon).toBe(EQimaIconName.LOADING);
    });
  });

  describe('_loadRejectReasons', () => {
    it('should load reject reasons from app order service', () => {
      const mockResponse = [
        {
          key: 'TEST_RESULT_REJECT_REASON',
          dataConfigValueList: [
            { id: '1', value: 'Reason 1' },
            { id: '2', value: 'Reason 2' },
          ],
        },
      ];
      const appOrderService = spectator.inject(AppOrderService);
      const batchGetSpy = appOrderService.batchGetCategoryDataConfigByKey$ as jest.Mock;
      batchGetSpy.mockReturnValue(of(mockResponse));

      spectator.component['_loadRejectReasons']();

      expect(batchGetSpy).toHaveBeenCalledWith(['TEST_RESULT_REJECT_REASON']);
      expect(spectator.component.rejectReasonOptions).toHaveLength(2);
      expect(spectator.component.rejectReasonOptions[0]).toMatchObject({
        id: '1',
        label: 'Reason 1',
        text: 'Reason 1',
        value: '1',
      });
    });

    it('should handle empty response', () => {
      const appOrderService = spectator.inject(AppOrderService);
      const batchGetSpy = appOrderService.batchGetCategoryDataConfigByKey$ as jest.Mock;
      batchGetSpy.mockReturnValue(of([]));

      spectator.component['_loadRejectReasons']();

      expect(spectator.component.rejectReasonOptions).toStrictEqual([]);
    });
  });

  describe('_getRejectReasonOptions', () => {
    it('should return reject reason options', () => {
      spectator.component.rejectReasonOptions = [{ id: '1', label: 'Reason 1', text: 'Reason 1', value: '1' }];

      const options = spectator.component['_getRejectReasonOptions']();

      expect(options).toStrictEqual(spectator.component.rejectReasonOptions);
    });
  });

  describe('_performReject', () => {
    it('should call test result service with reject action', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const reportActionSpy = testResultService.reportGenerationTestReportAction$ as jest.Mock;
      reportActionSpy.mockReturnValue(of({ data: true }));
      jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      const rejectResult = {
        rejectReasonId: 'reason-1',
        rejectReasonText: 'Test reason',
        rejectReasonDetail: 'Test detail',
      };

      spectator.component['_performReject'](rejectResult);

      expect(reportActionSpy).toHaveBeenCalledWith('TestResultTableRejectAction', 'test-id-123', {
        regenerate: false,
        rejectReasonDetail: 'Test detail',
        rejectReasonId: 'reason-1',
        rejectReasonText: 'Test reason',
      });
    });

    it('should show success message after successful rejection', () => {
      spectator.component.orderTestId = 'test-id-123';
      const testResultService = spectator.inject(TestResultService);
      const snackbarService = spectator.inject(AppSnackbarService);
      const reportActionSpy = testResultService.reportGenerationTestReportAction$ as jest.Mock;
      reportActionSpy.mockReturnValue(of({ data: true }));
      jest.spyOn(spectator.component as any, '_fetchTestResultData').mockImplementation(() => undefined);

      const rejectResult = {
        rejectReasonId: 'reason-1',
        rejectReasonText: 'Test reason',
        rejectReasonDetail: 'Test detail',
      };

      spectator.component['_performReject'](rejectResult);

      expect(snackbarService.showSnackbar).toHaveBeenCalledWith('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECTED_SUCCESS', expect.anything(), 2000);
    });
  });

  describe('_processTestResultData', () => {
    it('should process test result data correctly', () => {
      const mockResponse = {
        testId: 'test-123',
        testName: 'Test Name',
        testResultStatus: ETestResultStatus.RESULT_SUBMITTED,
        testResultStatusText: 'Submitted',
        previewResultPictures: [
          {
            reportId: 'report-1',
            reportName: 'Report 1',
            fileStatus: EFileStatus.GENERATED,
            fileStatusText: 'Generated',
            fileUrl: { originalUrl: 'http://test.com/1.jpg', thumbnails: {} } as any,
            wordFileUrl: null,
          },
        ],
        testResultRejectReason: '',
      };

      spectator.component['_processTestResultData'](mockResponse);

      expect(spectator.component.testData).toMatchObject({
        testId: 'test-123',
        testName: 'Test Name',
        status: 'Submitted',
      });
      expect(spectator.component.reportTabs).toHaveLength(1);
      expect(spectator.component.urlMap['report-1']).toBeDefined();
    });

    it('should enable submit button when all files are generated', () => {
      const mockResponse = {
        testId: 'test-123',
        testName: 'Test Name',
        testResultStatus: ETestResultStatus.RESULT_SUBMITTED,
        testResultStatusText: 'Submitted',
        previewResultPictures: [
          {
            reportId: 'report-1',
            reportName: 'Report 1',
            fileStatus: EFileStatus.GENERATED,
            fileStatusText: 'Generated',
            fileUrl: { originalUrl: 'http://test.com/1.jpg', thumbnails: {} } as any,
            wordFileUrl: null,
          },
          {
            reportId: 'report-2',
            reportName: 'Report 2',
            fileStatus: EFileStatus.GENERATED,
            fileStatusText: 'Generated',
            fileUrl: { originalUrl: 'http://test.com/2.jpg', thumbnails: {} } as any,
            wordFileUrl: null,
          },
        ],
        testResultRejectReason: '',
      };

      spectator.component['_processTestResultData'](mockResponse);

      expect(spectator.component.isSubmitDisabled).toBe(false);
    });

    it('should show action buttons for RESULT_SUBMITTED status', () => {
      const mockResponse = {
        testId: 'test-123',
        testName: 'Test Name',
        testResultStatus: ETestResultStatus.RESULT_SUBMITTED,
        testResultStatusText: 'Submitted',
        previewResultPictures: [],
        testResultRejectReason: '',
      };

      spectator.component['_processTestResultData'](mockResponse);

      expect(spectator.component.isShowActionButtons).toBe(true);
      expect(spectator.component.isApproved).toBe(true);
      expect(spectator.component.isRejected).toBe(false);
    });
  });

  describe('_shouldContinuePolling', () => {
    it('should return true when polling is active', () => {
      spectator.component['_isPolling'] = true;

      const result = spectator.component['_shouldContinuePolling']();

      expect(result).toBe(true);
    });

    it('should return false when polling is not active', () => {
      spectator.component['_isPolling'] = false;

      const result = spectator.component['_shouldContinuePolling']();

      expect(result).toBe(false);
    });
  });

  describe('_hasGeneratingReports', () => {
    it('should return true when reports are generating', () => {
      const reports = [{ fileStatus: EFileStatus.GENERATING }, { fileStatus: EFileStatus.GENERATED }];

      const result = spectator.component['_hasGeneratingReports'](reports);

      expect(result).toBe(true);
    });

    it('should return false when no reports are generating', () => {
      const reports = [{ fileStatus: EFileStatus.GENERATED }, { fileStatus: EFileStatus.GENERATED }];

      const result = spectator.component['_hasGeneratingReports'](reports);

      expect(result).toBe(false);
    });

    it('should handle empty reports array', () => {
      const reports: { fileStatus?: number }[] = [];

      const result = spectator.component['_hasGeneratingReports'](reports);

      expect(result).toBe(false);
    });
  });

  describe('_stopPolling', () => {
    it('should stop polling and set loading to false', () => {
      spectator.component['_isPolling'] = true;
      spectator.component.isLoading = true;

      spectator.component['_stopPolling']();

      expect(spectator.component['_isPolling']).toBe(false);
      expect(spectator.component.isLoading).toBe(false);
    });
  });

  describe('_loadingStatus', () => {
    it('should update loading status', () => {
      spectator.component['_loadingStatus'](true);

      expect(spectator.component.isLoading).toBe(true);
    });

    it('should trigger change detection', () => {
      const detectChangesSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      spectator.component['_loadingStatus'](true);

      expect(detectChangesSpy).toHaveBeenCalled();
    });
  });
});
