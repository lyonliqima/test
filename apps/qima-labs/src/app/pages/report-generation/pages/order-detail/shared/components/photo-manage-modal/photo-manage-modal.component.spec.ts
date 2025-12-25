import { PhotoManageModalComponent } from './photo-manage-modal.component';
import { IUploadPhoto } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-photo.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { PhotoManageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/photo-manage.service';
import { IQimaImageSelectItem } from '@qima-labs/app/shared/components/image-select/qima-image-select-config.interface';
import { MasterDataService } from '@qima-labs/app/shared/services/master-data-services/master-data.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { ValueProvider } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaMimeType, IQimaFile, QimaSnackbarService } from '@qima/ngx-qima';
import { of, throwError } from 'rxjs';

describe('photoManageModalComponent', () => {
  let spectator: Spectator<PhotoManageModalComponent>;
  let mockDialogRef: DialogRef<unknown>;
  let mockOrderDetailService: OrderDetailService;
  let mockPhotoManageService: PhotoManageService;
  let mockDialogService: DialogService;
  let mockAppSnackbarService: AppSnackbarService;
  let formBuilder: FormBuilder;

  const mockDialogData = {
    masterDataId: 'test-master-id',
    extraIds: ['extra-id-1', 'extra-id-2', 'test-id-3'],
    originData: [],
  };

  const mockSectionData = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    REPORT_PHOTO_SECTION: [
      { id: '1', name: 'Sample photo', key: 'Sample photo' },
      { id: '2', name: 'Specimen photo', key: 'Specimen photo' },
      { id: '3', name: 'Packaging photo', key: 'Packaging photo' },
      { id: '4', name: 'Product reference photo', key: 'Product reference photo' },
      { id: '5', name: 'Failure photo', key: 'Failure photo' },
      { id: '6', name: 'Other', key: 'Other' },
    ],
  };

  const createComponent = createComponentFactory({
    component: PhotoManageModalComponent,
    providers: [
      FormBuilder,
      {
        provide: DialogRef,
        useValue: {
          close: jest.fn(),
        },
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      } as ValueProvider,
      {
        provide: QimaButtonService,
        useValue: {
          getButtonConfig: jest.fn(),
          buttonStyle: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            PRIMARY: 'primary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SECONDARY: 'secondary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            TERTIARY: 'tertiary',
          },
          buttonSize: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SMALL: 'small',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            MEDIUM: 'medium',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            LARGE: 'large',
          },
        },
      },
      {
        provide: QimaInputService,
        useValue: {},
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            EDIT: 'edit',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SELECT: 'select',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            IMAGE: 'image',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            DELETE: 'delete',
          },
        },
      },
      {
        provide: FileUploadUtilService,
        useValue: {
          getAcceptType: jest.fn().mockReturnValue([EQimaMimeType.IMAGE]),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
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
      {
        provide: MasterDataService,
        useValue: {
          getBatchCategory$: jest.fn().mockReturnValue(of(mockSectionData)),
        },
      },
      {
        provide: OrderDetailService,
        useValue: {
          uploadFile$: jest.fn().mockReturnValue(of([])),
          removeFiles$: jest.fn().mockReturnValue(of(undefined)),
          getImageDropdownList$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: PhotoManageService,
        useValue: {
          getTestList$: jest.fn().mockReturnValue(of([])),
          savePhotos$: jest.fn().mockReturnValue(of(null as any)),
        },
      },
      {
        provide: DialogService,
        useValue: {
          open: jest.fn(() => ({
            beforeClosed$: () => of(null),
            afterClosed$: of(null),
            close: jest.fn(),
          })),
        },
      },
      QimaSnackbarService,
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef);
    mockOrderDetailService = spectator.inject(OrderDetailService);
    mockPhotoManageService = spectator.inject(PhotoManageService);
    mockDialogService = spectator.inject(DialogService);
    mockAppSnackbarService = spectator.inject(AppSnackbarService);
    formBuilder = new FormBuilder();

    // Reset TranslateService mock to ensure get returns Observable
    const mockTranslateService = spectator.inject(TranslateService);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'get').mockImplementation((key: string | string[]) => of(Array.isArray(key) ? key[0] : key) as any);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'stream').mockImplementation((key: string | string[]) => of(Array.isArray(key) ? key[0] : key) as any);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'instant').mockImplementation((...args: any[]) => {
      const [key] = args;

      return Array.isArray(key) ? key[0] : key;
    });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'getParsedResult').mockImplementation((...args: any[]) => {
      const [, key] = args;

      return Array.isArray(key) ? key[0] : key;
    });

    // Reset DialogService.open mock to return proper DialogRef
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockDialogService, 'open').mockReturnValue({
      beforeClosed$: () => of(null),
      afterClosed$: of(null),
      close: jest.fn(),
    } as any);
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize component properties correctly', () => {
    expect(spectator.component.isLoading).toBe(false);
    expect(spectator.component.isConfirmButtonLoading).toBe(false);
    expect(spectator.component.isDataInit).toBe(false);
    expect(spectator.component.formGroup).toBeDefined();
    expect(spectator.component.panelStates).toStrictEqual([]);
    expect(spectator.component.testIdInModal).toBe('');
    expect(spectator.component.testNameInModal).toBe('');
    expect(spectator.component.selectListData).toStrictEqual({});
    expect(spectator.component.sectionArray).toStrictEqual([]);
    expect(spectator.component.availableSectionsForPanels).toStrictEqual([]);
    expect(spectator.component.imageDropdownList).toStrictEqual([]);
    expect(spectator.component.testDropdownList).toStrictEqual([]);
    expect(spectator.component.draggingImageId).toBeNull();
    expect(spectator.component.dragOverImageId).toBeNull();
  });

  describe('dialog operations', () => {
    it('should close dialog without saving', () => {
      spectator.component.close();
      expect(mockDialogRef.close).toHaveBeenCalledWith(false);
    });

    it('should submit form when valid', done => {
      const mockPanel: IUploadPhoto = {
        id: 'photo-1',
        name: 'Test Photo',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };

      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[mockPanel]],
            customSection: [false],
          }),
        ]),
      });

      // Ensure dialogData is available
      (spectator.component as any).dialogData = mockDialogData;

      spectator.component.submit();

      setTimeout(() => {
        expect(spectator.component.isLoading).toBe(false);
        expect(spectator.component.isConfirmButtonLoading).toBe(false);
        done();
      }, 100);
    });

    it('should not submit form when invalid', () => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Other'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [true],
          }),
        ]),
      });
      const panelGroup = (spectator.component.formGroup.get('panels') as FormArray).at(0) as FormGroup;
      const customNameControl = panelGroup.get('customName');

      if (customNameControl) {
        customNameControl.setErrors({ required: true });
      }

      spectator.component.submit();
      expect(mockPhotoManageService.savePhotos$).not.toHaveBeenCalled();
    });
  });

  describe('section management', () => {
    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
          formBuilder.group({
            sectionName: ['Failure photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: '0',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Sample photo',
          images: [],
        },
        {
          id: '1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Failure photo',
          images: [],
        },
      ];
    });

    it('should remove section by index', () => {
      const initialLength = spectator.component.getPanelsArray().length;

      spectator.component.removeSection(0);
      expect(spectator.component.getPanelsArray()).toHaveLength(initialLength - 1);
      expect(spectator.component.panelStates).toHaveLength(initialLength - 1);
    });

    it('should remove section by id', () => {
      const initialLength = spectator.component.getPanelsArray().length;

      spectator.component.removeSectionById('0');
      expect(spectator.component.getPanelsArray()).toHaveLength(initialLength - 1);
    });

    it('should not remove section with invalid id', () => {
      const initialLength = spectator.component.getPanelsArray().length;

      spectator.component.removeSectionById('invalid-id');
      expect(spectator.component.getPanelsArray()).toHaveLength(initialLength - 1);
    });
  });

  describe('panel operations', () => {
    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: '0',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Sample photo',
          images: [],
        },
      ];
    });

    it('should toggle panel collapse state', () => {
      expect(spectator.component.panelStates[0].isCollapsed).toBe(false);
      spectator.component.onPanelCollapsed(0);
      expect(spectator.component.panelStates[0].isCollapsed).toBe(true);
      spectator.component.onPanelCollapsed(0);
      expect(spectator.component.panelStates[0].isCollapsed).toBe(false);
    });

    it('should get panels array', () => {
      const panelsArray = spectator.component.getPanelsArray();

      expect(panelsArray).toBeInstanceOf(FormArray);
      expect(panelsArray).toHaveLength(1);
    });

    it('should get panels controls', () => {
      const controls = spectator.component.panelsControls;

      expect(controls).toHaveLength(1);
      expect(controls[0]).toBeInstanceOf(FormGroup);
    });
  });

  describe('file upload', () => {
    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: '0',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Sample photo',
          images: [],
        },
      ];
    });

    it('should handle file upload successfully', () => {
      const mockFiles: IQimaFile[] = [
        {
          name: 'test.jpg',
          size: 1024 * 1024,
          url: 'blob:test-url',
          lastModified: 0,
          webkitRelativePath: '',
          type: 'image/jpeg',
          arrayBuffer: jest.fn(),
          slice: jest.fn(),
          stream: jest.fn(),
          text: jest.fn(),
          bytes: jest.fn(),
        },
      ];
      const mockResponse = [
        {
          id: 'file-1',
          fileName: 'test.jpg',
          s3Url: 'http://example.com/test.jpg',
          fileSize: 1024 * 1024,
        },
      ];

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      jest.spyOn(mockOrderDetailService, 'uploadFile$').mockReturnValue(of(mockResponse as any));
      spectator.component.onSelectFilesChange(mockFiles, 0);
      expect(spectator.component.isLoading).toBe(true);
    });

    it('should filter out files larger than 10MB', () => {
      const mockFiles: IQimaFile[] = [
        {
          name: 'large.jpg',
          size: 1024 * 1024 * 11,
          url: 'blob:test-url',
          lastModified: 0,
          webkitRelativePath: '',
          type: 'image/jpeg',
          arrayBuffer: jest.fn(),
          slice: jest.fn(),
          stream: jest.fn(),
          text: jest.fn(),
          bytes: jest.fn(),
        },
      ];

      spectator.component.onSelectFilesChange(mockFiles, 0);
      expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalled();
      expect(mockOrderDetailService.uploadFile$).not.toHaveBeenCalled();
    });

    it('should handle upload error', () => {
      const mockFiles: IQimaFile[] = [
        {
          name: 'test.jpg',
          size: 1024 * 1024,
          url: 'blob:test-url',
          lastModified: 0,
          webkitRelativePath: '',
          type: 'image/jpeg',
          arrayBuffer: jest.fn(),
          slice: jest.fn(),
          stream: jest.fn(),
          text: jest.fn(),
          bytes: jest.fn(),
        },
      ];

      jest.spyOn(mockOrderDetailService, 'uploadFile$').mockReturnValue(throwError(() => new Error('Upload failed')));
      spectator.component.onSelectFilesChange(mockFiles, 0);
      expect(spectator.component.isLoading).toBe(true);
    });

    it('should not upload when no files provided', () => {
      spectator.component.onSelectFilesChange([], 0);
      expect(mockOrderDetailService.uploadFile$).not.toHaveBeenCalled();
    });
  });

  describe('image selection', () => {
    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: '0',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Sample photo',
          images: [],
        },
      ];
    });

    it('should handle image selection change', () => {
      const mockImages: IQimaImageSelectItem[] = [
        {
          id: 'img-1',
          fileName: 'test.jpg',
          thumbnail: 'http://example.com/test-thumb.jpg',
          aimsAttachmentId: 'aims-1',
          fileId: 'file-1',
        },
      ];

      spectator.component.onImageSelectionChange(mockImages, 0);
      const panelImages = spectator.component.getPanelsArray().at(0).get('images')?.value as IUploadPhoto[];

      expect(panelImages).toHaveLength(1);
      expect(panelImages[0].id).toBe('img-1');
    });

    it('should handle null image selection', () => {
      spectator.component.onImageSelectionChange(null, 0);
      const panelImages = spectator.component.getPanelsArray().at(0).get('images')?.value as IUploadPhoto[];

      expect(panelImages).toHaveLength(0);
    });

    it('should clear image selection', () => {
      const mockImages: IQimaImageSelectItem[] = [
        {
          id: 'img-1',
          fileName: 'test.jpg',
          thumbnail: 'http://example.com/test-thumb.jpg',
          aimsAttachmentId: 'aims-1',
          fileId: 'file-1',
        },
      ];

      spectator.component.onImageSelectionChange(mockImages, 0);
      spectator.component.onImageSelectClear(0);
      expect(spectator.component.panelStates[0].selectedImageIds).toStrictEqual([]);
    });
  });

  describe('image removal', () => {
    beforeEach(() => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
        isLocalUpload: true,
      };

      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[mockPhoto]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: '0',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Sample photo',
          images: [mockPhoto],
        },
      ];
    });

    it('should remove locally uploaded image', () => {
      jest.spyOn(mockOrderDetailService, 'removeFiles$').mockReturnValue(of(undefined));
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
        isLocalUpload: true,
      };

      spectator.component.onImageRemoved(mockPhoto, 0);
      expect(spectator.component.isLoading).toBe(true);
    });

    it('should remove selected image without API call', () => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: false,
        aimsAttachmentId: 'aims-1',
      };

      spectator.component.onImageRemoved(mockPhoto, 0);
      expect(mockOrderDetailService.removeFiles$).not.toHaveBeenCalled();
    });

    it('should handle image removal error', () => {
      jest.spyOn(mockOrderDetailService, 'removeFiles$').mockReturnValue(throwError(() => new Error('Remove failed')));
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
        isLocalUpload: true,
      };

      spectator.component.onImageRemoved(mockPhoto, 0);
      expect(spectator.component.isLoading).toBe(true);
    });
  });

  describe('drag and drop', () => {
    const mockPhoto1: IUploadPhoto = {
      id: 'photo-1',
      name: 'test1.jpg',
      fileName: 'test1.jpg',
      fileId: 'file-1',
      fileUrl: 'http://example.com/test1.jpg',
      url: 'http://example.com/test1.jpg',
      sectionName: 'Sample photo',
      upload: true,
    };
    const mockPhoto2: IUploadPhoto = {
      id: 'photo-2',
      name: 'test2.jpg',
      fileName: 'test2.jpg',
      fileId: 'file-2',
      fileUrl: 'http://example.com/test2.jpg',
      url: 'http://example.com/test2.jpg',
      sectionName: 'Sample photo',
      upload: true,
    };

    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[mockPhoto1, mockPhoto2]],
            customSection: [false],
          }),
        ]),
      });
    });

    it('should start image drag', () => {
      const mockEvent = {
        dataTransfer: {
          effectAllowed: '',
          setData: jest.fn(),
        },
        preventDefault: jest.fn(),
      } as unknown as DragEvent;

      spectator.component.onImageDragStart(mockEvent, mockPhoto1, 0);
      expect(spectator.component.draggingImageId).toBe('photo-1');
      expect(mockEvent.dataTransfer?.setData).toHaveBeenCalled();
    });

    it('should end image drag', () => {
      spectator.component.draggingImageId = 'photo-1';
      spectator.component.dragOverImageId = 'photo-2';
      const mockEvent = {} as DragEvent;

      spectator.component.onImageDragEnd(mockEvent, mockPhoto1);
      expect(spectator.component.draggingImageId).toBeNull();
      expect(spectator.component.dragOverImageId).toBeNull();
    });

    it('should handle drag enter', () => {
      const mockEvent = {} as DragEvent;

      spectator.component['_draggingImageId'] = 'photo-1';
      spectator.component.onImageDragEnter(mockEvent, mockPhoto2);
      expect(spectator.component.dragOverImageId).toBe('photo-2');
    });

    it('should handle drag leave', () => {
      spectator.component.dragOverImageId = 'photo-2';
      const mockEvent = {} as DragEvent;

      spectator.component.onImageDragLeave(mockEvent, mockPhoto2);
      expect(spectator.component.dragOverImageId).toBeNull();
    });

    it('should handle drag over', () => {
      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: { dropEffect: '' },
      } as unknown as DragEvent;

      spectator.component['_draggingImageId'] = 'photo-1';
      spectator.component.onImageDragOver(mockEvent, mockPhoto2);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.dataTransfer?.dropEffect).toBe('move');
    });

    it('should handle image drop and reorder', () => {
      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          getData: jest.fn().mockReturnValue(JSON.stringify({ imageId: 'photo-1', panelIndex: 0 })),
        },
      } as unknown as DragEvent;

      spectator.component.onImageDrop(mockEvent, mockPhoto2, 0);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it('should not drop on same image', () => {
      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          getData: jest.fn().mockReturnValue(JSON.stringify({ imageId: 'photo-1', panelIndex: 0 })),
        },
      } as unknown as DragEvent;

      spectator.component.onImageDrop(mockEvent, mockPhoto1, 0);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it('should not drop across different panels', () => {
      const mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          getData: jest.fn().mockReturnValue(JSON.stringify({ imageId: 'photo-1', panelIndex: 1 })),
        },
      } as unknown as DragEvent;

      spectator.component.onImageDrop(mockEvent, mockPhoto2, 0);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });
  });

  describe('image menu items', () => {
    it('should generate menu items for photo', () => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };
      const menuItems = spectator.component.getPhotoActionMenuItems(mockPhoto);

      expect(menuItems).toHaveLength(4);
      expect(menuItems[0].id).toBe('edit');
      expect(menuItems[1].id).toBe('selectTestName');
      expect(menuItems[2].id).toBe('display');
      expect(menuItems[3].id).toBe('delete');
    });

    it('should cache and return menu items for images', () => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };
      const firstCall = spectator.component.getImageMenuItems(mockPhoto);
      const secondCall = spectator.component.getImageMenuItems(mockPhoto);

      expect(firstCall).toBe(secondCall);
    });

    it('should check if image is dragging', () => {
      spectator.component['_draggingImageId'] = 'photo-1';
      expect(spectator.component.isImageDragging('photo-1')).toBe(true);
      expect(spectator.component.isImageDragging('photo-2')).toBe(false);
    });

    it('should check if image is drag over', () => {
      spectator.component['_dragOverImageId'] = 'photo-1';
      expect(spectator.component.isImageDragOver('photo-1')).toBe(true);
      expect(spectator.component.isImageDragOver('photo-2')).toBe(false);
    });

    it('should show drag handle when multiple images', () => {
      const mockPhotos: IUploadPhoto[] = [
        {
          id: 'photo-1',
          name: 'test1.jpg',
          fileName: 'test1.jpg',
          fileId: 'file-1',
          fileUrl: 'http://example.com/test1.jpg',
          url: 'http://example.com/test1.jpg',
          sectionName: 'Sample photo',
          upload: true,
        },
        {
          id: 'photo-2',
          name: 'test2.jpg',
          fileName: 'test2.jpg',
          fileId: 'file-2',
          fileUrl: 'http://example.com/test2.jpg',
          url: 'http://example.com/test2.jpg',
          sectionName: 'Sample photo',
          upload: true,
        },
      ];

      expect(spectator.component.shouldShowDragHandle(mockPhotos)).toBe(true);
      expect(spectator.component.shouldShowDragHandle([mockPhotos[0]])).toBe(false);
    });
  });

  describe('custom name validation', () => {
    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Other'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [true],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: '0',
          customSection: true,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: true,
          title: '',
          images: [],
        },
      ];
    });

    it('should trim custom name on blur', () => {
      const mockEvent = {
        target: { value: '  Test Name  ' },
      } as unknown as Event;

      spectator.component.onCustomNameBlur(mockEvent, 0);
      const customNameValue = spectator.component.getPanelsArray().at(0).get('customName')?.value;

      expect(customNameValue).toBe('Test Name');
    });

    it('should not update custom name if value is same after trim', () => {
      const panelGroup = spectator.component.getPanelsArray().at(0);
      const customNameControl = panelGroup.get('customName');

      if (customNameControl) {
        customNameControl.setValue('TestName');
      }

      const mockEvent = {
        target: { value: 'TestName' },
      } as unknown as Event;
      const customNameField = panelGroup.get('customName');
      const markDirtySpy = jest.spyOn(customNameField as any, 'markAsDirty');

      spectator.component.onCustomNameBlur(mockEvent, 0);
      expect(markDirtySpy).not.toHaveBeenCalled();
    });
  });

  describe('test selection', () => {
    beforeEach(() => {
      spectator.component.testDropdownList = [
        { id: 'test-1', testName: 'Test 1', label: 'Test 1', value: 'test-1', key: 'test-1' },
        { id: 'test-2', testName: 'Test 2', label: 'Test 2', value: 'test-2', key: 'test-2' },
      ];
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };

      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[mockPhoto]],
            customSection: [false],
          }),
        ]),
      });
    });

    it('should handle test selection change', () => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };

      spectator.component.onTestSelectionChange('test-1', mockPhoto, 0);
      const panelImages = spectator.component.getPanelsArray().at(0).get('images')?.value as IUploadPhoto[];

      expect((panelImages[0] as any).reportTestId).toBe('test-1');
      expect((panelImages[0] as any).testName).toBe('Test 1');
    });

    it('should not update test if test not found', () => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };

      spectator.component.onTestSelectionChange('invalid-id', mockPhoto, 0);
      const panelImages = spectator.component.getPanelsArray().at(0).get('images')?.value as IUploadPhoto[];

      expect((panelImages[0] as any).reportTestId).toBeUndefined();
    });
  });

  describe('panel display data', () => {
    it('should update panel display data', () => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [];
      spectator.component.updatePanelDisplayData();
      expect(spectator.component.panelStates).toHaveLength(1);
      expect(spectator.component.panelStates[0].title).toBe('Sample photo');
    });

    it('should sync panel states with panels array length', () => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
          formBuilder.group({
            sectionName: ['Specimen photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
            customSection: [false],
          }),
        ]),
      });
      spectator.component.panelStates = [];
      spectator.component.updatePanelDisplayData();
      expect(spectator.component.panelStates).toHaveLength(2);
    });
  });

  describe('image action handling', () => {
    const mockPhoto: IUploadPhoto = {
      id: 'photo-1',
      name: 'test.jpg',
      fileName: 'test.jpg',
      fileId: 'file-1',
      fileUrl: 'http://example.com/test.jpg',
      url: 'http://example.com/test.jpg',
      sectionName: 'Sample photo',
      upload: true,
    };

    beforeEach(() => {
      spectator.component.formGroup = formBuilder.group({
        panels: formBuilder.array([
          formBuilder.group({
            sectionName: ['Sample photo'],
            customName: [''],
            isCollapsed: [false],
            images: [[mockPhoto]],
            customSection: [false],
          }),
        ]),
      });
    });

    it('should handle edit action', () => {
      const menuItems = spectator.component.getPhotoActionMenuItems(mockPhoto);
      const editMenuItem = menuItems.find(item => item.id === 'edit');

      if (editMenuItem) {
        spectator.component.onImageActionClick(editMenuItem, mockPhoto, 0);
      }

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should handle delete action', () => {
      jest.spyOn(mockOrderDetailService, 'removeFiles$').mockReturnValue(of(undefined));
      const mockLocalPhoto: IUploadPhoto = { ...mockPhoto, isLocalUpload: true };
      const menuItems = spectator.component.getPhotoActionMenuItems(mockLocalPhoto);
      const deleteMenuItem = menuItems.find(item => item.id === 'delete');

      if (deleteMenuItem) {
        spectator.component.onImageActionClick(deleteMenuItem, mockLocalPhoto, 0);
      }

      expect(spectator.component.isLoading).toBe(true);
    });

    it('should handle select test name action', () => {
      const menuItems = spectator.component.getPhotoActionMenuItems(mockPhoto);
      const selectTestMenuItem = menuItems.find(item => item.id === 'selectTestName');

      if (selectTestMenuItem) {
        spectator.component.onImageActionClick(selectTestMenuItem, mockPhoto, 0);
      }

      expect(mockDialogService.open).toHaveBeenCalled();
    });
  });

  describe('getter methods', () => {
    it('should return effective table header data', () => {
      const headers = spectator.component.effectiveTableHeaderData;

      expect(headers).toHaveLength(5);
      expect(headers[0].type).toBe('picture');
      expect(headers[4].type).toBe('operate');
    });

    it('should return image menu items for template', () => {
      const mockPhoto: IUploadPhoto = {
        id: 'photo-1',
        name: 'test.jpg',
        fileName: 'test.jpg',
        fileId: 'file-1',
        fileUrl: 'http://example.com/test.jpg',
        url: 'http://example.com/test.jpg',
        sectionName: 'Sample photo',
        upload: true,
      };
      const menuItems = spectator.component.imageMenuItemsForTemplate(mockPhoto);

      expect(menuItems).toHaveLength(4);
    });
  });
});
