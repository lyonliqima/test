import { BatchExportDialogComponent } from '@qima-labs/app/pages/report-generation/shared/components/batch-export-dialog/batch-export-dialog.component';
import { ReportGenerationOrderFilterComponent } from '@qima-labs/app/pages/report-generation/shared/components/report-generation-order-filter/report-generation-order-filter.component';
import { ReportGenerationReportFilterComponent } from '@qima-labs/app/pages/report-generation/shared/components/report-generation-report-filter/report-generation-report-filter.component';
import { IReportGenerationOrderFilter } from '@qima-labs/app/pages/report-generation/shared/models/report-generation-order-filter.interface';
import { IReportGenerationReportFilter } from '@qima-labs/app/pages/report-generation/shared/models/report-generation-report-filter.interface';
import { ITableQueryParams } from '@qima-labs/app/pages/report-generation/shared/models/table-query-params.interface';
import { ReportGenerationService } from '@qima-labs/app/pages/report-generation/shared/services/report-generation.service';
import { IAssignmentColumnStoreType } from '@qima-labs/app/pages/test-assignment/shared/interfaces/assignment-column-store.interface';
import { ICustomTableColumn } from '@qima-labs/app/pages/test-assignment/shared/interfaces/custom-table-column.interface';
import { ITestAssignmentData } from '@qima-labs/app/pages/test-assignment/shared/models/interfaces/test-assignment.interface';
import { TestDetailService } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/services/test-detail.service';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { CustomFieldsComponent } from '@qima-labs/app/shared/components/qima-labs-custom-fields/custom-fields.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { ESortOrder } from '@qima-labs/app/shared/models/enums/sort-order.enum';
import { DataTableModule } from '@qsp-ui-library/components/data-table/data-table.module';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { PageHeaderModule } from '@qsp-ui-library/components/page-header/page-header.module';
import { ITableBodyRow, ITableDataActionResult } from '@qsp-ui-library/components/table/shared/interfaces/table-data.interface';
import { ITableHeader } from '@qsp-ui-library/components/table/shared/interfaces/table-header.interface';
import { ITableSort } from '@qsp-ui-library/components/table/shared/interfaces/table-sort.interface';
import { TABLE_PAGINATION } from '@qsp-ui-library/constants/table-pagination.constants';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { EStorageKeys } from '@qsp-ui-library/models/enums/storage-keys.enum';
import { QimaBadgeService } from '@qsp-ui-library/services/exported-services/qima-badge/qima-badge.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { QimaDividerService } from '@qsp-ui-library/services/exported-services/qima-divider/qima-divider.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Inject, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  QimaBadgeModule,
  QimaDividerModule,
  QimaIconModule,
  QimaOptionalType,
  QimaTabModule,
  QimaTabsModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import dayjs from 'dayjs';
import localForage from 'localforage';
import { cloneDeep } from 'lodash/index';

@UntilDestroy()
@Component({
  selector: 'app-report-generation',
  standalone: true,
  imports: [
    CommonModule,
    QimaDividerModule,
    QimaIconModule,
    QimaDividerModule,
    QimaBadgeModule,
    CustomFieldsComponent,
    DataTableModule,
    TranslateModule,
    PageHeaderModule,
    QimaTooltipDirectiveModule,
    QimaTabModule,
    QimaTabsModule,
    TrackByUuidDirective,
    ReportGenerationReportFilterComponent,
    ReportGenerationOrderFilterComponent,
  ],
  providers: [ReportGenerationService, TestDetailService, DialogService],
  templateUrl: './report-generation.component.html',
  styleUrls: ['./report-generation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReportGenerationComponent implements OnInit {
  @ViewChild(ReportGenerationOrderFilterComponent)
  public reportGenerationOrderFilterComponent!: ReportGenerationOrderFilterComponent;

  @ViewChild(ReportGenerationReportFilterComponent)
  public reportGenerationReportFilterComponent!: ReportGenerationReportFilterComponent;

  public isShowTable: boolean = true;
  public isShowCustomColumnPanel: boolean = false;
  public lastCustomColumns: ICustomTableColumn[] = [];
  public storageColumns: IAssignmentColumnStoreType[] = [];
  public tableHeaders: ITableHeader[] = [];
  public operateIcon: string = LOCAL_IMAGES.operate;
  public eraseIcon: string = LOCAL_IMAGES.erase;
  public isFilterCollapsed: boolean = true;
  public top: QimaOptionalType<number> = 0;
  public listType: 'ORDER' | 'REPORT' = 'REPORT';
  public customFieldsStoreKey: string = '';
  public customColumns: ICustomTableColumn[] = [];
  public activePage: number = 1;
  public pageSizes: number[] = [TABLE_PAGINATION.pageSize20, TABLE_PAGINATION.pageSize50, TABLE_PAGINATION.pageSize100, TABLE_PAGINATION.pageSize200];
  public dataTableUrl: string = '';
  public requestBody: Record<string, unknown> | null = null;
  public httpMethod: 'GET' | 'POST' = 'POST';

  public readonly tabsData: ITabsData[] = [
    {
      label: 'QIMA-LABS.REPORT_GENERATION.LIST_TYPE.REPORT',
      key: 'REPORT',
      isSelected: true,
    },
    {
      label: 'QIMA-LABS.REPORT_GENERATION.LIST_TYPE.ORDER',
      key: 'ORDER',
      isSelected: false,
    },
  ];

  public queryParams: ITableQueryParams = {
    keyword: '',
    pageSize: this.pageSizes[0],
    page: 1,
  };
  /* TODO:
  order Or Report Type
  * */

  // save the result of the sub table request
  public processedActionResult: ITableDataActionResult | null = null;

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaBadge: QimaBadgeService,
    public readonly qimaColor: QimaColorService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaDivider: QimaDividerService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _reportGenerationService: ReportGenerationService,
    private readonly _dialog: DialogService
  ) {
    // TODO: need move into a method
    this.tableHeaders = this.listType === 'ORDER' ? this._reportGenerationService.orderTableHeader : this._reportGenerationService.reportTableHeader;
    this.customFieldsStoreKey = this.listType === 'ORDER' ? EStorageKeys.REPORT_GENERATION_ORDER_CUSTOM_COLUMNS : EStorageKeys.REPORT_GENERATION_REPORT_CUSTOM_COLUMNS;
  }

  public get filterCounts(): number {
    return this._filterComponent?.filtersCount || 0;
  }

  public get defaultColumns(): string[] {
    return this.listType === 'ORDER' ? ['reportNumber'] : ['reportNumber', 'reportName'];
  }

  private get _filterComponent(): ReportGenerationOrderFilterComponent | ReportGenerationReportFilterComponent {
    return this.listType === 'ORDER' ? this.reportGenerationOrderFilterComponent : this.reportGenerationReportFilterComponent;
  }

  // on enter key press, apply the filter
  @HostListener('document:keydown.enter', ['$event'])
  public handleEnterKey(): void {
    this.search();
  }

  public onToggleCustomColumnsClick(isShow?: boolean): void {
    this.isShowCustomColumnPanel = isShow || false;
    this._changeDetectorRef.markForCheck();
  }

  public onApplySetTableHeaders(event: ICustomTableColumn[]): void {
    this.lastCustomColumns = event;
    this.tableHeaders = event
      .filter((column): boolean => column.checked === EQimaCheckboxState.CHECKED)
      .map((item): ITableHeader => {
        return {
          ...item,
        } as ITableHeader;
      });
    this._changeDetectorRef.markForCheck();
  }

  public onCustomFieldsResetAction(): void {
    this.lastCustomColumns = cloneDeep(this.customColumns);
    this._changeDetectorRef.markForCheck();
  }

  public search(): void {
    this.queryParams.page = 1;
    this._handleDateTimeParameters();
    this.queryParams.advanceSearch = cloneDeep(this._filterComponent.queryParams) as IReportGenerationOrderFilter | IReportGenerationReportFilter;
    this.setDataTableUrl();
  }

  public clearFilter(): void {
    this._filterComponent.clearFilter();
    this.search();
  }

  public resetFilter(): void {
    this._filterComponent.resetFilter();
    this.search();
  }

  public saveAsDefault(): void {
    this._filterComponent.setDefault();
  }

  public expandCollapseFilter(): void {
    this.isFilterCollapsed = !this.isFilterCollapsed;
    this._changeDetectorRef.markForCheck();
  }

  public onExportClick(): void {
    const dialogRef = this._dialog.open(BatchExportDialogComponent, {
      data: {
        filterComponent: this._filterComponent,
      },
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result): void => {
        if (result) {
          this._changeDetectorRef.markForCheck();
        }
      });
  }

  public onFilterEnterKeyPress(): void {
    this.isFilterCollapsed = true;
    this.search();
  }

  public ngOnInit(): void {
    this._initData(true);
  }

  public onPageSizeChange(pageSize: number): void {
    this.queryParams.pageSize = pageSize;
    this.setDataTableUrl();
  }

  public onPaginationChange(page: number): void {
    this._setDataTableActivePage(page);
    this.setDataTableUrl();
  }

  public setDataTableUrl(): void {
    this.activePage = this.queryParams.page;
    const queryParams: ITableQueryParams = cloneDeep(this.queryParams);

    // Process queryParams.advanceSearch for office
    if (queryParams.advanceSearch) {
      this._processAdvancedSearchField(queryParams.advanceSearch, 'office', 'OFFICE');
      this._processAdvancedSearchField(queryParams.advanceSearch, 'station', 'STATION');
      this._processAdvancedSearchField(queryParams.advanceSearch, 'orderStatus', 'ORDER_STATUS');
      this._processAdvancedSearchField(queryParams.advanceSearch, 'department', 'DEPARTMENT');
    }

    // Only Report list uses POST, Order list still uses GET
    if (this.listType === 'REPORT') {
      this.httpMethod = 'POST';
      this.dataTableUrl = this._reportGenerationService.getTableBaseUrl(this.listType);
      this.requestBody = this._reportGenerationService.buildRequestBody(queryParams);
    } else {
      this.httpMethod = 'GET';
      const url = `/lab-service-cloud/v1.0/${this.listType.toLocaleLowerCase()}/list`;

      this.dataTableUrl = this._reportGenerationService.setTableUrl(queryParams, url);
      this.requestBody = null;
    }
  }

  public onTableRowClick(data: ITableBodyRow): void {
    const originData = data.originData as unknown as ITestAssignmentData;
    const { id, orderId } = originData;
    let url = '';

    if (this.listType === 'ORDER') {
      url = `${this._window.location.origin}/${ERouters.REPORT_GENERATION}/${ERouters.ORDER_DETAIL}/${id}`;
    } else {
      url = `${this._window.location.origin}/${ERouters.REPORT_GENERATION}/${ERouters.ORDER_DETAIL}/${orderId}/${ERouters.FIRST_PAGE}?id=${id}`;
    }

    this._window.open(url, '_blank');
  }

  public onSortClick(sortEvent: ITableSort): void {
    this.queryParams.page = 1;
    this.queryParams.sorts = {
      field: sortEvent.sortKey,
      type: sortEvent.isSortAsc ? ESortOrder.ASC : ESortOrder.DESC,
    };
    this.setDataTableUrl();
  }

  public onTabClick(tab: ITabsData): void {
    this.dataTableUrl = '';
    this.requestBody = null;
    this.isShowTable = false;

    setTimeout((): void => {
      this.isShowTable = true;
      this._changeDetectorRef.detectChanges();
    });
    this.tabsData.forEach((item: ITabsData): void => {
      item.isSelected = item.key === tab.key;
    });
    this.onToggleCustomColumnsClick(false); // hide custom column panel first
    this.listType = tab.key as 'ORDER' | 'REPORT';
    this.tableHeaders = this.listType === 'ORDER' ? this._reportGenerationService.orderTableHeader : this._reportGenerationService.reportTableHeader;
    this.customFieldsStoreKey = this.listType === 'ORDER' ? EStorageKeys.REPORT_GENERATION_ORDER_CUSTOM_COLUMNS : EStorageKeys.REPORT_GENERATION_REPORT_CUSTOM_COLUMNS;

    // Reset query params to ensure we start fresh with the new tab's filters
    this.queryParams = {
      keyword: '',
      pageSize: this.pageSizes[0],
      page: 1,
    };

    // When switching tabs, the loading of search conditions for report and order triggers a keypress event and performs a search.
    // Therefore, no search should be triggered during tab switching.
    this._initData(true);

    // Need to run change detection since we've updated several properties
    this._changeDetectorRef.markForCheck();
  }

  private _handleDateTimeParameters(): void {
    const target = ['clientResultDueTo', 'clientResultDueFrom', 'labResultDueFrom', 'labResultDueTo', 'reportDueFrom', 'reportDueTo', 'reportIssueDateFrom', 'reportIssueDateTo'];

    for (const key of Object.keys(this._filterComponent.queryParams)) {
      if (target.includes(key)) {
        this._filterComponent.queryParams[key] = this._filterComponent.queryParams[key] ? dayjs(this._filterComponent.queryParams[key] as string).format('DD-MMM-YYYY') : '';
      }
    }
  }

  private _mergeCustomColumnsFromStore(customColumns: ICustomTableColumn[]): void {
    void localForage.getItem(this.customFieldsStoreKey).then((data): void => {
      if (data) {
        this.storageColumns = data as IAssignmentColumnStoreType[];
        this.lastCustomColumns = this.storageColumns.map((item): ICustomTableColumn => {
          return {
            ...customColumns.find((column): boolean => column.label === item.label),
            ...item,
          } as ICustomTableColumn;
        });
        this.tableHeaders = this.lastCustomColumns.filter((column): boolean => column.checked === EQimaCheckboxState.CHECKED);

        // Update filter component with the loaded configuration if needed
        if (this._filterComponent) {
          this._filterComponent.resetFilter();
        }

        this._changeDetectorRef.markForCheck();
      }
    });
  }

  private _initData(isSkipSearch: boolean = false): void {
    !isSkipSearch && this.setDataTableUrl();

    this.customColumns = this.tableHeaders.map((item): ICustomTableColumn => {
      return {
        ...item,
        isDefault: this.defaultColumns.includes(item.key ?? ''),
        checked: EQimaCheckboxState.CHECKED,
        isVisible: true,
      };
    });
    this.lastCustomColumns = cloneDeep(this.customColumns);

    this._mergeCustomColumnsFromStore(cloneDeep(this.customColumns));
  }

  private _setDataTableActivePage(page: number = 1): void {
    this.activePage = page;
    this.queryParams.page = page;
  }

  // Helper method to process loadCode
  private _processAdvancedSearchField(advanceSearch: Record<string, unknown>, fieldName: string, mappingKey: string): void {
    if (advanceSearch[fieldName] && typeof advanceSearch[fieldName] === 'string') {
      const values = (advanceSearch[fieldName] as string).split(',');
      const filterComponent = this._filterComponent;

      if (filterComponent?.optionTreeNodeMap?.[mappingKey]?.length) {
        const labels: string = values
          .map((code: string): string => {
            const node = filterComponent.optionTreeNodeMap[mappingKey].find((item): boolean => item.value === code || item.id === code);

            return (node?.key || node?.name) as string;
          })
          .join(',');

        advanceSearch[fieldName] = labels;
      }
    }
  }
}
