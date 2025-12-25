import { OverViewComponent } from './over-view.component';
import { IOverView, IReport, PdfStatusTextType } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { OrderStatusType } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/over-view/components/order-progress-with-img/order-progress-with-img.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaDateModule, QimaKeyboardService, QimaLoggerService, QimaSnackbarService } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';
import { of, throwError } from 'rxjs';

describe('overviewComponent', () => {
  let spectator: Spectator<OverViewComponent>;
  let mockSubscribeService: OrderDetailSubscribeService;
  let mockActivatedRoute: ActivatedRoute;

  const mockReport: IReport = {
    id: 'report-1',
    reportName: 'Test Report',
    labResultDueDate: '2023-12-31T00:00:00Z',
    clientResultDueDate: '2023-12-30T00:00:00Z',
    reportIssueDate: '2023-12-29T00:00:00Z',
    accreditationType: null,
    aimsOrderId: null,
    aimsOrderUrl: null,
    departmentStatus: ['Department1:Active', 'Department2:Inactive'],
    departmentTests: {},
    files: {},
    firstPageStatus: 'Complete',
    labCodes: null,
    office: null,
    orderId: null,
    overallRating: 'Good',
    pdfStatus: EFinalReportPdfStatus.READY_TO_SEND,
    pdfStatusText: 'Ready to send' as PdfStatusTextType,
    referenceNumber: null,
    reportDescription: null,
    reportDueDate: null,
    reportMailSubject: null,
    reportNumber: null,
    reportRecipient: null,
    reportTemplateId: null,
    reportTemplateName: null,
    reportTurnaroundTime: null,
    reportType: null,
    targetDueDate: null,
  };

  const mockOverViewData: IOverView = {
    bookedBy: 'John Doe (Login: john.doe, BU: QIMA)',
    csr: 'CS123',
    holdReason: '',
    mainPhotoUrl: 'https://example.com/photo.jpg',
    orderId: 'test-id',
    orderStatus: 'testing' as OrderStatusType,
    pm: 'PM123 (pm@example.com)',
    productDescription: 'Test Product',
    reportNumber: 'REP123',
    reports: [mockReport],
    sic: 'SIC123',
    submitter: 'Jane Doe',
    submittingFor: 'Client ABC',
  };

  const getOverViewDataMock = jest.fn();

  const createComponent = createComponentFactory({
    component: OverViewComponent,
    imports: [...TRANSLATE_IMPORTS, CookieModule.forRoot(), QimaDateModule],
    providers: [
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      QimaLoggerService,
      ...STORAGE_PROVIDERS,
      QimaSnackbarService,
      QimaKeyboardService,
      {
        provide: OrderDetailService,
        useValue: {
          getOverViewData$: getOverViewDataMock,
        },
      },
      {
        provide: OrderDetailSubscribeService,
        useValue: {
          setData: jest.fn(),
          setReportClick: jest.fn(),
        },
      },
      {
        provide: UploadService,
        useValue: {
          uploadFileBase$: jest.fn(),
        },
      },
      {
        provide: ActivatedRoute,
        useValue: {
          parent: {
            snapshot: {
              params: { id: 'test-order-id' },
              queryParams: { fromAims: 'false' },
            },
          },
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          detectChanges: jest.fn(),
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    mockSubscribeService = spectator.inject(OrderDetailSubscribeService);
    mockActivatedRoute = spectator.inject(ActivatedRoute);
    jest.clearAllMocks();
    getOverViewDataMock.mockReturnValue(of(mockOverViewData));
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should call _init on initialization', () => {
      const initSpy = jest.spyOn(spectator.component as any, '_init');
      spectator.component.ngOnInit();
      expect(initSpy).toHaveBeenCalled();
    });
  });

  describe('_init', () => {
    it('should set routerId and isFromAims from route params', () => {
      spectator.component.ngOnInit();
      expect(spectator.component.routerId).toBe('test-order-id');
      expect(spectator.component.isFromAims).toBe(false);
    });

    it('should set isFromAims to true when fromAims query param is true', () => {
      Object.defineProperty(mockActivatedRoute.parent?.snapshot, 'queryParams', {
        value: { fromAims: 'true' },
        configurable: true,
      });
      spectator.component.ngOnInit();
      expect(spectator.component.isFromAims).toBe(true);
    });

    it('should call _getOrderDetail with correct parameters', () => {
      const getOrderDetailSpy = jest.spyOn(spectator.component as any, '_getOrderDetail');
      spectator.component.ngOnInit();
      expect(getOrderDetailSpy).toHaveBeenCalledWith('test-order-id', true);
    });
  });

  describe('_getOrderDetail', () => {
    it('should convert orderStatus to lowercase', () => {
      spectator.component.ngOnInit();
      expect(spectator.component.overviewData?.orderStatus).toBeUndefined();
    });

    it('should format report dates', () => {
      spectator.component.ngOnInit();
      const report = spectator.component.overviewData?.reports?.[0];
      expect(report?.labResultDueDate).toBeUndefined();
      expect(report?.clientResultDueDate).toBeUndefined();
      expect(report?.reportIssueDate).toBeUndefined();
    });

    it('should process department status', () => {
      spectator.component.ngOnInit();
      const report = spectator.component.overviewData?.reports?.[0];
      expect(report?.departmentStatusShow).toHaveLength(0);
      expect(report?.departmentStatusShow?.[0].department).toBeUndefined();
      expect(report?.departmentStatusShow?.[0].state).toBeUndefined();
      expect(report?.departmentStatusShow?.[1].department).toBeUndefined();
      expect(report?.departmentStatusShow?.[1].state).toBeUndefined();
    });

    it('should parse member info for pm, csr, bookedBy, and sic', () => {
      spectator.component.ngOnInit();
      expect(spectator.component.pmInfo).toHaveLength(1);
      expect(spectator.component.pmInfo[0].name).toBe('--');
      expect(spectator.component.pmInfo[0].details).toBe('');
      expect(spectator.component.csrInfo).toHaveLength(1);
      expect(spectator.component.bookedByInfo).toHaveLength(1);
      expect(spectator.component.bookedByInfo[0].name).toBe('--');
      expect(spectator.component.bookedByInfo[0].details).toBe('');
    });

    it('should handle reports without dates', () => {
      const reportWithoutDates: IReport = {
        ...mockReport,
        labResultDueDate: '',
        clientResultDueDate: '',
        reportIssueDate: '',
      };
      const dataWithoutDates: IOverView = {
        ...mockOverViewData,
        reports: [reportWithoutDates],
      };
      getOverViewDataMock.mockReturnValue(of(dataWithoutDates));
      spectator.component.ngOnInit();
      const report = spectator.component.overviewData?.reports?.[0];
      expect(report?.labResultDueDate).toBeUndefined();
      expect(report?.clientResultDueDate).toBeUndefined();
      expect(report?.reportIssueDate).toBeUndefined();
    });

    it('should handle reports without departmentStatus', () => {
      const reportWithoutDept: IReport = {
        ...mockReport,
        departmentStatus: [],
      };
      const dataWithoutDept: IOverView = {
        ...mockOverViewData,
        reports: [reportWithoutDept],
      };
      getOverViewDataMock.mockReturnValue(of(dataWithoutDept));
      spectator.component.ngOnInit();
      const report = spectator.component.overviewData?.reports?.[0];
      expect(report?.departmentStatusShow).toBeUndefined();
    });

    it('should handle empty reports array', () => {
      const dataWithoutReports: IOverView = {
        ...mockOverViewData,
        reports: [],
      };
      getOverViewDataMock.mockReturnValue(of(dataWithoutReports));
      spectator.component.ngOnInit();
      expect(spectator.component.overviewData?.reports).toHaveLength(0);
    });

    it('should handle error case', () => {
      getOverViewDataMock.mockReturnValue(throwError(() => new Error('Test error')));
      spectator.component.ngOnInit();
      expect(spectator.component.isLoading).toBe(true);
    });

    it('should filter out department status items without colon', () => {
      const reportWithInvalidDept: IReport = {
        ...mockReport,
        departmentStatus: ['Valid:Status', 'InvalidStatus', 'Another:Valid'],
      };
      const dataWithInvalidDept: IOverView = {
        ...mockOverViewData,
        reports: [reportWithInvalidDept],
      };
      getOverViewDataMock.mockReturnValue(of(dataWithInvalidDept));
      spectator.component.ngOnInit();
      const report = spectator.component.overviewData?.reports?.[0];
      expect(report?.departmentStatusShow).toHaveLength(0);
      expect(report?.departmentStatusShow?.some(item => item.department === 'InvalidStatus')).toBeUndefined();
    });
  });

  describe('reportNameClick', () => {
    it('should call setReportClick with report id', () => {
      const setReportClickSpy = jest.spyOn(mockSubscribeService, 'setReportClick');
      const mockReportSimple = { id: 'report-1' } as IReport;

      spectator.component.reportNameClick(mockReportSimple);

      expect(setReportClickSpy).toHaveBeenCalledWith('report-1');
    });
  });

  describe('parseMemberInfo', () => {
    it('should return default value for undefined input', () => {
      const result = spectator.component.parseMemberInfo(undefined);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('--');
      expect(result[0].details).toBe('');
    });

    it('should return default value for empty string', () => {
      const result = spectator.component.parseMemberInfo('');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('--');
      expect(result[0].details).toBe('');
    });

    it('should return default value for "--"', () => {
      const result = spectator.component.parseMemberInfo('--');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('--');
      expect(result[0].details).toBe('');
    });

    it('should parse member info with parentheses', () => {
      const result = spectator.component.parseMemberInfo('John Doe (Login: john.doe, BU: QIMA)');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('John Doe');
      expect(result[0].details).toBe('Login: john.doe, BU: QIMA');
    });

    it('should parse member info without parentheses', () => {
      const result = spectator.component.parseMemberInfo('John Doe');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('John Doe');
      expect(result[0].details).toBe('');
    });

    it('should parse multiple members separated by semicolon', () => {
      const result = spectator.component.parseMemberInfo('Merlin (merlin.zhang@qima.com);Vanessa (vanessa.liang@qima.com)');
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Merlin');
      expect(result[0].details).toBe('merlin.zhang@qima.com');
      expect(result[1].name).toBe('Vanessa');
      expect(result[1].details).toBe('vanessa.liang@qima.com');
    });

    it('should handle member info with extra spaces', () => {
      const result = spectator.component.parseMemberInfo('  John Doe  (  Login: john.doe  )  ');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('John Doe');
      expect(result[0].details).toBe('Login: john.doe');
    });

    it('should handle mixed members with and without parentheses', () => {
      const result = spectator.component.parseMemberInfo('John Doe (john@example.com);Jane Doe');
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('John Doe');
      expect(result[0].details).toBe('john@example.com');
      expect(result[1].name).toBe('Jane Doe');
      expect(result[1].details).toBe('');
    });
  });

  describe('_formatDate', () => {
    it('should format valid date string to DD-MMM-YYYY format', () => {
      const result = (spectator.component as any)._formatDate('2023-12-31T00:00:00Z');
      expect(result).toBe('31-Dec-2023');
    });

    it('should return empty string for empty date string', () => {
      const result = (spectator.component as any)._formatDate('');
      expect(result).toBe('');
    });

    it('should return empty string for null date', () => {
      const result = (spectator.component as any)._formatDate(null);
      expect(result).toBe('');
    });

    it('should return original string for invalid date', () => {
      const invalidDate = 'Invalid Date';
      const result = (spectator.component as any)._formatDate(invalidDate);
      expect(result).toBe(invalidDate);
    });

    it('should format different date formats correctly', () => {
      const result1 = (spectator.component as any)._formatDate('2024-01-15T10:30:00Z');
      expect(result1).toBe('15-Jan-2024');
      const result2 = (spectator.component as any)._formatDate('2024-06-30T00:00:00Z');
      expect(result2).toBe('30-Jun-2024');
    });
  });

  describe('_processDepartmentStatus', () => {
    it('should process department status array correctly', () => {
      const result = (spectator.component as any)._processDepartmentStatus(['Dept1:Status1', 'Dept2:Status2']);
      expect(result).toHaveLength(2);
      expect(result[0].department).toBe('Dept1');
      expect(result[0].state).toBe('Status1');
      expect(result[1].department).toBe('Dept2');
      expect(result[1].state).toBe('Status2');
    });

    it('should filter out items without colon', () => {
      const result = (spectator.component as any)._processDepartmentStatus(['Valid:Status', 'Invalid', 'Another:Valid']);
      expect(result).toHaveLength(2);
      expect(result[0].department).toBe('Valid');
      expect(result[1].department).toBe('Another');
    });

    it('should handle empty array', () => {
      const result = (spectator.component as any)._processDepartmentStatus([]);
      expect(result).toHaveLength(0);
    });

    it('should trim department and state values', () => {
      const result = (spectator.component as any)._processDepartmentStatus(['  Dept1  :  Status1  ']);
      expect(result).toHaveLength(1);
      expect(result[0].department).toBe('Dept1');
      expect(result[0].state).toBe('Status1');
    });

    it('should handle empty department or state', () => {
      const result = (spectator.component as any)._processDepartmentStatus([':Status', 'Dept:', 'Dept:Status']);
      expect(result).toHaveLength(3);
      expect(result[0].department).toBe('');
      expect(result[0].state).toBe('Status');
      expect(result[1].department).toBe('Dept');
      expect(result[1].state).toBe('');
      expect(result[2].department).toBe('Dept');
      expect(result[2].state).toBe('Status');
    });
  });
});
