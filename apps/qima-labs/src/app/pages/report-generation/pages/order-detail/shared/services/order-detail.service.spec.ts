import { OrderDetailService } from './order-detail.service';
import { IFirstPage, IOverView } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IQimaFile } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('orderDetailService', () => {
  let service: OrderDetailService;
  let httpMock: HttpTestingController;
  let uploadService: UploadService;

  const mockMenuData: IResponseMenuData = {
    aimsOrderId: 'aims-123',
    aimsOrderUrl: 'https://example.com/aims/123',
    bookedBy: 'John Doe',
    cs: 'Customer Service',
    departmentTests: [],
    orderId: 'test-order-id',
    orderStatus: 'ACTIVE',
    pm: 'Project Manager',
    reportDeliveryMethod: null,
    reportNumber: 'REP-123',
    reports: [],
    sic: 'SIC-123',
  };

  const mockOverViewData: IOverView = {
    bookedBy: 'John Doe',
    csr: 'Customer Rep',
    holdReason: 'None',
    mainPhotoUrl: 'https://example.com/photo.jpg',
    orderId: 'order1',
    orderStatus: 'completed',
    pm: 'Project Manager',
    productDescription: 'Test Product',
    reportNumber: 'REP-123',
    reports: [],
    sic: 'SIC-123',
    submitter: 'Test Submitter',
    submittingFor: 'Test Company',
  };

  const mockFirstPageData: IFirstPage = {
    id: 'report1',
    orderId: 'order1',
    reportName: 'Test Report',
    reportNumber: 'RPT001',
    reportDescription: 'Test Description',
    reportType: 'inspection',
    reportDueDate: '2024-01-15T00:00:00Z',
    clientResultDueDate: '2024-01-10T00:00:00Z',
    office: 'Hong Kong',
    overallRating: 'pass',
    firstPageStatus: 'INITIAL',
    firstPageStatusText: 'Initial Status',
    departmentStatus: 'completed',
    departmentTests: [],
    files: {},
    reportFiles: [],
    reportPhotos: [],
    reportRecipient: 'test@example.com',
    reportTemplateId: 'template1',
    reportTemplateName: 'Standard Template',
    reportFileName: 'test-report.pdf',
    pdfStatus: EFinalReportPdfStatus.READY_TO_GENERATE,
    referenceNumber: 'REF123',
    reportIssueDate: null,
    reportMailSubject: 'Test Subject',
    reportTurnaroundTime: null,
    targetDueDate: null,
    aimsOrderId: null,
    aimsOrderUrl: null,
    labCodes: null,
    labResultDueDate: null,
    accreditationType: 'ISO',
    pdfStatusText: null,
    customReportNumber: null,
    testingPeriods: [],
    finalReportNumber: null,
    finalReportWordStatus: null,
    finalReportWordStatusCode: 0,
    finalReportWordStatusText: null,
  };

  const mockFileResponse: IFileResponse[] = [
    {
      bucket: 'test-bucket',
      comments: '',
      content: '',
      contentType: 'image/jpeg',
      createBy: 'user1',
      createTime: '2024-01-01T00:00:00Z',
      fileMd5: 'abc123',
      fileName: 'test.jpg',
      fileSize: 1024,
      fileType: 'image/jpeg',
      id: 'file1',
      objectKey: 'test-key',
      s3Url: 'http://test.com/file1.jpg',
      srcId: 'src1',
      updateTime: '2024-01-01T00:00:00Z',
      version: 1,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        OrderDetailService,
        {
          provide: UploadService,
          useValue: {
            uploadFileBase$: jest.fn().mockReturnValue(of(mockFileResponse)),
          },
        },
        {
          provide: QimaIconService,
          useValue: {
            iconName: {
              ['ADD_CIRCLE']: 'add-circle',
            },
          },
        },
      ],
    });

    service = TestBed.inject(OrderDetailService);
    httpMock = TestBed.inject(HttpTestingController);
    uploadService = TestBed.inject(UploadService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    // eslint-disable-next-line jest/no-restricted-matchers
    expect(service).toBeTruthy();
  });

  it('should have correct base URL', () => {
    expect(service.baseUrl).toContain('/lab-service-cloud');
  });

  it('should have menu items initialized', () => {
    expect(service.menuItems).toHaveLength(3);
    expect(service.menuItems[0].id).toBe('overview');
    expect(service.menuItems[1].id).toBe('first-page');
    expect(service.menuItems[2].id).toBe('test-page');
  });

  it('should get order detail menu by id', () => {
    const orderId = 'test-order-id';
    const isFromAims = false;

    service.getOrderDetailMenuById$(orderId, isFromAims).subscribe(data => {
      expect(data).toStrictEqual(mockMenuData);
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/reports?fromAims=${isFromAims}`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: mockMenuData });
  });

  it('should get order detail menu by id with fromAims true', () => {
    const orderId = 'test-order-id';
    const isFromAims = true;

    service.getOrderDetailMenuById$(orderId, isFromAims).subscribe(data => {
      expect(data).toStrictEqual(mockMenuData);
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/reports?fromAims=${isFromAims}`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: mockMenuData });
  });

  it('should get overview data', () => {
    const orderId = 'test-order-id';
    const isFromAims = false;

    service.getOverViewData$(orderId, isFromAims).subscribe(data => {
      expect(data).toStrictEqual(mockOverViewData);
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/report-overview?fromAims=${isFromAims}`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: mockOverViewData });
  });

  it('should get overview data with fromAims true', () => {
    const orderId = 'test-order-id';
    const isFromAims = true;

    service.getOverViewData$(orderId, isFromAims).subscribe(data => {
      expect(data).toStrictEqual(mockOverViewData);
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/report-overview?fromAims=${isFromAims}`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: mockOverViewData });
  });

  it('should get first page data', () => {
    const orderId = 'test-order-id';
    const reportId = 'test-report-id';

    service.getFirstPageData$(orderId, reportId).subscribe(data => {
      expect(data).toStrictEqual(mockFirstPageData);
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/report/${reportId}`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: mockFirstPageData });
  });

  it('should upload files', () => {
    const srcId = 'test-src-id';
    const files: IQimaFile[] = [
      {
        name: 'test.jpg',
        size: 1024,
        type: 'image/jpeg',
        url: 'https://example.com/test.jpg',
        lastModified: 123456789,
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
        slice: () => new Blob(),
        stream: () => new ReadableStream(),
        text: () => Promise.resolve(''),
      } as IQimaFile,
    ];

    service.uploadFile$(srcId, files).subscribe(response => {
      expect(response).toStrictEqual(mockFileResponse);
    });

    expect(uploadService.uploadFileBase$).toHaveBeenCalledWith(srcId, 'qimalabs_report_photos', files);
  });

  it('should handle HTTP error responses', () => {
    const orderId = 'test-order-id';
    const errorMessage = 'Internal Server Error';

    service.getOrderDetailMenuById$(orderId).subscribe({
      // eslint-disable-next-line jest/no-jasmine-globals
      next: () => fail('should have failed'),
      error(error) {
        expect(error.status).toBe(500);
        expect(error.message).toBe(errorMessage);
      },
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/reports?fromAims=false`);
    req.flush(errorMessage, { status: 500, statusText: 'Internal Server Error' });
  });

  it('should handle network errors', () => {
    const orderId = 'test-order-id';

    service.getOrderDetailMenuById$(orderId).subscribe({
      // eslint-disable-next-line jest/no-jasmine-globals
      next: () => fail('should have failed'),
      error(error) {
        expect(error.status).toBe(0);
        expect(error.statusText).toBe('Unknown Error');
      },
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/reports?fromAims=false`);
    req.error(new ErrorEvent('Network error'));
  });

  it('should get ready to send reports', () => {
    const orderId = 'test-order-id';
    const mockReports: IFirstPage[] = [mockFirstPageData];

    service.getReadyToSendReports$(orderId).subscribe(data => {
      expect(data).toStrictEqual(mockReports);
    });

    const req = httpMock.expectOne(`${service.baseUrl}/v1.0/order/${orderId}/ready-to-send-reports`);
    expect(req.request.method).toBe('GET');
    req.flush({ content: mockReports });
  });
});
