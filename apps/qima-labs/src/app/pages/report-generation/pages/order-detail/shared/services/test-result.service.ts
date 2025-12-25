import { IReportAllocation } from '../interfaces/report-allocation.interface';
import { ISubContractParameter } from '../interfaces/sub-contract-parameter.interface';
import { ISubContractTestPoint } from '../interfaces/sub-contract-test-point.interface';
import { IActionRequest, IActionResponse, IPreviewTestResultTableDto, IStyleGroup, ITestResultDialogData } from '../interfaces/test-page.interface';
import { ITestResultResponse } from '../interfaces/test-result-response.interface';
import { ITestResultGeneralInfo } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-general-info.interface';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { INoTestResultTableResponse } from '@qima-labs/app/pages/report-generation/shared/models/no-test-result-table-response.interface';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TestResultService {
  private readonly _baseUrl = `${SERVER_URL}/lab-service-cloud`;

  public constructor(private readonly _http: HttpClient) {}

  /**
   * Get test results for a specific order
   * @param {string} orderTestId - The order test ID
   * @returns {Observable<ITestResultResponse>} Observable of test result response
   */
  public getTestResults$(orderTestId: string): Observable<ITestResultResponse> {
    return this._http
      .get<IHttpResponseBody<ITestResultResponse>>(`${this._baseUrl}/v1.0/report-generation/test-result/form-data/${orderTestId}`)
      .pipe(map((response: IHttpResponseBody<ITestResultResponse>): ITestResultResponse => response.content as ITestResultResponse));
  }

  /**
   * Get test point list for subcontract testing
   * @param {string} orderId - The order ID
   * @param {string} testId - The test ID
   * @returns {Observable<ISubContractTestPoint[]>} Observable of subcontract test points
   */
  public getSubContractTestPointOptionsList$(orderId: string, testId: string): Observable<ISubContractTestPoint[]> {
    return this._http
      .get<IHttpResponseBody<ISubContractTestPoint[]>>(`${this._baseUrl}/v1.0/breakdown-test-points?orderId=${orderId}&testId=${testId}`)
      .pipe(map((response: IHttpResponseBody<ISubContractTestPoint[]>): ISubContractTestPoint[] => response.content as ISubContractTestPoint[]));
  }

  /**
   * Get subcontract parameter options list
   * @param {string} orderTestId - The order test ID
   * @returns {Observable<ISubContractParameter[]>} Observable of subcontract parameters
   */
  public getSubContractParameterOptionsList$(orderTestId: string): Observable<ISubContractParameter[]> {
    return this._http
      .get<IHttpResponseBody<ISubContractParameter[]>>(`${this._baseUrl}/v1.0/test-assignment/parameter/${orderTestId}`)
      .pipe(map((response: IHttpResponseBody<ISubContractParameter[]>): ISubContractParameter[] => response.content as ISubContractParameter[]));
  }

  /**
   * Get report allocation list for a specific order and test
   * @param {string} orderId - The order ID
   * @param {string} orderTestId - The order test ID
   * @returns {Observable<IReportAllocation[]>} Observable of report allocations
   */
  public getReportAllocationList$(orderId: string, orderTestId: string): Observable<IReportAllocation[]> {
    return this._http
      .get<IHttpResponseBody<IReportAllocation[]>>(`${this._baseUrl}/v1.0/report-generation/order/${orderId}/report-allocation/${orderTestId}`)
      .pipe(map((response: IHttpResponseBody<IReportAllocation[]>): IReportAllocation[] => response.content as IReportAllocation[]));
  }

  /**
   * Save report allocation list for a specific order and test
   * @param {string} orderId - The order ID
   * @param {string} orderTestId - The order test ID
   * @param {IReportAllocation[]} reportAllocationList - The report allocation list
   * @returns {Observable<IReportAllocation[]>} Observable of saved report allocations
   */
  public saveReportAllocationList$(orderId: string, orderTestId: string, reportAllocationList: IReportAllocation[]): Observable<IReportAllocation[]> {
    return this._http
      .put<IHttpResponseBody<IReportAllocation[]>>(`${this._baseUrl}/v1.0/report-generation/order/${orderId}/report-allocation/${orderTestId}`, reportAllocationList)
      .pipe(map((response: IHttpResponseBody<IReportAllocation[]>): IReportAllocation[] => response.content as IReportAllocation[]));
  }

  public saveTestResult$(orderTestId: string, testResult: ITestResultResponse): Observable<IHttpResponseBody<ITestResultResponse>> {
    return this._http.post<IHttpResponseBody<ITestResultResponse>>(`${this._baseUrl}/v1.0/report-generation/test-result/form-data/${orderTestId}`, testResult);
  }

  /**
   * Call report generation action
   * @param {ETestPageAction} actionKey - The action key
   * @param {string} orderTestId - The order test ID
   * @param {IActionRequest} [data] - Optional action request data
   * @returns {Observable<IActionResponse>} Observable of action response
   */
  public reportGenerationTestReportAction$(actionKey: ETestPageAction, orderTestId: string, data?: IActionRequest): Observable<IActionResponse> {
    const postData = {
      actionKey,
      userId: '',
      objectId: orderTestId,
      source: 'QIMALAB',
      data,
    };

    return this._http
      .post<IHttpResponseBody<IActionResponse>>(`${this._baseUrl}/v1.0/report-generation/action/${actionKey}`, postData)
      .pipe(map((response: IHttpResponseBody<IActionResponse>): IActionResponse => response.content as IActionResponse));
  }

  public getPreviewData$(orderTestId: string, reportIds: string[]): Observable<IPreviewTestResultTableDto> {
    return this._http
      .post<IHttpResponseBody<IPreviewTestResultTableDto>>(`${this._baseUrl}/v1.0/report-generation/preview/result-table/${orderTestId}`, reportIds)
      .pipe(map((response: IHttpResponseBody<IPreviewTestResultTableDto>): IPreviewTestResultTableDto => response.content as IPreviewTestResultTableDto));
  }

  public saveTestGeneralInfo$(orderTestId: string, testGeneralInfo: ITestResultGeneralInfo): Observable<ITestResultGeneralInfo> {
    return this._http
      .post<IHttpResponseBody<ITestResultGeneralInfo>>(`${this._baseUrl}/v1.0/report-generation/test-result/${orderTestId}`, testGeneralInfo)
      .pipe(map((response: IHttpResponseBody<ITestResultGeneralInfo>): ITestResultGeneralInfo => response.content as ITestResultGeneralInfo));
  }

  public saveTestResultForNoResultTable$(orderId: string, orderTestId: string, requestData: INoTestResultTableResponse): Observable<unknown> {
    return this._http
      .post<IHttpResponseBody<unknown>>(`${this._baseUrl}/v1.0/report-generation/order/${orderId}/test-result/no-need-result-table/order-test/${orderTestId}`, requestData)
      .pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content));
  }

  public getTestResultForNoResultTable$(orderId: string, orderTestId: string): Observable<INoTestResultTableResponse | null> {
    return this._http
      .get<IHttpResponseBody<INoTestResultTableResponse>>(`${this._baseUrl}/v1.0/report-generation/order/${orderId}/test-result/no-need-result-table/order-test/${orderTestId}`)
      .pipe(map((response: IHttpResponseBody<INoTestResultTableResponse>): INoTestResultTableResponse | null => response.content || null));
  }

  public bindTemplate$(orderTestId: string, testResult: ITestResultDialogData): Observable<string> {
    const url = `${this._baseUrl}/v1.0/report-generation/test-result/bind-template/${orderTestId}`;

    return this._http.put<IHttpResponseBody<string>>(url, testResult).pipe(map((response: IHttpResponseBody<string>): string => response.content as string));
  }

  public getExistStyleGroup$(orderTestId: string): Observable<IStyleGroup[]> {
    const url = `${this._baseUrl}/v1.0/test-style-group/test-assignment-detail/${orderTestId}`;

    return this._http.get<IHttpResponseBody<IStyleGroup[]>>(url).pipe(map((response: IHttpResponseBody<IStyleGroup[]>): IStyleGroup[] => response.content as IStyleGroup[]));
  }

  public downloadBreakdownChecklist$(testAssignmentId: string, fileType: string, fileLayout?: string): Observable<HttpResponse<Blob>> {
    const requestData = {
      actionKey: 'ExportBreakdownChecklist',
      objectId: testAssignmentId,
      source: 'QIMALAB',
      data: {
        fileFormat: fileType,
        ...(fileLayout && { fileLayout }),
      },
    };

    return this._http
      .post(`${this._baseUrl}/v1.0/breakdown/action/ExportBreakdownChecklist`, requestData, {
        observe: 'response',
        headers: new HttpHeaders().set('skipErrorHandler', 'true'),
        responseType: 'blob',
      })
      .pipe(map((response): HttpResponse<Blob> => response));
  }
}
