import { PhotoManageService } from './photo-manage.service';
import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';

describe('PhotoManageService', () => {
  let spectator: SpectatorHttp<PhotoManageService>;
  const createHttp = createHttpFactory({
    service: PhotoManageService,
  });

  beforeEach(() => {
    spectator = createHttp();
  });

  it('should be created', () => {
    expect(spectator.service).toBeDefined();
  });

  describe('getCurrentReport$', () => {
    it('should get current report photos for REPORT_TEST_PHOTO type', done => {
      const reportId = 'report-123';
      const type = 'REPORT_TEST_PHOTO' as const;
      const mockResponse = {
        content: {
          aimsOrderId: 'aims-123',
          aimsOrderUrl: 'http://example.com',
          bookedBy: 'user@example.com',
          cs: 'CS001',
          departmentTests: [],
          orderId: 'order-123',
          orderStatus: 'ACTIVE',
          pm: 'PM001',
          reportNumber: 'RPT-001',
          reports: [],
          sic: 'SIC001',
        },
        success: true,
      };

      spectator.service.getCurrentReport$(reportId, type).subscribe(data => {
        expect(data).toStrictEqual(mockResponse.content);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/reportId/${reportId}/report-photos?filterPhotoType=${type}`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should get current report photos for REPORT_PHOTO type', done => {
      const reportId = 'report-456';
      const type = 'REPORT_PHOTO' as const;
      const mockResponse = {
        content: {
          aimsOrderId: 'aims-456',
          aimsOrderUrl: 'http://example.com',
          bookedBy: 'user@example.com',
          cs: 'CS002',
          departmentTests: [],
          orderId: 'order-456',
          orderStatus: 'ACTIVE',
          pm: 'PM002',
          reportNumber: 'RPT-002',
          reports: [],
          sic: 'SIC002',
        },
        success: true,
      };

      spectator.service.getCurrentReport$(reportId, type).subscribe(data => {
        expect(data).toStrictEqual(mockResponse.content);
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/reportId/${reportId}/report-photos?filterPhotoType=${type}`, HttpMethod.GET).flush(mockResponse);
    });

    it('should handle empty photo list', done => {
      const reportId = 'report-789';
      const type = 'REPORT_PHOTO' as const;
      const mockResponse = {
        content: {
          aimsOrderId: 'aims-789',
          aimsOrderUrl: 'http://example.com',
          bookedBy: null,
          cs: null,
          departmentTests: [],
          orderId: 'order-789',
          orderStatus: 'ACTIVE',
          pm: null,
          reportNumber: null,
          reports: [],
          sic: null,
        },
        success: true,
      };

      spectator.service.getCurrentReport$(reportId, type).subscribe(data => {
        expect(data.reports).toStrictEqual([]);
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/reportId/${reportId}/report-photos?filterPhotoType=${type}`, HttpMethod.GET).flush(mockResponse);
    });
  });

  describe('getTestList$', () => {
    it('should get test list for order and report', done => {
      const orderId = 'order-123';
      const reportId = 'report-456';
      const mockTests = [
        { testId: 'test-1', testName: 'Test 1', orderTestId: 'ot-1' },
        { testId: 'test-2', testName: 'Test 2', orderTestId: 'ot-2' },
      ];
      const mockResponse = {
        content: mockTests,
        success: true,
      };

      spectator.service.getTestList$(orderId, reportId).subscribe(tests => {
        expect(tests).toStrictEqual(mockTests);
        expect(tests).toHaveLength(2);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report/${reportId}/tests`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle empty test list', done => {
      const orderId = 'order-123';
      const reportId = 'report-456';
      const mockResponse = {
        content: [],
        success: true,
      };

      spectator.service.getTestList$(orderId, reportId).subscribe(tests => {
        expect(tests).toStrictEqual([]);
        expect(tests).toHaveLength(0);
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report/${reportId}/tests`, HttpMethod.GET).flush(mockResponse);
    });
  });

  describe('savePhotos$', () => {
    it('should save photos with reportTestId', done => {
      const reportId = 'report-123';
      const reportTestId = 'rt-456';
      const photoData = {
        photos: [
          { id: 'photo-1', url: 'http://example.com/photo1.jpg' },
          { id: 'photo-2', url: 'http://example.com/photo2.jpg' },
        ],
      };
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.savePhotos$(reportId, photoData, reportTestId).subscribe(result => {
        expect(result).toBeNull();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/reportTestId/${reportTestId}/photos`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(photoData);
      req.flush(mockResponse);
    });

    it('should save photos without reportTestId', done => {
      const reportId = 'report-123';
      const photoData = {
        photos: [{ id: 'photo-1', url: 'http://example.com/photo1.jpg' }],
      };
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.savePhotos$(reportId, photoData).subscribe(result => {
        expect(result).toBeNull();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/test/photos`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(photoData);
      req.flush(mockResponse);
    });

    it('should save empty photo list', done => {
      const reportId = 'report-123';
      const photoData = { photos: [] };
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.savePhotos$(reportId, photoData).subscribe(result => {
        expect(result).toBeNull();
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/test/photos`, HttpMethod.POST).flush(mockResponse);
    });
  });
});
