import { IPhotoManageTestName } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.interface';
import { IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class PhotoManageService {
  public baseUrl = `${SERVER_URL}/lab-service-cloud`;

  public constructor(private readonly _http: HttpClient) {}

  public getCurrentReport$(reportId: string, type: 'REPORT_TEST_PHOTO' | 'REPORT_PHOTO'): Observable<IResponseMenuData> {
    const url = `${this.baseUrl}/v1.0/reportId/${reportId}/report-photos?filterPhotoType=${type}`;

    return this._http
      .get<IHttpResponseBody<IResponseMenuData>>(url)
      .pipe(map((response: IHttpResponseBody<IResponseMenuData>): IResponseMenuData => response.content as IResponseMenuData));
  }

  public getTestList$(orderId: string, reportId: string): Observable<IPhotoManageTestName[]> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}/tests`;

    return this._http
      .get<IHttpResponseBody<IPhotoManageTestName[]>>(url)
      .pipe(map((response: IHttpResponseBody<IPhotoManageTestName[]>): IPhotoManageTestName[] => response.content as IPhotoManageTestName[]));
  }

  public savePhotos$(reportId: string, data: unknown, reportTestId?: string): Observable<null> {
    const url = reportTestId ? `${this.baseUrl}/v1.0/report/${reportId}/reportTestId/${reportTestId}/photos` : `${this.baseUrl}/v1.0/report/${reportId}/test/photos`;

    return this._http.post<IHttpResponseBody<null>>(url, data).pipe(map((response: IHttpResponseBody<null>): null => response.content as null));
  }
}
