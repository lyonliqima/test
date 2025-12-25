import { OperateFirstPageComponent } from './operate-first-page.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { InstructionService } from '@qima-labs/app/pages/test-assignment/shared/components/instruction/shared/services/instruction.service';
import { LogService } from '@qima-labs/app/shared/services/log-services/log.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import {
  QimaButtonIconModule,
  QimaButtonModule,
  QimaIconModule,
  QimaInputDateModule,
  QimaInputMultipleEmailModule,
  QimaInputSearchSelectModule,
  QimaInputSelectModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaPixelsToEmPipeModule,
} from '@qima/ngx-qima';
import { CookieService } from 'ngx-cookie';
import { of } from 'rxjs';

jest.mock('@ngneat/until-destroy', () => ({
  untilDestroyed: () => (source: any) => source,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  UntilDestroy: () => (constructor: any) => constructor,
}));

describe('operateFirstPageComponent', () => {
  let spectator: Spectator<OperateFirstPageComponent>;
  let mockOrderDetailService: OrderDetailService;
  let mockDialogService: DialogService;
  let mockRouter: Router;
  let mockChangeDetectorRef: ChangeDetectorRef;
  let mockAppOverlayService: AppOverlayService;
  let ngOnInitSpy: jest.SpyInstance;

  const mockActivatedRoute = {
    parent: {
      snapshot: {
        params: { id: 'test-order-id' },
      },
    },
    snapshot: {
      queryParams: { id: 'test-report-id' },
    },
  };

  const mockBasicInfo = {
    aimsOrderId: 'aims-order-123',
    reportNumber: 'report-123',
    reportDueDate: '2024-01-15',
    clientDueDate: '2024-01-20',
    accreditationType: 'ISO9001,ISO14001',
    requestTurnaroundTime: '5 days',
  };

  const mockImageDropdownList = [
    {
      id: 'section-1',
      title: 'Test Images',
      type: 'header' as const,
      children: [
        {
          id: 'image-1',
          fileName: 'test-image.jpg',
          url: 'http://example.com/test.jpg',
          thumbnail: 'http://example.com/thumb.jpg',
          thumbnailUrls: {
            large: 'http://example.com/large.jpg',
            medium: 'http://example.com/medium.jpg',
            small: 'http://example.com/small.jpg',
          },
          fileId: 'file-123',
          aimsAttachmentId: 'attachment-123',
          default: true,
        },
      ],
    },
  ];

  const mockTemplateList = [
    {
      templateFileId: 'template-1',
      reportTemplateName: 'Template 1',
    },
  ];

  const mockTatList = ['3 days', '5 days', '7 days'];

  const createComponent = createComponentFactory({
    component: OperateFirstPageComponent,
    imports: [
      ...TRANSLATE_IMPORTS,
      ReactiveFormsModule,
      QimaButtonIconModule,
      QimaIconModule,
      QimaInputDateModule,
      QimaInputMultipleEmailModule,
      QimaInputSearchSelectModule,
      QimaInputSelectModule,
      QimaInputTextModule,
      QimaMenuItemTextModule,
      QimaMenuModule,
      QimaButtonModule,
      QimaPixelsToEmPipeModule,
    ],
    providers: [
      ...STORAGE_PROVIDERS,
      FormBuilder,
      {
        provide: OrderDetailService,
        useValue: {
          getOrderInfoBasicInfo$: jest.fn().mockReturnValue(of(mockBasicInfo)),
          getFirstPageData$: jest.fn().mockReturnValue(of({})),
          getInitialReportFileName$: jest.fn().mockReturnValue(of('test-report-file')),
          getImageDropdownList$: jest.fn().mockReturnValue(of([])),
          getReportTemplateList$: jest.fn().mockReturnValue(of(mockTemplateList)),
          getReportTATList$: jest.fn().mockReturnValue(of(mockTatList)),
          getGenerateFirstPageDefaultPhoto$: jest.fn().mockReturnValue(of({ attachments: [] })),
          saveFirstPage$: jest.fn().mockReturnValue(of({ id: 'saved-id' })),
          removeFiles$: jest.fn().mockReturnValue(of(undefined)),
        },
      },
      {
        provide: InstructionService,
        useValue: {
          updateAIMSOrderId: jest.fn(),
        },
      },
      {
        provide: UploadService,
        useValue: {
          uploadFileBase$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: LogService,
        useValue: {
          aimsSourceId: '',
          labsSourceId: '',
        },
      },
      {
        provide: CookieService,
        useValue: {
          get: jest.fn(),
          set: jest.fn(),
          remove: jest.fn(),
        },
      },
      {
        provide: ActivatedRoute,
        useValue: mockActivatedRoute,
      },
      {
        provide: Router,
        useValue: {
          url: '/report-generation/order-detail/test-order-id/first-page/add',
          navigate: jest.fn().mockReturnValue(Promise.resolve(true)),
        },
      },
      {
        provide: DialogService,
        useValue: {
          open: jest.fn(),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          detectChanges: jest.fn(),
          markForCheck: jest.fn(),
        },
      },
      {
        provide: AppOverlayService,
        useValue: {
          updateIsLoading: jest.fn(),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          instant: jest.fn((key: string) => key),
          get: jest.fn((key: string) => of(key)),
          stream: jest.fn((key: string) => of(key)),
          getParsedResult: jest.fn((_translations: any, key: string) => key),
          onLangChange: of({ lang: 'en', translations: {} }),
          onTranslationChange: of({ lang: 'en', translations: {} }),
          onDefaultLangChange: of({ lang: 'en', translations: {} }),
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  const callNgOnInit = () => {
    (spectator.component as any)['_changeDetectorRef'] = mockChangeDetectorRef;
    (spectator.component as any)['_orderDetailService'] = mockOrderDetailService;
    (spectator.component as any)['_router'] = mockRouter;
    (mockOrderDetailService.getOrderInfoBasicInfo$ as jest.Mock).mockReturnValue(of(mockBasicInfo));
    (mockOrderDetailService.getFirstPageData$ as jest.Mock).mockReturnValue(of({}));
    (mockOrderDetailService.getInitialReportFileName$ as jest.Mock).mockReturnValue(of('test-report-file'));
    (mockOrderDetailService.getImageDropdownList$ as jest.Mock).mockReturnValue(of(mockImageDropdownList));
    (mockOrderDetailService.getReportTemplateList$ as jest.Mock).mockReturnValue(of(mockTemplateList));
    (mockOrderDetailService.getReportTATList$ as jest.Mock).mockReturnValue(of(mockTatList));
    (mockOrderDetailService.getGenerateFirstPageDefaultPhoto$ as jest.Mock).mockReturnValue(of({ attachments: [] }));
    (mockOrderDetailService.saveFirstPage$ as jest.Mock).mockReturnValue(of({ id: 'saved-id' }));
    (mockOrderDetailService.removeFiles$ as jest.Mock).mockReturnValue(of(undefined));
    ngOnInitSpy.mockRestore();
    spectator.component.ngOnInit();
  };

  beforeEach(() => {
    spectator = createComponent();
    mockOrderDetailService = spectator.inject(OrderDetailService);
    mockDialogService = spectator.inject(DialogService);
    mockRouter = spectator.inject(Router);
    mockChangeDetectorRef = spectator.inject(ChangeDetectorRef);
    mockAppOverlayService = spectator.inject(AppOverlayService);

    jest.spyOn(mockChangeDetectorRef, 'detectChanges').mockReturnValue(undefined);
    jest.spyOn(mockChangeDetectorRef, 'markForCheck').mockReturnValue(undefined);
    jest.spyOn(mockRouter, 'navigate').mockReturnValue(Promise.resolve(true));

    ngOnInitSpy = jest.spyOn(spectator.component, 'ngOnInit').mockReturnValue();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('initialization', () => {
    it('should initialize in add mode when url contains add', () => {
      Object.defineProperty(mockRouter, 'url', {
        value: '/report-generation/order-detail/test-order-id/first-page/add',
        writable: true,
        configurable: true,
      });

      callNgOnInit();

      expect(spectator.component.isAddRoute).toBe(true);
      expect(spectator.component.urlOrderId).toBe('test-order-id');
    });

    it('should initialize in edit mode when url does not contain add', () => {
      Object.defineProperty(mockRouter, 'url', {
        value: '/report-generation/order-detail/test-order-id/first-page/edit',
        writable: true,
        configurable: true,
      });
      (mockOrderDetailService.getFirstPageData$ as jest.Mock).mockReturnValue(
        of({
          customReportNumber: 'report-123',
          reportFileName: 'test-file',
        })
      );

      callNgOnInit();

      expect(spectator.component.isAddRoute).toBe(false);
      expect(spectator.component.orderId).toBe('test-report-id');
    });

    it('should load basic info on initialization', () => {
      callNgOnInit();

      expect(mockOrderDetailService.getOrderInfoBasicInfo$).toHaveBeenCalledWith('test-order-id');
      expect(spectator.component.basicInfo).toBeDefined();
    });

    it('should set aimsOrderId from basic info', () => {
      callNgOnInit();

      expect(spectator.component.aimsOrderId).toBe('aims-order-123');
    });
  });

  describe('form operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should create form with correct structure', () => {
      expect(spectator.component.operateFirstPageForm).toBeDefined();
      expect(spectator.component.operateFirstPageForm.get('customReportNumber')).toBeDefined();
      expect(spectator.component.operateFirstPageForm.get('reportFileName')).toBeDefined();
      expect(spectator.component.operateFirstPageForm.get('reportDescription')).toBeDefined();
    });

    it('should get testing periods array', () => {
      const testingPeriods = spectator.component.testingPeriodsArray;

      expect(testingPeriods).toBeInstanceOf(FormArray);
      expect(testingPeriods.length).toBeGreaterThan(0);
    });

    it('should get upload panels array', () => {
      const uploadPanels = spectator.component.uploadPanelsArray;

      expect(uploadPanels).toBeInstanceOf(FormArray);
    });

    it('should validate form correctly', () => {
      spectator.component.operateFirstPageForm.patchValue({
        reportDescription: '',
        reportDueDate: null,
        reportTurnaroundTime: '',
        reportTemplateId: '',
        reportType: '',
        accreditationType: '',
      });

      expect(spectator.component.isFormInvalid).toBe(true);
    });
  });

  describe('testing period operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should add testing period', () => {
      spectator.component.onAddTestingPeriod();

      expect(spectator.component.testingPeriodsArray).toHaveLength(1);
    });

    it('should remove testing period when more than one exists', () => {
      spectator.component.onAddTestingPeriod();
      const lengthAfterAdd = spectator.component.testingPeriodsArray.length;

      spectator.component.onRemoveTestingPeriod(1);

      expect(spectator.component.testingPeriodsArray).toHaveLength(lengthAfterAdd - 1);
    });

    it('should not remove testing period when only one exists', () => {
      const testingPeriods = spectator.component.testingPeriodsArray;

      while (testingPeriods.length > 1) {
        testingPeriods.removeAt(1);
      }

      spectator.component.onRemoveTestingPeriod(0);

      expect(spectator.component.testingPeriodsArray).toHaveLength(1);
    });

    it('should validate testing period with both dates filled', () => {
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      expect(testingPeriod.valid).toBe(true);
    });

    it('should invalidate testing period with only start date', () => {
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: '2024-01-01',
        endDate: null,
      });

      expect(testingPeriod.valid).toBe(false);
    });
  });

  describe('main photo operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should handle main photo selection change', () => {
      const mockPhoto = {
        id: 'photo-1',
        fileName: 'test.jpg',
        thumbnail: 'http://example.com/thumb.jpg',
        thumbnailUrls: {
          large: 'http://example.com/large.jpg',
          medium: 'http://example.com/medium.jpg',
          small: 'http://example.com/small.jpg',
        },
        fileId: 'file-123',
        aimsAttachmentId: 'attachment-123',
      };

      spectator.component.onMainPhotoSelectionChange(mockPhoto);

      expect(spectator.component.selectedMainPhoto).toBeDefined();
      expect(spectator.component.mainPhotoPreviewList).toHaveLength(1);
    });

    it('should clear main photo', () => {
      spectator.component.selectedMainPhoto = {
        id: 'photo-1',
        fileName: 'test.jpg',
        thumbnail: 'http://example.com/thumb.jpg',
        fileId: 'file-123',
        upload: false,
      } as any;

      spectator.component.onMainPhotoClear();

      expect(spectator.component.selectedMainPhoto).toBeNull();
      expect(spectator.component.mainPhotoPreviewList).toHaveLength(0);
    });

    it('should get selected main photo id', () => {
      spectator.component.selectedMainPhoto = {
        id: 'photo-1',
        fileName: 'test.jpg',
        aimsAttachmentId: 'attachment-123',
        upload: false,
      } as any;

      expect(spectator.component.selectedMainPhotoId).toBe('attachment-123');
    });

    it('should return null when no main photo selected', () => {
      spectator.component.selectedMainPhoto = null;

      expect(spectator.component.selectedMainPhotoId).toBeNull();
    });
  });

  describe('sample photo operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should handle sample photo selection change', () => {
      const mockPhotos = [
        {
          id: 'photo-1',
          fileName: 'sample1.jpg',
          thumbnail: 'http://example.com/thumb1.jpg',
          fileId: 'file-123',
        },
        {
          id: 'photo-2',
          fileName: 'sample2.jpg',
          thumbnail: 'http://example.com/thumb2.jpg',
          fileId: 'file-456',
        },
      ];

      spectator.component.onSamplePhotoSelectionChange(mockPhotos);

      expect(spectator.component.selectedSamplePhotos).toHaveLength(2);
      expect(spectator.component.samplePhotosList).toHaveLength(2);
    });

    it('should clear sample photos', () => {
      spectator.component.selectedSamplePhotos = [{ id: 'photo-1' } as any];
      spectator.component.samplePhotosList = [{ id: 'photo-1' } as any];

      spectator.component.onSamplePhotoClear();

      expect(spectator.component.selectedSamplePhotos).toHaveLength(0);
      expect(spectator.component.samplePhotosList).toHaveLength(0);
    });

    it('should handle sample photos order change', () => {
      const newPhotos = [
        { id: 'photo-2', name: 'photo2.jpg' },
        { id: 'photo-1', name: 'photo1.jpg' },
      ] as any;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      spectator.component.onSamplePhotosChanged(newPhotos);

      expect(spectator.component.samplePhotosList).toStrictEqual(newPhotos);
    });

    it('should get selected sample photo ids', () => {
      spectator.component.selectedSamplePhotos = [
        {
          id: 'photo-1',
          aimsAttachmentId: 'attachment-1',
        } as any,
        { id: 'photo-2', aimsAttachmentId: 'attachment-2' } as any,
      ];

      const ids = spectator.component.selectedSamplePhotoIds;

      expect(ids).toStrictEqual(['attachment-1', 'attachment-2']);
    });

    it('should handle edit sample photo description action', () => {
      const mockDialogRef = {
        beforeClosed$: jest.fn().mockReturnValue(of({ description: 'new description' })),
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue(mockDialogRef as any);

      spectator.component.samplePhotosList = [{ id: 'photo-1', description: 'old description' } as any];

      spectator.component.onSamplePhotoActionClick({
        menuItem: { id: 'edit', label: 'Edit' },
        photo: { id: 'photo-1' } as any,
      });

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should handle delete sample photo action', () => {
      spectator.component.samplePhotosList = [{ id: 'photo-1' } as any, { id: 'photo-2' } as any];
      spectator.component.selectedSamplePhotos = [{ id: 'photo-1' } as any, { id: 'photo-2' } as any];

      spectator.component.onSamplePhotoActionClick({
        menuItem: { id: 'delete', label: 'Delete' },
        photo: { id: 'photo-1' } as any,
      });

      expect(spectator.component.samplePhotosList).toHaveLength(1);
      expect(spectator.component.samplePhotosList[0].id).toBe('photo-2');
    });

    it('should handle display large sample photo action', () => {
      spectator.component.samplePhotosList = [{ id: 'photo-1', largeImage: false } as any];

      spectator.component.onSamplePhotoActionClick({
        menuItem: { id: 'display', label: 'Display' },
        photo: { id: 'photo-1' } as any,
      });

      expect((spectator.component.samplePhotosList[0] as any).largeImage).toBe(true);
    });
  });

  describe('upload panel operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should open upload photo dialog', () => {
      const mockDialogRef = {
        afterClosed$: jest.fn().mockReturnValue(of(null)),
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue(mockDialogRef as any);

      spectator.component.onUploadPhoto();

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should remove upload section', () => {
      spectator.component.customNewPhoto = [
        { sectionName: 'Section 1', images: [] },
        { sectionName: 'Section 2', images: [] },
      ] as any;

      spectator.component.onRemoveUploadSection(0);

      expect(spectator.component.customNewPhoto).toHaveLength(1);
      expect(spectator.component.customNewPhoto[0].sectionName).toBe('Section 2');
    });

    it('should not remove section with invalid index', () => {
      spectator.component.customNewPhoto = [{ sectionName: 'Section 1', images: [] }] as any;

      spectator.component.onRemoveUploadSection(5);

      expect(spectator.component.customNewPhoto).toHaveLength(1);
    });

    it('should handle photo action click for edit', () => {
      const mockDialogRef = {
        beforeClosed$: jest.fn().mockReturnValue(of({ description: 'new description' })),
      };

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockDialogService, 'open').mockReturnValue(mockDialogRef as any);

      spectator.component.customNewPhoto = [
        {
          sectionName: 'Section 1',
          images: [{ id: 'photo-1', description: 'old' }],
        },
      ] as any;

      spectator.component.onPhotoActionClick(
        {
          menuItem: { id: 'edit', label: 'Edit' },
          photo: { id: 'photo-1' } as any,
        },
        0
      );

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should handle photo action click for display', () => {
      spectator.component.customNewPhoto = [
        {
          sectionName: 'Section 1',
          images: [{ id: 'photo-1', largeImage: false }],
        },
      ] as any;

      spectator.component.onPhotoActionClick(
        {
          menuItem: { id: 'display', label: 'Display' },
          photo: { id: 'photo-1' } as any,
        },
        0
      );

      expect((spectator.component.customNewPhoto[0].images[0] as any).largeImage).toBe(true);
    });

    it('should handle photo action click for delete with uploaded photo', () => {
      spectator.component.customNewPhoto = [
        {
          sectionName: 'Section 1',
          images: [{ id: 'photo-1', upload: true, isLocalUpload: true }],
        },
      ] as any;

      spectator.component.onPhotoActionClick(
        {
          menuItem: { id: 'delete', label: 'Delete' },
          photo: { id: 'photo-1', upload: true, isLocalUpload: true } as any,
        },
        0
      );

      expect(mockOrderDetailService.removeFiles$).toHaveBeenCalledWith(['photo-1']);
    });

    it('should handle photo action click for delete with selected photo', () => {
      spectator.component.customNewPhoto = [
        {
          sectionName: 'Section 1',
          images: [
            { id: 'photo-1', upload: false },
            { id: 'photo-2', upload: false },
          ],
        },
      ] as any;

      spectator.component.onPhotoActionClick(
        {
          menuItem: { id: 'delete', label: 'Delete' },
          photo: { id: 'photo-1', upload: false } as any,
        },
        0
      );

      expect(spectator.component.customNewPhoto[0].images).toHaveLength(1);
      expect(spectator.component.customNewPhoto[0].images[0].id).toBe('photo-2');
    });
  });

  describe('form submission', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should submit form when valid', () => {
      spectator.component.operateFirstPageForm.patchValue({
        reportDescription: 'Test description',
        reportDueDate: '2024-01-15',
        reportTurnaroundTime: '5 days',
        reportTemplateId: 'template-1',
        reportType: 'Final',
        accreditationType: 'ISO9001',
      });

      spectator.component.onSubmit();

      expect(mockOrderDetailService.saveFirstPage$).toHaveBeenCalled();
    });
  });

  describe('photo action menu items', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should generate menu items for photo with large image', () => {
      const photo = { id: 'photo-1', largeImage: true } as any;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const menuItems = spectator.component.getPhotoActionMenuItems(photo);

      expect(menuItems).toHaveLength(3);
      expect(menuItems[0].id).toBe('edit');
      expect(menuItems[1].id).toBe('display');
      expect(menuItems[2].id).toBe('delete');
    });

    it('should generate menu items for photo without large image', () => {
      const photo = { id: 'photo-1', largeImage: false } as any;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const menuItems = spectator.component.getPhotoActionMenuItems(photo);

      expect(menuItems).toHaveLength(3);
      expect(menuItems[1].id).toBe('display');
    });
  });

  describe('helper methods', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should track by index', () => {
      const { trackByIndex } = spectator.component;
      const index = trackByIndex(5);

      expect(index).toBe(5);
    });

    it('should get custom new photo', () => {
      spectator.component.operateFirstPageForm.patchValue({
        uploadPanels: [{ sectionName: 'Test Section' }],
      });

      const { customNewPhoto } = spectator.component;

      expect(customNewPhoto).toBeDefined();
    });

    it('should set custom new photo', () => {
      const newPhotos = [
        {
          sectionName: 'Section 1',
          customName: '',
          customSection: false,
          images: [],
          isCollapsed: false,
        },
      ] as any;

      spectator.component.customNewPhoto = newPhotos;

      expect(spectator.component.uploadPanelsArray).toHaveLength(1);
    });

    it('should check if form is invalid', () => {
      spectator.component.operateFirstPageForm.patchValue({
        reportDescription: '',
      });

      expect(spectator.component.isFormInvalid).toBe(true);
    });

    it('should get main photo error message', () => {
      const errorMessage = spectator.component.mainPhotoErrorMessage;

      expect(errorMessage).toBe('');
    });

    it('should check has main photo preview', () => {
      spectator.component.mainPhotoPreviewList = [{ title: 'test', url: 'http://test.com' }];

      expect(spectator.component.hasMainPhotoPreview).toBe(true);
    });

    it('should check has sample photos', () => {
      spectator.component.samplePhotosList = [{ id: 'photo-1' } as any];

      expect(spectator.component.hasSamplePhotos).toBe(true);
    });
  });

  describe('data loading', () => {
    it('should load initial data in add mode', () => {
      callNgOnInit();

      expect(mockOrderDetailService.getOrderInfoBasicInfo$).toHaveBeenCalled();
      expect(mockOrderDetailService.getInitialReportFileName$).toHaveBeenCalled();
      expect(mockOrderDetailService.getReportTemplateList$).toHaveBeenCalled();
    });

    it('should load edit data in edit mode', () => {
      Object.defineProperty(mockRouter, 'url', {
        value: '/report-generation/order-detail/test-order-id/first-page/edit',
        writable: true,
        configurable: true,
      });
      (mockOrderDetailService.getFirstPageData$ as jest.Mock).mockReturnValue(
        of({
          customReportNumber: 'report-123',
          reportFileName: 'test-file',
        })
      );

      callNgOnInit();

      expect(mockOrderDetailService.getFirstPageData$).toHaveBeenCalled();
    });

    it('should handle loading overlay', () => {
      callNgOnInit();

      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalled();
    });
  });

  describe('custom validators', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should validate string length for report file name', () => {
      const reportFileNameControl = spectator.component.operateFirstPageForm.get('reportFileName');
      const longString = 'a'.repeat(201);

      reportFileNameControl?.setValue(longString);

      expect(reportFileNameControl?.valid).toBe(false);
    });

    it('should validate string length for report description', () => {
      const reportDescriptionControl = spectator.component.operateFirstPageForm.get('reportDescription');
      const longString = 'a'.repeat(201);

      reportDescriptionControl?.setValue(longString);

      expect(reportDescriptionControl?.valid).toBe(false);
    });

    it('should validate string length with Chinese characters', () => {
      const reportFileNameControl = spectator.component.operateFirstPageForm.get('reportFileName');
      const chineseString = '测'.repeat(101);

      reportFileNameControl?.setValue(chineseString);

      expect(reportFileNameControl?.valid).toBe(false);
    });
  });

  describe('getters', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should get two column fields', () => {
      const fields = spectator.component.twoColumnFields;

      expect(fields).toBeDefined();
      expect(Array.isArray(fields)).toBe(true);
    });

    it('should get form value', () => {
      spectator.component.operateFirstPageForm.patchValue({
        customReportNumber: 'test-123',
      });

      const { formValue } = spectator.component;

      expect(formValue.customReportNumber).toBe('test-123');
    });

    it('should get main photo image select data', () => {
      spectator.component.imageDropdownList = mockImageDropdownList;

      const data = spectator.component.mainPhotoImageSelectData;

      expect(data).toStrictEqual(mockImageDropdownList);
    });

    it('should get sample photo image select data', () => {
      spectator.component.samplePhotoImageList = mockImageDropdownList;

      const data = spectator.component.samplePhotoImageSelectData;

      expect(data).toStrictEqual(mockImageDropdownList);
    });
  });
});
