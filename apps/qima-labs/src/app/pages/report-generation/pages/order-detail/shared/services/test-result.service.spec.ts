/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { TestResultService } from './test-result.service';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { HttpResponse } from '@angular/common/http';
import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';

describe('TestResultService', () => {
  let spectator: SpectatorHttp<TestResultService>;
  const createHttp = createHttpFactory({
    service: TestResultService,
  });

  beforeEach(() => {
    spectator = createHttp();
  });

  it('should be created', () => {
    expect(spectator.service).toBeDefined();
  });

  describe('getTestResults$', () => {
    it('should get test results for order test', done => {
      const orderTestId = 'order-test-123';
      const mockTestResult = {
        formId: 'form-456',
        formName: 'Chemical Test',
      };
      const mockResponse = {
        content: mockTestResult,
        success: true,
      };

      spectator.service.getTestResults$(orderTestId).subscribe(data => {
        expect(data).toStrictEqual(mockTestResult);
        expect(data.formId).toBe('form-456');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/test-result/form-data/${orderTestId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle test results response', done => {
      const orderTestId = 'order-test-456';
      const mockResponse = {
        content: { formId: 'form-789', formName: 'Empty Test' },
        success: true,
      };

      spectator.service.getTestResults$(orderTestId).subscribe(data => {
        expect(data.formId).toBe('form-789');
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/test-result/form-data/${orderTestId}`, HttpMethod.GET).flush(mockResponse);
    });
  });

  describe('getSubContractTestPointOptionsList$', () => {
    it('should get subcontract test point options', done => {
      const orderId = 'order-123';
      const testId = 'test-456';
      const mockTestPoints = [
        { testPointId: 'tp-1', testPointName: 'Test Point 1' },
        { testPointId: 'tp-2', testPointName: 'Test Point 2' },
      ];
      const mockResponse = {
        content: mockTestPoints,
        success: true,
      };

      spectator.service.getSubContractTestPointOptionsList$(orderId, testId).subscribe(data => {
        expect(data).toStrictEqual(mockTestPoints);
        expect(data).toHaveLength(2);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/breakdown-test-points?orderId=${orderId}&testId=${testId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('getSubContractParameterOptionsList$', () => {
    it('should get subcontract parameter options', done => {
      const orderTestId = 'order-test-123';
      const mockParameters = [
        { parameterId: 'param-1', parameterName: 'Parameter 1' },
        { parameterId: 'param-2', parameterName: 'Parameter 2' },
      ];
      const mockResponse = {
        content: mockParameters,
        success: true,
      };

      spectator.service.getSubContractParameterOptionsList$(orderTestId).subscribe(data => {
        expect(data).toStrictEqual(mockParameters);
        expect(data).toHaveLength(2);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/test-assignment/parameter/${orderTestId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('getReportAllocationList$', () => {
    it('should get report allocation list', done => {
      const orderId = 'order-123';
      const orderTestId = 'order-test-456';
      const mockAllocations = [
        { reportId: 'report-1', allocation: 50 },
        { reportId: 'report-2', allocation: 50 },
      ];
      const mockResponse = {
        content: mockAllocations,
        success: true,
      };

      spectator.service.getReportAllocationList$(orderId, orderTestId).subscribe(data => {
        expect(data).toStrictEqual(mockAllocations);
        expect(data).toHaveLength(2);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/order/${orderId}/report-allocation/${orderTestId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('saveReportAllocationList$', () => {
    it('should save report allocation list', done => {
      const orderId = 'order-123';
      const orderTestId = 'order-test-456';
      const allocations: any[] = [
        { id: 'alloc-1', reportId: 'report-1' },
        { id: 'alloc-2', reportId: 'report-2' },
      ];
      const mockResponse = {
        content: allocations,
        success: true,
      };

      spectator.service.saveReportAllocationList$(orderId, orderTestId, allocations).subscribe(data => {
        expect(data).toBeDefined();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/order/${orderId}/report-allocation/${orderTestId}`, HttpMethod.PUT);

      expect(req.request.body).toStrictEqual(allocations);
      req.flush(mockResponse);
    });
  });

  describe('saveTestResult$', () => {
    it('should save test result', done => {
      const orderTestId = 'order-test-123';
      const testResult: any = {
        formId: 'form-456',
        formName: 'Chemical Test',
      };
      const mockResponse = {
        content: testResult,
        success: true,
      };

      spectator.service.saveTestResult$(orderTestId, testResult).subscribe(response => {
        expect(response).toStrictEqual(mockResponse);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/test-result/form-data/${orderTestId}`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(testResult);
      req.flush(mockResponse);
    });
  });

  describe('reportGenerationTestReportAction$', () => {
    it('should trigger report generation action with data', done => {
      const actionKey = ETestPageAction.SUBMIT_FOR_APPROVAL;
      const orderTestId = 'order-test-123';
      const actionData: any = { comment: 'Test comment' };
      const mockResponse = {
        content: { success: true, actionId: 'action-456' },
        success: true,
      };

      spectator.service.reportGenerationTestReportAction$(actionKey, orderTestId, actionData).subscribe(response => {
        expect(response).toStrictEqual(mockResponse.content);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/action/${actionKey}`, HttpMethod.POST);

      expect(req.request.body.actionKey).toBe(actionKey);
      expect(req.request.body.objectId).toBe(orderTestId);
      expect(req.request.body.source).toBe('QIMALAB');
      expect(req.request.body.data).toStrictEqual(actionData);
      req.flush(mockResponse);
    });

    it('should trigger report generation action without data', done => {
      const actionKey = ETestPageAction.APPROVE;
      const orderTestId = 'order-test-789';
      const mockResponse = {
        content: { success: true },
        success: true,
      };

      spectator.service.reportGenerationTestReportAction$(actionKey, orderTestId).subscribe(response => {
        expect(response).toBeDefined();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/action/${actionKey}`, HttpMethod.POST);

      expect(req.request.body.data).toBeUndefined();
      req.flush(mockResponse);
    });
  });

  describe('getPreviewData$', () => {
    it('should get preview data for reports', done => {
      const orderTestId = 'order-test-123';
      const reportIds = ['report-1', 'report-2'];
      const mockPreviewData = {
        tables: [{ reportId: 'report-1', rows: [] }],
        summary: 'Preview summary',
      };
      const mockResponse = {
        content: mockPreviewData,
        success: true,
      };

      spectator.service.getPreviewData$(orderTestId, reportIds).subscribe(data => {
        expect(data).toStrictEqual(mockPreviewData);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/preview/result-table/${orderTestId}`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(reportIds);
      req.flush(mockResponse);
    });
  });

  describe('saveTestGeneralInfo$', () => {
    it('should save test general info', done => {
      const orderTestId = 'order-test-123';
      const testGeneralInfo: any = {
        testName: 'Chemical Analysis',
        testDescription: 'Test description',
      };
      const mockResponse = {
        content: testGeneralInfo,
        success: true,
      };

      spectator.service.saveTestGeneralInfo$(orderTestId, testGeneralInfo).subscribe(data => {
        expect(data).toBeDefined();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/test-result/${orderTestId}`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(testGeneralInfo);
      req.flush(mockResponse);
    });
  });

  describe('saveTestResultForNoResultTable$', () => {
    it('should save test result for no result table', done => {
      const orderId = 'order-123';
      const orderTestId = 'order-test-456';
      const requestData: any = {
        conclusion: 'Test passed',
        remarks: 'No issues found',
      };
      const mockResponse = {
        content: { saved: true },
        success: true,
      };

      spectator.service.saveTestResultForNoResultTable$(orderId, orderTestId, requestData).subscribe(result => {
        expect(result).toBeDefined();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/order/${orderId}/test-result/no-need-result-table/order-test/${orderTestId}`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(requestData);
      req.flush(mockResponse);
    });
  });

  describe('getTestResultForNoResultTable$', () => {
    it('should get test result for no result table', done => {
      const orderId = 'order-123';
      const orderTestId = 'order-test-456';
      const mockData = {
        conclusion: 'Test passed',
        remarks: 'No issues',
      };
      const mockResponse = {
        content: mockData,
        success: true,
      };

      spectator.service.getTestResultForNoResultTable$(orderId, orderTestId).subscribe(data => {
        expect(data).toStrictEqual(mockData);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/order/${orderId}/test-result/no-need-result-table/order-test/${orderTestId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should return null when content is null', done => {
      const orderId = 'order-789';
      const orderTestId = 'order-test-999';
      const mockResponse = {
        content: null,
        success: true,
      };

      spectator.service.getTestResultForNoResultTable$(orderId, orderTestId).subscribe(data => {
        expect(data).toBeNull();
        done();
      });

      spectator
        .expectOne(`/lab-service-cloud/v1.0/report-generation/order/${orderId}/test-result/no-need-result-table/order-test/${orderTestId}`, HttpMethod.GET)
        .flush(mockResponse);
    });
  });

  describe('bindTemplate$', () => {
    it('should bind template to test result', done => {
      const orderTestId = 'order-test-123';
      const testResult: any = {
        reportTemplateId: 'template-456',
        testId: 'test-789',
      };
      const mockResponse = {
        content: 'template-456',
        success: true,
      };

      spectator.service.bindTemplate$(orderTestId, testResult).subscribe(templateId => {
        expect(templateId).toBe('template-456');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report-generation/test-result/bind-template/${orderTestId}`, HttpMethod.PUT);

      expect(req.request.body).toStrictEqual(testResult);
      req.flush(mockResponse);
    });
  });

  describe('getExistStyleGroup$', () => {
    it('should get existing style groups', done => {
      const orderTestId = 'order-test-123';
      const mockStyleGroups = [
        { groupId: 'group-1', groupName: 'Style Group 1' },
        { groupId: 'group-2', groupName: 'Style Group 2' },
      ];
      const mockResponse = {
        content: mockStyleGroups,
        success: true,
      };

      spectator.service.getExistStyleGroup$(orderTestId).subscribe(groups => {
        expect(groups).toStrictEqual(mockStyleGroups);
        expect(groups).toHaveLength(2);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/test-style-group/test-assignment-detail/${orderTestId}`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('downloadBreakdownChecklist$', () => {
    it('should download breakdown checklist as PDF', done => {
      const testAssignmentId = 'assignment-123';
      const fileType = 'PDF';
      const mockBlob = new Blob(['test content'], { type: 'application/pdf' });

      spectator.service.downloadBreakdownChecklist$(testAssignmentId, fileType).subscribe(response => {
        expect(response).toBeInstanceOf(HttpResponse);
        expect(response.body).toStrictEqual(mockBlob);
        done();
      });

      const req = spectator.expectOne('/lab-service-cloud/v1.0/breakdown/action/ExportBreakdownChecklist', HttpMethod.POST);

      expect(req.request.body.actionKey).toBe('ExportBreakdownChecklist');
      expect(req.request.body.objectId).toBe(testAssignmentId);
      expect(req.request.body.data.fileFormat).toBe(fileType);
      expect(req.request.responseType).toBe('blob');
      expect(req.request.headers.get('skipErrorHandler')).toBe('true');

      req.flush(mockBlob);
    });

    it('should download breakdown checklist as EXCEL with fileLayout', done => {
      const testAssignmentId = 'assignment-456';
      const fileType = 'EXCEL';
      const fileLayout = 'HORIZONTAL';
      const mockBlob = new Blob(['test content'], { type: 'application/vnd.ms-excel' });

      spectator.service.downloadBreakdownChecklist$(testAssignmentId, fileType, fileLayout).subscribe(response => {
        expect(response).toBeInstanceOf(HttpResponse);
        done();
      });

      const req = spectator.expectOne('/lab-service-cloud/v1.0/breakdown/action/ExportBreakdownChecklist', HttpMethod.POST);

      expect(req.request.body.data.fileFormat).toBe(fileType);
      expect(req.request.body.data.fileLayout).toBe(fileLayout);
      req.flush(mockBlob);
    });

    it('should download breakdown checklist without fileLayout', done => {
      const testAssignmentId = 'assignment-789';
      const fileType = 'PDF';
      const mockBlob = new Blob(['test content'], { type: 'application/pdf' });

      spectator.service.downloadBreakdownChecklist$(testAssignmentId, fileType).subscribe(() => {
        done();
      });

      const req = spectator.expectOne('/lab-service-cloud/v1.0/breakdown/action/ExportBreakdownChecklist', HttpMethod.POST);

      expect(req.request.body.data.fileLayout).toBeUndefined();
      req.flush(mockBlob);
    });
  });
});
