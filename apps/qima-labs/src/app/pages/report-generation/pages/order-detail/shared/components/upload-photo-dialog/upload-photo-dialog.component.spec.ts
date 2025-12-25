import { UploadPhotoDialogComponent } from './upload-photo-dialog.component';
import { IUploadPanel } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IUploadPhoto, IUploadPhotoSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-photo.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { MasterDataService } from '@qima-labs/app/shared/services/master-data-services/master-data.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaMimeType, EQimaSnackbarType, IQimaFile } from '@qima/ngx-qima';
import { BehaviorSubject, of, throwError } from 'rxjs';

describe('uploadPhotoDialogComponent', () => {
  let spectator: Spectator<UploadPhotoDialogComponent>;
  let mockDialogRef: DialogRef<unknown>;
  let mockRouter: Router;
  let mockAppSnackbarService: AppSnackbarService;
  let mockTranslateService: TranslateService;
  let mockMasterDataService: MasterDataService;
  let mockOrderDetailService: OrderDetailService;

  const mockDialogData: IAbstractTableDialog = {
    title: 'Test Dialog',
    dialogFormData: [],
    masterDataId: 'test-master-data-id',
    extraIds: ['test-extra-id'],
    originData: [] as unknown as Record<string, unknown>,
    isLoading$: new BehaviorSubject<boolean>(false),
  };

  const mockImageDropdownList: IUploadPhotoSection[] = [
    {
      id: 'group1',
      title: 'Group 1',
      default: false,
      fileName: null,
      url: null,
      children: [
        {
          id: 'image1',
          fileName: 'image1.jpg',
          title: 'Image 1',
          url: 'http://example.com/image1.jpg',
          default: false,
          children: null,
        },
      ],
    },
  ];

  const createComponent = createComponentFactory({
    component: UploadPhotoDialogComponent,
    imports: [NoopAnimationsModule, ...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: DialogRef,
        useValue: {
          close: jest.fn(),
          afterClosed$: jest.fn().mockReturnValue(of(true)),
        },
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      },
      {
        provide: Router,
        useValue: {
          url: '/test/add',
          navigate: jest.fn().mockReturnValue(Promise.resolve(true)),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
        },
      },
      {
        provide: MasterDataService,
        useValue: {
          getSelectListData$: jest.fn(),
          getGeneralInfoTestInfoListNew$: jest.fn().mockReturnValue(
            of([
              {
                key: 'REPORT_PHOTO_SECTION',
                selectConfigValueList: [
                  { id: 'section1', value: 'Section 1' },
                  { id: 'section2', value: 'Section 2' },
                  { id: 'other', value: 'Other' },
                ],
              },
            ])
          ),
        },
      },
      {
        provide: OrderDetailService,
        useValue: {
          getImageDropdownList$: jest.fn().mockReturnValue(of(mockImageDropdownList)),
          uploadFile$: jest.fn().mockReturnValue(of([])),
          removeFiles$: jest.fn().mockReturnValue(of(undefined)),
        },
      },
      {
        provide: FileUploadUtilService,
        useValue: {
          getAcceptType: jest.fn().mockReturnValue([EQimaMimeType.IMAGE_JPEG, EQimaMimeType.IMAGE_PNG]),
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
    jest.clearAllMocks();

    // Re-mock getSelectListDataNew$ to ensure it returns a proper Observable
    const getSelectListDataNewModule = require('@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/functions/get-select-list-data.function');
    jest.spyOn(getSelectListDataNewModule, 'getSelectListDataNew$').mockReturnValue(
      of({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        REPORT_PHOTO_SECTION: [
          {
            id: 'section1',
            key: 'section1',
            name: 'Section 1',
            value: 'section1',
            level: 0,
            label: 'Section 1',
            disabled: false,
          },
          {
            id: 'section2',
            key: 'section2',
            name: 'Section 2',
            value: 'section2',
            level: 0,
            label: 'Section 2',
            disabled: false,
          },
          { id: 'other', key: 'Other', name: 'Other', value: 'Other', level: 0, label: 'Other', disabled: false },
        ],
      })
    );

    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef);
    mockRouter = spectator.inject(Router);
    mockAppSnackbarService = spectator.inject(AppSnackbarService);
    mockTranslateService = spectator.inject(TranslateService);
    mockMasterDataService = spectator.inject(MasterDataService);
    mockOrderDetailService = spectator.inject(OrderDetailService);

    // Mock TranslateService methods if needed
    if (mockTranslateService) {
      jest.spyOn(mockTranslateService, 'instant').mockImplementation((key: string | string[]) => (typeof key === 'string' ? key : key[0]));
      jest.spyOn(mockTranslateService, 'get').mockImplementation((key: string | string[]) => of(typeof key === 'string' ? key : key[0]));
      jest.spyOn(mockTranslateService, 'stream').mockImplementation((key: string | string[]) => of(typeof key === 'string' ? key : key[0]));
    }

    // Ensure service methods return observables
    (mockMasterDataService.getGeneralInfoTestInfoListNew$ as jest.Mock).mockReturnValue(
      of([
        {
          key: 'REPORT_PHOTO_SECTION',
          selectConfigValueList: [
            { id: 'section1', value: 'Section 1' },
            { id: 'section2', value: 'Section 2' },
            { id: 'other', value: 'Other' },
          ],
        },
      ])
    );
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should initialize component and set isAddRoute based on router url', () => {
      jest.spyOn(spectator.component as any, '_init').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_watch').mockImplementation(jest.fn());

      spectator.component.ngOnInit();

      expect(spectator.component.isAddRoute).toBe(true);
      expect((spectator.component as any)._init).toHaveBeenCalled();
      expect((spectator.component as any)._watch).toHaveBeenCalled();
    });

    it('should set isAddRoute to false when url does not include /add', () => {
      Object.defineProperty(mockRouter, 'url', { value: '/test/edit', configurable: true });
      jest.spyOn(spectator.component as any, '_init').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_watch').mockImplementation(jest.fn());

      spectator.component.ngOnInit();

      expect(spectator.component.isAddRoute).toBe(false);
    });
  });

  describe('close', () => {
    it('should close dialog with false', () => {
      const closeSpy = jest.spyOn(mockDialogRef, 'close');

      spectator.component.close();

      expect(closeSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('submit', () => {
    it('should close dialog with processed panels data when form is valid', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: ['  Custom Name  '],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      const closeSpy = jest.spyOn(mockDialogRef, 'close');

      spectator.component.submit();

      expect(closeSpy).toHaveBeenCalled();
      const calledWith = closeSpy.mock.calls[0][0] as IUploadPanel[];
      expect(calledWith).toHaveLength(1);
      expect(calledWith[0].customName).toBe('Custom Name');
      expect(calledWith[0].customSection).toBe(false);
    });

    it('should set customSection to true when sectionName is Other', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['Other'],
            customName: ['Custom'],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      const closeSpy = jest.spyOn(mockDialogRef, 'close');

      spectator.component.submit();

      const calledWith = closeSpy.mock.calls[0][0] as IUploadPanel[];
      expect(calledWith[0].customSection).toBe(true);
    });
  });

  describe('addSection', () => {
    it('should add a new section panel', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([]),
      });
      jest.spyOn(spectator.component as any, '_createPanelGroup').mockReturnValue(
        spectator.inject(FormBuilder).group({
          sectionName: [''],
          customName: [''],
          isCollapsed: [false],
          images: [[]],
        })
      );
      jest.spyOn(spectator.component, 'updatePanelDisplayData').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_updateAvailableSections').mockImplementation(jest.fn());

      spectator.component.addSection();

      expect(spectator.component.getPanelsArray()).toHaveLength(1);
      expect(spectator.component.updatePanelDisplayData).toHaveBeenCalled();
    });
  });

  describe('removeSection', () => {
    it('should remove section panel at given index', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
          spectator.inject(FormBuilder).group({
            sectionName: ['section2'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      jest.spyOn(spectator.component, 'updatePanelDisplayData').mockImplementation(jest.fn());
      jest.spyOn(spectator.component as any, '_updateAvailableSections').mockImplementation(jest.fn());

      spectator.component.removeSection(0);

      expect(spectator.component.getPanelsArray()).toHaveLength(1);
      expect(spectator.component.formGroup.dirty).toBe(true);
    });

    it('should not remove section when index is out of bounds', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });

      spectator.component.removeSection(10);

      expect(spectator.component.getPanelsArray()).toHaveLength(1);
    });
  });

  describe('removeSectionById', () => {
    it('should remove section panel by id', () => {
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
        {
          id: 'panel2',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Panel 2',
          images: [],
        },
      ];
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
          spectator.inject(FormBuilder).group({
            sectionName: ['section2'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      jest.spyOn(spectator.component, 'removeSection').mockImplementation(jest.fn());

      spectator.component.removeSectionById('panel1');

      expect(spectator.component.removeSection).toHaveBeenCalledWith(0);
    });

    it('should not remove section when id is empty', () => {
      jest.spyOn(spectator.component, 'removeSection').mockImplementation(jest.fn());

      spectator.component.removeSectionById('');

      expect(spectator.component.removeSection).not.toHaveBeenCalled();
    });
  });

  describe('onPanelCollapsed', () => {
    it('should toggle panel collapsed state', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
      ];

      spectator.component.onPanelCollapsed(0);

      const panel = spectator.component.getPanelsArray().at(0);
      expect(panel.get('isCollapsed')?.value).toBe(true);
      expect(spectator.component.panelStates[0].isCollapsed).toBe(true);
    });
  });

  describe('onSelectFilesChange', () => {
    it('should filter out files larger than 10MB', () => {
      const largeFile: IQimaFile = {
        name: 'large.jpg',
        size: 1024 * 1024 * 11,
        url: 'http://example.com/large.jpg',
        lastModified: 0,
        webkitRelativePath: '',
        type: 'image/jpeg',
        arrayBuffer: jest.fn(),
        slice: jest.fn(),
        stream: jest.fn(),
        text: jest.fn(),
        bytes: jest.fn().mockReturnValue(Promise.resolve(new Uint8Array())),
      };
      const showSnackbarSpy = jest.spyOn(mockAppSnackbarService, 'showSnackbar');
      jest.spyOn(mockTranslateService, 'instant').mockReturnValue('File size limit exceeded');

      spectator.component.onSelectFilesChange([largeFile], 0);

      expect(showSnackbarSpy).toHaveBeenCalledWith('File size limit exceeded', EQimaSnackbarType.ERROR, 3000);
      expect(mockOrderDetailService.uploadFile$).not.toHaveBeenCalled();
    });

    it('should handle upload error', () => {
      const validFile: IQimaFile = {
        name: 'test.jpg',
        size: 1024 * 1024 * 2,
        url: 'http://example.com/test.jpg',
        lastModified: 0,
        webkitRelativePath: '',
        type: 'image/jpeg',
        arrayBuffer: jest.fn(),
        slice: jest.fn(),
        stream: jest.fn(),
        text: jest.fn(),
        bytes: jest.fn().mockReturnValue(Promise.resolve(new Uint8Array())),
      };
      spectator.component.isLoading = false;
      jest.spyOn(mockOrderDetailService, 'uploadFile$').mockReturnValue(throwError(() => new Error('Upload failed')));

      spectator.component.onSelectFilesChange([validFile], 0);

      // Observable completes synchronously with throwError(), so we can check immediately
      expect(spectator.component.isLoading).toBe(true);
    });

    it('should not upload when no valid files', () => {
      const largeFile: IQimaFile = {
        name: 'large.jpg',
        size: 1024 * 1024 * 11,
        url: 'http://example.com/large.jpg',
        lastModified: 0,
        webkitRelativePath: '',
        type: 'image/jpeg',
        arrayBuffer: jest.fn(),
        slice: jest.fn(),
        stream: jest.fn(),
        text: jest.fn(),
        bytes: jest.fn().mockReturnValue(Promise.resolve(new Uint8Array())),
      };

      spectator.component.onSelectFilesChange([largeFile], 0);

      expect(mockOrderDetailService.uploadFile$).not.toHaveBeenCalled();
    });
  });

  describe('onImageSelectionChange', () => {
    it('should update panel images when images are selected', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
      ];
      const selectedImages = [
        {
          id: 'image1',
          fileName: 'image1.jpg',
          thumbnail: 'http://example.com/thumb1.jpg',
          thumbnailUrls: {
            small: 'http://example.com/thumb1-small.jpg',
            medium: 'http://example.com/thumb1-medium.jpg',
            large: 'http://example.com/thumb1-large.jpg',
          },
          aimsAttachmentId: 'aims1',
          fileId: 'file1',
        },
      ];
      jest.spyOn(spectator.component as any, '_updatePanelImagesForType').mockImplementation(jest.fn());

      spectator.component.onImageSelectionChange(selectedImages, 0);

      expect(spectator.component.panelStates[0].selectedImageIds).toHaveLength(1);
      expect(spectator.component.panelStates[0].selectedImageIds?.[0]).toBe('image1');
      expect(spectator.component.formGroup.dirty).toBe(true);
    });

    it('should handle null selection', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: ['image1'],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
      ];
      jest.spyOn(spectator.component as any, '_updatePanelImagesForType').mockImplementation(jest.fn());

      spectator.component.onImageSelectionChange(null, 0);

      expect(spectator.component.panelStates[0].selectedImageIds).toHaveLength(0);
    });
  });

  describe('onImageSelectClear', () => {
    it('should clear selected images for panel', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: ['image1', 'image2'],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
      ];
      jest.spyOn(spectator.component as any, '_updatePanelImagesForType').mockImplementation(jest.fn());

      spectator.component.onImageSelectClear(0);

      expect(spectator.component.panelStates[0].selectedImageIds).toHaveLength(0);
      expect(spectator.component.formGroup.dirty).toBe(true);
    });
  });

  describe('onImagesChange', () => {
    it('should update images in form control', () => {
      const mockImages: IUploadPhoto[] = [
        {
          id: 'img1',
          name: 'image1.jpg',
          url: 'http://example.com/img1.jpg',
          fileId: 'file1',
          fileName: 'image1.jpg',
          fileUrl: 'http://example.com/img1.jpg',
          sectionName: '',
          upload: true,
        },
      ];
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
      ];

      spectator.component.onImagesChange(mockImages, 0);

      const panel = spectator.component.getPanelsArray().at(0);
      const imagesControl = panel.get('images');
      expect(imagesControl?.value).toStrictEqual(mockImages);
      expect(imagesControl?.touched).toBe(true);
      expect(spectator.component.panelStates[0].images).toStrictEqual(mockImages);
    });
  });

  describe('onCustomNameBlur', () => {
    it('should trim whitespace from custom name', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['Other'],
            customName: ['  Custom Name  '],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });
      const mockEvent = {
        target: { value: '  Custom Name  ' },
      } as unknown as Event;
      jest.spyOn(spectator.component as any, '_updateCustomNameValidation').mockImplementation(jest.fn());

      spectator.component.onCustomNameBlur(mockEvent, 0);

      const panel = spectator.component.getPanelsArray().at(0);
      const customNameControl = panel.get('customName');
      expect(customNameControl?.value).toBe('Custom Name');
      expect(customNameControl?.dirty).toBe(true);
    });
  });

  describe('onImageRemoved', () => {
    it('should remove non-locally uploaded image without API call', () => {
      const mockImage: IUploadPhoto = {
        id: 'img1',
        name: 'image1.jpg',
        url: 'http://example.com/img1.jpg',
        fileId: 'file1',
        fileName: 'image1.jpg',
        fileUrl: 'http://example.com/img1.jpg',
        sectionName: '',
        upload: false,
        isLocalUpload: false,
      };
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [mockImage],
          }),
        ]),
      });
      jest.spyOn(spectator.component as any, '_removeSelectedImageFromPanel').mockImplementation(jest.fn());

      spectator.component.onImageRemoved(mockImage, 0);

      expect(mockOrderDetailService.removeFiles$).not.toHaveBeenCalled();
      expect((spectator.component as any)._removeSelectedImageFromPanel).toHaveBeenCalled();
    });

    it('should handle remove error', () => {
      const mockImage: IUploadPhoto = {
        id: 'img1',
        name: 'image1.jpg',
        url: 'http://example.com/img1.jpg',
        fileId: 'file1',
        fileName: 'image1.jpg',
        fileUrl: 'http://example.com/img1.jpg',
        sectionName: '',
        upload: true,
        isLocalUpload: true,
      };
      spectator.component.isLoading = false;
      jest.spyOn(mockOrderDetailService, 'removeFiles$').mockReturnValue(throwError(() => new Error('Remove failed')));

      spectator.component.onImageRemoved(mockImage, 0);

      // Observable completes synchronously with throwError(), so we can check immediately
      expect(spectator.component.isLoading).toBe(true);
    });
  });

  describe('updatePanelDisplayData', () => {
    it('should update panel display data', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [],
          }),
        ]),
      });
      spectator.component.sectionArray = [
        { label: 'Section 1', value: 'section1' },
        { label: 'Other', value: 'Other' },
      ];
      spectator.component.panelStates = [];

      spectator.component.updatePanelDisplayData();

      expect(spectator.component.panelStates).toHaveLength(1);
      expect(spectator.component.panelStates[0].title).toBe('Section 1');
    });

    it('should sync panelStates length with panels array', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [],
          }),
          spectator.inject(FormBuilder).group({
            sectionName: ['section2'],
            customName: [''],
            isCollapsed: [false],
            images: [],
          }),
        ]),
      });
      spectator.component.panelStates = [
        {
          id: 'panel1',
          customSection: false,
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: 'Panel 1',
          images: [],
        },
      ];

      spectator.component.updatePanelDisplayData();

      expect(spectator.component.panelStates).toHaveLength(2);
    });
  });

  describe('getPanelsArray', () => {
    it('should return panels FormArray', () => {
      spectator.component.formGroup = spectator.inject(FormBuilder).group({
        panels: spectator.inject(FormBuilder).array([
          spectator.inject(FormBuilder).group({
            sectionName: ['section1'],
            customName: [''],
            isCollapsed: [false],
            images: [[]],
          }),
        ]),
      });

      const panelsArray = spectator.component.getPanelsArray();

      expect(panelsArray).toBeDefined();
      expect(panelsArray).toHaveLength(1);
    });
  });

  describe('_watch', () => {
    it('should watch for loading state changes', () => {
      const isLoading$ = new BehaviorSubject<boolean>(false);
      spectator.component.dialogData.isLoading$ = isLoading$;

      spectator.component['_watch']();
      isLoading$.next(true);

      expect(spectator.component.isConfirmButtonLoading).toBe(true);
    });
  });
});
