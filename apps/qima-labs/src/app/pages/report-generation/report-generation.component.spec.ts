import { ReportGenerationComponent } from './report-generation.component';
import { ReportGenerationService } from '@qima-labs/app/pages/report-generation/shared/services/report-generation.service';
import { ICustomTableColumn } from '@qima-labs/app/pages/test-assignment/shared/interfaces/custom-table-column.interface';
import { TestDetailService } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/services/test-detail.service';
import { ESortOrder } from '@qima-labs/app/shared/models/enums/sort-order.enum';
import { ETableDataType } from '@qsp-ui-library/components/table/shared/enums/table-data-type.enum';
import { ITableSort } from '@qsp-ui-library/components/table/shared/interfaces/table-sort.interface';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaCheckboxState, QimaDateModule, QimaKeyboardService, QimaSnackbarService } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';
import { of } from 'rxjs';

describe('reportGenerationComponent', () => {
  let spectator: Spectator<ReportGenerationComponent>;

  const mockWindow: Partial<IMyWindow> = {
    location: {
      origin: 'http://localhost:4200',
    } as Location,
    open: jest.fn(),
  };

  const mockReportGenerationService = {
    orderTableHeader: [
      { key: 'reportNumber', label: 'Report Number', width: '150px', type: ETableDataType.STRING },
      { key: 'orderNumber', label: 'Order Number', width: '150px', type: ETableDataType.STRING },
    ],
    reportTableHeader: [
      { key: 'reportNumber', label: 'Report Number', width: '150px', type: ETableDataType.STRING },
      { key: 'reportName', label: 'Report Name', width: '150px', type: ETableDataType.STRING },
    ],
    setTableUrl: jest.fn().mockReturnValue('/mock-url'),
  };

  const mockTestDetailService = {
    getData: jest.fn().mockReturnValue(of({})),
  };

  const mockFilterComponent = {
    queryParams: {
      keyword: '',
      clientResultDueTo: '',
      clientResultDueFrom: '',
      labResultDueFrom: '',
      labResultDueTo: '',
      reportDueFrom: '',
      reportDueTo: '',
      reportIssueDateFrom: '',
      reportIssueDateTo: '',
    },
    filtersCount: 0,
    clearFilter: jest.fn(),
    resetFilter: jest.fn(),
    setDefault: jest.fn(),
  };

  const createComponent = createComponentFactory({
    component: ReportGenerationComponent,
    imports: [CommonModule, ...TRANSLATE_IMPORTS, CookieModule.forRoot(), QimaDateModule, TranslateModule],
    providers: [
      ...STORAGE_PROVIDERS,
      QimaSnackbarService,
      QimaKeyboardService,
      { provide: WINDOW, useValue: mockWindow },
      { provide: ReportGenerationService, useValue: mockReportGenerationService },
      { provide: TestDetailService, useValue: mockTestDetailService },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    // Mock the ViewChild components
    spectator.component.reportGenerationOrderFilterComponent = mockFilterComponent as any;
    spectator.component.reportGenerationReportFilterComponent = mockFilterComponent as any;
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.isShowCustomColumnPanel).toBe(false);
    expect(spectator.component.listType).toBe('REPORT');
    expect(spectator.component.isFilterCollapsed).toBe(true);
    expect(spectator.component.activePage).toBe(1);
    expect(spectator.component.lastCustomColumns).toHaveLength(0);
    expect(spectator.component.storageColumns).toHaveLength(0);
  });

  it('should handle onToggleCustomColumnsClick correctly', () => {
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');
    spectator.component.onToggleCustomColumnsClick(true);
    expect(spectator.component.isShowCustomColumnPanel).toBe(true);
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should handle search method correctly', () => {
    const handleDateTimeParametersSpy = jest.spyOn(spectator.component as any, '_handleDateTimeParameters');
    const setDataTableUrlSpy = jest.spyOn(spectator.component, 'setDataTableUrl');
    spectator.component.search();
    expect(spectator.component.queryParams.page).toBe(1);
    expect(handleDateTimeParametersSpy).toHaveBeenCalled();
    expect(setDataTableUrlSpy).toHaveBeenCalled();
  });

  it('should handle onApplySetTableHeaders correctly', () => {
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');
    const mockColumns: ICustomTableColumn[] = [
      {
        key: 'reportNumber',
        label: 'Report Number',
        width: '150px',
        type: ETableDataType.STRING,
        checked: EQimaCheckboxState.CHECKED,
        isDefault: true,
        isVisible: true,
      },
      {
        key: 'reportName',
        label: 'Report Name',
        width: '150px',
        type: ETableDataType.STRING,
        checked: EQimaCheckboxState.UNCHECKED,
        isDefault: false,
        isVisible: true,
      },
    ];

    spectator.component.onApplySetTableHeaders(mockColumns);

    expect(spectator.component.lastCustomColumns).toStrictEqual(mockColumns);
    expect(spectator.component.tableHeaders).toHaveLength(1);
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should handle onCustomFieldsResetAction correctly', () => {
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');
    const mockColumns: ICustomTableColumn[] = [
      {
        key: 'reportNumber',
        label: 'Report Number',
        width: '150px',
        type: ETableDataType.STRING,
        checked: EQimaCheckboxState.CHECKED,
        isDefault: true,
        isVisible: true,
      },
    ];
    spectator.component.customColumns = mockColumns;

    spectator.component.onCustomFieldsResetAction();

    expect(spectator.component.lastCustomColumns).toStrictEqual(mockColumns);
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should handle expandCollapseFilter correctly', () => {
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');
    const initialState = spectator.component.isFilterCollapsed;

    spectator.component.expandCollapseFilter();

    expect(spectator.component.isFilterCollapsed).toBe(!initialState);
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should handle onPageSizeChange correctly', () => {
    const setDataTableUrlSpy = jest.spyOn(spectator.component, 'setDataTableUrl');
    const newPageSize = 50;

    spectator.component.onPageSizeChange(newPageSize);

    expect(spectator.component.queryParams.pageSize).toBe(newPageSize);
    expect(setDataTableUrlSpy).toHaveBeenCalled();
  });

  it('should handle onPaginationChange correctly', () => {
    const setDataTableActivePageSpy = jest.spyOn(spectator.component as any, '_setDataTableActivePage');
    const setDataTableUrlSpy = jest.spyOn(spectator.component, 'setDataTableUrl');
    const newPage = 3;

    spectator.component.onPaginationChange(newPage);

    expect(setDataTableActivePageSpy).toHaveBeenCalledWith(newPage);
    expect(setDataTableUrlSpy).toHaveBeenCalled();
  });

  it('should handle onSortClick correctly', () => {
    const setDataTableUrlSpy = jest.spyOn(spectator.component, 'setDataTableUrl');
    const sortEvent: ITableSort = {
      sortKey: 'reportNumber',
      isSortAsc: true,
      position: 0,
    };

    spectator.component.onSortClick(sortEvent);

    expect(spectator.component.queryParams.page).toBe(1);
    expect(spectator.component.queryParams.sorts).toStrictEqual({
      field: 'reportNumber',
      type: ESortOrder.ASC,
    });
    expect(setDataTableUrlSpy).toHaveBeenCalled();
  });

  it('should return correct defaultColumns for REPORT type', () => {
    spectator.component.listType = 'REPORT';
    const { defaultColumns } = spectator.component;
    expect(defaultColumns).toStrictEqual(['reportNumber', 'reportName']);
  });

  it('should return correct defaultColumns for ORDER type', () => {
    spectator.component.listType = 'ORDER';
    const { defaultColumns } = spectator.component;
    expect(defaultColumns).toStrictEqual(['reportNumber']);
  });

  it('should handle onTabClick correctly', () => {
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');
    const onToggleCustomColumnsSpy = jest.spyOn(spectator.component, 'onToggleCustomColumnsClick');
    const initDataSpy = jest.spyOn(spectator.component as any, '_initData');
    const mockTab = {
      label: 'QIMA-LABS.REPORT_GENERATION.LIST_TYPE.ORDER',
      key: 'ORDER',
      isSelected: false,
    };

    spectator.component.onTabClick(mockTab);

    expect(spectator.component.listType).toBe('ORDER');
    expect(spectator.component.queryParams.page).toBe(1);
    expect(onToggleCustomColumnsSpy).toHaveBeenCalledWith(false);
    expect(initDataSpy).toHaveBeenCalled();
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should handle handleEnterKey correctly', () => {
    const searchSpy = jest.spyOn(spectator.component, 'search');

    spectator.component.handleEnterKey();

    expect(searchSpy).toHaveBeenCalled();
  });

  it('should handle ngOnInit correctly', () => {
    const initDataSpy = jest.spyOn(spectator.component as any, '_initData');

    spectator.component.ngOnInit();

    expect(initDataSpy).toHaveBeenCalled();
  });

  it('should handle clearFilter correctly', () => {
    const searchSpy = jest.spyOn(spectator.component, 'search');

    spectator.component.clearFilter();

    expect(mockFilterComponent.clearFilter).toHaveBeenCalled();
    expect(searchSpy).toHaveBeenCalled();
  });

  it('should handle resetFilter correctly', () => {
    const searchSpy = jest.spyOn(spectator.component, 'search');

    spectator.component.resetFilter();

    expect(mockFilterComponent.resetFilter).toHaveBeenCalled();
    expect(searchSpy).toHaveBeenCalled();
  });

  it('should handle saveAsDefault correctly', () => {
    spectator.component.saveAsDefault();

    expect(mockFilterComponent.setDefault).toHaveBeenCalled();
  });

  it('should handle onFilterEnterKeyPress correctly', () => {
    const searchSpy = jest.spyOn(spectator.component, 'search');

    spectator.component.onFilterEnterKeyPress();

    expect(spectator.component.isFilterCollapsed).toBe(true);
    expect(searchSpy).toHaveBeenCalled();
  });

  it('should return correct filterCounts', () => {
    mockFilterComponent.filtersCount = 5;

    const { filterCounts } = spectator.component;

    expect(filterCounts).toBe(5);
  });

  it('should handle private _setDataTableActivePage correctly', () => {
    const page = 5;

    (spectator.component as any)._setDataTableActivePage(page);

    expect(spectator.component.activePage).toBe(page);
    expect(spectator.component.queryParams.page).toBe(page);
  });

  it('should handle private _setDataTableActivePage with default value', () => {
    (spectator.component as any)._setDataTableActivePage();

    expect(spectator.component.activePage).toBe(1);
    expect(spectator.component.queryParams.page).toBe(1);
  });

  it('should handle private _initData correctly', () => {
    const setDataTableUrlSpy = jest.spyOn(spectator.component, 'setDataTableUrl');
    const mergeCustomColumnsFromStoreSpy = jest.spyOn(spectator.component as any, '_mergeCustomColumnsFromStore');

    (spectator.component as any)._initData();

    expect(setDataTableUrlSpy).toHaveBeenCalled();
    expect(spectator.component.customColumns).toHaveLength(spectator.component.tableHeaders.length);
    expect(mergeCustomColumnsFromStoreSpy).toHaveBeenCalled();
  });

  it('should handle private _handleDateTimeParameters correctly', () => {
    mockFilterComponent.queryParams.clientResultDueTo = '2023-12-25';
    mockFilterComponent.queryParams.reportDueFrom = '2023-01-01';

    (spectator.component as any)._handleDateTimeParameters();

    expect(mockFilterComponent.queryParams.clientResultDueTo).toBe('25-Dec-2023');
    expect(mockFilterComponent.queryParams.reportDueFrom).toBe('01-Jan-2023');
  });
});
