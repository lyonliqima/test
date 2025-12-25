import { TestDepartmentStatusService } from './test-department-status.service';
import { ETestAssignmentStatusCode } from '@qima-labs/app/shared/models/enums/test-assignment-status.enum';
import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';

describe('TestDepartmentStatusService', () => {
  let spectator: SpectatorHttp<TestDepartmentStatusService>;
  const createHttp = createHttpFactory({
    service: TestDepartmentStatusService,
  });

  beforeEach(() => {
    spectator = createHttp();
  });

  it('should be created', () => {
    expect(spectator.service).toBeDefined();
  });

  describe('getTestDepartmentStatus$', () => {
    it('should get test department status with INITIAL status', done => {
      const orderTestId = 'order-test-123';
      const mockStatus = {
        orderTestId: 'order-test-123',
        testAssignmentId: 'assignment-456',
        testAssignmentStatus: ETestAssignmentStatusCode.INITIAL,
        testAssignmentStatusText: 'Initial',
      };
      const mockResponse = {
        content: mockStatus,
        success: true,
      };

      spectator.service.getTestDepartmentStatus$(orderTestId).subscribe(status => {
        expect(status).toStrictEqual(mockStatus);
        expect(status.orderTestId).toBe(orderTestId);
        expect(status.testAssignmentStatus).toBe(ETestAssignmentStatusCode.INITIAL);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/${orderTestId}/test-assignment-status`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should get test department status with SUBMITTED status', done => {
      const orderTestId = 'order-test-789';
      const mockStatus = {
        orderTestId: 'order-test-789',
        testAssignmentId: 'assignment-999',
        testAssignmentStatus: ETestAssignmentStatusCode.SUBMITTED,
        testAssignmentStatusText: 'Submitted',
      };
      const mockResponse = {
        content: mockStatus,
        success: true,
      };

      spectator.service.getTestDepartmentStatus$(orderTestId).subscribe(status => {
        expect(status.testAssignmentStatus).toBe(ETestAssignmentStatusCode.SUBMITTED);
        expect(status.testAssignmentStatusText).toBe('Submitted');
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/${orderTestId}/test-assignment-status`, HttpMethod.GET).flush(mockResponse);
    });

    it('should get test department status with IN_PROGRESS_1 status', done => {
      const orderTestId = 'order-test-111';
      const mockStatus = {
        orderTestId: 'order-test-111',
        testAssignmentId: 'assignment-222',
        testAssignmentStatus: ETestAssignmentStatusCode.IN_PROGRESS_1,
        testAssignmentStatusText: 'In Progress',
      };
      const mockResponse = {
        content: mockStatus,
        success: true,
      };

      spectator.service.getTestDepartmentStatus$(orderTestId).subscribe(status => {
        expect(status.testAssignmentStatus).toBe(ETestAssignmentStatusCode.IN_PROGRESS_1);
        expect(status.testAssignmentId).toBe('assignment-222');
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/${orderTestId}/test-assignment-status`, HttpMethod.GET).flush(mockResponse);
    });

    it('should handle different order test ids', done => {
      const orderTestId = 'special-order-test-999';
      const mockStatus = {
        orderTestId: 'special-order-test-999',
        testAssignmentId: 'assignment-special',
        testAssignmentStatus: ETestAssignmentStatusCode.IN_PROGRESS_2,
        testAssignmentStatusText: 'In Progress 2',
      };
      const mockResponse = {
        content: mockStatus,
        success: true,
      };

      spectator.service.getTestDepartmentStatus$(orderTestId).subscribe(status => {
        expect(status.orderTestId).toBe(orderTestId);
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/${orderTestId}/test-assignment-status`, HttpMethod.GET).flush(mockResponse);
    });
  });
});
