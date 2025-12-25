import {
  IBatchGenerateFirstPage,
  ITestItem,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/batch-generate-first-page/shared/interfaces/batch-generate-first-page.interface';
import { BASE_URL } from '@qima-labs/app/shared/constants/app.constants';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class BatchAddFirstPageService {
  public constructor(private readonly _http: HttpClient) {}

  public getBatchInitData$(orderId: string, type: 'AUTO_GENERATE_BY_REGION_COUNTRY' | 'MANUAL_GENERATE', size?: number): Observable<IBatchGenerateFirstPage[]> {
    let url = `${BASE_URL}/v1.0/order/${orderId}/first-page/batch-init?batchGenerateType=${type}`;

    if (size && size > 0) {
      url += `&size=${size}`;
    }

    return this._http
      .get<IHttpResponseBody<IBatchGenerateFirstPage[]>>(url)
      .pipe(map((response: IHttpResponseBody<IBatchGenerateFirstPage[]>): IBatchGenerateFirstPage[] => response.content as unknown as IBatchGenerateFirstPage[]));
  }

  public getBatchListData$(orderId: string, keyword?: string): Observable<ITestItem[]> {
    let url = `${BASE_URL}/v1.0/order/${orderId}/test-assignment/detail/keyword-search`;

    if (keyword) {
      url += `?keyword=${keyword}`;
    }

    return this._http.get<IHttpResponseBody<ITestItem[]>>(url).pipe(map((response: IHttpResponseBody<ITestItem[]>): ITestItem[] => response.content as unknown as ITestItem[]));
  }

  public saveBatchGenerateFirstPage$(orderId: string, dataList: IBatchGenerateFirstPage[]): Observable<unknown> {
    const url = `${BASE_URL}/v1.0/order/${orderId}/first-page/batch-init`;

    return this._http.post<IHttpResponseBody<unknown>>(url, dataList).pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content as unknown as unknown));
  }

  public getSingleFirstPageListData$(reportId: string): Observable<ITestItem[]> {
    const url = `${BASE_URL}/v1.0/report/${reportId}/report-tests`;

    return this._http.get<IHttpResponseBody<ITestItem[]>>(url).pipe(map((response: IHttpResponseBody<ITestItem[]>): ITestItem[] => response.content as unknown as ITestItem[]));
  }

  public saveSingleFirstPage$(orderId: string, reportId: string, dataList: ITestItem[]): Observable<unknown> {
    const url = `${BASE_URL}/v1.0/order/${orderId}/report/${reportId}/report-tests`;

    return this._http.post<IHttpResponseBody<unknown>>(url, dataList).pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content as unknown as unknown));
  }
}
