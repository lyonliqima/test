import { BASE_URL } from '@qima-labs/app/shared/constants/app.constants';
import { ETestAssignmentStatusCode } from '@qima-labs/app/shared/models/enums/test-assignment-status.enum';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ITestDepartmentStatus {
  orderTestId: string;
  testAssignmentId: string;
  testAssignmentStatus: ETestAssignmentStatusCode;
  testAssignmentStatusText: string;
}

@Injectable()
export class TestDepartmentStatusService {
  public constructor(private readonly _http: HttpClient) {}

  public getTestDepartmentStatus$(orderTestId: string): Observable<ITestDepartmentStatus> {
    const url = `${BASE_URL}/v1.0/report-generation/${orderTestId}/test-assignment-status`;

    return this._http
      .get<IHttpResponseBody<ITestDepartmentStatus>>(url)
      .pipe(map((response: IHttpResponseBody<ITestDepartmentStatus>): ITestDepartmentStatus => response.content as unknown as ITestDepartmentStatus));
  }
}
