import { IPhotoManage, IPhotoManageData } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.interface';
import {
  DEFAULT_PHOTO_SECTION_NAMES,
  FORBIDDEN_PHOTO_SECTION_NAMES,
  PHOTO_SECTION_FAILURE,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/constants/photo-section.constants';
import { IUploadPanel } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IPanelState, IUploadPhoto, IUploadPhotoSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-photo.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { PhotoManageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/photo-manage.service';
import { getSelectListDataNew$ } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/functions/get-select-list-data.function';
import { IGeneralInfoTestInfoNew, IParameterInfo } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { FormDialogModalComponent } from '@qima-labs/app/pages/test-set-up/shared/components/form-dialog-modal/form-dialog-modal.component';
import { IFormControl, IListData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/form-control.interface';
import { DropdownButtonComponent, IDropdownButtonMenuItem } from '@qima-labs/app/shared/components/dropdown-button/dropdown-button.component';
import { EThumbnailSize, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { ImageSelectComponent } from '@qima-labs/app/shared/components/image-select/image-select.component';
import { IQimaImageSelectGroup, IQimaImageSelectItem } from '@qima-labs/app/shared/components/image-select/qima-image-select-config.interface';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { IImageItem } from '@qima-labs/app/shared/models/interfaces/image-item.interface';
import { MasterDataService } from '@qima-labs/app/shared/services/master-data-services/master-data.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { DatePipe, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EQimaMimeType,
  EQimaSnackbarType,
  IQimaFile,
  IQimaTreeNode,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputFileSelectModule,
  QimaInputSelectModule,
  QimaInputTextareaModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaPanelModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { debounceTime, forkJoin, Observable, Subject } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-photo-manage-modal',
  imports: [
    DialogCommonModule,
    FormsModule,
    NgIf,
    QimaButtonModule,
    QimaInputCheckboxModule,
    QimaInputTextModule,
    QimaInputTextareaModule,
    TranslateModule,
    ReactiveFormsModule,
    QimaPanelModule,
    QimaInputSelectModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    QimaButtonIconModule,
    QimaInputFileSelectModule,
    QimaIconModule,
    LoadingDirective,
    ImageSelectComponent,
    QimaTooltipDirectiveModule,
    DropdownButtonComponent,
    ImagePreviewComponent,
    DatePipe,
    DialogHeaderModule,
  ],
  providers: [FileUploadUtilService, MasterDataService, OrderDetailService, UploadService, PhotoManageService],
  templateUrl: './photo-manage-modal.component.html',
  styleUrl: './photo-manage-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('panelAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateY(-20px) scale(0.95)',
          height: '0px',
        }),
        animate(
          '150ms ease-out',
          style({
            opacity: 1,
            transform: 'translateY(0) scale(1)',
            height: '*',
          })
        ),
      ]),
      transition(':leave', [
        style({
          opacity: 1,
          transform: 'translateY(0) scale(1)',
          height: '*',
        }),
        animate(
          '200ms ease-in',
          style({
            opacity: 0,
            transform: 'translateY(-10px) scale(0.95)',
            height: '0px',
          })
        ),
      ]),
    ]),
    trigger('customNameAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateY(-10px)',
          height: '0px',
        }),
        animate(
          '200ms ease-out',
          style({
            opacity: 1,
            transform: 'translateY(0)',
            height: '*',
          })
        ),
      ]),
      transition(':leave', [
        style({
          opacity: 1,
          transform: 'translateY(0)',
          height: '*',
        }),
        animate(
          '150ms ease-in',
          style({
            opacity: 0,
            transform: 'translateY(-5px)',
            height: '0px',
          })
        ),
      ]),
    ]),
  ],
})
export class PhotoManageModalComponent implements OnInit {
  public isLoading: boolean = false;
  public isConfirmButtonLoading: boolean = false;
  public isDataInit: boolean = false;
  public formGroup: FormGroup = new FormGroup([]);
  public panelStates: IPanelState[] = [];
  public testIdInModal: string = '';
  // the testName
  public testNameInModal: string = '';

  public selectListData: Record<string, IParameterInfo[]> = {};

  public sectionArray: { label: string; value: string }[] = [];

  // Available sections for each panel (excludes already selected sections)
  public availableSectionsForPanels: { label: string; value: string }[][] = [];

  public accept: EQimaMimeType[] = this._fileUploadUtilService.getAcceptType('image');

  // Image dropdown data from API
  public imageDropdownList: IQimaImageSelectGroup[] = [];

  // Test dropdown data from API
  public testDropdownList: (IListData & { id: string; testName: string })[] = [];

  public thumbnailSize = EThumbnailSize;

  public largeHoleIcon = LOCAL_IMAGES.largeHoleIcon;
  public largeIcon = LOCAL_IMAGES.largeIcon;

  public defaultMenuItems: IDropdownButtonMenuItem[] = [];
  // Template state properties
  public draggingImageId: string | null = null;
  public dragOverImageId: string | null = null;
  public panelDragHandleVisibility: boolean[] = [];
  // Map to store menu items for each image
  private readonly _imageMenuItemsMap = new Map<string, IDropdownButtonMenuItem[]>();
  // Default table header configuration
  private readonly _defaultTableHeaderData: IPhotoManageData[] = [
    {
      key: null,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.NAME',
      type: 'picture',
    },
    {
      key: 'testName',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.TEST_NAME',
      type: 'text',
    },
    {
      key: 'updateTime',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.UPLOAD_DATE',
      type: 'text',
      width: '90px',
    },
    {
      key: 'updateBy',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.UPLOAD_BY',
      type: 'text',
      width: '80px',
    },
    {
      key: null,
      label: null,
      type: 'operate',
      width: '40px',
    },
  ];

  private _panelIdCounter: number = 0;
  private readonly _specialCharacter: string = 'Other';
  private readonly _defaultSectionNames: readonly string[] = DEFAULT_PHOTO_SECTION_NAMES;
  private _isUpdatingValidation: boolean = false;
  private _isUpdatingAvailableSections: boolean = false;
  private _isUpdatingFormData: boolean = false;

  // Drag and drop state management
  private _draggingImageId: string | null = null;
  private _dragOverImageId: string | null = null;

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA) public readonly dialogData: IAbstractTableDialog,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaIcon: QimaIconService,
    private readonly _formBuilder: FormBuilder,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _fileUploadUtilService: FileUploadUtilService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _translateService: TranslateService,
    private readonly _service: MasterDataService,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _photoManageService: PhotoManageService,
    private readonly _dialog: DialogService
  ) {
    this._initializeMenuItems();
  }

  /**
   * Get table header configuration
   * @returns {IPhotoManageData[]} Table header configuration array
   * @public
   */
  public get effectiveTableHeaderData(): IPhotoManageData[] {
    return this._defaultTableHeaderData;
  }

  public get panelsControls(): FormGroup[] {
    return this.getPanelsArray().controls as FormGroup[];
  }

  /**
   * Get menu items for a specific image (computed property for template)
   * @returns {Function} Function that returns menu items for an image
   * @public
   */
  public get imageMenuItemsForTemplate(): (image: IUploadPhoto) => IDropdownButtonMenuItem[] {
    return (image: IUploadPhoto): IDropdownButtonMenuItem[] => {
      return this.getImageMenuItems(image);
    };
  }

  public ngOnInit(): void {
    this._init();
    this._watch();
  }

  /**
   * Close the dialog without saving
   * @private
   */
  public close(): void {
    this._dialogRef.close(false);
  }

  /**
   * Submit the form and close dialog with processed panels data
   * @private
   */
  public submit(): void {
    if (this.formGroup.valid) {
      const panelsData = this.formGroup.getRawValue().panels;
      // Process panels data: move images to photos and filter out empty panels
      const processedPanels = panelsData
        .map((panel: IUploadPanel): Record<string, unknown> => {
          const { images, ...restPanel } = panel;
          // Transform images to photos format with proper fileUrl structure
          const photos =
            (images as IUploadPhoto[])?.map((image: IUploadPhoto): Record<string, unknown> => {
              return {
                ...image,
                fileUrl: typeof image.fileUrl === 'string' ? { originalUrl: image.fileUrl } : image.fileUrl,
                sectionName: panel.sectionName, // Ensure sectionName matches the panel's sectionName
                testName: (image as unknown as Record<string, unknown>).testName || '', // Include testName
                reportTestId: (image as unknown as Record<string, unknown>).reportTestId || '', // Include reportTestId
              };
            }) || [];

          return {
            ...restPanel,
            customName: panel.customName ? panel.customName.trim() : panel.customName,
            customSection: panel.sectionName === this._specialCharacter,
            sectionName: panel.sectionName === this._specialCharacter ? (panel.customName ? panel.customName.trim() : '') : panel.sectionName,
            photos,
          };
        })
        .filter((panel: Record<string, unknown>): boolean => {
          // Filter out panels with no photos
          return Boolean(panel.photos && Array.isArray(panel.photos) && panel.photos.length > 0);
        });

      this.isLoading = true;
      this.isConfirmButtonLoading = true;

      this._photoManageService
        .savePhotos$(this.dialogData.extraIds ? (this.dialogData.extraIds[1] as string) : '', processedPanels)
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (): void => {
            this.isLoading = false;
            this.isConfirmButtonLoading = false;
            this._dialogRef.close(processedPanels);
            this._changeDetectorRef.markForCheck();
          },
          error: (): void => {
            this.isLoading = false;
            this.isConfirmButtonLoading = false;
            this._changeDetectorRef.markForCheck();
          },
        });
      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Add a new section panel to the form
   * @private
   */
  public addSection(): void {
    // Set update flag to prevent immediate valueChanges reactions
    this._isUpdatingFormData = true;

    try {
      const panelsArray = this.formGroup.get('panels') as FormArray;
      // Find the index of "Failure photo" panel to insert before it
      let insertIndex = panelsArray.length;

      for (let i = 0; i < panelsArray.length; i++) {
        const sectionName = panelsArray.at(i)?.get('sectionName')?.value;

        if (sectionName === PHOTO_SECTION_FAILURE) {
          insertIndex = i;
          break;
        }
      }

      // Create a custom section panel (not preset panel)
      const newPanelGroup = this._formBuilder.group({
        sectionName: [this._specialCharacter],
        customName: ['', [Validators.required, this._customNameForbiddenValidator()]],
        isCollapsed: [false],
        images: [[] as IUploadPhoto[]],
        customSection: [true], // Mark as custom section
      });
      // Add corresponding panel state
      const newState = {
        customSection: true,
        id: this._panelIdCounter.toString(),
        isCollapsed: false,
        selectedImageIds: [],
        showCustomName: true,
        title: this._specialCharacter,
        images: [],
      };

      // Insert the new panel and state at the calculated position
      panelsArray.insert(insertIndex, newPanelGroup);
      this.panelStates.splice(insertIndex, 0, newState);
      this._panelIdCounter++;

      // Set up validation for the new panel AFTER it's been inserted to get correct index
      newPanelGroup
        .get('sectionName')
        ?.valueChanges.pipe(untilDestroyed(this))
        .subscribe((value: string | null): void => {
          const customNameControl = newPanelGroup.get('customName');
          // Find the current index of this panel dynamically
          const currentIndex = panelsArray.controls.indexOf(newPanelGroup);

          if (currentIndex !== -1) {
            this._setCustomNameValidation(customNameControl, value, currentIndex);
          }
        });

      // Listen to customName changes to update panel title
      newPanelGroup
        .get('customName')
        ?.valueChanges.pipe(untilDestroyed(this))
        .subscribe((): void => {
          this.updatePanelDisplayData();
        });

      // Manually trigger updates once at the end
      this.updatePanelDisplayData();
      this._updateAvailableSections();
      this._changeDetectorRef.detectChanges();
    } finally {
      // Release the update flag
      this._isUpdatingFormData = false;
    }
  }

  /**
   * Remove a section panel by index
   * @param {number} index - The index of the panel to remove
   * @private
   */
  public removeSection(index: number): void {
    // Set update flag to prevent immediate valueChanges reactions
    this._isUpdatingFormData = true;

    try {
      const panelsArray = this.formGroup.get('panels') as FormArray;

      if (index >= 0 && index < panelsArray.length) {
        panelsArray.removeAt(index);

        // Manually remove the corresponding panelState to keep them in sync
        if (index < this.panelStates.length) {
          this.panelStates.splice(index, 1);
        }

        // Release the update flag before calling updatePanelDisplayData
        this._isUpdatingFormData = false;

        // Recalculate and sync panelStates
        this.updatePanelDisplayData();
        this._updateAvailableSections();

        // Mark form as modified
        this.formGroup.markAsDirty();

        this._changeDetectorRef.detectChanges();
      } else {
        this._isUpdatingFormData = false;
      }
    } catch (error) {
      console.error('[DEBUG] removeSection: Error during removal:', error);
      this._isUpdatingFormData = false;
    }
  }

  /**
   * Remove a section panel by ID
   * @param {string} id - The ID of the panel to remove
   * @private
   */
  public removeSectionById(id: string): void {
    if (!id) {
      return;
    }

    const panelIndex = this.panelStates.findIndex((state): boolean => state.id === id);

    if (panelIndex === -1) {
      return;
    }

    this.removeSection(panelIndex);
  }

  /**
   * Get the FormArray containing all panels
   * @returns {FormArray} The panels FormArray
   * @private
   */
  public getPanelsArray(): FormArray {
    return this.formGroup.get('panels') as FormArray;
  }

  /**
   * Handle panel collapse/expand toggle
   * @param {number} index - The index of the panel to toggle
   * @private
   */
  public onPanelCollapsed(index: number): void {
    const panelsArray = this.getPanelsArray();
    const control = panelsArray.controls[index];
    const currentState = control.get('isCollapsed')?.value;

    control.get('isCollapsed')?.setValue(!currentState);

    // Sync update panelStates
    if (this.panelStates[index]) {
      this.panelStates[index].isCollapsed = !currentState;
    }

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle file selection change for upload
   * @param {IQimaFile[]} files - Selected files to upload
   * @param {number} i - Panel index
   * @private
   */
  public onSelectFilesChange(files: IQimaFile[], i: number): void {
    files = files.filter((file): boolean => {
      // exclude files larger than 10M
      if (file.size > 1024 * 1024 * 10) {
        this._appSnackbarService.showSnackbar(
          this._translateService.instant('QIMA-LABS.TEST_SET_UP.TEST_DETAIL.TEST_LAB_INFO.FILE_LIMIT') as string,
          EQimaSnackbarType.ERROR,
          3000
        );

        return false;
      }

      return true;
    });

    if (!files.length) {
      return;
    }

    if (this.dialogData.masterDataId) {
      this.isLoading = true;
      this._orderDetailService
        .uploadFile$(this.dialogData.masterDataId, files, 'ReportTestPhoto')
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (response): void => {
            this.isLoading = false;
            // replace the url of the uploaded file with the local url
            files.forEach((file): void => {
              response.forEach((item): void => {
                if (item.fileName === file.name && item.fileSize === file.size) {
                  item.s3Url = file.url;
                }
              });
            });

            const newImages = response.map((file): IUploadPhoto => {
              return {
                fileId: file.id,
                id: file.id,
                fileName: file.fileName,
                name: file.fileName,
                fileUrl: file.s3Url,
                url: file.s3Url,
                fileSize: file.fileSize,
                sectionName: '',
                upload: true,
                isLocalUpload: true,
                testName: this.testNameInModal || '',
                reportTestId: this.testIdInModal || '',
              };
            });

            // Append new uploaded images to existing images instead of replacing
            this._appendUploadedImages(newImages, i);

            // Update panel display data to refresh drag handle visibility
            this.updatePanelDisplayData();

            // Mark form as modified
            this.formGroup.markAsDirty();

            // Trigger change detection
            this._changeDetectorRef.markForCheck();
          },
          error: (): void => {
            this.isLoading = false;
            this._changeDetectorRef.detectChanges();
          },
        });
    }

    // Convert files to IImageItem format
  }

  /**
   * Handle image selection change from dropdown
   * @param {IQimaImageSelectItem | IQimaImageSelectItem[] | null} selectedImages - Selected images from dropdown
   * @param {number} i - Panel index
   * @private
   */
  public onImageSelectionChange(selectedImages: IQimaImageSelectItem | IQimaImageSelectItem[] | null, i: number): void {
    // Convert to array format, empty array if null
    const imagesArray = !selectedImages ? [] : Array.isArray(selectedImages) ? selectedImages : [selectedImages];
    // Get current panel's existing images to preserve additional properties
    const panelsArray = this.getPanelsArray();
    const currentPanel = panelsArray.at(i);
    const existingImages: IUploadPhoto[] = currentPanel.get('images')?.value || [];
    // Convert selected image data to IUploadPhoto format, preserving existing properties
    const newImages = imagesArray.map((image): IUploadPhoto => {
      // Find existing image with same ID to preserve additional properties
      // Priority: match by aimsAttachmentId first, then by id
      const existingImage = existingImages.find(
        (existingImg): boolean => existingImg.aimsAttachmentId === image.aimsAttachmentId || existingImg.aimsAttachmentId === image.id || existingImg.id === image.id
      );
      // Base image data from selection
      const baseImageData = {
        aimsAttachmentId: image.aimsAttachmentId || image.id,
        fileId: image.fileId || '',
        id: image.id,
        fileName: image.fileName,
        name: image.fileName,
        fileUrl: image.thumbnail || '',
        url: image.thumbnail || '',
        sectionName: '',
        upload: false,
        isLocalUpload: false,
        testName: this.testNameInModal || '',
        reportTestId: this.testIdInModal || '',
      };

      // If existing image found, preserve additional properties
      if (existingImage) {
        const existingImageRecord = existingImage as unknown as Record<string, unknown>;
        const preservedImage = {
          ...baseImageData,
          // Preserve additional properties that might exist
          description: existingImage.description,
          testName: (existingImageRecord.testName as string) || this.testNameInModal || '',
          reportTestId: (existingImageRecord.reportTestId as string) || this.testIdInModal || '',
          updateTime: existingImageRecord.updateTime as string,
          updateBy: existingImageRecord.updateBy as string,
          largeImage: existingImageRecord.largeImage as boolean,
          // Preserve any other custom properties
          ...Object.fromEntries(
            Object.entries(existingImage).filter(
              ([key]): boolean =>
                ![
                  'aimsAttachmentId',
                  'fileId',
                  'id',
                  'fileName',
                  'name',
                  'fileUrl',
                  'url',
                  'sectionName',
                  'upload',
                  'isLocalUpload',
                  'testName',
                  'reportTestId',
                  'updateTime',
                  'updateBy',
                  'largeImage',
                ].includes(key)
            )
          ),
        } as IUploadPhoto;

        return preservedImage;
      }

      return baseImageData;
    });

    // Update selected image IDs list for current panel
    if (this.panelStates[i]) {
      this.panelStates[i].selectedImageIds = imagesArray.map((img): string => {
        return img.id;
      });
    }

    // Update panel images, only replace selected images
    this._updatePanelImagesForType(newImages, i, false);

    // Update panel display data to refresh drag handle visibility
    this.updatePanelDisplayData();

    // Mark form as modified
    this.formGroup.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Clear image selection for a panel
   * @param {number} i - Panel index
   * @private
   */
  public onImageSelectClear(i: number): void {
    // Clear selected image IDs list for current panel
    if (this.panelStates[i]) {
      this.panelStates[i].selectedImageIds = [];
    }

    // Clear all selected images in current panel, keep uploaded images
    this._updatePanelImagesForType([], i, false);

    // Update panel display data to refresh drag handle visibility
    this.updatePanelDisplayData();

    // Mark form as modified
    this.formGroup.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle images change in a panel
   * @param {IImageItem[]} images - Updated images array
   * @param {number} i - Panel index
   * @private
   */
  public onImagesChange(images: IImageItem[], i: number): void {
    // Get current panel's images FormControl
    const panelsArray = this.formGroup.get('panels') as FormArray;
    const currentPanel = panelsArray.at(i);
    const imagesControl = currentPanel.get('images');

    if (imagesControl) {
      // Update FormControl value
      imagesControl.setValue(images);
      // Mark as touched to trigger validation display
      imagesControl.markAsTouched();

      // Sync update image data in panelStates
      if (this.panelStates[i]) {
        this.panelStates[i].images = images;
      }
    }

    // Update panel display data to refresh drag handle visibility
    this.updatePanelDisplayData();

    // Mark form as modified
    this.formGroup.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle custom name input blur event to trim whitespace
   * @param {Event} event - Input blur event
   * @param {number} index - Panel index
   * @private
   */
  public onCustomNameBlur(event: Event, index: number): void {
    const target = event.target as HTMLInputElement;
    const trimmedValue = target.value.trim();
    // Get the form control and update its value
    const panelsArray = this.getPanelsArray();
    const panel = panelsArray.at(index);
    const customNameControl = panel.get('customName');

    if (customNameControl && customNameControl.value !== trimmedValue) {
      customNameControl.setValue(trimmedValue);
      customNameControl.markAsDirty();
    }

    // Update custom name validation for all panels to check uniqueness
    this._updateCustomNameValidation();
  }

  /**
   * Handle image removal
   * @param {IImageItem} image - Image to remove
   * @param {number} panelIndex - Index of the panel containing the image
   * @private
   */
  public onImageRemoved(image: IImageItem, panelIndex: number): void {
    // Determine the source of the image
    const uploadPhoto = image as IUploadPhoto;

    if (uploadPhoto.isLocalUpload) {
      // If it's a locally uploaded image, call API to delete
      this.isLoading = true;
      this._orderDetailService
        .removeFiles$([image.id as string])
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (): void => {
            this.isLoading = false;

            // After successful API call, remove image data from specific panel
            this._removeImageFromPanel(image, panelIndex);

            // Update panel display data
            this.updatePanelDisplayData();

            // Mark form as modified
            this.formGroup.markAsDirty();

            this._changeDetectorRef.detectChanges();
          },
          error: (): void => {
            this.isLoading = false;
            this._changeDetectorRef.detectChanges();
          },
        });
    } else {
      // If it's not a locally uploaded image, just remove it from the panel
      if (!uploadPhoto.upload) {
        // If it's a selected image, also deselect it from the selector
        this._removeSelectedImageFromPanel(uploadPhoto, panelIndex);
      } else {
        // If it's an uploaded image but not locally uploaded, just remove it from the panel
        this._removeImageFromPanel(image, panelIndex);
        this.updatePanelDisplayData();
        this.formGroup.markAsDirty();
        this._changeDetectorRef.detectChanges();
      }
    }
  }

  /**
   * Calculate and update panel display data
   * @private
   */
  public updatePanelDisplayData(): void {
    // Prevent recursive calls during form updates
    if (this._isUpdatingFormData) {
      return;
    }

    const panelsArray = this.getPanelsArray();

    // Ensure panelStates length matches panelsArray
    while (this.panelStates.length < panelsArray.length) {
      const newState = {
        customSection: false,
        id: this._panelIdCounter.toString(),
        isCollapsed: false,
        selectedImageIds: [],
        showCustomName: false,
        title: '',
        images: [],
      };

      this.panelStates.push(newState);
      this._panelIdCounter++;
    }

    // If panelStates length is greater than panelsArray, remove excess
    if (this.panelStates.length > panelsArray.length) {
      this.panelStates.splice(panelsArray.length);
    }

    // Ensure panelDragHandleVisibility length matches panelsArray
    while (this.panelDragHandleVisibility.length < panelsArray.length) {
      this.panelDragHandleVisibility.push(false);
    }

    // If panelDragHandleVisibility length is greater than panelsArray, remove excess
    if (this.panelDragHandleVisibility.length > panelsArray.length) {
      this.panelDragHandleVisibility.splice(panelsArray.length);
    }

    // Update display data for each panel
    for (let i = 0; i < panelsArray.length; i++) {
      const panel = panelsArray.at(i);
      const sectionNameValue = panel.get('sectionName')?.value;
      const customNameValue = panel.get('customName')?.value;
      const isCollapsedValue = panel.get('isCollapsed')?.value;
      const imagesValue = panel.get('images')?.value;
      // Update customSection - check if sectionName is "Other" or if we need to determine from customName
      const isCustomSection = sectionNameValue === this._specialCharacter;

      this.panelStates[i].customSection = isCustomSection;

      // Update showCustomName
      this.panelStates[i].showCustomName = isCustomSection;

      // Update isCollapsed
      this.panelStates[i].isCollapsed = isCollapsedValue || false;

      // Update title
      if (sectionNameValue === this._specialCharacter && customNameValue) {
        this.panelStates[i].title = customNameValue;
      } else {
        // For preset panels, use the sectionName directly; for dropdown selections, find in sectionArray
        if (typeof sectionNameValue === 'string' && this._defaultSectionNames.includes(sectionNameValue)) {
          this.panelStates[i].title = sectionNameValue;
        } else {
          const sectionItem = this.sectionArray.find((item): boolean => item.value === sectionNameValue);
          const title = sectionItem ? sectionItem.label : '';

          this.panelStates[i].title = title;
        }
      }

      // Update images
      this.panelStates[i].images = imagesValue || [];
      // Sync update selectedImageIds, extract image IDs from current images that are selected (not uploaded)
      const selectImages = (imagesValue || []).filter((img: IUploadPhoto): boolean => !img.upload);

      this.panelStates[i].selectedImageIds = selectImages.map((img: IUploadPhoto): string => this._getImageSelectId(img));

      // Update drag handle visibility for this panel
      this.panelDragHandleVisibility[i] = this.shouldShowDragHandle((imagesValue as IUploadPhoto[]) || []);
    }

    this._updateAvailableSections();
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle image action menu item click
   * @param {IDropdownButtonMenuItem} menuItem - Menu item
   * @param {IUploadPhoto} image - Image object
   * @param {number} panelIndex - Panel index
   * @public
   */
  public onImageActionClick(menuItem: IDropdownButtonMenuItem, image: IUploadPhoto, panelIndex: number): void {
    switch (menuItem.id) {
      case 'edit':
        this._handleEditPhotoDescription(image, panelIndex);
        break;
      case 'delete':
        this.onImageRemoved(image, panelIndex);
        break;
      case 'display':
        this._handleDisplayLargePhoto(image, panelIndex);
        break;
      case 'selectTestName':
        this._selectTestName(image, panelIndex);
        break;
      default:
        break;
    }
  }

  /**
   * @description Generate menu items for a specific photo based on its properties
   * @param {IUploadPhoto} photo - Photo object to generate menu for
   * @returns {IDropdownButtonMenuItem[]} Generated menu items
   * @public
   */
  public getPhotoActionMenuItems = (photo: IUploadPhoto): IDropdownButtonMenuItem[] => {
    const baseMenuItems: IDropdownButtonMenuItem[] = [
      {
        id: 'edit',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.EDIT_DESCRIPTION',
        iconName: this.qimaIcon.iconName.EDIT,
      },
      {
        id: 'selectTestName',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.SELECT_TEST',
        iconName: this.qimaIcon.iconName.SELECT,
      },
    ];
    // Dynamic display menu item based on largeImage property
    const photoWithLargeImage = photo as IUploadPhoto & { largeImage?: boolean };
    const displayMenuItem: IDropdownButtonMenuItem = photoWithLargeImage.largeImage
      ? {
          id: 'display',
          label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DISPLAY_REGULAR_PHOTO',
          iconName: this.qimaIcon.iconName.IMAGE,
          customIcon: undefined,
        }
      : {
          id: 'display',
          label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DISPLAY_LARGE_PHOTO',
          iconName: undefined,
          customIcon: this.largeHoleIcon,
        };
    const deleteMenuItem: IDropdownButtonMenuItem = {
      id: 'delete',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DELETE',
      iconName: this.qimaIcon.iconName.DELETE,
    };

    return [...baseMenuItems, displayMenuItem, deleteMenuItem];
  };

  /**
   * Get menu items for a specific image (for template use)
   * @param {IUploadPhoto} image - Image object
   * @returns {IDropdownButtonMenuItem[]} Menu items for the image
   * @public
   */
  public getImageMenuItems(image: IUploadPhoto): IDropdownButtonMenuItem[] {
    const imageId = image.id as string;

    // Check if we have cached menu items for this image
    if (this._imageMenuItemsMap.has(imageId)) {
      return this._imageMenuItemsMap.get(imageId) as IDropdownButtonMenuItem[];
    }

    // Generate menu items for this image
    const menuItems = this.getPhotoActionMenuItems(image);

    this._imageMenuItemsMap.set(imageId, menuItems);

    return menuItems;
  }

  /**
   * Get menu items for a specific image (simple property for template)
   * @param {IUploadPhoto} image - Image object
   * @returns {IDropdownButtonMenuItem[]} Menu items for the image
   * @public
   */
  public getImageMenuItemsForTemplate(image: IUploadPhoto): IDropdownButtonMenuItem[] {
    return this.getImageMenuItems(image);
  }

  /**
   * Check if an image is currently being dragged
   * @param {string} imageId - Image ID to check
   * @returns {boolean} Whether the image is being dragged
   * @public
   */
  public isImageDragging(imageId: string): boolean {
    return this._draggingImageId === imageId;
  }

  /**
   * Check if an image is currently being dragged over
   * @param {string} imageId - Image ID to check
   * @returns {boolean} Whether the image is being dragged over
   * @public
   */
  public isImageDragOver(imageId: string): boolean {
    return this._dragOverImageId === imageId;
  }

  /**
   * Check if an image should show drag handle (when there are multiple images)
   * @param {IUploadPhoto[]} images - Images array
   * @returns {boolean} Whether to show drag handle
   * @public
   */
  public shouldShowDragHandle(images: IUploadPhoto[]): boolean {
    return images.length > 1;
  }

  /**
   * Get drag handle visibility for a specific panel
   * @param {number} panelIndex - Panel index
   * @returns {boolean} Whether to show drag handle
   * @public
   */
  public getDragHandleVisibility(panelIndex: number): boolean {
    const panelsArray = this.getPanelsArray();
    const panel = panelsArray.at(panelIndex);
    const images = (panel?.get('images')?.value as IUploadPhoto[]) || [];

    return this.shouldShowDragHandle(images);
  }

  /**
   * Get drag state for a specific image
   * @param {string} imageId - Image ID
   * @returns {boolean} Whether the image is being dragged
   * @public
   */
  public getImageDraggingState(imageId: string): boolean {
    return this.isImageDragging(imageId);
  }

  /**
   * Get drag over state for a specific image
   * @param {string} imageId - Image ID
   * @returns {boolean} Whether the image is being dragged over
   * @public
   */
  public getImageDragOverState(imageId: string): boolean {
    return this.isImageDragOver(imageId);
  }

  /**
   * Handle image drag start event
   * @param {DragEvent} event - Drag event
   * @param {IUploadPhoto} image - Image being dragged
   * @param {number} panelIndex - Panel index
   * @public
   */
  public onImageDragStart(event: DragEvent, image: IUploadPhoto, panelIndex: number): void {
    if (!image?.id) {
      event.preventDefault();

      return;
    }

    this._draggingImageId = image.id as string;
    this.draggingImageId = image.id as string;

    // Set drag data
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData(
        'text/plain',
        JSON.stringify({
          imageId: image.id,
          panelIndex,
        })
      );
    }

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle image drag end event
   * @param {DragEvent} _event - Drag event
   * @param {IUploadPhoto} _image - Image being dragged
   * @public
   */
  public onImageDragEnd(_event: DragEvent, _image: IUploadPhoto): void {
    this._draggingImageId = null;
    this._dragOverImageId = null;
    this.draggingImageId = null;
    this.dragOverImageId = null;
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle image drag enter event
   * @param {DragEvent} _event - Drag event
   * @param {IUploadPhoto} image - Image being dragged over
   * @public
   */
  public onImageDragEnter(_event: DragEvent, image: IUploadPhoto): void {
    if (!image?.id || this._draggingImageId === image.id) {
      return;
    }

    this._dragOverImageId = image.id as string;
    this.dragOverImageId = image.id as string;
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle image drag leave event
   * @param {DragEvent} _event - Drag event
   * @param {IUploadPhoto} _image - Image being dragged over
   * @public
   */
  public onImageDragLeave(_event: DragEvent, _image: IUploadPhoto): void {
    this._dragOverImageId = null;
    this.dragOverImageId = null;
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle image drag over event
   * @param {DragEvent} event - Drag event
   * @param {IUploadPhoto} image - Image being dragged over
   * @public
   */
  public onImageDragOver(event: DragEvent, image: IUploadPhoto): void {
    if (!image?.id || this._draggingImageId === image.id) {
      return;
    }

    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  /**
   * Handle image drop event
   * @param {DragEvent} event - Drop event
   * @param {IUploadPhoto} targetImage - Target image
   * @param {number} targetPanelIndex - Target panel index
   * @public
   */
  public onImageDrop(event: DragEvent, targetImage: IUploadPhoto, targetPanelIndex: number): void {
    event.preventDefault();
    this._dragOverImageId = null;
    this.dragOverImageId = null;

    try {
      const dragData = JSON.parse(event.dataTransfer?.getData('text/plain') || '{}');
      const draggedImageId = dragData.imageId as string;
      const sourcePanelIndex = dragData.panelIndex as number;

      // Only allow drops within the same panel
      if (sourcePanelIndex !== targetPanelIndex) {
        return;
      }

      // Don't drop on self
      if (draggedImageId === targetImage.id) {
        return;
      }

      // Perform the reordering
      this._reorderImages(sourcePanelIndex, draggedImageId, targetImage.id as string);
    } catch (error) {
      console.error('Error parsing drag data:', error);
    }
  }

  /**
   * Handle test selection change for an image
   * @param {string} testId - Selected test ID
   * @param {IUploadPhoto} image - Image object
   * @param {number} panelIndex - Panel index
   * @public
   */
  public onTestSelectionChange(testId: string, image: IUploadPhoto, panelIndex: number): void {
    // Find the selected test to get its name
    const selectedTest = this.testDropdownList.find((test): boolean => test.id === testId);

    if (selectedTest) {
      // Update the image's reportTestId and testName
      (image as unknown as Record<string, unknown>).reportTestId = testId;
      (image as unknown as Record<string, unknown>).testName = selectedTest.testName;

      // Update the form control with the modified image data
      const panelsArray = this.getPanelsArray();
      const panel = panelsArray.at(panelIndex);
      const imagesControl = panel.get('images');

      if (imagesControl) {
        // Get current images array
        const currentImages: IUploadPhoto[] = imagesControl.value || [];
        // Find and update the specific image in the array
        const updatedImages = currentImages.map((img: IUploadPhoto): IUploadPhoto => {
          if (img.id === image.id) {
            const updatedImg = {
              ...img,
              reportTestId: testId,
              testName: selectedTest.testName,
            } as IUploadPhoto;

            return updatedImg;
          }

          return img;
        });

        // Update the form control with the modified images array
        imagesControl.setValue(updatedImages);
        imagesControl.markAsDirty();
        this.formGroup.markAsDirty();
      }

      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Initialize menu items
   * @private
   */
  private _initializeMenuItems(): void {
    this.defaultMenuItems = [
      {
        id: 'edit',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.EDIT_DESCRIPTION',
        iconName: this.qimaIcon.iconName.EDIT,
      },
      {
        id: 'selectTestName',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.SELECT_TEST',
        iconName: this.qimaIcon.iconName.SELECT,
      },
      {
        id: 'display',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DISPLAY_REGULAR_PHOTO',
        iconName: this.qimaIcon.iconName.IMAGE,
      },
      {
        id: 'delete',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DELETE',
        iconName: this.qimaIcon.iconName.DELETE,
      },
    ];
  }

  /**
   * Update panel images by type
   * @param {IUploadPhoto[]} newImages - New images array
   * @param {number} panelIndex - Panel index
   * @param {boolean} isUpload - Whether the images are uploaded (true) or selected (false)
   * @private
   */
  private _updatePanelImagesForType(newImages: IUploadPhoto[], panelIndex: number, isUpload: boolean): void {
    // Get current panel's images FormControl
    const panelsArray = this.formGroup.get('panels') as FormArray;
    const currentPanel = panelsArray.at(panelIndex);
    const imagesControl = currentPanel.get('images');

    if (imagesControl) {
      // Get existing images list
      const existingImages: IUploadPhoto[] = imagesControl.value || [];
      // Filter out images from specified type, keep images from other types
      const otherTypeImages = existingImages.filter((img): boolean => img.upload !== isUpload);
      // Merge images from other types with new images
      const updatedImages = [...otherTypeImages, ...newImages];

      // Update FormControl value
      imagesControl.setValue(updatedImages);
      // Mark as touched to trigger validation display
      imagesControl.markAsTouched();

      // Sync update image data in panelStates
      if (this.panelStates[panelIndex]) {
        this.panelStates[panelIndex].images = updatedImages;

        // If updating selected images (upload = false), sync update selectedImageIds
        if (!isUpload) {
          this.panelStates[panelIndex].selectedImageIds = newImages.map((img): string => this._getImageSelectId(img));
        }
      }
    }
  }

  /**
   * Remove specified selected image from specific panel
   * @param {IUploadPhoto} imageToRemove - Image to remove
   * @param {number} panelIndex - Index of the panel to remove image from
   * @private
   */
  private _removeSelectedImageFromPanel(imageToRemove: IUploadPhoto, panelIndex: number): void {
    // Check if panel index is valid
    if (panelIndex < 0 || panelIndex >= this.panelStates.length) {
      return;
    }

    const imageId = this._getImageSelectId(imageToRemove);
    const panelState = this.panelStates[panelIndex];

    // Remove image ID from selected images ID list
    if (panelState.selectedImageIds) {
      panelState.selectedImageIds = panelState.selectedImageIds.filter((id): boolean => id !== imageId);
    }

    // Update panel images, remove the selected source image
    const panelsArray = this.formGroup.get('panels') as FormArray;
    const currentPanel = panelsArray.at(panelIndex);
    const imagesControl = currentPanel.get('images');

    if (imagesControl) {
      const currentImages: IUploadPhoto[] = imagesControl.value || [];
      // Remove specified selected image, keep other images
      const updatedImages = currentImages.filter((img): boolean => img.upload || this._getImageSelectId(img) !== imageId);

      // Update FormControl value
      imagesControl.setValue(updatedImages);

      // Sync update image data in panelStates
      panelState.images = updatedImages;
    }

    // Update panel display data to refresh drag handle visibility
    this.updatePanelDisplayData();

    // Mark form as modified
    this.formGroup.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Remove specified image from specific panel
   * @param {IImageItem} imageToRemove - Image to remove
   * @param {number} panelIndex - Index of the panel to remove image from
   * @private
   */
  private _removeImageFromPanel(imageToRemove: IImageItem, panelIndex: number): void {
    const panelsArray = this.getPanelsArray();

    // Check if panel index is valid
    if (panelIndex < 0 || panelIndex >= panelsArray.length) {
      return;
    }

    const panel = panelsArray.at(panelIndex);
    const imagesControl = panel.get('images');

    if (imagesControl) {
      const currentImages: IImageItem[] = imagesControl.value || [];
      // Filter out the image to be removed
      const updatedImages = currentImages.filter((img): boolean => img.id !== imageToRemove.id);

      // Update FormControl
      imagesControl.setValue(updatedImages);
    }
  }

  /**
   * Append new uploaded images to existing images instead of replacing
   * @param {IUploadPhoto[]} newImages - New images to append
   * @param {number} panelIndex - Panel index
   * @private
   */
  private _appendUploadedImages(newImages: IUploadPhoto[], panelIndex: number): void {
    // Get current panel's images FormControl
    const panelsArray = this.formGroup.get('panels') as FormArray;
    const currentPanel = panelsArray.at(panelIndex);
    const imagesControl = currentPanel.get('images');

    if (imagesControl) {
      // Get existing images list
      const existingImages: IUploadPhoto[] = imagesControl.value || [];
      // Merge new images with existing images
      const updatedImages = [...existingImages, ...newImages];

      // Update FormControl value
      imagesControl.setValue(updatedImages);
      // Mark as touched to trigger validation display
      imagesControl.markAsTouched();

      // Sync update image data in panelStates
      if (this.panelStates[panelIndex]) {
        this.panelStates[panelIndex].images = updatedImages;
      }
    }
  }

  /**
   * Initialize component data
   * @private
   */
  private _init(): void {
    this.isLoading = true;

    // Use forkJoin to execute two requests in parallel
    forkJoin({
      sectionNameList$: this._getSelectListData$(),
      imageDropdownList$: this._orderDetailService.getImageDropdownList$(this.dialogData.extraIds ? (this.dialogData.extraIds[0] as string) : ''),
      testDropdownList$: this._photoManageService.getTestList$(this.dialogData.masterDataId || '', this.dialogData.extraIds ? (this.dialogData.extraIds[1] as string) : ''),
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ sectionNameList$: sectionNameList, imageDropdownList$: dropdownImages, testDropdownList$: dropdownTests }): void => {
          this.isLoading = false;

          this.selectListData = sectionNameList as Record<string, IParameterInfo[]>;

          // Process section name list data
          this.sectionArray = this.selectListData['REPORT_PHOTO_SECTION'].map(
            (
              item
            ): {
              label: string;
              value: string;
            } => {
              return {
                label: item.name,
                value: item.key,
              };
            }
          );

          // Process image dropdown list data
          this.imageDropdownList = this._convertToImageSelectFormat((dropdownImages as IUploadPhotoSection[]) || []);

          // Process test dropdown list data
          this.testDropdownList =
            (dropdownTests as unknown as (IListData & {
              id: string;
              testId?: string;
              testName: string;
            })[]) || [];
          this.testDropdownList.forEach(
            (
              item: IListData & {
                id: string;
                testId?: string;
                testName: string;
              }
            ): void => {
              item.label = item.testName;
              item.value = item.id;
              item.key = item.id;

              if (Array.isArray(this.dialogData?.extraIds) && this.dialogData.extraIds.length > 2 && item.testId === this.dialogData.extraIds[2]) {
                this.testIdInModal = item.id;
                this.testNameInModal = item.testName;
              }
            }
          );
          // Initialize form and panel states
          this._buildForm();
          this._initializePanelStates();
          this.updatePanelDisplayData();
          this._updateAvailableSections();
          this.isDataInit = true;
          this._changeDetectorRef.detectChanges();
        },
        error: (error): void => {
          this.isLoading = false;
          console.error('Failed to load data:', error);
          this._changeDetectorRef.detectChanges();
        },
      });
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Watch for loading state changes
   * @private
   */
  private _watch(): void {
    this.dialogData.isLoading$?.pipe(untilDestroyed(this)).subscribe((isLoading): void => {
      this.isConfirmButtonLoading = isLoading;
      this._changeDetectorRef.detectChanges();
    });
  }

  /**
   * Get the dropdown select list data
   * @returns {Observable<Record<string, IQimaTreeNode[]>>} Observable of dropdown data
   * @private
   */
  private _getSelectListData$(): Observable<Record<string, IQimaTreeNode[]>> {
    const keyArray = ['REPORT_PHOTO_SECTION'];
    const dictionary: { [key: string]: string } = {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      REPORT_PHOTO_SECTION: 'REPORT_PHOTO_SECTION',
    };
    const test = keyArray.map((item): IGeneralInfoTestInfoNew => {
      const ids: string[] = [];
      const selectConfigValueList: { id: string }[] = [];

      if (ids.length) {
        ids.forEach((id: string): void => {
          selectConfigValueList.push({ id });
        });
      }

      return {
        key: item,
        selectConfigValueList,
      };
    });

    return getSelectListDataNew$(test, dictionary, this._service);
  }

  /**
   * Build the form with panels based on origin data
   * @private
   */
  private _buildForm(): void {
    // Create panels based on originData, or create an empty panel if no originData
    const panelsArray = this._createPanelsFromOriginData();

    this.formGroup = this._formBuilder.group({
      panels: this._formBuilder.array(panelsArray),
    });

    // Use debounced form changes subscription to prevent infinite loops
    this.formGroup.valueChanges
      .pipe(
        debounceTime(50), // Debounce to prevent excessive calls
        untilDestroyed(this)
      )
      .subscribe((): void => {
        // Prevent recursive calls during form updates
        if (this._isUpdatingFormData) {
          return;
        }

        this._isUpdatingFormData = true;

        try {
          this.updatePanelDisplayData();
          this._updateValidation();
          this._changeDetectorRef.markForCheck();
        } finally {
          this._isUpdatingFormData = false;
        }
      });
  }

  /**
   * Create panels array based on originData
   * @returns {FormGroup[]} Array of FormGroups
   * @private
   */
  private _createPanelsFromOriginData(): FormGroup[] {
    const originData = this.dialogData.originData as unknown as IPhotoManage[];
    // Always create 5 default preset panels
    const presetPanels = this._defaultSectionNames.map((sectionName, panelIndex): FormGroup => {
      let images: IUploadPhoto[] = [];

      // If originData exists, find matching data for preset panels
      if (originData && Array.isArray(originData)) {
        const matchingData = originData.find((panel): boolean => !panel.customSection && panel.sectionName === sectionName);

        if (matchingData) {
          // Process photos to ensure they have required properties for app-images-list-edit
          images = (matchingData.photos || []).map(
            (photo): IUploadPhoto => ({
              ...photo,
              name: photo.fileName,
              url: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
              fileUrl: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
              fileName: photo.fileName,
              upload: photo.upload ?? true,
              isLocalUpload: false,
              aimsAttachmentId: photo.aimsAttachmentId || photo.id,
            })
          );
        }
      }

      const group = this._formBuilder.group({
        sectionName: [sectionName],
        customName: [''],
        isCollapsed: [false],
        images: [images],
        customSection: [false], // Add customSection property to track panel type
      });

      // Listen to sectionName changes to dynamically set customName validation (for preset panels, this won't change)
      group
        .get('sectionName')
        ?.valueChanges.pipe(untilDestroyed(this))
        .subscribe((value: string | null): void => {
          const customNameControl = group.get('customName');

          this._setCustomNameValidation(customNameControl, value, panelIndex);
          this._updateAvailableSections();
          this._updateCustomNameValidation();
        });

      // Listen to customName changes to update panel title
      group
        .get('customName')
        ?.valueChanges.pipe(untilDestroyed(this))
        .subscribe((): void => {
          this.updatePanelDisplayData();
        });

      return group;
    });
    // Add custom sections (customSection = true) from originData
    const customPanels: FormGroup[] = [];

    if (originData && Array.isArray(originData)) {
      const customSections = originData.filter((panel): boolean => panel.customSection);

      customSections.forEach((panel, customIndex): void => {
        const processedImages = (panel.photos || []).map(
          (photo): IUploadPhoto => ({
            ...photo,
            name: photo.fileName,
            url: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
            fileUrl: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
            fileName: photo.fileName,
            upload: photo.upload ?? true,
            isLocalUpload: false,
            aimsAttachmentId: photo.aimsAttachmentId || photo.id,
          })
        );
        const group = this._formBuilder.group({
          sectionName: [this._specialCharacter],
          customName: [panel.sectionName || '', [Validators.required, this._customNameForbiddenValidator()]],
          isCollapsed: [false],
          images: [processedImages],
          customSection: [true], // Mark as custom section
        });
        // Calculate the correct index for custom panels (insert before "Failure photo")
        const failurePhotoIndex = this._defaultSectionNames.indexOf(PHOTO_SECTION_FAILURE);
        const finalIndex = failurePhotoIndex + customIndex;

        // Listen to sectionName changes to dynamically set customName validation
        group
          .get('sectionName')
          ?.valueChanges.pipe(untilDestroyed(this))
          .subscribe((value: string | null): void => {
            const customNameControl = group.get('customName');

            this._setCustomNameValidation(customNameControl, value, finalIndex);
            this._updateAvailableSections();
            this._updateCustomNameValidation();
          });

        // Listen to customName changes to update panel title
        group
          .get('customName')
          ?.valueChanges.pipe(untilDestroyed(this))
          .subscribe((): void => {
            this.updatePanelDisplayData();
          });

        customPanels.push(group);
      });
    }

    // Insert custom panels before "Failure photo" to ensure "Failure photo" is always last
    const failurePhotoIndex = this._defaultSectionNames.indexOf(PHOTO_SECTION_FAILURE);
    const panelsBeforeFailure = presetPanels.slice(0, failurePhotoIndex);
    const failurePhotoPanel = presetPanels[failurePhotoIndex];
    const panelsAfterFailure = presetPanels.slice(failurePhotoIndex + 1);

    return [...panelsBeforeFailure, ...customPanels, failurePhotoPanel, ...panelsAfterFailure];
  }

  /**
   * Initialize panel states based on origin data
   * @private
   */
  private _initializePanelStates(): void {
    const originData = this.dialogData.originData as unknown as IPhotoManage[];
    // Create preset panel states for each default section name
    const presetStates = this._defaultSectionNames.map((sectionName): IPanelState => {
      let images: IUploadPhoto[] = [];
      let selectedImageIds: string[] = [];

      // If originData exists, find matching data for preset panels
      if (originData && Array.isArray(originData)) {
        const matchingData = originData.find((panel): boolean => !panel.customSection && panel.sectionName === sectionName);

        if (matchingData) {
          // Process photos to ensure they have required properties for app-images-list-edit
          images = (matchingData.photos || []).map(
            (photo): IUploadPhoto => ({
              ...photo,
              name: photo.fileName,
              url: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
              fileUrl: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
              fileName: photo.fileName,
              upload: photo.upload ?? true,
              isLocalUpload: false,
              aimsAttachmentId: photo.aimsAttachmentId || photo.id,
            })
          );
          const selectImages = images.filter((img): boolean => !img.upload);

          selectedImageIds = selectImages.map((img): string => this._getImageSelectId(img));
        }
      }

      const state = {
        customSection: false,
        id: this._panelIdCounter.toString(),
        isCollapsed: false,
        selectedImageIds,
        showCustomName: false,
        title: sectionName,
        images,
      };

      this._panelIdCounter++;

      return state;
    });
    // Add custom section states (customSection = true) from originData
    const customStates: IPanelState[] = [];

    if (originData && Array.isArray(originData)) {
      const customSections = originData.filter((panel): boolean => panel.customSection);

      customSections.forEach((panel): void => {
        // Process photos to ensure they have required properties for app-images-list-edit
        const processedImages = (panel.photos || []).map(
          (photo): IUploadPhoto => ({
            ...photo,
            name: photo.fileName,
            url: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
            fileUrl: photo.fileUrl ? (typeof photo.fileUrl === 'string' ? photo.fileUrl : photo.fileUrl.originalUrl) : '',
            fileName: photo.fileName,
            upload: photo.upload ?? true,
            isLocalUpload: false,
            aimsAttachmentId: photo.aimsAttachmentId || photo.id,
          })
        );
        const selectImages = processedImages.filter((img): boolean => !img.upload);
        const state = {
          customSection: true,
          id: this._panelIdCounter.toString(),
          isCollapsed: false,
          selectedImageIds: selectImages.map((img): string => this._getImageSelectId(img)),
          showCustomName: true,
          title: panel.sectionName || '',
          images: processedImages,
        };

        this._panelIdCounter++;
        customStates.push(state);
      });
    }

    // Insert custom states before "Failure photo" to ensure "Failure photo" is always last
    const failurePhotoIndex = this._defaultSectionNames.indexOf(PHOTO_SECTION_FAILURE);
    const statesBeforeFailure = presetStates.slice(0, failurePhotoIndex);
    const failurePhotoState = presetStates[failurePhotoIndex];
    const statesAfterFailure = presetStates.slice(failurePhotoIndex + 1);

    this.panelStates = [...statesBeforeFailure, ...customStates, failurePhotoState, ...statesAfterFailure];
  }

  /**
   * Update form validation rules
   * @private
   */
  private _updateValidation(): void {
    // Prevent recursive calls during form updates
    if (this._isUpdatingFormData || this._isUpdatingValidation) {
      return;
    }

    const panelsArray = this.getPanelsArray();

    for (let i = 0; i < panelsArray.length; i++) {
      const panel = panelsArray.at(i);
      const sectionNameValue = panel.get('sectionName')?.value as string | null;
      const customNameControl = panel.get('customName');
      const imagesControl = panel.get('images');

      this._setCustomNameValidation(customNameControl, sectionNameValue, i);

      // Remove required validator for images
      imagesControl?.clearValidators();

      customNameControl?.updateValueAndValidity({ emitEvent: false });
      imagesControl?.updateValueAndValidity({ emitEvent: false });
    }
  }

  /**
   * Convert upload photo sections to image select format
   * @param {IUploadPhotoSection[]} sections - Photo sections to convert
   * @returns {IQimaImageSelectGroup[]} Converted image select groups
   * @private
   */
  private _convertToImageSelectFormat(sections: IUploadPhotoSection[]): IQimaImageSelectGroup[] {
    return sections.map((section): IQimaImageSelectGroup => {
      // Separate children into direct items and sub-groups
      const directItems: IQimaImageSelectItem[] = [];
      const subGroups: IQimaImageSelectGroup[] = [];

      section.children.forEach((child): void => {
        if (child.children && child.children.length > 0) {
          // This child has its own children, so it becomes a sub-group
          subGroups.push({
            id: child.id,
            title: child.title || 'Untitled Sub-group',
            type: 'subheader' as const,
            children: child.children.map(
              (grandChild): IQimaImageSelectItem => ({
                ...grandChild,
                id: grandChild.id,
                fileName: grandChild.fileName || 'Untitled',
                thumbnail: grandChild.url || undefined,
                extraInfo: grandChild.title || undefined,
              })
            ),
          });
        } else {
          // This child is a direct item (no nested children)
          directItems.push({
            ...child,
            id: child.id,
            fileName: child.fileName || 'Untitled',
            thumbnail: child.url || undefined,
            extraInfo: child.title || undefined,
          });
        }
      });

      return {
        id: section.id,
        title: section.title,
        type: 'header' as const,
        children: directItems,
        subGroups: subGroups.length > 0 ? subGroups : undefined,
      };
    });
  }

  /**
   * Custom validator to ensure custom names don't use forbidden values
   * @returns {ValidatorFn} Validator function
   * @private
   */
  private _customNameForbiddenValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const currentValue = control.value;

      if (!currentValue || typeof currentValue !== 'string') {
        return null;
      }

      // List of forbidden custom names (case-insensitive) - includes default preset names
      const forbiddenNames = [...FORBIDDEN_PHOTO_SECTION_NAMES];
      // Check if the input value matches any forbidden name (case-insensitive)
      const trimmedValue = currentValue.trim();
      const isForbidden = forbiddenNames.some((forbiddenName): boolean => trimmedValue.toLowerCase() === forbiddenName.toLowerCase());

      if (isForbidden) {
        return { customNameForbidden: true };
      }

      return null;
    };
  }

  /**
   * Custom validator to ensure custom names are unique across panels with "Other" section
   * @param {number} currentPanelIndex - Current panel index
   * @returns {ValidatorFn} Validator function
   * @private
   */
  private _customNameUniqueValidator(currentPanelIndex: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const currentValue = control.value;

      if (!currentValue || typeof currentValue !== 'string') {
        return null;
      }

      const panelsArray = this.getPanelsArray();

      if (!panelsArray) {
        return null;
      }

      // Check if current panel has "Other" as section name
      const currentPanel = panelsArray.at(currentPanelIndex);
      const currentSectionName = currentPanel?.get('sectionName')?.value;

      if (currentSectionName !== this._specialCharacter) {
        return null; // No validation needed if not "Other"
      }

      // Check for duplicate custom names in other "Other" panels
      for (let i = 0; i < panelsArray.length; i++) {
        if (i === currentPanelIndex) {
          continue; // Skip current panel
        }

        const panel = panelsArray.at(i);
        const sectionName = panel.get('sectionName')?.value;
        const customName = panel.get('customName')?.value;

        if (sectionName === this._specialCharacter && customName === currentValue.trim()) {
          return { customNameNotUnique: true };
        }
      }

      return null;
    };
  }

  /**
   * Update available sections for all panels based on currently selected values
   * @private
   */
  private _updateAvailableSections(): void {
    // Use a flag to prevent recursive calls
    if (this._isUpdatingAvailableSections) {
      return;
    }

    this._isUpdatingAvailableSections = true;

    try {
      const panelsArray = this.getPanelsArray();
      const selectedSections: string[] = [];

      // Collect all currently selected section names (except "Other")
      for (let i = 0; i < panelsArray.length; i++) {
        const sectionNameValue = panelsArray.at(i).get('sectionName')?.value as string;

        if (sectionNameValue && sectionNameValue !== this._specialCharacter) {
          selectedSections.push(sectionNameValue);
        }
      }

      // Generate available sections for each panel
      this.availableSectionsForPanels = [];

      for (let i = 0; i < panelsArray.length; i++) {
        const currentPanelSection = panelsArray.at(i).get('sectionName')?.value as string;
        // Filter out selected sections, but include current panel's own selection
        // "Other" is never filtered out as it can be selected multiple times
        const availableSections = this.sectionArray.filter(
          (section): boolean => section.value === this._specialCharacter || !selectedSections.includes(section.value) || section.value === currentPanelSection
        );

        this.availableSectionsForPanels.push(availableSections);
      }
    } finally {
      this._isUpdatingAvailableSections = false;
    }
  }

  /**
   * Update custom name validation for all panels
   * @private
   */
  private _updateCustomNameValidation(): void {
    const panelsArray = this.getPanelsArray();

    // Use a flag to prevent recursive calls
    if (this._isUpdatingValidation) {
      return;
    }

    this._isUpdatingValidation = true;

    try {
      for (let i = 0; i < panelsArray.length; i++) {
        const panel = panelsArray.at(i);
        const sectionNameValue = panel.get('sectionName')?.value as string | null;
        const customNameControl = panel.get('customName');

        this._setCustomNameValidation(customNameControl, sectionNameValue, i);

        customNameControl?.updateValueAndValidity({ emitEvent: false });
      }
    } finally {
      this._isUpdatingValidation = false;
    }
  }

  /**
   * Get the correct ID for image select component compatibility
   * Since we set qimaImageSelectIdKey="fileId", we should use fileId for selectedImageIds
   * @param {IUploadPhoto} image - Image object
   * @returns {string} Correct ID for image select
   * @private
   */
  private _getImageSelectId(image: IUploadPhoto): string {
    // Since qimaImageSelectIdKey="fileId", we should use fileId for consistency
    return image.aimsAttachmentId || '';
  }

  private _selectTestName(photo: IUploadPhoto, panelIndex: number): void {
    // Get current reportTestId from photo to pre-populate the dialog
    const currentReportTestId = (photo as unknown as Record<string, unknown>).reportTestId as string | undefined;
    const dialogFormData: IFormControl[] = [
      {
        key: 'reportTestId',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.SELECT_TEST',
        model: 'select',
        listData: this.testDropdownList,
        required: true,
        value: currentReportTestId || null,
      },
    ];
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.SELECT_TEST',
      dialogFormData,
      submitCallback: this._submitCallback$.bind(this),
    };

    this._dialog
      .open(FormDialogModalComponent, {
        data: config,
        customPanelClass: 'test-class',
        stopCloseWhenClickBackdrop: true,
      })
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((formData: unknown): void => {
        this._handleTestSelectionResult(formData, photo, panelIndex);
      });
  }

  /**
   * Handle test selection result from dialog
   * @param {unknown} formData - Form data from dialog
   * @param {IUploadPhoto} photo - Photo object to update
   * @param {number} panelIndex - Panel index containing the photo
   * @private
   */
  private _handleTestSelectionResult(formData: unknown, photo: IUploadPhoto, panelIndex: number): void {
    if (formData && typeof formData === 'object' && 'reportTestId' in formData) {
      const testId = (formData as { reportTestId: string }).reportTestId;
      // Find the selected test to get its name
      const selectedTest = this.testDropdownList.find((test): boolean => test.id === testId);

      if (selectedTest) {
        // Update the image's reportTestId and testName
        (photo as unknown as Record<string, unknown>).reportTestId = testId;
        (photo as unknown as Record<string, unknown>).testName = selectedTest.testName;

        // Update the form control with the modified image data
        const panelsArray = this.getPanelsArray();
        const panel = panelsArray.at(panelIndex);
        const imagesControl = panel.get('images');

        if (imagesControl) {
          // Get current images array
          const currentImages: IUploadPhoto[] = imagesControl.value || [];
          // Find and update the specific image in the array
          const updatedImages = currentImages.map((img: IUploadPhoto): IUploadPhoto => {
            if (img.id === photo.id) {
              const updatedImg = {
                ...img,
                reportTestId: testId,
                testName: selectedTest.testName,
              } as IUploadPhoto;

              return updatedImg;
            }

            return img;
          });

          // Update the form control with the modified images array
          imagesControl.setValue(updatedImages);
          imagesControl.markAsDirty();
          this.formGroup.markAsDirty();
        }

        this._changeDetectorRef.markForCheck();
      }
    }
  }

  /**
   * @description Handle edit photo description action
   * @param {IUploadPhoto} photo - Photo to edit description for
   * @param {number} panelIndex - Index of the panel containing the photo
   * @private
   */
  private _handleEditPhotoDescription(photo: IUploadPhoto, panelIndex: number): void {
    const dialogFormData: IFormControl[] = [
      {
        key: 'description',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DETAIL',
        value: photo.description || '',
        model: 'text-area',
        placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DESCRIPTION_PLACEHOLDER',
        required: false,
        textAreaMaxLength: 500,
      },
    ];
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DESCRIPTION',
      dialogFormData,
      submitCallback: this._submitCallback$.bind(this),
      stopCloseWhenClickBackdrop: true,
    };

    this._dialog
      .open(FormDialogModalComponent, { data: config, stopCloseWhenClickBackdrop: true })
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((formData: unknown): void => {
        if (formData && typeof formData === 'object' && 'description' in formData) {
          const trimmedDescription = (formData as { description: string }).description?.trim() || '';

          this._updatePhotoDescription(photo.id as string, trimmedDescription, panelIndex);
        }
      });
  }

  /**
   * @description Handle display large photo on report action
   * @param {IUploadPhoto} photo - Photo to display large
   * @param {number} panelIndex - Index of the panel containing the photo
   * @private
   */
  private _handleDisplayLargePhoto(photo: IUploadPhoto, panelIndex: number): void {
    const panelsArray = this.getPanelsArray();

    // Check if panel index is valid
    if (panelIndex >= 0 && panelIndex < panelsArray.length) {
      const panelGroup = panelsArray.at(panelIndex) as FormGroup;
      const imagesControl = panelGroup.get('images') as FormControl;

      if (imagesControl) {
        const images: IUploadPhoto[] = imagesControl.value || [];
        const targetImageIndex = images.findIndex((img): boolean => img.id === photo.id);

        if (targetImageIndex !== -1) {
          // Toggle largeImage property: false/undefined -> true, true -> false
          const photoWithLargeImage = images[targetImageIndex] as IUploadPhoto & { largeImage?: boolean };
          const isLargeImage = photoWithLargeImage.largeImage;

          photoWithLargeImage.largeImage = !isLargeImage;

          // Clear cached menu items for this image since largeImage property changed
          const imageId = photo.id as string;

          this._imageMenuItemsMap.delete(imageId);

          // Update FormControl value
          imagesControl.setValue([...images]);
          imagesControl.markAsDirty();

          // Mark form as modified
          this.formGroup.markAsDirty();

          // Update internal state
          if (this.panelStates[panelIndex]) {
            this.panelStates[panelIndex].images = [...images];
          }

          // Trigger change detection
          this._changeDetectorRef.detectChanges();
        } else {
          console.error('Photo not found in section:', photo.id, panelIndex);
        }
      }
    } else {
      console.error('Invalid section index for photo display toggle:', panelIndex);
    }
  }

  /**
   * @description Update description of specified photo
   * @param {string} id - Photo file ID
   * @param {string} description - New description
   * @param {number} panelIndex - Panel index to directly locate the photo
   * @private
   */
  private _updatePhotoDescription(id: string, description: string, panelIndex: number): void {
    const panelsArray = this.getPanelsArray();

    // Directly locate the corresponding panel by panelIndex
    if (panelIndex >= 0 && panelIndex < panelsArray.length) {
      const panelGroup = panelsArray.at(panelIndex) as FormGroup;
      const imagesControl = panelGroup.get('images') as FormControl;

      if (imagesControl) {
        const images: IUploadPhoto[] = imagesControl.value || [];
        const imageIndex = images.findIndex((img): boolean => img.id === id);

        if (imageIndex !== -1) {
          // Found the photo, update description
          const updatedImages = [...images];

          updatedImages[imageIndex] = {
            ...updatedImages[imageIndex],
            description,
          };

          // Update FormControl value
          imagesControl.setValue(updatedImages);
          imagesControl.markAsDirty();

          // Mark form as modified
          this.formGroup.markAsDirty();

          // Update internal state
          if (this.panelStates[panelIndex]) {
            this.panelStates[panelIndex].images = updatedImages;
          }

          // Trigger change detection
          this._changeDetectorRef.detectChanges();
        } else {
          console.warn('Photo not found in specified section:', { sectionIndex: panelIndex, id });
        }
      }
    } else {
      console.error('Invalid section index:', panelIndex);
    }
  }

  /**
   * Submit callback function that returns an observable
   * @returns {Observable<boolean>} Observable that emits boolean value
   * @private
   */
  private _submitCallback$(): Observable<boolean> {
    const result$ = new Subject<boolean>();

    setTimeout((): void => {
      result$.next(true);
    });

    return result$.asObservable();
  }

  /**
   * Reorder images within a panel
   * @param {number} panelIndex - Panel index
   * @param {string} draggedImageId - ID of the dragged image
   * @param {string} targetImageId - ID of the target image
   * @private
   */
  private _reorderImages(panelIndex: number, draggedImageId: string, targetImageId: string): void {
    const panelsArray = this.getPanelsArray();
    const panel = panelsArray.at(panelIndex);
    const imagesControl = panel.get('images');

    if (!imagesControl) {
      return;
    }

    const currentImages: IUploadPhoto[] = imagesControl.value || [];
    const draggedIndex = currentImages.findIndex((img): boolean => img.id === draggedImageId);
    const targetIndex = currentImages.findIndex((img): boolean => img.id === targetImageId);

    if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) {
      return;
    }

    // Create new array with reordered images
    const newImages = [...currentImages];
    // Remove dragged image from its current position
    const [draggedItem] = newImages.splice(draggedIndex, 1);

    // Insert dragged image at target position
    newImages.splice(targetIndex, 0, draggedItem);

    // Update the form control
    imagesControl.setValue(newImages);
    imagesControl.markAsDirty();
    this.formGroup.markAsDirty();

    // Update panel states
    if (this.panelStates[panelIndex]) {
      this.panelStates[panelIndex].images = newImages;
    }

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Sets validation for custom name control based on section name value
   * @param {AbstractControl | null} customNameControl - The custom name form control
   * @param {string | null} sectionNameValue - The section name value to check
   * @param {number} index - The index for unique validation
   * @private
   */
  private _setCustomNameValidation(customNameControl: AbstractControl | null, sectionNameValue: string | null, index: number): void {
    if (sectionNameValue === this._specialCharacter) {
      customNameControl?.setValidators([Validators.required, this._customNameForbiddenValidator(), this._customNameUniqueValidator(index)]);
    } else {
      customNameControl?.clearValidators();
      customNameControl?.setValue(''); // Clear value
    }

    customNameControl?.updateValueAndValidity();
  }
}
