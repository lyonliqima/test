import { TestApprovalService } from './test-approval.sevice';
import { EActionType } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/enums/test-detail.enum';
import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';

describe('TestApprovalService', () => {
  let spectator: SpectatorHttp<TestApprovalService>;
  const createHttp = createHttpFactory({
    service: TestApprovalService,
  });

  beforeEach(() => {
    spectator = createHttp();
  });

  it('should be created', () => {
    expect(spectator.service).toBeDefined();
  });

  describe('getDepartmentReports$', () => {
    it('should get department reports', done => {
      const orderId = 'order-123';
      const department = 'LAB';
      const mockReports = {
        departmentReports: [
          {
            reportId: 'report-1',
            reportName: 'RPT-001',
            reportDepartmentId: 'dept-1',
            orderId: 'order-123',
            department: 'LAB',
            reportType: 'LAB',
            accreditationType: 'ISO',
            approvalStatus: 'AWAITING_FINAL_APPROVAL' as const,
            reportPreviewFileId: null,
            reportPreviewUrl: null,
          },
          {
            reportId: 'report-2',
            reportName: 'RPT-002',
            reportDepartmentId: 'dept-2',
            orderId: 'order-123',
            department: 'LAB',
            reportType: 'LAB',
            accreditationType: 'ISO',
            approvalStatus: 'AWAITING_FINAL_APPROVAL' as const,
            reportPreviewFileId: null,
            reportPreviewUrl: null,
          },
        ],
        departmentStatus: 'PENDING',
      };
      const mockResponse = {
        content: mockReports,
        success: true,
      };

      spectator.service.getDepartmentReports$(orderId, department).subscribe(data => {
        expect(data).toStrictEqual(mockReports);
        expect(data.departmentReports).toHaveLength(2);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/department/${department}/reports`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle empty department reports', done => {
      const orderId = 'order-456';
      const department = 'QC';
      const mockResponse = {
        content: { departmentReports: [], departmentStatus: 'COMPLETED' },
        success: true,
      };

      spectator.service.getDepartmentReports$(orderId, department).subscribe(data => {
        expect(data.departmentReports).toStrictEqual([]);
        expect(data.departmentStatus).toBe('COMPLETED');
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/department/${department}/reports`, HttpMethod.GET).flush(mockResponse);
    });
  });

  describe('postRPActionTrigger$', () => {
    it('should post action trigger with full config', done => {
      const actionKey = EActionType.REPORT_DEPARTMENT_APPROVE;
      const config = {
        actionKey: 'CUSTOM_ACTION',
        data: { key: 'value' },
        objectId: 'object-123',
        source: 'WEB',
      };
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.postRPActionTrigger$(actionKey, config).subscribe(result => {
        expect(result).toBeNull();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/action/${actionKey}`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual({
        actionKey: 'CUSTOM_ACTION',
        data: { key: 'value' },
        objectId: 'object-123',
        source: 'WEB',
      });
      req.flush(mockResponse);
    });

    it('should post action trigger with minimal config', done => {
      const actionKey = EActionType.CHANGE_TEMPLATE;
      const config = {
        objectId: 'object-456',
      };
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.postRPActionTrigger$(actionKey, config).subscribe(result => {
        expect(result).toBeNull();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/action/${actionKey}`, HttpMethod.POST);

      expect(req.request.body.actionKey).toBe(actionKey);
      expect(req.request.body.source).toBe('SSO');
      expect(req.request.body.objectId).toBe('object-456');
      req.flush(mockResponse);
    });

    it('should use default source when not provided', done => {
      const actionKey = EActionType.SUBMIT_FOR_APPROVAL;
      const config = {
        objectId: 'object-789',
      };
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.postRPActionTrigger$(actionKey, config).subscribe(() => {
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/action/${actionKey}`, HttpMethod.POST);

      expect(req.request.body.source).toBe('SSO');
      req.flush(mockResponse);
    });
  });

  describe('getOverallResult$', () => {
    it('should get overall result', done => {
      const reportDepartmentId = 'dept-123';
      const reportId = 'report-456';
      const mockResult = {
        overallResult: 'PASS',
        conclusion: 'All tests passed',
      };
      const mockResponse = {
        content: mockResult,
        success: true,
      };

      spectator.service.getOverallResult$(reportDepartmentId, reportId).subscribe(data => {
        expect(data).toStrictEqual(mockResult);
        expect(data.overallResult).toBe('PASS');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/department/${reportDepartmentId}/overall-result`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('getRejectReason$', () => {
    it('should get reject reason', done => {
      const reportId = 'report-123';
      const department = 'LAB';
      const mockReason = {
        reportId: 'report-123',
        firstPageSection: {
          reportId: 'report-123',
          reason: 'Test failed due to incomplete data',
          history: [
            {
              content: 'Rejected by user@example.com',
              timestamp: '2024-01-01T00:00:00Z',
            },
          ],
        },
        photoSections: {},
        testSections: [],
      };
      const mockResponse = {
        content: mockReason,
        success: true,
      };

      spectator.service.getRejectReason$(reportId, department).subscribe(data => {
        expect(data).toStrictEqual(mockReason);
        expect(data.firstPageSection.reason).toBe('Test failed due to incomplete data');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/department/${department}/reject-history`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('saveRejectReason$', () => {
    it('should save reject reason', done => {
      const reportId = 'report-123';
      const department = 'LAB';
      const rejectReason = {
        reportId: 'report-123',
        firstPageSection: {
          reportId: 'report-123',
          reason: 'Invalid test results',
          history: [
            {
              content: 'Rejected by admin@example.com',
              timestamp: '2024-01-01T12:00:00Z',
            },
          ],
        },
        photoSections: {},
        testSections: [
          {
            reportTestId: 'test-1',
            testName: 'Test 1',
            reason: 'Failed parameters',
            history: null,
          },
        ],
      };
      const mockResponse = {
        content: undefined,
        success: true,
      };

      spectator.service.saveRejectReason$(reportId, department, rejectReason).subscribe(result => {
        expect(result).toBeUndefined();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/department/${department}/reject-reason`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(rejectReason);
      req.flush(mockResponse);
    });
  });

  describe('retryGenerateFile$', () => {
    it('should retry file generation', done => {
      const reportDepartmentId = 'dept-123';
      const mockResponse = {
        content: { jobId: 'job-456', status: 'PENDING' },
        success: true,
      };

      spectator.service.retryGenerateFile$(reportDepartmentId).subscribe(result => {
        expect(result).toStrictEqual(mockResponse.content);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/department/${reportDepartmentId}/trigger-review-file-generation`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual({});
      req.flush(mockResponse);
    });

    it('should handle retry with different department ids', done => {
      const reportDepartmentId = 'dept-789';
      const mockResponse = {
        content: { jobId: 'job-999', status: 'SUCCESS' },
        success: true,
      };

      spectator.service.retryGenerateFile$(reportDepartmentId).subscribe(result => {
        expect(result).toBeDefined();
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report/department/${reportDepartmentId}/trigger-review-file-generation`, HttpMethod.POST).flush(mockResponse);
    });
  });
});
