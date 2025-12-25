import { EGenerateFinalReportDialogActionType } from '../pages/first-page/components/generate-final-report-dialog/generate-final-report-dialog-action.enum';
import { IHistoricalEmailItem } from '../pages/first-page/components/history-email-card/history-email-card.component';
import {
  IActionRequestFirstPage,
  IActionResponseFirstPage,
  IFinalReportWithEsignature,
  IOperateBasicData,
  ITestingPeriod,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/operate-first-page.interface';
import {
  IFinalReportPreview,
  IFirstPage,
  IGenerateFinalReport,
  IGetOrderDetailResponse,
  IOverView,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import {
  EOrderInfoSection,
  IOrderCustomFieldDTO,
  IRecipientDTO,
  ISampleInfoDTO,
  IStyleInfoDTO,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-info.interface';
import { IReportTemplate, IUploadPhotoSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-photo.interface';
import {
  ITestPointList,
  IUploadResultTableFileData,
  RESULT_STATUS_CODE,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-result-table-file.inerface';
import { EFirstPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/first-page-action.enum';
import { ETestResultType } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-type.enum';
import { IMenuItem, IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ITestPageHeaderData } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { IGeneralInfoDetail, ITestLinkedResultTable } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { IBasicFile } from '@qima-labs/app/shared/models/interfaces/file.interface';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EQimaColorPool, IQimaFile } from '@qima/ngx-qima';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

type OrderInfoResultType = IRecipientDTO | ISampleInfoDTO | IOrderCustomFieldDTO[] | IStyleInfoDTO;

export interface IRouteParams {
  department: string;
  isFromPreviewPage?: boolean;
  orderId: string;
  orderTestId: string;
  testId: string;
}

export interface IRouteParamsCallback {
  (params: IRouteParams): void;
}

@Injectable({
  providedIn: 'root',
})
export class OrderDetailService {
  public menuItems: IMenuItem[] = [
    {
      id: 'overview',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.MENU.OVERVIEW',
      level: 0,
    },
    {
      id: 'first-page',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.MENU.FIRST_PAGE',
      level: 0,
      disabled: true,
      extraIcons: [
        {
          isCustom: true,
          iconName: LOCAL_IMAGES.batchAddFirstPage,
          iconKey: 'batchAdd',
          iconColor: EQimaColorPool.POOL_500,
          isShowTooltip: true,
          tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.MENU.BATCH_GENERATE_FIRST_PAGE',
          isHidden: false,
        },
        {
          iconName: this._qimaIcon.iconName.ADD_CIRCLE,
          iconKey: 'addCircle',
          iconColor: EQimaColorPool.POOL_500,
          tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.MENU.ADD_TOOLTIP',
        },
      ],
      children: [],
    },
    {
      id: 'test-page',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.MENU.TEST',
      level: 0,
      disabled: true,
      extraIcons: [
        {
          isCustom: true,
          iconName: LOCAL_IMAGES.reFilter,
          iconKey: 'reFilter',
          iconColor: EQimaColorPool.POOL_500,
          showDropdown: true,
          isShowTooltip: true,
          isShowCounts: true,
          tooltipText: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.MENU.FILTER_TOOLTIP',
        },
      ],
      children: [],
    },
  ];

  public baseUrl = `${SERVER_URL}/lab-service-cloud`;

  public constructor(
    private readonly _qimaIcon: QimaIconService,
    private readonly _http: HttpClient,
    private readonly _uploadService: UploadService
  ) {}

  public getOrderDetailMenuById$(id: string, isFromAims: boolean = false): Observable<IResponseMenuData> {
    return this._http
      .get<IHttpResponseBody<IResponseMenuData>>(`${this.baseUrl}/v1.0/order/${id}/reports?fromAims=${isFromAims}`)
      .pipe(map((response: IHttpResponseBody<IResponseMenuData>): IResponseMenuData => response.content as IResponseMenuData));
  }

  public getOverViewData$(id: string, isFromAims: boolean = false): Observable<IOverView> {
    return this._http
      .get<IHttpResponseBody<IOverView>>(`${this.baseUrl}/v1.0/order/${id}/report-overview?fromAims=${isFromAims}`)
      .pipe(map((response: IHttpResponseBody<IOverView>): IOverView => response.content as IOverView));
  }

  /**
   * Get ready-to-send reports list by orderId
   * @param {string} orderId - Order ID
   * @returns {Observable<IFirstPage[]>} List of reports with READY_TO_SEND status
   */
  public getReadyToSendReports$(orderId: string): Observable<IFirstPage[]> {
    return this._http
      .get<IHttpResponseBody<IFirstPage[]>>(`${this.baseUrl}/v1.0/order/${orderId}/ready-to-send-reports`)
      .pipe(map((response: IHttpResponseBody<IFirstPage[]>): IFirstPage[] => response.content as IFirstPage[]));
  }

  public getFirstPageData$(orderId: string, reportId: string, filterPhotoType?: 'REPORT_PHOTO'): Observable<IFirstPage> {
    let url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}`;

    if (filterPhotoType) {
      url += `?filterPhotoType=${filterPhotoType}`;
    }

    return this._http.get<IHttpResponseBody<IFirstPage>>(url).pipe(map((response: IHttpResponseBody<IFirstPage>): IFirstPage => response.content as IFirstPage));
  }

  public uploadFile$(srcId: string, files: IQimaFile[], fileType: string = 'qimalabs_report_photos'): Observable<IFileResponse[]> {
    return this._uploadService.uploadFileBase$(srcId, fileType, files);
  }

  public removeFiles$(fileId: string[]): Observable<void> {
    const serviceUrl = `${SERVER_URL}/file-service-cloud/deleteFiles?ids=${fileId.join(',')}`;

    return this._http.delete<IHttpResponseBody<void>>(serviceUrl).pipe(map((response: IHttpResponseBody<void>): void => response.content as void));
  }

  public getOrderInfo$(orderId: string, section: EOrderInfoSection): Observable<OrderInfoResultType> {
    return this._http
      .get<IHttpResponseBody<OrderInfoResultType>>(`${this.baseUrl}/v1.0/order/${orderId}/info?section=${section}`)
      .pipe(map((response: IHttpResponseBody<OrderInfoResultType>): OrderInfoResultType => response.content as OrderInfoResultType));
  }

  public getOrderInfoBasicInfo$(orderId: string): Observable<IOperateBasicData> {
    return this._http
      .get<IHttpResponseBody<IOperateBasicData>>(`${this.baseUrl}/v1.0/order/${orderId}/info?section=BASIC_INFO`)
      .pipe(map((response: IHttpResponseBody<IOperateBasicData>): IOperateBasicData => response.content as IOperateBasicData));
  }

  public getImageDropdownList$(orderId: string): Observable<IUploadPhotoSection[]> {
    const url = ` ${SERVER_URL}/AIMS-services-api/api/report-photo/${orderId}`;

    return this._http.get(url, { responseType: 'text' }).pipe(
      map((response: string): IUploadPhotoSection[] => {
        try {
          return JSON.parse(response) as IUploadPhotoSection[];
        } catch {
          return [];
        }
      })
    );
  }

  public getInitialReportFileName$(orderId: string): Observable<string | null> {
    const url = ` ${SERVER_URL}/AIMS-services-api/api/report-file-name/${orderId}`;

    return this._http.get(url, { responseType: 'text' }).pipe(map((response: string): string | null => response || null));
  }

  public getReportTemplateList$(orderId: string): Observable<IReportTemplate[] | null> {
    const url = ` ${SERVER_URL}/AIMS-services-api/order/${orderId}/report-templates`;

    return this._http.get(url, { responseType: 'text' }).pipe(
      map((response: string): IReportTemplate[] => {
        try {
          return JSON.parse(response) as IReportTemplate[];
        } catch {
          return [];
        }
      })
    );
  }

  public getReportTATList$(orderId: string): Observable<string[] | null> {
    const url = ` ${SERVER_URL}/AIMS-services-api/order/${orderId}/available-tat`;

    return this._http.get(url, { responseType: 'text' }).pipe(
      map((response: string): string[] => {
        try {
          return JSON.parse(response) as string[];
        } catch {
          return [];
        }
      })
    );
  }

  public saveFirstPage$(data: IFirstPage): Observable<IFirstPage> {
    const url = `${this.baseUrl}/v1.0/order/report`;

    return this._http.post<IHttpResponseBody<IFirstPage>>(url, data).pipe(map((response: IHttpResponseBody<IFirstPage>): IFirstPage => response.content as IFirstPage));
  }

  public regenerateReport$(orderId: string, reportId: string): Observable<boolean> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}/regenerate`;

    return this._http.post<IHttpResponseBody<boolean>>(url, {}).pipe(map((response: IHttpResponseBody<boolean>): boolean => response.content as boolean));
  }

  public deleteFirstPage$(orderId: string, reportId: string): Observable<boolean> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}`;

    return this._http.delete<IHttpResponseBody<boolean>>(url).pipe(map((response: IHttpResponseBody<boolean>): boolean => response.content as boolean));
  }

  public getGenerateFirstPageDefaultPhoto$(orderId: string): Observable<IGetOrderDetailResponse> {
    const url = `${this.baseUrl}/v1.0/report-photos/aims-default-photo?aimsOrderId=${orderId}`;

    return this._http
      .get<IHttpResponseBody<IGetOrderDetailResponse>>(url)
      .pipe(map((response: IHttpResponseBody<IGetOrderDetailResponse>): IGetOrderDetailResponse => response.content as IGetOrderDetailResponse));
  }

  public recordDownloadFirstPage$(orderId: string, reportId: string): Observable<boolean> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}/record-download-first-page`;

    return this._http.post<IHttpResponseBody<boolean>>(url, {}).pipe(map((response: IHttpResponseBody<boolean>): boolean => response.content as boolean));
  }

  public getTestGeneralInfo$(id: string): Observable<IGeneralInfoDetail> {
    return this._http
      .get<IHttpResponseBody<IGeneralInfoDetail>>(`${this.baseUrl}/v1.0/test/${id}/general-info`)
      .pipe(map((response: IHttpResponseBody<IGeneralInfoDetail>): IGeneralInfoDetail => response.content as IGeneralInfoDetail));
  }

  public getTestResultTables$(orderTestId: string): Observable<ITestLinkedResultTable> {
    const url = `${this.baseUrl}/v1.0/report-generation/${orderTestId}/matched-result-tables`;

    return this._http
      .get<IHttpResponseBody<ITestLinkedResultTable>>(url)
      .pipe(map((response: IHttpResponseBody<ITestLinkedResultTable>): ITestLinkedResultTable => response.content as ITestLinkedResultTable));
  }

  public deactivateFirstPage$(orderId: string, reportId: string): Observable<boolean> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}`;

    return this._http.delete<IHttpResponseBody<boolean>>(url, {}).pipe(map((response: IHttpResponseBody<boolean>): boolean => response.content as boolean));
  }

  public getUploadResultTableFileData$(orderId: string, orderTestId: string): Observable<IUploadResultTableFileData> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/test-result/${orderTestId}`;
    // v1.0/report-generation/order/25077bec88a900a3435797def1d9886f52e6/test-result/manual-upload/2507bedfa069ffcc435b925e4551fead91e9

    return this._http
      .get<IHttpResponseBody<IUploadResultTableFileData>>(url)
      .pipe(map((response: IHttpResponseBody<IUploadResultTableFileData>): IUploadResultTableFileData => response.content as IUploadResultTableFileData));
  }

  public getTestPointList$(orderId: string, testId: string): Observable<ITestPointList[]> {
    const url = `${this.baseUrl}/v1.0/breakdown-test-points?orderId=${orderId}&testId=${testId}`;

    return this._http
      .get<IHttpResponseBody<ITestPointList[]>>(url)
      .pipe(map((response: IHttpResponseBody<ITestPointList[]>): ITestPointList[] => response.content as ITestPointList[]));
  }

  public uploadResultFile$(srcId: string, files: IQimaFile[]): Observable<IFileResponse[]> {
    const key = 'report_test_result_manual_upload_result';

    return this._uploadService.uploadFileBase$(srcId, key, files);
  }

  public uploadResultTable$(orderId: string, orderTestId: string, data: IUploadResultTableFileData): Observable<null> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/test-result/manual-upload/${orderTestId}`;

    return this._http.post<null>(url, data).pipe(map((response: null): null => response));
  }

  public getSubContractReportList$(orderId: string): Observable<IBasicFile[]> {
    const url = `${this.baseUrl}/v1.0/report-generation/existing-subcontract-report/${orderId}/test-report`;

    return this._http.get<IHttpResponseBody<IBasicFile[]>>(url).pipe(map((response: IHttpResponseBody<IBasicFile[]>): IBasicFile[] => response.content as IBasicFile[]));
  }

  public generateFinalReport$(orderId: string, reportId: string, data: IGenerateFinalReport, isRegenerate: boolean = false): Observable<boolean> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/report/${reportId}/generate-final-report?regenerate=${isRegenerate}`;

    return this._http.post<IHttpResponseBody<boolean>>(url, data).pipe(map((response: IHttpResponseBody<boolean>): boolean => response.content as boolean));
  }

  public getFinalReportPreview$(orderId: string, reportId: string): Observable<IFinalReportPreview> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/report/${reportId}/final-report-preview`;

    return this._http
      .get<IHttpResponseBody<IFinalReportPreview>>(url)
      .pipe(map((response: IHttpResponseBody<IFinalReportPreview>): IFinalReportPreview => response.content as IFinalReportPreview));
  }

  public getFinalReportTestingPeriods$(orderId: string, reportId: string): Observable<ITestingPeriod[]> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/report/${reportId}/testing-periods`;

    return this._http
      .get<IHttpResponseBody<ITestingPeriod[]>>(url)
      .pipe(map((response: IHttpResponseBody<ITestingPeriod[]>): ITestingPeriod[] => response.content as ITestingPeriod[]));
  }

  public getFinalReportWithEsignature$(orderId: string, reportId: string): Observable<IFinalReportWithEsignature> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/report/${reportId}/final-report-with-esignature`;

    return this._http
      .get<IHttpResponseBody<IFinalReportWithEsignature>>(url)
      .pipe(map((response: IHttpResponseBody<IFinalReportWithEsignature>): IFinalReportWithEsignature => response.content as IFinalReportWithEsignature));
  }

  public finalReportAction$(actionKey: EGenerateFinalReportDialogActionType, reportId: string): Observable<boolean> {
    const postData = {
      actionKey,
      userId: '',
      objectId: reportId,
      source: 'QIMALAB',
    };

    return this._http
      .post<IHttpResponseBody<boolean>>(`${this.baseUrl}/v1.0/report-generation/action/${actionKey}`, postData)
      .pipe(map((response: IHttpResponseBody<boolean>): boolean => response.content as boolean));
  }

  public reportGenerationFirstPageAction$(actionKey: EFirstPageAction, reportId: string, data?: IActionRequestFirstPage): Observable<IActionResponseFirstPage> {
    const postData = {
      actionKey,
      userId: '',
      objectId: reportId,
      source: 'QIMALAB',
      data,
    };

    return this._http
      .post<IHttpResponseBody<IActionResponseFirstPage>>(`${this.baseUrl}/v1.0/report-generation/action/${actionKey}`, postData)
      .pipe(map((response: IHttpResponseBody<IActionResponseFirstPage>): IActionResponseFirstPage => response.content as IActionResponseFirstPage));
  }

  public getTestPageHeaderData$(orderId: string, orderTestId: string): Observable<ITestPageHeaderData> {
    const url = `${this.baseUrl}/v1.0/report-generation/${orderId}/test-result-header/${orderTestId}`;

    return this._http
      .get<IHttpResponseBody<ITestPageHeaderData>>(url)
      .pipe(map((response: IHttpResponseBody<ITestPageHeaderData>): ITestPageHeaderData => response.content as ITestPageHeaderData));
  }

  public subscribeToRouteParams$(activeRoute: ActivatedRoute, currentParams: IRouteParams, callback: IRouteParamsCallback): Observable<IRouteParams> {
    return combineLatest([activeRoute.parent?.paramMap || of(null), activeRoute.queryParamMap]).pipe(
      map(([parentParams, queryParams]): IRouteParams => {
        const newOrderId = parentParams?.get('id') || '';
        const newTestId = queryParams?.get('testId') || '';
        const tempId = queryParams?.get('id') || '';
        const isFromPreviewPage: boolean | undefined =
          queryParams?.get('isFromPreviewPage') === 'true' ? true : queryParams?.get('isFromPreviewPage') === 'false' ? false : undefined;
        let newDepartment = '';
        let newOrderTestId = '';

        if (tempId) {
          const parts = tempId.split('/');

          if (parts.length > 1) {
            newDepartment = parts[0] as string;
            newOrderTestId = parts[1] as string;
          }
        }

        const newParams: IRouteParams = {
          orderId: newOrderId,
          testId: newTestId,
          department: newDepartment,
          orderTestId: newOrderTestId,
          isFromPreviewPage: isFromPreviewPage ? isFromPreviewPage : false,
        };
        const hasParamsChanged = currentParams.testId !== newParams.testId || currentParams.orderTestId !== newParams.orderTestId;

        if (hasParamsChanged) {
          Object.assign(currentParams, newParams);
          callback(newParams);
        }

        return newParams;
      })
    );
  }

  public getTestAssignmentDetail$(orderId: string, testId: string): Observable<{ testAssignmentId: string }> {
    const url = `${this.baseUrl}/v1.0/test-assignment/order/${orderId}/details?testId=${encodeURIComponent(testId)}`;

    return this._http.get<IHttpResponseBody<{ testAssignmentId: string }>>(url).pipe(
      map(
        (
          response: IHttpResponseBody<{ testAssignmentId: string }>
        ): {
          testAssignmentId: string;
        } => response.content as { testAssignmentId: string }
      )
    );
  }

  public postManualUploadFirstPage$(orderId: string, reportId: string, file: IFileResponse): Observable<IFileResponse> {
    const url = `${this.baseUrl}/v1.0/order/${orderId}/report/${reportId}/upload-first-page`;

    return this._http.post<IHttpResponseBody<IFileResponse>>(url, file).pipe(map((response: IHttpResponseBody<IFileResponse>): IFileResponse => response.content as IFileResponse));
  }

  public getHistoricalEmails$(reportId: string): Observable<IHistoricalEmailItem[]> {
    const url = `${this.baseUrl}/v1.0/report/email-send-records`;
    const requestBody = {
      sourceId: reportId,
      sorts: [{ field: 'createTime', type: 'desc' }],
    };

    return this._http.post<IHttpResponseBody<{ pageItems: IHistoricalEmailItem[] }>>(url, requestBody).pipe(
      map(
        (
          response: IHttpResponseBody<{
            pageItems: IHistoricalEmailItem[];
          }>
        ): IHistoricalEmailItem[] => response.content?.pageItems || []
      )
    );
  }

  /**
   * Check if a report is locked based on resultStatusCode
   * @param {number | undefined} resultStatusCode - The result status code to check
   * @returns {boolean} True if report is locked (resultStatusCode >= RESULT_STATUS_CODE.approved)
   * @public
   */
  public isReportLocked(resultStatusCode: number | undefined): boolean {
    return (resultStatusCode ?? 0) >= RESULT_STATUS_CODE.approved;
  }

  public postRetryWordGeneration$(reportId: string): Observable<unknown> {
    const url = `${this.baseUrl}/v1.0/report-generation/report/${reportId}/final-report-word`;

    return this._http.post<IHttpResponseBody<unknown>>(url, {}).pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content as unknown));
  }

  public getFinalReportData$(orderId: string, reportId: string): Observable<IGenerateFinalReport> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/report/${reportId}/final-report-request`;

    return this._http
      .get<IHttpResponseBody<IGenerateFinalReport>>(url)
      .pipe(map((response: IHttpResponseBody<IGenerateFinalReport>): IGenerateFinalReport => response.content as IGenerateFinalReport));
  }

  public switchTestType$(orderId: string, orderTestId: string, type: ETestResultType): Observable<unknown> {
    const url = `${this.baseUrl}/v1.0/report-generation/order/${orderId}/test-result/${orderTestId}/test-result-type/${type}`;

    return this._http.put<IHttpResponseBody<unknown>>(url, {}).pipe(map((response: IHttpResponseBody<unknown>): unknown => response.content as unknown));
  }
}
