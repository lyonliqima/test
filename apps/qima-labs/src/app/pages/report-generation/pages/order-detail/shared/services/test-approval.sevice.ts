import { IDepartmentReportResponse, IRejectHistory } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-approval.interface';
import { ITestApprovalModal } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/last-approval-modal/last-approval-modal.interface';
import { EActionType } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/enums/test-detail.enum';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TestApprovalService {
  public baseUrl = `${SERVER_URL}/lab-service-cloud`;

  public constructor(private readonly _http: HttpClient) {}

  public getDepartmentReports$(orderId: string, department: string): Observable<IDepartmentReportResponse> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/department/${department}/reports`;

    return this._http
      .get<IHttpResponseBody<IDepartmentReportResponse>>(url)
      .pipe(map((response: IHttpResponseBody<IDepartmentReportResponse>): IDepartmentReportResponse => response.content as IDepartmentReportResponse));
  }

  public postRPActionTrigger$(
    actionKey: EActionType,
    config?: {
      actionKey?: string;
      data?: unknown;
      objectId: string;
      source?: string;
    }
  ): Observable<unknown> {
    return this._http
      .post<IHttpResponseBody<null>>(`${this.baseUrl}/v1.0/report-generation/action/${actionKey}`, {
        ...config,
        actionKey: config?.actionKey || actionKey,
        source: config?.source || 'SSO',
      })
      .pipe(map((response: IHttpResponseBody<null>): null => response.content as null));
  }

  public getOverallResult$(reportDepartmentId: string, reportId: string): Observable<ITestApprovalModal> {
    const url = `${this.baseUrl}/v1.0/report/${reportId}/department/${reportDepartmentId}/overall-result`;

    return this._http
      .get<IHttpResponseBody<ITestApprovalModal>>(url)
      .pipe(map((response: IHttpResponseBody<ITestApprovalModal>): ITestApprovalModal => response.content as ITestApprovalModal));
  }

  public getRejectReason$(reportId: string, department: string): Observable<IRejectHistory> {
    const url = `${this.baseUrl}/v1.0/report/${reportId}/department/${department}/reject-history`;

    return this._http.get<IHttpResponseBody<IRejectHistory>>(url).pipe(map((response: IHttpResponseBody<IRejectHistory>): IRejectHistory => response.content as IRejectHistory));
  }

  public saveRejectReason$(reportId: string, department: string, rejectReason: IRejectHistory): Observable<void> {
    const url = `${this.baseUrl}/v1.0/report/${reportId}/department/${department}/reject-reason`;

    return this._http.post<IHttpResponseBody<void>>(url, rejectReason).pipe(map((response: IHttpResponseBody<void>): void => response.content as void));
  }

  public retryGenerateFile$(reportDepartmentId: string): Observable<unknown> {
    const url = `${this.baseUrl}/v1.0/report/department/${reportDepartmentId}/trigger-review-file-generation`;

    return this._http.post<IHttpResponseBody<unknown>>(url, {}).pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content as unknown));
  }
}
