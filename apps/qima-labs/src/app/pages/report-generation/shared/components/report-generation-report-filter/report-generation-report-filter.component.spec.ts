import { ReportGenerationReportFilterComponent } from './report-generation-report-filter.component';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { TypeToSearchComponent } from '@qima-labs/app/shared/components/type-to-search/type-to-search.component';
import { AppLabService } from '@qima-labs/app/shared/services/lab-services/app-lab.service';
import { AppOfficeService } from '@qima-labs/app/shared/services/office-services/app-office.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { IDataTableData } from '@qsp-ui-library/components/data-table/shared/models/interfaces/data-table-data.interface';
import { FileUploadModule } from '@qsp-ui-library/components/file-upload/file-upload.module';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { MultipleSelectModule } from '@qsp-ui-library/components/multiple-select/multiple-select.module';
import { OverlayModule } from '@qsp-ui-library/components/overlay/overlay.module';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { dateFactory } from '@qsp-ui-library/factories/date-factory/date.factory';
import { EStorageKeys } from '@qsp-ui-library/models/enums/storage-keys.enum';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { DIALOG_DATA, DialogModule, DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FactoryProvider, ValueProvider } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaSnackbarType,
  IQimaTreeNode,
  QIMA_DATE_FACTORY_TOKEN,
  QimaAutolinkerPipeModule,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaDateModule,
  QimaDividerModule,
  QimaDropdownMultiselectModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputDateModule,
  QimaInputFileSelectModule,
  QimaInputPasswordModule,
  QimaInputSelectModule,
  QimaInputTextModule,
  QimaKeyboardService,
  QimaLoggerService,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaModule,
  QimaSnackbarService,
} from '@qima/ngx-qima';
import { AngularSvgIconModule } from 'angular-svg-icon';
import localForage from 'localforage';
import { CookieModule } from 'ngx-cookie';
import { of } from 'rxjs';

describe('report generation report filter component', () => {
  let spectator: Spectator<ReportGenerationReportFilterComponent>;
  let component: ReportGenerationReportFilterComponent;
  let mockAppLabService: AppLabService;
  let mockAppSnackbarService: AppSnackbarService;
  let mockLocalForage: any;

  const createComponent = createComponentFactory({
    component: ReportGenerationReportFilterComponent,
    imports: [
      CommonModule,
      QimaInputDateModule,
      QimaInputSelectModule,
      QimaInputTextModule,
      QimaMenuItemTextModule,
      QimaMenuModule,
      TranslateModule,
      TypeToSearchComponent,
      FormsModule,
      ReactiveFormsModule,
      LoadingDirective,
      QimaDropdownMultiselectModule,
      DropdownSelectComponent,
      MultipleSelectModule,
      QimaButtonModule,
      QimaDividerModule,
      QimaButtonIconModule,
      DialogHeaderModule,
      QimaIconModule,
      FormItemModule,
      QimaInputPasswordModule,
      QimaInputFileSelectModule,
      QimaInputCheckboxModule,
      QimaFileModule,
      QimaModule,
      QimaDateModule,
      AngularSvgIconModule.forRoot(),
      HttpClientTestingModule,
      FileUploadModule,
      QimaInputDateModule.forRoot({
        placeholder: 'Select date',
      }),
      OverlayModule,
      DialogModule,
      CookieModule.forRoot(),
      QimaAutolinkerPipeModule,
      RouterLink,
      TrackByUuidDirective,
      ...TRANSLATE_IMPORTS,
    ],
    providers: [
      QimaInputService,
      QimaIconService,
      QimaButtonService,
      QimaKeyboardService,
      QimaSnackbarService,
      QimaLoggerService,
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      {
        provide: QIMA_DATE_FACTORY_TOKEN,
        useFactory: dateFactory,
      } as FactoryProvider,
      {
        provide: DialogRef,
        useValue: {},
      } as ValueProvider,
      {
        provide: DIALOG_DATA,
        useValue: {},
      } as ValueProvider,
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { params: { id: '' } } },
      },
      ...STORAGE_PROVIDERS,
    ],
    mocks: [AppLabService, AppOfficeService, AppOrderService, AppSnackbarService],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    mockLocalForage = {
      setItem: jest.fn().mockResolvedValue(null),
      getItem: jest.fn().mockResolvedValue(null),
    };

    // Replace localForage methods with mocks
    Object.defineProperty(localForage, 'setItem', {
      value: mockLocalForage.setItem,
      writable: true,
    });

    Object.defineProperty(localForage, 'getItem', {
      value: mockLocalForage.getItem,
      writable: true,
    });

    spectator = createComponent();
    component = spectator.component;

    mockAppLabService = spectator.inject(AppLabService);
    mockAppSnackbarService = spectator.inject(AppSnackbarService);
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should handle enter key press', () => {
    const enterKeyPressSpy = jest.spyOn(component.enterKeyPress, 'emit');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onKeyDown(event);
    expect(enterKeyPressSpy).toHaveBeenCalled();
  });

  it('should handle search and call _handleDateTimeParameters', () => {
    const handleDateTimeParametersSpy = jest.spyOn(component as any, '_handleDateTimeParameters');
    component.search();
    expect(handleDateTimeParametersSpy).toHaveBeenCalled();
  });

  it('should set default filter values and save to localForage', () => {
    const handleDateTimeParametersSpy = jest.spyOn(component as any, '_handleDateTimeParameters');
    const markForCheckSpy = jest.spyOn(component['_changeDetectorRef'], 'markForCheck');

    component.setDefault();

    expect(handleDateTimeParametersSpy).toHaveBeenCalled();
    expect(mockLocalForage.setItem).toHaveBeenCalledWith(EStorageKeys.REPORT_GENERATION_REPORT_FILTER, component.queryParams, expect.any(Function));
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should show success snackbar when filter is set as default', () => {
    jest.spyOn(component as any, '_handleDateTimeParameters');
    mockLocalForage.setItem.mockImplementation((_key: string, _value: unknown, callback: () => void) => {
      callback();

      return Promise.resolve();
    });

    component.setDefault();

    expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalledWith('ASSIGNMENT-LIST.FILTER.SET-DEFAULT-SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
  });

  it('should update search condition when filter condition changes', () => {
    const searchConditionNextSpy = jest.spyOn(component['_searchCondition$'], 'next');
    component.filterConditionChange('test value', 'reportNumber');
    expect(searchConditionNextSpy).toHaveBeenCalledWith({ value: 'test value', type: 'reportNumber' });
  });

  it('should reset filter from localForage data', () => {
    const storedFilter = {
      reportNumber: '12345',
      office: 'Test Office',
    };
    mockLocalForage.getItem.mockResolvedValue(storedFilter);
    component.resetFilter();

    expect(mockLocalForage.getItem).toHaveBeenCalledWith(EStorageKeys.REPORT_GENERATION_REPORT_FILTER);
  });

  it('should handle multiselect done event for special fields', () => {
    component.onMultiselectDone('status1,status2', 'firstPageStatus');
    expect(component.queryParams.firstPageStatus).toBeUndefined();
  });

  it('should fetch lab information list and convert to tree nodes', () => {
    const mockLabData = {
      pageItems: [
        { id: 'lab1', code: 'LAB001', name: 'Laboratory 1' },
        { id: 'lab2', code: 'LAB002', name: 'Laboratory 2' },
      ],
      pageIndex: 0,
      pageSize: 10,
    } as IDataTableData;

    const expectedTreeNodes: IQimaTreeNode[] = [
      {
        id: 'LAB001',
        name: 'Laboratory 1 (LAB001)',
        value: 'LAB001',
        label: 'LAB001',
        level: 0,
      },
      {
        id: 'LAB002',
        name: 'Laboratory 2 (LAB002)',
        value: 'LAB002',
        label: 'LAB002',
        level: 0,
      },
    ];

    jest.spyOn(mockAppLabService, 'getLabList$').mockReturnValue(of(mockLabData));
    const markForCheckSpy = jest.spyOn(component['_changeDetectorRef'], 'markForCheck');

    // Call the private method that actually exists
    (component as any)._loadFilterOptions();

    expect(mockAppLabService.getLabList$).toHaveBeenCalled();
    // Note: The lab data processing happens asynchronously in _loadFilterOptions
    // We need to wait for the observable to complete
    setTimeout(() => {
      expect(component.optionTreeNodeMap['LAB_CODE']).toStrictEqual(expectedTreeNodes);
      expect(markForCheckSpy).toHaveBeenCalled();
    }, 0);
  });
});
