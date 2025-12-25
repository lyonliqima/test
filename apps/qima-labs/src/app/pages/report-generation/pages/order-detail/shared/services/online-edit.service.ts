import { BASE_URL } from '@qima-labs/app/shared/constants/app.constants';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class OnlineEditService {
  public constructor(private readonly _http: HttpClient) {}

  public getOnlineEditUrl$(reportId: string, wordFileId: string): Observable<string> {
    const url = `${BASE_URL}/v1.0/report/${reportId}/first-page/share-point-url?wordFileId=${wordFileId}`;

    return this._http.get<IHttpResponseBody<string>>(url).pipe(map((response: IHttpResponseBody<string>): string => response.content as unknown as string));
  }

  public getManualUploadOnlineEditUrl$(reportId: string, reportTestId: string, wordFileId: string): Observable<string> {
    const url = `${BASE_URL}/v1.0/report/${reportId}/report-test/${reportTestId}/manual-upload-result/share-point-url?wordFileId=${wordFileId}`;

    return this._http.get<IHttpResponseBody<string>>(url).pipe(map((response: IHttpResponseBody<string>): string => response.content as unknown as string));
  }
}
