/* eslint-disable jest/no-conditional-in-test, jest/no-conditional-expect, jest/no-if */
import { OrderDetailSubscribeService } from './order-detail.subscrible.service';
import { TestBed } from '@angular/core/testing';
import { skip } from 'rxjs';

describe('OrderDetailSubscribeService', () => {
  let service: OrderDetailSubscribeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrderDetailSubscribeService],
    });
    service = TestBed.inject(OrderDetailSubscribeService);
  });

  it('should be created', () => {
    expect(service).toBeDefined();
  });

  describe('setData and getData$', () => {
    it('should set and get data', done => {
      const testData = { id: '123', name: 'Test' };

      service
        .getData$<typeof testData>()
        .pipe(skip(1))
        .subscribe(data => {
          expect(data).toStrictEqual(testData);
          done();
        });

      service.setData(testData);
    });

    it('should handle null data', done => {
      service.getData$<null>().subscribe(data => {
        expect(data).toBeNull();
        done();
      });
    });

    it('should handle multiple data updates', done => {
      const testData1 = { id: '1', name: 'First' };
      const testData2 = { id: '2', name: 'Second' };
      const receivedData: unknown[] = [];

      const subscription = service.getData$<typeof testData1>().subscribe(data => {
        receivedData.push(data);

        if (receivedData.length === 3) {
          expect(receivedData[0]).toBeNull();
          expect(receivedData[1]).toStrictEqual(testData1);
          expect(receivedData[2]).toStrictEqual(testData2);
          subscription.unsubscribe();
          done();
        }
      });

      service.setData(testData1);
      service.setData(testData2);
    });
  });

  describe('setReportClick and getReportClick$', () => {
    it('should set and get report click event', done => {
      const reportId = 'report-123';

      service.getReportClick$().subscribe(id => {
        expect(id).toBe(reportId);
        done();
      });

      service.setReportClick(reportId);
    });

    it('should handle multiple report click events', done => {
      const reportIds = ['report-1', 'report-2', 'report-3'];
      const receivedIds: string[] = [];

      const subscription = service.getReportClick$().subscribe(id => {
        receivedIds.push(id);

        if (receivedIds.length === reportIds.length) {
          expect(receivedIds).toStrictEqual(reportIds);
          subscription.unsubscribe();
          done();
        }
      });

      reportIds.forEach(id => service.setReportClick(id));
    });
  });

  describe('setSideMenu and getSideMenu$', () => {
    it('should set and get side menu', done => {
      const mockMenu = {
        id: 'menu-1',
        label: 'Test Menu',
        reportId: 'report-123',
      };

      service
        .getSideMenu$()
        .pipe(skip(1))
        .subscribe(menu => {
          expect(menu).toStrictEqual(mockMenu);
          done();
        });

      service.setSideMenu(mockMenu);
    });

    it('should handle undefined menu', done => {
      service.getSideMenu$().subscribe(menu => {
        expect(menu).toBeUndefined();
        done();
      });
    });
  });

  describe('setAllMenuData and getAllMenuData$', () => {
    it('should set and get all menu data', done => {
      const mockMenuData = {
        aimsOrderId: 'aims-123',
        aimsOrderUrl: 'http://example.com',
        bookedBy: 'user@example.com',
        cs: 'CS001',
        departmentTests: [],
        orderId: 'order-123',
        orderStatus: 'ACTIVE',
        pm: 'PM001',
        reportDeliveryMethod: null,
        reportNumber: 'RPT-001',
        reports: [],
        sic: 'SIC001',
      };

      service
        .getAllMenuData$()
        .pipe(skip(1))
        .subscribe(data => {
          expect(data).toStrictEqual(mockMenuData);
          done();
        });

      service.setAllMenuData(mockMenuData);
    });

    it('should handle undefined menu data', done => {
      service.getAllMenuData$().subscribe(data => {
        expect(data).toBeUndefined();
        done();
      });
    });
  });

  describe('setTestRejectData and getTestRejectData$', () => {
    it('should set and get test reject data', done => {
      const mockRejectData = {
        accreditationType: null,
        aimsOrderId: 'aims-123',
        aimsOrderUrl: 'http://example.com',
        clientResultDueDate: '2024-01-01',
        customReportNumber: 'CRN-001',
        departmentStatus: 'ACTIVE',
        departmentTests: [],
        files: null,
        finalReportNumber: 1,
        finalReportWordStatus: 'GENERATED' as const,
        finalReportWordStatusCode: 4,
        finalReportWordStatusText: 'Generated' as const,
        firstPageStatus: 'INITIAL' as const,
        firstPageStatusText: 'Initial',
        id: 'report-123',
        labCodes: null,
        labResultDueDate: '2024-01-15',
        office: 'Main Office',
        orderId: 'order-123',
        overallRating: null,
        pdfStatus: 1,
        pdfStatusText: 'Ready to send' as const,
        referenceNumber: 'REF-001',
        reportDescription: 'Test Report',
        reportDueDate: '2024-01-20',
        reportFileName: 'report.pdf',
        reportFiles: [],
        reportIssueDate: '2024-01-10',
        reportMailSubject: 'Test Report Subject',
        reportName: 'Chemical Analysis Report',
        reportNumber: 'RPT-001',
        reportPhotos: [],
        reportRecipient: 'client@example.com',
        reportTemplateId: 'template-123',
        reportTemplateName: 'Standard Template',
        reportTurnaroundTime: '5 days',
        reportType: 'STANDARD',
        targetDueDate: '2024-01-25',
        testingPeriods: [],
      };

      service.getTestRejectData$().subscribe(data => {
        expect(data).toStrictEqual(mockRejectData);
        done();
      });

      service.setTestRejectData(mockRejectData);
    });
  });

  describe('setTestPageHeaderData and getTestPageHeaderData$', () => {
    it('should set and get test page header data', done => {
      const mockHeaderData = {
        orderId: 'order-123',
        orderTestId: 'order-test-123',
        testId: 'test-456',
        testName: 'Chemical Test',
        testResultStatus: 1,
        testResultStatusText: 'In Progress',
      };

      service
        .getTestPageHeaderData$()
        .pipe(skip(1))
        .subscribe(data => {
          expect(data).toStrictEqual(mockHeaderData);
          done();
        });

      service.setTestPageHeaderData(mockHeaderData);
    });

    it('should handle undefined header data', done => {
      service.getTestPageHeaderData$().subscribe(data => {
        expect(data).toBeUndefined();
        done();
      });
    });

    it('should handle multiple header data updates', done => {
      const mockHeaderData1 = {
        orderId: 'order-1',
        orderTestId: 'order-test-1',
        testId: 'test-1',
        testName: 'Header 1',
        testResultStatus: 1,
        testResultStatusText: 'In Progress',
      };
      const mockHeaderData2 = {
        orderId: 'order-2',
        orderTestId: 'order-test-2',
        testId: 'test-2',
        testName: 'Header 2',
        testResultStatus: 2,
        testResultStatusText: 'Completed',
      };
      const receivedData: unknown[] = [];

      const subscription = service.getTestPageHeaderData$().subscribe(data => {
        receivedData.push(data);

        if (receivedData.length === 3) {
          expect(receivedData[0]).toBeUndefined();
          expect(receivedData[1]).toStrictEqual(mockHeaderData1);
          expect(receivedData[2]).toStrictEqual(mockHeaderData2);
          subscription.unsubscribe();
          done();
        }
      });

      service.setTestPageHeaderData(mockHeaderData1);
      service.setTestPageHeaderData(mockHeaderData2);
    });
  });
});
