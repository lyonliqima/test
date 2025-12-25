import { TestPageComponent } from './test-page.component';
import { IReportAllocation } from '../../interfaces/report-allocation.interface';
import { IReportGenerationActionResponse } from '../../interfaces/test-page.interface';
import { IAttachmentFile, ITestResultResponse } from '../../interfaces/test-result-response.interface';
import { OrderDetailService } from '../../services/order-detail.service';
import { TestResultService } from '../../services/test-result.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { ETestResultType } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-type.enum';
import { IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ILockInfo } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-lock/shared/interfaces/lock-info.interface';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { QimaTooltipService } from '@qsp-ui-library/services/exported-services/qima-tooltip/qima-tooltip.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { AppAuthenticationService } from '@qsp-ui-library/services/user-services/app-authentication/app-authentication.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaSnackbarType } from '@qima/ngx-qima';
import { CookieService } from 'ngx-cookie';
import { of } from 'rxjs';

describe('testPageComponent', () => {
  let spectator: Spectator<TestPageComponent>;

  const mockWindow = {
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    open: jest.fn(),
    location: {
      pathname: '/test-page',
      search: '?testId=test123',
      href: 'http://localhost/test-page?testId=test123',
    } as Location,
  } as unknown as IMyWindow;

  const mockOrderDetailService = {
    subscribeToRouteParams$: jest.fn(),
    getTestGeneralInfo$: jest.fn(),
    getTestResultTables$: jest.fn(),
  };

  const mockTestResultService = {
    getTestResults$: jest.fn(),
    getReportAllocationList$: jest.fn(),
    getSubContractParameterOptionsList$: jest.fn(),
    reportGenerationTestReportAction$: jest.fn(),
  };

  const mockUploadService = {
    uploadFileBase$: jest.fn(),
  };

  const mockOrderDetailSubscribeService = {
    getAllMenuData$: jest.fn().mockReturnValue(of({})),
    getSideMenu$: jest.fn().mockReturnValue(of({})),
    setData: jest.fn(),
  };

  const mockAppOrderService = {
    batchGetCategoryDataConfigByKey$: jest.fn(),
  };

  const mockDialogService = {
    open: jest.fn(),
  };

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockRouter = {
    navigate: jest.fn(),
    navigateByUrl: jest.fn(),
  };

  const mockAppAuthenticationService = {
    getCurrentUser: jest.fn().mockReturnValue({ userId: 'user123' }),
  };

  const mockTranslateService = {
    instant: jest.fn().mockImplementation((key: string) => key),
    get: jest.fn().mockImplementation((key: string) => of(key)),
  };

  const mockQimaButtonService = {
    buttonStyle: {} as any,
    buttonSize: {} as any,
  };

  const mockQimaIconService = {
    iconName: {} as any,
  };

  /* eslint-disable @typescript-eslint/naming-convention */
  const mockQimaColorService = {
    neutral: {
      NEUTRAL_WHITE: '#FFFFFF',
      NEUTRAL_CARBON: '#000000',
      NEUTRAL_SMOKE: '#888888',
      NEUTRAL_SEAL: '#666666',
    },
    brand: {},
    cherry: {},
    decorative: {},
    kiwi: {},
    lemon: {},
    orange: {},
    pool: {},
  };
  /* eslint-enable @typescript-eslint/naming-convention */

  // Set up mock properties after creation to avoid ESLint naming convention issues
  mockQimaButtonService.buttonStyle.SECONDARY = 'secondary';
  mockQimaButtonService.buttonStyle.PRIMARY = 'primary';
  mockQimaButtonService.buttonStyle.PRIMARY_DESTRUCTIVE = 'primary-destructive';
  mockQimaButtonService.buttonStyle.SECONDARY_DESTRUCTIVE = 'secondary-destructive';
  mockQimaButtonService.buttonStyle.PRIMARY_SUCCESS = 'primary-success';
  mockQimaButtonService.buttonStyle.SECONDARY_SUCCESS = 'secondary-success';

  mockQimaButtonService.buttonSize.SMALL = 'small';
  mockQimaButtonService.buttonSize.MEDIUM = 'medium';
  mockQimaButtonService.buttonSize.LARGE = 'large';

  mockQimaIconService.iconName.TESTS_CHECKLIST = 'tests-checklist';
  mockQimaIconService.iconName.REPEAT = 'repeat';
  mockQimaIconService.iconName.UPLOAD = 'upload';
  mockQimaIconService.iconName.TEXT = 'text';
  mockQimaIconService.iconName.DOCUMENT = 'document';
  mockQimaIconService.iconName.IMPORT_FROM_FILE = 'import-from-file';
  mockQimaIconService.iconName.CANCEL = 'cancel';
  mockQimaIconService.iconName.TICK_CIRCLE = 'tick-circle';
  mockQimaIconService.iconName.MATCH_BOTH = 'match-both';

  const createComponent = createComponentFactory({
    component: TestPageComponent,
    providers: [
      ...STORAGE_PROVIDERS,
      {
        provide: WINDOW,
        useValue: mockWindow,
      },
      {
        provide: QimaIconService,
        useValue: mockQimaIconService,
      },
      {
        provide: QimaButtonService,
        useValue: mockQimaButtonService,
      },
      {
        provide: QimaInputService,
        useValue: {},
      },
      {
        provide: QimaTooltipService,
        useValue: {},
      },
      {
        provide: QimaColorService,
        useValue: mockQimaColorService,
      },
      {
        provide: AppOrderService,
        useValue: mockAppOrderService,
      },
      {
        provide: OrderDetailService,
        useValue: mockOrderDetailService,
      },
      {
        provide: TestResultService,
        useValue: mockTestResultService,
      },
      {
        provide: UploadService,
        useValue: mockUploadService,
      },
      {
        provide: ActivatedRoute,
        useValue: {
          queryParamMap: of({
            get: jest.fn().mockReturnValue('test-id-1'),
          }),
          snapshot: {
            queryParams: {
              testId: 'test-id-1',
            },
          },
          parent: {
            snapshot: {
              params: {
                id: 'order-id-1',
              },
            },
          },
        },
      },
      {
        provide: AppSnackbarService,
        useValue: mockAppSnackbarService,
      },
      {
        provide: DialogService,
        useValue: mockDialogService,
      },
      {
        provide: Router,
        useValue: mockRouter,
      },
      {
        provide: OrderDetailSubscribeService,
        useValue: mockOrderDetailSubscribeService,
      },
      {
        provide: AppAuthenticationService,
        useValue: mockAppAuthenticationService,
      },
      {
        provide: TranslateService,
        useValue: mockTranslateService,
      },
      {
        provide: CookieService,
        useValue: {
          get: jest.fn(),
          set: jest.fn(),
          remove: jest.fn(),
          removeAll: jest.fn(),
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnDestroy method', () => {
    it('should clean up resources', () => {
      spectator.component.ngOnDestroy();
      expect(mockWindow.removeEventListener).toHaveBeenCalledWith('keydown', expect.any(Function));
    });
  });

  describe('fullScreen method', () => {
    it('should request fullscreen when element supports it', () => {
      const mockElement = {
        requestFullscreen: jest.fn(),
      };
      spectator.component.resultTablesRef = { nativeElement: mockElement } as any;

      spectator.component.fullScreen();

      expect(mockElement.requestFullscreen).toHaveBeenCalled();
    });

    it('should use mozRequestFullScreen when available', () => {
      const mockElement = {
        mozRequestFullScreen: jest.fn(),
      };
      spectator.component.resultTablesRef = { nativeElement: mockElement } as any;

      spectator.component.fullScreen();

      expect(mockElement.mozRequestFullScreen).toHaveBeenCalled();
    });
  });

  describe('onDownloadClick method', () => {
    it('should open file in new window', () => {
      const attachment: IAttachmentFile = {
        fileUrl: { originalUrl: 'http://example.com/file.pdf' },
      } as IAttachmentFile;

      spectator.component.onDownloadClick(attachment);

      expect(mockWindow.open).toHaveBeenCalledWith('http://example.com/file.pdf', '_blank');
    });

    it('should not open window when fileUrl is not available', () => {
      const attachment: IAttachmentFile = {} as IAttachmentFile;

      spectator.component.onDownloadClick(attachment);

      expect(mockWindow.open).not.toHaveBeenCalled();
    });
  });

  describe('onSubmit method', () => {
    it('should submit for approval successfully', done => {
      const mockReportIds = ['report1', 'report2'];
      const mockResponse: IReportGenerationActionResponse = { code: 0, message: 'Success' };

      spectator.component.reportAllocationList = [{ id: 'report1' } as IReportAllocation, { id: 'report2' } as IReportAllocation];
      spectator.component.orderTestId = 'orderTest123';

      mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(of({ data: mockResponse }));

      jest.spyOn(spectator.component as any, '_loadingStatus').mockImplementation(jest.fn());
      const navigateToPreviewPageSpy = jest.spyOn(spectator.component as any, '_navigateToPreviewPage').mockImplementation(jest.fn());

      spectator.component.onSubmit();

      // Wait for async operations to complete
      setTimeout(() => {
        expect(mockTestResultService.reportGenerationTestReportAction$).toHaveBeenCalledWith(ETestPageAction.SUBMIT_FOR_APPROVAL, 'orderTest123', {
          regenerate: false,
          reportIds: mockReportIds,
        });
        expect(navigateToPreviewPageSpy).toHaveBeenCalledWith(mockReportIds);
        done();
      }, 100);
    });

    it('should show warning when response code is 5001', () => {
      const mockResponse: IReportGenerationActionResponse = { code: 5001, message: 'Warning message' };

      spectator.component.reportAllocationList = [{ id: 'report1' } as IReportAllocation];
      spectator.component.orderTestId = 'orderTest123';

      mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(of({ data: mockResponse }));

      jest.spyOn(spectator.component as any, '_loadingStatus').mockImplementation(jest.fn());

      spectator.component.onSubmit();

      expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalledWith('Warning message', EQimaSnackbarType.WARNING, 3000);
    });
  });

  describe('afterDialogClose method', () => {
    it('should refresh component when dialog is confirmed', () => {
      jest.spyOn(spectator.component as any, '_loadingStatus').mockImplementation(jest.fn());
      const refreshComponentSpy = jest.spyOn(spectator.component as any, '_refreshComponent');
      const mockDialogRef = {
        afterClosed$: jest.fn().mockReturnValue(of(true)),
      } as unknown as DialogRef<boolean>;

      spectator.component.afterDialogClose(mockDialogRef);

      expect(refreshComponentSpy).toHaveBeenCalled();
    });

    it('should not refresh component when dialog is cancelled', () => {
      const refreshComponentSpy = jest.spyOn(spectator.component as any, '_refreshComponent');
      const mockDialogRef = {
        afterClosed$: jest.fn().mockReturnValue(of(false)),
      } as unknown as DialogRef<boolean>;

      spectator.component.afterDialogClose(mockDialogRef);

      expect(refreshComponentSpy).not.toHaveBeenCalled();
    });
  });

  describe('uploadResultTable method', () => {
    it('should navigate to upload result table page', () => {
      spectator.component.uploadResultTable();

      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(`/upload-result-table-file?testId=test123`);
    });
  });

  describe('onLockInfoChange method', () => {
    it('should handle undefined lock info', () => {
      spectator.component.onLockInfoChange(undefined);

      expect(spectator.component.currentLockInfo).toBeUndefined();
      expect(spectator.component.isResultTableLocked).toBe(false);
      expect(spectator.component.isCurrentUserLocked).toBe(false);
    });
  });

  describe('lockTooltipText getter', () => {
    it('should return empty string when no lock info', () => {
      spectator.component.currentLockInfo = undefined;

      expect(spectator.component.lockTooltipText).toBe('');
    });

    it('should return current user locked message', () => {
      spectator.component.currentLockInfo = { userId: 'user123' } as ILockInfo;
      spectator.component.isCurrentUserLocked = true;

      mockTranslateService.instant.mockReturnValue('Current user locked message');

      expect(spectator.component.lockTooltipText).toBe('Current user locked message');
      expect(mockTranslateService.instant).toHaveBeenCalledWith('QIMA-LABS.CURRENT_USER_LOCKED');
    });

    it('should return locked by other user message', () => {
      spectator.component.currentLockInfo = { userId: 'otherUser', userName: 'Other User' } as ILockInfo;
      spectator.component.isCurrentUserLocked = false;

      mockTranslateService.instant.mockReturnValue('Locked by Other User');

      expect(spectator.component.lockTooltipText).toBe('Locked by Other User');
      expect(mockTranslateService.instant).toHaveBeenCalledWith('QIMA-LABS.LOCKED', { user: 'Other User' });
    });
  });

  describe('reportIds getter', () => {
    it('should return array of report IDs', () => {
      spectator.component.reportAllocationList = [{ id: 'report1' } as IReportAllocation, { id: 'report2' } as IReportAllocation];

      expect(spectator.component.reportIds).toStrictEqual(['report1', 'report2']);
    });
  });

  describe('private methods', () => {
    it('should handle _subscribeMenuData method', () => {
      const mockMenuData = {
        menus: [],
        aimsOrderId: 'order123',
        aimsOrderUrl: 'http://example.com',
        bookedBy: 'user123',
        cs: 'cs123',
        orderId: 'order123',
        orderNumber: 'ON123',
        po: 'PO123',
        productName: 'Product 1',
        reviewedBy: 'reviewer123',
        supplierName: 'Supplier 1',
        testCategory: 'Category 1',
        departmentTests: [],
        orderStatus: 'active',
        pm: 'pm123',
        reportDeliveryMethod: null,
        reportNumber: 'RN123',
        sampleDescription: 'Sample description',
        serviceName: 'Service name',
        reports: [],
        sic: 'SIC123',
      } as IResponseMenuData;
      const mockSideMenu = { extraData: { testId: 'modalTest123' } };

      mockOrderDetailSubscribeService.getAllMenuData$.mockReturnValue(of(mockMenuData));
      mockOrderDetailSubscribeService.getSideMenu$.mockReturnValue(of(mockSideMenu));

      const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

      (spectator.component as any)._subscribeMenuData();

      expect(mockOrderDetailSubscribeService.getAllMenuData$).toHaveBeenCalled();
      expect(mockOrderDetailSubscribeService.getSideMenu$).toHaveBeenCalled();
      expect(spectator.component.menuData).toBe(mockMenuData);
      expect(spectator.component.testIdInModal).toBe('modalTest123');
      expect(markForCheckSpy).toHaveBeenCalled();
    });

    it('should handle _resetActionButtons method', () => {
      const getActionButtonSpy = jest.spyOn(spectator.component as any, '_getActionButton').mockReturnValue({ label: 'Test Button' });

      (spectator.component as any)._resetActionButtons(ETestResultStatus.AWAITING_RESULT, false, ETestResultType.GENERATE);

      expect(spectator.component.actionButtons.length).toBeGreaterThan(0);
      expect(getActionButtonSpy).toHaveBeenCalled();
    });

    it('should handle _initData method with forkJoin', done => {
      const mockCategoryDataConfig = [{ key: 'TEST_METHOD', dataConfigValueList: [{ id: '1', value: 'Method 1' }] }];
      const mockTestResultData: ITestResultResponse = {
        testId: 'test123',
        testResultStatus: ETestResultStatus.AWAITING_RESULT,
        testResultType: ETestResultType.GENERATE,
        testReportSubContractTestParameterList: [],
        testMethodList: [],
        testAnalyticalMethodList: [],
        subcontractReportTestPointList: [],
        noteAttachmentList: [],
        remarkAttachmentList: [],
      } as unknown as ITestResultResponse;
      const mockReportAllocationList: IReportAllocation[] = [
        {
          id: 'report1',
          reportName: 'Report 1',
          reportTestPointList: [{ breakdownTestPoint: 'Point 1' }],
          reportSectionPhotoList: [],
        } as unknown as IReportAllocation,
      ];
      const mockSubContractParams = [{ id: '1', parameterName: 'Param 1' }];

      mockAppOrderService.batchGetCategoryDataConfigByKey$.mockReturnValue(of(mockCategoryDataConfig));
      mockTestResultService.getTestResults$.mockReturnValue(of(mockTestResultData));
      mockTestResultService.getReportAllocationList$.mockReturnValue(of(mockReportAllocationList));
      mockTestResultService.getSubContractParameterOptionsList$.mockReturnValue(of(mockSubContractParams));

      jest.spyOn(spectator.component as any, '_loadingStatus').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_processTestResultData').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_resetActionButtons').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_navigateToPreviewPage').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_getTreeNode').mockReturnValue({
        id: '1',
        label: 'Node',
        value: 'node',
        key: 'node',
        name: 'node',
        level: 0,
      });
      const initHeaderConfigSpy = jest.spyOn(spectator.component as any, '_initHeaderConfig');
      const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

      spectator.component.orderTestId = 'orderTest123';
      spectator.component.orderId = 'order123';

      (spectator.component as any)._initData();

      // Wait for async operations to complete
      setTimeout(() => {
        expect(mockAppOrderService.batchGetCategoryDataConfigByKey$).toHaveBeenCalled();
        expect(mockTestResultService.getTestResults$).toHaveBeenCalledWith('orderTest123');
        expect(mockTestResultService.getReportAllocationList$).toHaveBeenCalledWith('order123', 'orderTest123');
        expect(initHeaderConfigSpy).toHaveBeenCalled();
        expect(markForCheckSpy).toHaveBeenCalled();
        done();
      }, 100);
    });
  });
});
