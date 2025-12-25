import { PhotoManageComponent } from './photo-manage.component';
import { IPhotoManage, IPhotoManageData } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.interface';
import { IReportPhoto } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { PhotoManageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/photo-manage.service';
import { IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { IDropdownButtonMenuItem } from '@qima-labs/app/shared/components/dropdown-button/dropdown-button.component';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaIconName } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('photoManageComponent', () => {
  let spectator: Spectator<PhotoManageComponent>;
  let mockPhotoManageService: PhotoManageService;
  let mockDialogService: DialogService;
  let mockChangeDetectorRef: ChangeDetectorRef;

  const createComponent = createComponentFactory({
    component: PhotoManageComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: PhotoManageService,
        useValue: {
          getCurrentReport$: jest.fn(),
        },
      },
      {
        provide: DialogService,
        useValue: {
          open: jest.fn().mockReturnValue({
            afterClosed$: () => of(true),
          }),
        },
      },
      {
        provide: QimaButtonService,
        useValue: {},
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            EDIT: EQimaIconName.EDIT,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            IMAGE: EQimaIconName.IMAGE,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            DELETE: EQimaIconName.DELETE,
          },
        },
      },
      {
        provide: AppOverlayService,
        useValue: {
          updateIsLoading: jest.fn(),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          detectChanges: jest.fn(),
          markForCheck: jest.fn(),
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    mockPhotoManageService = spectator.inject(PhotoManageService);
    mockDialogService = spectator.inject(DialogService);
    mockChangeDetectorRef = spectator.inject(ChangeDetectorRef);
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.data).toHaveLength(0);
    expect(spectator.component.tableHeaderData).toHaveLength(0);
    expect(spectator.component.orderId).toBe('');
    expect(spectator.component.testId).toBe('');
    expect(spectator.component.reportId).toBe('');
    expect(spectator.component.aimsOrderId).toBe('');
    expect(spectator.component.photoType).toBe('REPORT_TEST_PHOTO');
    expect(spectator.component.isShowManageButton).toBe(true);
    expect(spectator.component.maxHeight).toBe('350px');
    expect(spectator.component.testIdInModal).toBe('');
  });

  describe('effectiveTableHeaderData', () => {
    it('should return default table header data when tableHeaderData is empty', () => {
      spectator.component.tableHeaderData = [];

      const result = spectator.component.effectiveTableHeaderData;

      expect(result).toHaveLength(3);
      expect(result[0].type).toBe('picture');
      expect(result[1].key).toBe('testName');
      expect(result[2].key).toBe('updateBy');
    });

    it('should return provided table header data when available', () => {
      const customHeaderData: IPhotoManageData[] = [
        {
          key: 'custom',
          label: 'Custom Label',
          type: 'text',
          width: '100px',
        },
      ];
      spectator.component.tableHeaderData = customHeaderData;

      const result = spectator.component.effectiveTableHeaderData;

      expect(result).toBe(customHeaderData);
      expect(result).toHaveLength(1);
    });
  });

  describe('photoCounts', () => {
    it('should return 0 when no data', () => {
      spectator.component.data = [];

      expect(spectator.component.photoCounts).toBe(0);
    });

    it('should calculate total photo count correctly', () => {
      const mockData: IPhotoManage[] = [
        {
          sectionName: 'Section 1',
          photos: [{} as IReportPhoto, {} as IReportPhoto],
          customSection: false,
          isCollapsed: false,
        },
        {
          sectionName: 'Section 2',
          photos: [{} as IReportPhoto],
          customSection: false,
          isCollapsed: false,
        },
      ];
      spectator.component.data = mockData;

      expect(spectator.component.photoCounts).toBe(3);
    });
  });

  describe('ngOnChanges', () => {
    it('should clear image preview cache when data changes', () => {
      const clearCacheSpy = jest.spyOn(spectator.component as any, '_clearImagePreviewCache');
      const changes: SimpleChanges = {
        data: {
          currentValue: [{}],
          previousValue: [],
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(clearCacheSpy).toHaveBeenCalled();
    });

    it('should not clear cache when data has not changed', () => {
      const clearCacheSpy = jest.spyOn(spectator.component as any, '_clearImagePreviewCache');
      const mockData = [{}];
      const changes: SimpleChanges = {
        data: {
          currentValue: mockData,
          previousValue: mockData,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(clearCacheSpy).not.toHaveBeenCalled();
    });

    it('should not clear cache when other properties change', () => {
      const clearCacheSpy = jest.spyOn(spectator.component as any, '_clearImagePreviewCache');
      const changes: SimpleChanges = {
        orderId: {
          currentValue: 'new-id',
          previousValue: 'old-id',
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(clearCacheSpy).not.toHaveBeenCalled();
    });
  });

  describe('onPhotoActionClickFromTemplate', () => {
    it('should emit action click event', () => {
      const menuItem: IDropdownButtonMenuItem = {
        id: 'edit',
        label: 'Edit',
        iconName: EQimaIconName.EDIT,
      };
      const photo: IReportPhoto = {} as IReportPhoto;
      const emitSpy = jest.spyOn(spectator.component.actionClick, 'emit');

      spectator.component.onPhotoActionClickFromTemplate(menuItem, photo);

      expect(emitSpy).toHaveBeenCalledWith({ menuItem, photo });
    });
  });

  describe('onUploadPhoto', () => {
    it('should call _getPhotoData', () => {
      const getPhotoDataSpy = jest.spyOn(spectator.component as any, '_getPhotoData');

      spectator.component.onUploadPhoto();

      expect(getPhotoDataSpy).toHaveBeenCalled();
    });
  });

  describe('_getPhotoData', () => {
    it('should not emit afterSave when dialog returns falsy result', () => {
      const mockResult: IResponseMenuData = {
        aimsOrderId: 'test-aims-id',
        aimsOrderUrl: 'test-url',
        bookedBy: 'test-user',
        cs: 'test-cs',
        departmentTests: [],
        orderId: 'test-order-id',
        orderStatus: 'ACTIVE',
        pm: 'test-pm',
        reportDeliveryMethod: null,
        reportNumber: 'test-report',
        reports: [],
        sic: 'test-sic',
      };
      const mockDialogRef = {
        afterClosed$: () => of(null),
      };

      jest.spyOn(mockPhotoManageService, 'getCurrentReport$').mockReturnValue(of(mockResult));
      jest.spyOn(mockDialogService, 'open').mockReturnValue(mockDialogRef as DialogRef<unknown>);
      const afterSaveEmitSpy = jest.spyOn(spectator.component.afterSave, 'emit');

      (spectator.component as any)._getPhotoData();

      expect(afterSaveEmitSpy).not.toHaveBeenCalled();
      expect(mockChangeDetectorRef.detectChanges).not.toHaveBeenCalled();
    });
  });

  describe('_initializeMenuItems', () => {
    it('should initialize default menu items correctly', () => {
      (spectator.component as any)._initializeMenuItems();

      expect(spectator.component.defaultMenuItems).toHaveLength(3);
      expect(spectator.component.defaultMenuItems[0].id).toBe('edit');
      expect(spectator.component.defaultMenuItems[1].id).toBe('display');
      expect(spectator.component.defaultMenuItems[2].id).toBe('delete');
    });
  });

  describe('_clearImagePreviewCache', () => {
    it('should clear the image preview cache', () => {
      const cache = (spectator.component as any)._imagePreviewCache;
      cache.set('test-key', []);

      expect(cache.size).toBe(1);

      (spectator.component as any)._clearImagePreviewCache();

      expect(cache.size).toBe(0);
    });
  });

  describe('component properties', () => {
    it('should have correct photo icon', () => {
      expect(spectator.component.photoIcon).toBeDefined();
    });

    it('should have correct large hole icon', () => {
      expect(spectator.component.largeHoleIcon).toBeDefined();
    });

    it('should have correct thumbnail size enum', () => {
      expect(spectator.component.thumbnailSize).toBeDefined();
    });
  });
});
