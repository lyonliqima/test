import { ReportGenerationOrderFilterComponent } from './report-generation-order-filter.component';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { TypeToSearchComponent } from '@qima-labs/app/shared/components/type-to-search/type-to-search.component';
import { AppOfficeService } from '@qima-labs/app/shared/services/office-services/app-office.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { FileUploadModule } from '@qsp-ui-library/components/file-upload/file-upload.module';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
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
  QimaInputDropdownSelectModule,
  QimaInputFileSelectModule,
  QimaInputPasswordModule,
  QimaInputSelectModule,
  QimaInputTextModule,
  QimaKeyboardService,
  QimaLoggerService,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaModule,
  QimaPixelsToEmPipeModule,
  QimaSnackbarService,
} from '@qima/ngx-qima';
import { AngularSvgIconModule } from 'angular-svg-icon';
import localForage from 'localforage';
import { CookieModule } from 'ngx-cookie';

describe('report generation order filter component', () => {
  let spectator: Spectator<ReportGenerationOrderFilterComponent>;
  let component: ReportGenerationOrderFilterComponent;
  let mockAppSnackbarService: AppSnackbarService;
  let mockLocalForage: any;

  const createComponent = createComponentFactory({
    component: ReportGenerationOrderFilterComponent,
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
      QimaInputDropdownSelectModule,
      DropdownSelectComponent,
      QimaPixelsToEmPipeModule,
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
    mocks: [AppOfficeService, AppOrderService, AppSnackbarService],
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

  it('should clear filter and reset queryParams to empty values', () => {
    // Set some values to queryParams
    component.queryParams = {
      ...component.emptyQueryParams,
      reportNumber: '12345',
      office: 'Test Office',
    };

    component.clearFilter();

    expect(component.queryParams).toStrictEqual(component.emptyQueryParams);
  });

  it('should set default filter values and save to localForage', () => {
    const handleDateTimeParametersSpy = jest.spyOn(component as any, '_handleDateTimeParameters');
    const markForCheckSpy = jest.spyOn(component['_changeDetectorRef'], 'markForCheck');

    component.setDefault();

    expect(handleDateTimeParametersSpy).toHaveBeenCalled();
    expect(mockLocalForage.setItem).toHaveBeenCalledWith(EStorageKeys.REPORT_GENERATION_ORDER_FILTER, component.queryParams, expect.any(Function));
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

  it('should emit enterKeyPress when select item with non-empty value', () => {
    const enterKeyPressSpy = jest.spyOn(component.enterKeyPress, 'emit');
    component.onSelectItem({ value: 'test', label: 'Test' });
    expect(enterKeyPressSpy).toHaveBeenCalled();
  });

  it('should not emit enterKeyPress when select item with empty value', () => {
    const enterKeyPressSpy = jest.spyOn(component.enterKeyPress, 'emit');
    component.onSelectItem({ value: '', label: '' });
    expect(enterKeyPressSpy).not.toHaveBeenCalled();
  });

  it('should reset filter from localForage data', () => {
    const storedFilter = {
      reportNumber: '12345',
      office: 'Test Office',
    };
    mockLocalForage.getItem.mockResolvedValue(storedFilter);

    component.resetFilter();

    expect(mockLocalForage.getItem).toHaveBeenCalledWith(EStorageKeys.REPORT_GENERATION_ORDER_FILTER);
  });

  it('should handle multiselect done event for regular fields', () => {
    component.optionTreeNodeMap['OFFICE'] = [
      { id: 'office1', name: 'Office 1', level: 0 },
      { id: 'office2', name: 'Office 2', level: 0 },
    ];

    component.onMultiselectDone('office1,office2', 'office');

    expect(component.queryParams.officeIds).toStrictEqual(new Set(['office1', 'office2']));
  });

  it('should calculate filters count correctly', () => {
    component.queryParams = {
      ...component.emptyQueryParams,
      reportNumber: '12345',
      office: 'Test Office',
    };

    expect(component.filtersCount).toBe(2);
  });
});
