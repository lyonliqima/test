import { UploadResultTableFileComponent } from './upload-result-table-file.component';
import { OrderDetailService } from '../../../shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '../../../shared/services/order-detail.subscrible.service';
import {
  IUploadResultTableAttachment,
  IUploadResultTableFileData,
  IUploadResultTableFileDataInterface,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-result-table-file.inerface';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { TestDetailService } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/services/test-detail.service';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { OverlayModule } from '@angular/cdk/overlay';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { QimaSnackbarService } from '@qima/ngx-qima';
import { CookieService } from 'ngx-cookie';
import { of } from 'rxjs';

describe('uploadResultTableFileComponent', () => {
  let spectator: Spectator<UploadResultTableFileComponent>;

  const mockOrderDetailService = {
    getUploadResultTableFileData$: jest.fn(),
    uploadResultTable$: jest.fn(),
    subscribeToRouteParams$: jest.fn(),
  };

  const mockOrderDetailSubscribeService = {
    getSideMenu$: jest.fn(),
    getAllMenuData$: jest.fn(),
  };

  const mockTestDetailService = {
    getSelectListDataNew$: jest.fn(),
  };

  const mockQimaButtonService = {
    buttonStyle: {} as any,
    buttonSize: {} as any,
  };

  const mockQimaIconService = {
    iconName: {} as any,
  };

  // Set up mock properties after creation to avoid ESLint naming convention issues
  mockQimaButtonService.buttonStyle.SECONDARY = 'secondary';
  mockQimaButtonService.buttonStyle.PRIMARY = 'primary';
  mockQimaButtonService.buttonStyle.PRIMARY_DESTRUCTIVE = 'primary-destructive';
  mockQimaButtonService.buttonStyle.SECONDARY_DESTRUCTIVE = 'secondary-destructive';
  mockQimaButtonService.buttonStyle.PRIMARY_SUCCESS = 'primary-success';
  mockQimaButtonService.buttonStyle.SECONDARY_SUCCESS = 'secondary-success';

  mockQimaButtonService.buttonSize.SMALL = 'small';
  mockQimaButtonService.buttonSize.MEDIUM = 'medium';
  mockQimaButtonService.buttonSize.LARGE = 'large';

  mockQimaIconService.iconName.TESTS_CHECKLIST = 'tests-checklist';
  mockQimaIconService.iconName.REPEAT = 'repeat';
  mockQimaIconService.iconName.UPLOAD = 'upload';
  mockQimaIconService.iconName.TEXT = 'text';
  mockQimaIconService.iconName.DOCUMENT = 'document';
  mockQimaIconService.iconName.IMPORT_FROM_FILE = 'import-from-file';
  mockQimaIconService.iconName.CANCEL = 'cancel';
  mockQimaIconService.iconName.TICK_CIRCLE = 'tick-circle';
  mockQimaIconService.iconName.MATCH_BOTH = 'match-both';

  const mockAppOverlayService = {
    updateIsLoading: jest.fn(),
  };

  const mockDialogService = {
    open: jest.fn(),
  };

  const mockTranslateService = {
    instant: jest.fn().mockReturnValue('Translated'),
    get: jest.fn().mockImplementation((key: string) => of(key)),
    onLangChange: of(),
    onTranslationChange: of(),
    onDefaultLangChange: of(),
    currentLang: 'en',
  };

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockUploadService = {
    uploadFile$: jest.fn(),
    deleteFile$: jest.fn(),
  };

  const mockWindow = {
    location: { reload: jest.fn() },
  };

  const createComponent = createComponentFactory({
    component: UploadResultTableFileComponent,
    imports: [OverlayModule, NoopAnimationsModule, HttpClientTestingModule, TranslateModule.forRoot()],
    providers: [
      { provide: OrderDetailService, useValue: mockOrderDetailService },
      { provide: OrderDetailSubscribeService, useValue: mockOrderDetailSubscribeService },
      { provide: TestDetailService, useValue: mockTestDetailService },
      { provide: QimaButtonService, useValue: mockQimaButtonService },
      { provide: QimaIconService, useValue: mockQimaIconService },
      { provide: AppOverlayService, useValue: mockAppOverlayService },
      { provide: DialogService, useValue: mockDialogService },
      { provide: TranslateService, useValue: mockTranslateService },
      { provide: AppSnackbarService, useValue: mockAppSnackbarService },
      { provide: UploadService, useValue: mockUploadService },
      { provide: WINDOW, useValue: mockWindow },
      {
        provide: CookieService,
        useValue: {
          get: jest.fn(),
          put: jest.fn(),
          remove: jest.fn(),
        },
      },
      QimaSnackbarService,
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            params: { id: '123' },
            queryParams: {},
          },
          parent: {
            snapshot: {
              params: { id: '123' },
              queryParams: { id: 'test/123' },
            },
          },
        },
      },
      ...STORAGE_PROVIDERS,
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize component with default values', () => {
    expect(spectator.component.currentValue).toBeNull();
    expect(spectator.component.isLoading).toBe(false);
    expect(spectator.component.tabsData).toHaveLength(0);
    expect(spectator.component.detailData).toBeNull();
    expect(spectator.component.actionButtons).toHaveLength(0);
    expect(spectator.component.disclaimerText).toBe('');
    expect(spectator.component.transferResultText).toBe('');
    expect(spectator.component.testResultList).toHaveLength(0);
  });

  it('should get reportIds from detailData', () => {
    const mockData: IUploadResultTableFileData = {
      reportAllocationList: [{ id: 'report1' } as IUploadResultTableFileDataInterface, { id: 'report2' } as IUploadResultTableFileDataInterface],
    } as IUploadResultTableFileData;

    spectator.component.detailData = mockData;
    expect(spectator.component.reportIds).toHaveLength(2);
    expect(spectator.component.reportIds).toStrictEqual(['report1', 'report2']);
  });

  it('should return empty array when detailData is null for reportIds', () => {
    spectator.component.detailData = null;
    expect(spectator.component.reportIds).toHaveLength(0);
  });

  it('should get testPointLabel from currentValue', () => {
    const mockCurrentValue: IUploadResultTableFileDataInterface = {
      reportTestPointList: [{ breakdownTestPoint: 'test1' }, { breakdownTestPoint: 'test2' }],
    } as IUploadResultTableFileDataInterface;

    spectator.component.currentValue = mockCurrentValue;
    expect(spectator.component.testPointLabel).toHaveLength(2);
    expect(spectator.component.testPointLabel).toStrictEqual(['test1', 'test2']);
  });

  it('should return empty array when currentValue is null for testPointLabel', () => {
    spectator.component.currentValue = null;
    expect(spectator.component.testPointLabel).toHaveLength(0);
  });

  it('should check hasAttachments correctly', () => {
    const mockCurrentValueWithAttachments: IUploadResultTableFileDataInterface = {
      attachments: [{ fileName: 'test.pdf' } as IUploadResultTableAttachment],
    } as IUploadResultTableFileDataInterface;

    spectator.component.currentValue = mockCurrentValueWithAttachments;
    expect(spectator.component.hasAttachments).toBe(true);

    spectator.component.currentValue = { attachments: [] } as unknown as IUploadResultTableFileDataInterface;
    expect(spectator.component.hasAttachments).toBe(false);

    spectator.component.currentValue = null;
    expect(spectator.component.hasAttachments).toBe(false);
  });

  describe('downloadAttachment method', () => {
    it('should not download when attachment index is invalid', () => {
      spectator.component.currentValue = {
        attachments: [{ fileName: 'test.pdf' } as IUploadResultTableAttachment],
      } as unknown as IUploadResultTableFileDataInterface;

      const createElementSpy = jest.spyOn(document, 'createElement');
      spectator.component.downloadAttachment(-1);
      spectator.component.downloadAttachment(1);

      expect(createElementSpy).not.toHaveBeenCalled();
    });

    it('should not download when currentValue is null', () => {
      spectator.component.currentValue = null;
      const createElementSpy = jest.spyOn(document, 'createElement');
      spectator.component.downloadAttachment(0);

      expect(createElementSpy).not.toHaveBeenCalled();
    });
  });

  describe('onTabClick method', () => {
    it('should select tab and update current value', () => {
      const mockTabs: ITabsData[] = [
        { key: 'tab1', label: 'Tab 1', isSelected: true },
        { key: 'tab2', label: 'Tab 2', isSelected: false },
      ];

      const mockReportAllocationList: IUploadResultTableFileDataInterface[] = [
        { id: 'report1' } as IUploadResultTableFileDataInterface,
        { id: 'report2' } as IUploadResultTableFileDataInterface,
      ];

      spectator.component.tabsData = mockTabs;
      spectator.component.detailData = {
        reportAllocationList: mockReportAllocationList,
      } as IUploadResultTableFileData;

      const setCurrentValueSpy = jest.spyOn(spectator.component as any, '_setCurrentValue');
      const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

      spectator.component.onTabClick(mockTabs[1], 1);

      expect(mockTabs[0].isSelected).toBe(false);
      expect(mockTabs[1].isSelected).toBe(true);
      expect(setCurrentValueSpy).toHaveBeenCalledWith(mockReportAllocationList, 1);
      expect(markForCheckSpy).toHaveBeenCalled();
    });
  });

  describe('private methods', () => {
    it('should handle _watch method', () => {
      const getSideMenuSpy = jest.spyOn(mockOrderDetailSubscribeService, 'getSideMenu$').mockReturnValue(
        of({
          id: 'menu1',
          extraData: { testId: 'test123' },
        })
      );
      const getAllMenuDataSpy = jest.spyOn(mockOrderDetailSubscribeService, 'getAllMenuData$').mockReturnValue(of({ menus: [] }));
      const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

      (spectator.component as any)._watch();

      expect(getSideMenuSpy).toHaveBeenCalled();
      expect(getAllMenuDataSpy).toHaveBeenCalled();
      expect(spectator.component.routeValue).toStrictEqual({ id: 'menu1', extraData: { testId: 'test123' } });
      expect(spectator.component.testIdInModal).toBe('test123');
      expect(markForCheckSpy).toHaveBeenCalled();
    });

    it('should handle _getUploadResultTableFileData success', () => {
      const mockReportList: IUploadResultTableFileDataInterface[] = [
        { id: 'report1' } as IUploadResultTableFileDataInterface,
        { id: 'report2' } as IUploadResultTableFileDataInterface,
      ];

      const mockData: IUploadResultTableFileData = {
        reportAllocationList: mockReportList,
        testResultStatus: ETestResultStatus.AWAITING_RESULT,
      } as IUploadResultTableFileData;

      // Setup mock return value for service call
      mockOrderDetailService.getUploadResultTableFileData$.mockReturnValue(of(mockData));

      // Setup spies for private methods
      const loadingStatusSpy = jest.spyOn(spectator.component as any, '_loadingStatus').mockImplementation(jest.fn());
      const getSelectListDataSpy = jest.spyOn(spectator.component as any, '_getSelectListData').mockImplementation(jest.fn());
      const initHeaderConfigSpy = jest.spyOn(spectator.component as any, '_initHeaderConfig').mockImplementation(jest.fn());
      const resetActionButtonsSpy = jest.spyOn(spectator.component as any, '_resetActionButtons').mockImplementation(jest.fn());
      const setTabsDataSpy = jest.spyOn(spectator.component as any, '_setTabsData').mockImplementation(jest.fn());
      const setCurrentValueSpy = jest.spyOn(spectator.component as any, '_setCurrentValue').mockImplementation(jest.fn());

      // Set required properties
      spectator.component.orderId = 'order1';
      spectator.component.orderTestId = 'test1';

      // Call the private method
      (spectator.component as any)._getUploadResultTableFileData();

      // Verify loading status was set to true at the start
      expect(loadingStatusSpy).toHaveBeenNthCalledWith(1, true);

      // Verify service was called with correct parameters
      expect(mockOrderDetailService.getUploadResultTableFileData$).toHaveBeenCalledWith('order1', 'test1');

      // Verify data was assigned
      expect(spectator.component.detailData).toBe(mockData);

      // Verify all private methods were called in correct order
      expect(getSelectListDataSpy).toHaveBeenCalledTimes(1);
      expect(initHeaderConfigSpy).toHaveBeenCalledTimes(1);
      expect(resetActionButtonsSpy).toHaveBeenCalledWith(ETestResultStatus.AWAITING_RESULT);
      expect(setTabsDataSpy).toHaveBeenCalledWith(mockData.reportAllocationList);
      expect(setCurrentValueSpy).toHaveBeenCalledWith(mockData.reportAllocationList);

      // Verify loading status was set to false at the end
      expect(loadingStatusSpy).toHaveBeenNthCalledWith(2, false);
      expect(loadingStatusSpy).toHaveBeenCalledTimes(2);
    });
  });
});
