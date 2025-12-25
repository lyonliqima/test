import { DepartmentStatusLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/department-status-label/department-status-label.component';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { getReportDeliveryMethodDisplayLabel } from '@qima-labs/app/pages/report-generation/shared/enum/report-delivery-method.enum';
import { IReportGenerationOrderFilter } from '@qima-labs/app/pages/report-generation/shared/models/report-generation-order-filter.interface';
import { IReportGenerationReportFilter } from '@qima-labs/app/pages/report-generation/shared/models/report-generation-report-filter.interface';
import { ITableQueryParams } from '@qima-labs/app/pages/report-generation/shared/models/table-query-params.interface';
import { TableCellContentLinkComponent } from '@qima-labs/app/pages/test-assignment/pages/test-assignment/shared/components/table-cell-content-link/table-cell-content-link.component';
import { DepartmentArrayLabelComponent } from '@qima-labs/app/shared/components/department-array-label/department-array-label.component';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { ETableDataType } from '@qsp-ui-library/components/table/shared/enums/table-data-type.enum';
import { ETableHeaderLayoutMode } from '@qsp-ui-library/components/table/shared/enums/table-header-layout-mode.enum';
import { ITableBodyCell } from '@qsp-ui-library/components/table/shared/interfaces/table-data.interface';
import { ITableHeader } from '@qsp-ui-library/components/table/shared/interfaces/table-header.interface';
import { Injectable } from '@angular/core';
import { EQimaTableHeadCellSort } from '@qima/ngx-qima';
import dayjs from 'dayjs';

interface IDepartmentStatus {
  department: string;
  status: string;
}

// Create a type that matches the table component's expectations
type PageItemType = unknown;

@Injectable()
export class ReportGenerationService {
  public baseUrl = `${SERVER_URL}/lab-service-cloud`;
  public reportTableHeader: ITableHeader[] = [
    {
      label: 'TABLE.REPORT_NUMBER',
      key: 'reportNumber',
      type: ETableDataType.LINK,
      width: '145',
      mode: ETableHeaderLayoutMode.STICKY_LEFT,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        cellData.customizedCellConfiguration = {
          component: TableCellContentLinkComponent,
          data: {
            url: pageItem?.aimsOrderUrl,
            reportNumber: pageItem?.reportNumber,
          },
        };
      },
    },
    {
      label: 'TABLE.REPORT_NAME',
      key: 'reportName',
      type: ETableDataType.STRING,
      width: '280',
      mode: ETableHeaderLayoutMode.STICKY_LEFT,
      isTextWrap: true,
    },
    {
      label: 'TABLE.FIRST_PAGE_STATUS',
      key: 'firstPageStatus',
      type: ETableDataType.CUSTOMIZED,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        cellData.customizedCellConfiguration = {
          component: EnumDotLabelComponent,
          data: pageItem?.firstPageStatusText || '',
          isWrap: false,
        };
      },
    },
    {
      label: 'TABLE.DEPARTMENT_STATUS',
      key: 'departmentStatus',
      type: ETableDataType.CUSTOMIZED,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        cellData.customizedCellConfiguration = {
          component: DepartmentStatusLabelComponent,
          data: pageItem?.departmentStatus || [],
        };
      },
    },
    {
      label: 'TABLE.PDF_REPORT_STATUS',
      key: 'pdfStatus',
      type: ETableDataType.CUSTOMIZED,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        cellData.customizedCellConfiguration = {
          component: EnumDotLabelComponent,
          data: pageItem?.pdfStatusText || '',
          isWrap: false,
        };
      },
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.REPORT_DUE',
      key: 'reportDueDate',
      minWidth: '100',
      type: ETableDataType.STRING,
      cellTransform: this._formatDateCell('reportDueDate'),
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.LAB_RESULT_DUE',
      key: 'labResultDueDate',
      minWidth: '100',
      type: ETableDataType.STRING,
      cellTransform: this._formatDateCell('labResultDueDate'),
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.CLIENT_RESULT_DUE_DATE',
      key: 'clientResultDueDate',
      type: ETableDataType.STRING,
      minWidth: '100',
      cellTransform: this._formatDateCell('clientResultDueDate'),
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.REPORT_ISSUE_DATE',
      key: 'reportIssueDate',
      type: ETableDataType.DATE,
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.OFFICE',
      type: ETableDataType.STRING,
      key: 'office',
      minWidth: '156',
      isTextWrap: true,
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.LAB_CODE',
      key: 'labCodes',
      type: ETableDataType.STRING,
    },

    {
      label: 'TABLE.REPORT_DESCRIPTION',
      key: 'reportDescription',
      type: ETableDataType.STRING,
      minWidth: '210',
      isTextWrap: true,
    },
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.REPORT_TYPE',
      key: 'reportType',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.ACCREDITATION',
      key: 'accreditationType',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.REPORT_TEMPLATE_NAME',
      key: 'reportTemplateName',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.CS',
      key: 'cs',
      type: ETableDataType.STRING,
      minWidth: '100',
      isTextWrap: true,
    },
    {
      label: 'TABLE.PM',
      key: 'pm',
      type: ETableDataType.STRING,
      minWidth: '100',
      isTextWrap: true,
    },
    {
      label: 'TABLE.SUBMITTING_FOR',
      key: 'submittingFor',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.SUBMITTER',
      key: 'submitter',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.REPORT_GENERATION_METHOD',
      key: 'reportGenerationMethod',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        const backendValue = pageItem?.reportGenerationMethod as string;

        cellData.label = getReportDeliveryMethodDisplayLabel(backendValue);
      },
    },
  ];

  public orderTableHeader: ITableHeader[] = [
    {
      sortType: EQimaTableHeadCellSort.ALPHABETICALLY,
      label: 'TABLE.REPORT_NUMBER',
      key: 'reportNumber',
      width: '145',
      type: ETableDataType.LINK,
      mode: ETableHeaderLayoutMode.STICKY_LEFT,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        cellData.customizedCellConfiguration = {
          component: TableCellContentLinkComponent,
          data: {
            url: pageItem?.aimsOrderUrl,
            reportNumber: pageItem?.reportNumber,
          },
        };
      },
    },
    {
      label: 'TABLE.OFFICE',
      type: ETableDataType.STRING,
      key: 'office',
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.DEPARTMENT',
      key: 'department',
      type: ETableDataType.CUSTOMIZED,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        cellData.customizedCellConfiguration = {
          component: DepartmentArrayLabelComponent,
          data: pageItem?.departments || [],
        };
      },
    },

    {
      label: 'TABLE.LAB_CODE',
      key: 'labCodes',
      type: ETableDataType.STRING,
    },
    {
      label: 'TABLE.SUBMITTING_FOR',
      key: 'submittingFor',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.SUBMITTER',
      key: 'submitter',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.MAIN_DESCRIPTION',
      key: 'mainDescription',
      type: ETableDataType.STRING,
      minWidth: '410',
      isTextWrap: true,
    },
    {
      label: 'TABLE.PRODUCT_REFERENCE_NO',
      type: ETableDataType.STRING,
      key: 'productReference',
    },
    {
      label: 'TABLE.STATION',
      type: ETableDataType.STRING,
      key: 'station',
      minWidth: '156',
      isTextWrap: true,
    },
    {
      label: 'TABLE.ORDER_STATUS',
      key: 'orderStatus',
      type: ETableDataType.STRING,
    },
    {
      label: 'TABLE.CS',
      key: 'cs',
      type: ETableDataType.STRING,
      minWidth: '100',
      isTextWrap: true,
    },
    {
      label: 'TABLE.PM',
      key: 'pm',
      type: ETableDataType.STRING,
      minWidth: '100',
      isTextWrap: true,
    },
    {
      label: 'TABLE.REPORT_GENERATION_METHOD',
      key: 'reportGenerationMethod',
      type: ETableDataType.STRING,
      minWidth: '156',
      isTextWrap: true,
      cellTransform(cellData: ITableBodyCell, pageItem): void {
        const backendValue = pageItem?.reportGenerationMethod as string;

        cellData.label = getReportDeliveryMethodDisplayLabel(backendValue);
      },
    },
  ];

  private readonly _filterCollectionFields = [
    'office',
    'station',
    'orderStatus',
    'department',
    'labCode',
    'departmentStatus',
    'pdfStatus',
    'firstPageStatus',
    'reportGenerationMethod',
  ];

  public handleDepartmentStatus(valueArray: string[]): IDepartmentStatus[] {
    return valueArray
      .filter((val): boolean => Boolean(val && val.trim() !== ''))
      .map((val): IDepartmentStatus | null => {
        const [department, status] = val.trim().split('-');

        // Skip entries with missing status
        if (!status || status.trim() === '') {
          return null;
        }

        return { department, status };
      })
      .filter((item): item is IDepartmentStatus => item !== null);
  }

  /* concat the parameters to the url
   * 1 fetch the advanceSearch parameters and loop the key and value except the key ends with Ids
   * 2 handle the collection fields and append the values with '~List' name to the url
   * */
  public setTableUrl(queryParams: ITableQueryParams, url: string): string {
    const searchParams = new URLSearchParams();
    let sorts = '';

    for (const [key, value] of Object.entries(queryParams)) {
      if (value) {
        if (key === 'sorts') {
          sorts = encodeURIComponent(JSON.stringify(value));
        } else if (key === 'advanceSearch') {
          for (const [key, values] of Object.entries(value as IReportGenerationOrderFilter | IReportGenerationReportFilter)) {
            if (!key.endsWith('Ids') && values) {
              if (this._filterCollectionFields.includes(key)) {
                let valueArray = (values as string).toString().trim().split(',');

                // For labCode, extract code from composite id (format: "code||uuid")
                if (key === 'labCode') {
                  valueArray = valueArray.map((val): string => val.split('||')[0]);
                }

                // Passing objects in URLs
                if (key === 'departmentStatus') {
                  const departmentStatusArray = this.handleDepartmentStatus(valueArray);

                  searchParams.append(`${key}List`, departmentStatusArray.map((item): string => JSON.stringify(item)).join(','));
                } else {
                  valueArray.forEach((val): void => {
                    if (val) {
                      searchParams.append(`${key}List`, val.trim());
                    }
                  });
                }
              } else {
                searchParams.set(key, (values as string).toString().trim());
              }
            }
          }
        } else {
          searchParams.set(key, (value as string).toString().trim());
        }
      }
    }

    let dataTableUrl = `${SERVER_URL}${url}?${searchParams.toString()}`;

    if (sorts) {
      dataTableUrl += `&sorts=${sorts}`;
    }

    return dataTableUrl;
  }

  /**
   * Build request body for POST request
   * @param {ITableQueryParams} queryParams - query parameters including pagination and filters
   * @returns {Record<string, unknown>} request body object for POST request
   */
  public buildRequestBody(queryParams: ITableQueryParams): Record<string, unknown> {
    const requestBody: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(queryParams)) {
      if (value) {
        if (key === 'sorts') {
          // Backend expects sorts as an array
          requestBody[key] = [value];
        } else if (key === 'advanceSearch') {
          for (const [filterKey, filterValues] of Object.entries(value as IReportGenerationOrderFilter | IReportGenerationReportFilter)) {
            if (!filterKey.endsWith('Ids') && filterValues) {
              if (this._filterCollectionFields.includes(filterKey)) {
                let valueArray = (filterValues as string).toString().trim().split(',');

                // For labCode, extract code from composite id (format: "code||uuid")
                if (filterKey === 'labCode') {
                  valueArray = valueArray.map((val): string => val.split('||')[0]);
                }

                // Handle departmentStatus as array of objects
                if (filterKey === 'departmentStatus') {
                  requestBody[`${filterKey}List`] = this.handleDepartmentStatus(valueArray);
                } else {
                  requestBody[`${filterKey}List`] = valueArray.filter((val): boolean => Boolean(val)).map((val): string => val.trim());
                }
              } else {
                requestBody[filterKey] = (filterValues as string).toString().trim();
              }
            }
          }
        } else {
          requestBody[key] = typeof value === 'string' ? value.trim() : value;
        }
      }
    }

    return requestBody;
  }

  /**
   * Get the base URL for POST request (without query params)
   * @param {string} listType - 'report' or 'order'
   * @returns {string} base URL string
   */
  public getTableBaseUrl(listType: string): string {
    return `${SERVER_URL}/lab-service-cloud/v1.0/${listType.toLowerCase()}/list`;
  }

  private _formatDateCell(dateField: string): (cellData: ITableBodyCell, pageItem: Record<string, PageItemType> | undefined) => void {
    return (cellData: ITableBodyCell, pageItem: Record<string, PageItemType> | undefined): void => {
      const dateValue = pageItem?.[dateField];

      if (dateValue) {
        cellData.label = dayjs(dateValue as string).format('DD-MMM-YYYY');
      }
    };
  }
}
