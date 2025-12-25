/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { SendReportService } from './send-report.service';
import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';

describe('SendReportService', () => {
  let spectator: SpectatorHttp<SendReportService>;
  const createHttp = createHttpFactory({
    service: SendReportService,
  });

  beforeEach(() => {
    spectator = createHttp();
  });

  it('should be created', () => {
    // eslint-disable-next-line jest/no-restricted-matchers
    expect(spectator.service).toBeTruthy();
  });

  describe('getEmailPreview$', () => {
    it('should get email preview data', done => {
      const reportId = 'report-123';
      const mockEmailData = {
        to: ['recipient@example.com'],
        cc: ['cc@example.com'],
        bcc: [],
        subject: 'Test Report',
        body: 'Email body content',
        attachments: [],
      };
      const mockResponse = {
        content: mockEmailData,
        success: true,
      };

      spectator.service.getEmailPreview$(reportId).subscribe(data => {
        expect(data).toStrictEqual(mockEmailData);
        expect(data.to).toHaveLength(1);
        expect(data.subject).toBe('Test Report');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/report-email/preview`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle email preview with multiple recipients', done => {
      const reportId = 'report-456';
      const mockEmailData = {
        to: ['recipient1@example.com', 'recipient2@example.com'],
        cc: ['cc1@example.com', 'cc2@example.com'],
        bcc: ['bcc@example.com'],
        subject: 'Multi-recipient Report',
        body: 'Test body',
        attachments: ['file1.pdf', 'file2.pdf'],
      };
      const mockResponse = {
        content: mockEmailData,
        success: true,
      };

      spectator.service.getEmailPreview$(reportId).subscribe(data => {
        expect(data.to).toHaveLength(2);
        expect(data.cc).toHaveLength(2);
        expect(data.bcc).toHaveLength(1);
        expect(data.attachments).toHaveLength(2);
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/report-email/preview`, HttpMethod.GET).flush(mockResponse);
    });

    it('should handle empty email preview', done => {
      const reportId = 'report-789';
      const mockEmailData = {
        to: [],
        cc: [],
        bcc: [],
        subject: '',
        body: '',
        attachments: [],
      };
      const mockResponse = {
        content: mockEmailData,
        success: true,
      };

      spectator.service.getEmailPreview$(reportId).subscribe(data => {
        expect(data.to).toStrictEqual([]);
        expect(data.subject).toBe('');
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/report/${reportId}/report-email/preview`, HttpMethod.GET).flush(mockResponse);
    });
  });

  describe('getEmailPreviewByOrderId$', () => {
    it('should get email preview for multiple reports', done => {
      const orderId = 'order-123';
      const reportIds = ['report-1', 'report-2'];
      const mockEmailData = {
        to: ['recipient@example.com'],
        cc: ['cc@example.com'],
        bcc: [],
        subject: 'Multiple Reports',
        body: 'Email body content',
        attachments: [],
        reports: [],
      };
      const mockResponse = {
        content: mockEmailData,
        success: true,
      };

      spectator.service.getEmailPreviewByOrderId$(orderId, reportIds).subscribe(data => {
        expect(data).toStrictEqual(mockEmailData);
        expect(data.subject).toBe('Multiple Reports');
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report-email/preview?reportIds=report-1,report-2`, HttpMethod.GET);

      req.flush(mockResponse);
    });

    it('should handle single report id', done => {
      const orderId = 'order-456';
      const reportIds = ['report-single'];
      const mockEmailData = {
        to: ['recipient@example.com'],
        cc: [],
        bcc: [],
        subject: 'Single Report',
        body: 'Body',
        attachments: [],
        reports: [],
      };
      const mockResponse = {
        content: mockEmailData,
        success: true,
      };

      spectator.service.getEmailPreviewByOrderId$(orderId, reportIds).subscribe(data => {
        expect(data).toStrictEqual(mockEmailData);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report-email/preview?reportIds=report-single`, HttpMethod.GET);

      req.flush(mockResponse);
    });
  });

  describe('sendEmail$', () => {
    it('should send email with complete data', done => {
      const orderId = 'order-123';
      const emailData: any = {
        from: 'sender@example.com',
        to: 'recipient@example.com',
        cc: 'cc@example.com',
        bcc: '',
        subject: 'Test Report',
        body: 'Email body content',
        reports: [{ id: 'report-123', reportName: 'Test Report.pdf' }],
      };
      const mockResponse = {
        content: { success: true },
        success: true,
      };

      spectator.service.sendEmail$(orderId, emailData).subscribe(result => {
        expect(result).toStrictEqual(mockResponse.content);
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report-email/send`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(emailData);
      req.flush(mockResponse);
    });

    it('should send email with minimal data', done => {
      const orderId = 'order-456';
      const emailData: any = {
        from: 'sender@example.com',
        to: 'recipient@example.com',
        cc: '',
        bcc: '',
        subject: 'Minimal Report',
        body: 'Simple body',
        reports: [{ id: 'report-456', reportName: 'Minimal Report.pdf' }],
      };
      const mockResponse = {
        content: { success: true },
        success: true,
      };

      spectator.service.sendEmail$(orderId, emailData).subscribe(result => {
        expect(result).toBeDefined();
        done();
      });

      const req = spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report-email/send`, HttpMethod.POST);

      expect(req.request.body).toStrictEqual(emailData);
      req.flush(mockResponse);
    });

    it('should send email with multiple reports', done => {
      const orderId = 'order-789';
      const emailData: any = {
        from: 'sender@example.com',
        to: 'recipient@example.com',
        cc: '',
        bcc: '',
        subject: 'Report with Attachments',
        body: 'Please find attached',
        reports: [
          { id: 'report-789', reportName: 'Report1.pdf' },
          { id: 'report-790', reportName: 'Report2.pdf' },
        ],
      };
      const mockResponse = {
        content: { success: true, emailId: 'email-123' },
        success: true,
      };

      spectator.service.sendEmail$(orderId, emailData).subscribe(result => {
        expect(result).toBeDefined();
        done();
      });

      spectator.expectOne(`/lab-service-cloud/v1.0/order/${orderId}/report-email/send`, HttpMethod.POST).flush(mockResponse);
    });
  });
});
