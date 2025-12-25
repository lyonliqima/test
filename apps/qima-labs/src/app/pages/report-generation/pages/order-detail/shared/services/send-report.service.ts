import { ISendReportModal } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/send-report-modal/send-report-modal.interface';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class SendReportService {
  private readonly _baseUrl = `${SERVER_URL}/lab-service-cloud`;

  public constructor(private readonly _http: HttpClient) {}

  /**
   * get email data for single report
   * @param {string} reportId report id
   * @returns {Observable<ISendReportModal>} email data
   */
  public getEmailPreview$(reportId: string): Observable<ISendReportModal> {
    const url = `${this._baseUrl}/v1.0/report/${reportId}/report-email/preview`;

    return this._http
      .get<IHttpResponseBody<ISendReportModal>>(url)
      .pipe(map((response: IHttpResponseBody<ISendReportModal>): ISendReportModal => response.content as ISendReportModal));
  }

  /**
   * Get email preview for multiple reports by orderId
   * @param {string} orderId - Order ID
   * @param {string[]} reportIds - Array of report IDs
   * @returns {Observable<ISendReportModal>} Email preview data for multiple reports
   */
  public getEmailPreviewByOrderId$(orderId: string, reportIds: string[]): Observable<ISendReportModal> {
    const url = `${this._baseUrl}/v1.0/order/${orderId}/report-email/preview`;
    const params = { reportIds: reportIds.join(',') };

    return this._http
      .get<IHttpResponseBody<ISendReportModal>>(url, { params })
      .pipe(map((response: IHttpResponseBody<ISendReportModal>): ISendReportModal => response.content as ISendReportModal));
  }

  public sendEmail$(orderId: string, data: ISendReportModal): Observable<unknown> {
    const url = `${this._baseUrl}/v1.0/order/${orderId}/report-email/send`;

    return this._http.post<IHttpResponseBody<unknown>>(url, data).pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content as unknown));
  }
}
