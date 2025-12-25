import { FORBIDDEN_PHOTO_SECTION_NAMES, PHOTO_SECTION_FAILURE } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/constants/photo-section.constants';
import { IThumbnailImage, IUploadPanel } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IPanelState, IUploadPhoto, IUploadPhotoSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-photo.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { getSelectListDataNew$ } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/functions/get-select-list-data.function';
import { IGeneralInfoTestInfoNew, IParameterInfo } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { ImageSelectComponent } from '@qima-labs/app/shared/components/image-select/image-select.component';
import { IQimaImageSelectGroup, IQimaImageSelectItem } from '@qima-labs/app/shared/components/image-select/qima-image-select-config.interface';
import { ImagesListEditComponent } from '@qima-labs/app/shared/components/images-list-edit/images-list-edit.component';
import { IImageItem } from '@qima-labs/app/shared/models/interfaces/image-item.interface';
import { MasterDataService } from '@qima-labs/app/shared/services/master-data-services/master-data.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
import { forkJoin, Observable } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-upload-photo-dialog',
  standalone: true,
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
    ImagesListEditComponent,
    LoadingDirective,
    ImageSelectComponent,
    QimaTooltipDirectiveModule,
  ],
  providers: [FileUploadUtilService, MasterDataService, OrderDetailService, UploadService],
  templateUrl: './upload-photo-dialog.component.html',
  styleUrl: './upload-photo-dialog.component.scss',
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
export class UploadPhotoDialogComponent implements OnInit {
  public isAddRoute: boolean = true;
  public isLoading: boolean = false;
  public isConfirmButtonLoading: boolean = false;
  public isDataInit: boolean = false;
  public formGroup: FormGroup = new FormGroup([]);
  public panelStates: IPanelState[] = [];

  public selectListData: Record<string, IParameterInfo[]> = {};

  public sectionArray: { label: string; value: string }[] = [];

  // Available sections for each panel (excludes already selected sections)
  public availableSectionsForPanels: { label: string; value: string }[][] = [];

  public accept: EQimaMimeType[] = this._fileUploadUtilService.getAcceptType('image');

  // Image dropdown data from API
  public imageDropdownList: IQimaImageSelectGroup[] = [];

  private _panelIdCounter: number = 0;

  private readonly _specialCharacter: string = 'Other';

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA) public readonly dialogData: IAbstractTableDialog,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaIcon: QimaIconService,
    private readonly _router: Router,
    private readonly _formBuilder: FormBuilder,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _fileUploadUtilService: FileUploadUtilService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _translateService: TranslateService,
    private readonly _service: MasterDataService,
    private readonly _orderDetailService: OrderDetailService
  ) {}

  public get panelsControls(): FormGroup[] {
    return this.getPanelsArray().controls as FormGroup[];
  }

  public ngOnInit(): void {
    const currentUrl = this._router.url;

    this.isAddRoute = currentUrl.includes('/add');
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
      // Trim whitespace from customName of each panel and set customSection
      const processedPanels = panelsData.map(
        (panel: IUploadPanel): IUploadPanel => ({
          ...panel,
          customName: panel.customName ? panel.customName.trim() : panel.customName,
          customSection: panel.sectionName === this._specialCharacter,
        })
      );

      this._dialogRef.close(processedPanels);
    }
  }

  /**
   * Add a new section panel to the form
   * @private
   */
  public addSection(): void {
    const panelsArray = this.formGroup.get('panels') as FormArray;
    const newIndex = panelsArray.length;
    const newPanelGroup = this._createPanelGroup(newIndex);

    panelsArray.push(newPanelGroup);
    this.updatePanelDisplayData();
    this._updateAvailableSections();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Remove a section panel by index
   * @param {number} index - The index of the panel to remove
   * @private
   */
  public removeSection(index: number): void {
    const panelsArray = this.formGroup.get('panels') as FormArray;

    if (index >= 0 && index < panelsArray.length) {
      panelsArray.removeAt(index);

      // Recalculate and sync panelStates instead of manually deleting
      this.updatePanelDisplayData();
      this._updateAvailableSections();

      // Mark form as modified
      this.formGroup.markAsDirty();

      this._changeDetectorRef.detectChanges();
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

    const index = this.panelStates.findIndex((state): boolean => state.id === id);

    this.removeSection(index);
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
        .uploadFile$(this.dialogData.masterDataId, files)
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
              };
            });

            // Append new uploaded images to existing images instead of replacing
            this._appendUploadedImages(newImages, i);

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
    // Convert selected image data to IUploadPhoto format
    const newImages = imagesArray.map((image): IUploadPhoto => {
      // TODO: SAVE FOR FUTURE USE
      // Use computedId if available (from dynamic ID key mapping), otherwise fall back to id
      // const imageWithComputed = image as IQimaImageSelectItem & { computedId?: string };
      // const actualId = imageWithComputed.computedId || image.id;

      const fileUrl = image.thumbnailUrls;

      return {
        ...image,
        aimsAttachmentId: image.aimsAttachmentId || image.id,
        fileId: image.fileId || '',
        name: image.fileName,
        fileUrl: image.thumbnail || '',
        url: typeof fileUrl === 'string' ? fileUrl : fileUrl?.small || image.thumbnail || '',
        sectionName: '',
        upload: false,
        isLocalUpload: false,
      };
    });

    // Update selected image IDs list for current panel
    if (this.panelStates[i]) {
      this.panelStates[i].selectedImageIds = imagesArray.map((img): string => {
        // Use computedId if available (from dynamic ID key mapping), otherwise fall back to id
        // const imgWithComputed = img as IQimaImageSelectItem & { computedId?: string };

        // return imgWithComputed.computedId || img.id;
        return img.id;
      });
    }

    // Update panel images, only replace selected images
    this._updatePanelImagesForType(newImages, i, false);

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

    // Update display data for each panel
    for (let i = 0; i < panelsArray.length; i++) {
      const panel = panelsArray.at(i);
      const sectionNameValue = panel.get('sectionName')?.value;
      const customNameValue = panel.get('customName')?.value;
      const isCollapsedValue = panel.get('isCollapsed')?.value;
      const imagesValue = panel.get('images')?.value;

      // Update customSection
      this.panelStates[i].customSection = sectionNameValue === this._specialCharacter;

      // Update showCustomName
      this.panelStates[i].showCustomName = sectionNameValue === this._specialCharacter;

      // Update isCollapsed
      this.panelStates[i].isCollapsed = isCollapsedValue || false;

      // Update title
      if (sectionNameValue === this._specialCharacter && customNameValue) {
        this.panelStates[i].title = customNameValue;
      } else {
        const sectionItem = this.sectionArray.find((item): boolean => item.value === sectionNameValue);

        this.panelStates[i].title = sectionItem ? sectionItem.label : '';
      }

      // Update images
      this.panelStates[i].images = imagesValue || [];
      // Sync update selectedImageIds, extract image IDs from current images that are selected (not uploaded)
      const selectImages = (imagesValue || []).filter((img: IUploadPhoto): boolean => img.upload === false);

      this.panelStates[i].selectedImageIds = selectImages.map((img: IUploadPhoto): string => this._getImageSelectId(img));
    }

    this._updateAvailableSections();
    this._changeDetectorRef.markForCheck();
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
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ sectionNameList$: _sectionNameList, imageDropdownList$: dropdownImages }): void => {
          this.isLoading = false;

          this.selectListData = _sectionNameList as Record<string, IParameterInfo[]>;

          // Process section name list data
          const rawSectionArray = this.selectListData['REPORT_PHOTO_SECTION'].map(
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

          // Sort sections to ensure 'Failure photo' is always last
          this.sectionArray = this._sortSectionsWithFailurePhotoLast(rawSectionArray);

          // Process image dropdown list data
          this.imageDropdownList = this._convertToImageSelectFormat((dropdownImages as IUploadPhotoSection[]) || []);

          // Initialize form and panel states
          this._buildForm();
          this._initializePanelStates();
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

    this.formGroup.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
      this.updatePanelDisplayData();
      this._updateValidation();
    });
  }

  /**
   * Create panels array based on originData
   * @returns {FormGroup[]} Array of FormGroups
   * @private
   */
  private _createPanelsFromOriginData(): FormGroup[] {
    const originData = this.dialogData.originData as unknown as IUploadPanel[];

    // If no originData or originData is empty, create a default empty panel
    if (!originData || !Array.isArray(originData) || originData.length === 0) {
      return [this._createPanelGroup(0)];
    }

    // Create corresponding FormGroup based on originData
    return originData.map((panel, index): FormGroup => {
      // Process images to ensure they have required properties for app-images-list-edit
      const processedImages = (panel.images || []).map((image): IUploadPhoto => {
        const fileUrl = image.fileUrl as unknown as IThumbnailImage | string;

        return {
          ...image,
          name: image.name || image.fileName,
          url: typeof fileUrl === 'string' ? fileUrl : fileUrl.thumbnails?.small || fileUrl.originalUrl || '',
          upload: image.upload ?? true,
          isLocalUpload: (image as IUploadPhoto).isLocalUpload ?? false,
        };
      });
      const group = this._formBuilder.group({
        sectionName: [panel.sectionName || '', [Validators.required]],
        customName: [panel.customName || ''],
        isCollapsed: [panel.isCollapsed || false],
        images: [processedImages, [this._imagesRequiredValidator()]],
      });

      // Listen to sectionName changes to dynamically set customName validation
      group
        .get('sectionName')
        ?.valueChanges.pipe(untilDestroyed(this))
        .subscribe((value: string | null): void => {
          const customNameControl = group.get('customName');

          if (value === this._specialCharacter) {
            customNameControl?.setValidators([Validators.required, this._customNameUniqueValidator(index)]);
          } else {
            customNameControl?.clearValidators();

            if (value !== this._specialCharacter) {
              customNameControl?.setValue(''); // Clear value
            }
          }

          customNameControl?.updateValueAndValidity();
          this._updateAvailableSections();
          this._updateCustomNameValidation();
        });

      return group;
    });
  }

  /**
   * Create a new panel FormGroup
   * @param {number} index - Panel index for validation
   * @returns {FormGroup} New panel FormGroup
   * @private
   */
  private _createPanelGroup(index: number): FormGroup {
    const group = this._formBuilder.group({
      sectionName: ['', [Validators.required]],
      customName: [''],
      isCollapsed: [false],
      images: [[] as IUploadPhoto[], [this._imagesRequiredValidator()]],
    });

    // Listen to sectionName changes to dynamically set customName validation
    group
      .get('sectionName')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe((value: string | null): void => {
        const customNameControl = group.get('customName');

        if (value === this._specialCharacter) {
          customNameControl?.setValidators([Validators.required, this._customNameForbiddenValidator(), this._customNameUniqueValidator(index)]);
        } else {
          customNameControl?.clearValidators();
          customNameControl?.setValue(''); // Clear value
        }

        customNameControl?.updateValueAndValidity();
        this._updateAvailableSections();
        this._updateCustomNameValidation();
      });

    return group;
  }

  /**
   * Initialize panel states based on origin data
   * @private
   */
  private _initializePanelStates(): void {
    const originData = this.dialogData.originData as unknown as IUploadPanel[];

    // If originData exists, initialize panelStates based on originData
    if (originData && Array.isArray(originData) && originData.length > 0) {
      this.panelStates = originData.map((panel): IPanelState => {
        // Process images to ensure they have required properties for app-images-list-edit
        const processedImages = (panel.images || []).map(
          (image): IUploadPhoto => ({
            ...image,
            name: image.name || image.fileName,
            url: image.url || image.fileUrl,
            upload: image.upload ?? true,
            isLocalUpload: (image as IUploadPhoto).isLocalUpload ?? false,
          })
        );
        const selectImages = processedImages.filter((img): boolean => !img.upload);
        const state = {
          customSection: panel.sectionName === this._specialCharacter,
          id: this._panelIdCounter.toString(),
          isCollapsed: panel.isCollapsed || false,
          selectedImageIds: selectImages.map((img): string => this._getImageSelectId(img)),
          showCustomName: panel.sectionName === this._specialCharacter,
          title: panel.sectionName === this._specialCharacter ? panel.customName || '' : panel.sectionName || '',
          images: processedImages,
        };

        this._panelIdCounter++;

        return state;
      });
    } else {
      // Create a default empty panelState
      this.panelStates = [
        {
          customSection: false,
          id: this._panelIdCounter.toString(),
          isCollapsed: false,
          selectedImageIds: [],
          showCustomName: false,
          title: '',
          images: [],
        },
      ];
      this._panelIdCounter++;
    }
  }

  /**
   * Update form validation rules
   * @private
   */
  private _updateValidation(): void {
    const panelsArray = this.getPanelsArray();

    for (let i = 0; i < panelsArray.length; i++) {
      const panel = panelsArray.at(i);
      const sectionNameValue = panel.get('sectionName')?.value;
      const customNameControl = panel.get('customName');
      const imagesControl = panel.get('images');

      if (sectionNameValue === this._specialCharacter) {
        customNameControl?.setValidators([Validators.required, this._customNameForbiddenValidator(), this._customNameUniqueValidator(i)]);
      } else {
        customNameControl?.clearValidators();
      }

      // Ensure images control always has the required validator
      imagesControl?.setValidators([this._imagesRequiredValidator()]);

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
   * Custom validator to ensure images array has at least one image
   * @returns {ValidationErrors | null} Validation errors or null if valid
   * @private
   */
  private _imagesRequiredValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const images = control.value;

      if (!images || !Array.isArray(images) || images.length === 0) {
        return { imagesRequired: true };
      }

      return null;
    };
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

      // List of forbidden custom names (case-insensitive)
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
      // Sort sections to ensure 'Failure photo' is always last
      const sortedSections = this._sortSectionsWithFailurePhotoLast(availableSections);

      this.availableSectionsForPanels.push(sortedSections);
    }

    // Sort panels to ensure 'Failure photo' panels are always at the end
    this._sortPanelsWithFailurePhotoLast();
  }

  /**
   * Sort sections to ensure 'Failure photo' is always displayed last
   * @param {Array<{label: string; value: string}>} sections - sections array to sort
   * @returns {Array<{label: string; value: string}>} sorted sections array
   * @private
   */
  private _sortSectionsWithFailurePhotoLast(sections: { label: string; value: string }[]): { label: string; value: string }[] {
    const failurePhotoSections: { label: string; value: string }[] = [];
    const otherSections: { label: string; value: string }[] = [];

    // Separate 'Failure photo' sections from others
    sections.forEach((section): void => {
      if (section.value === PHOTO_SECTION_FAILURE) {
        failurePhotoSections.push(section);
      } else {
        otherSections.push(section);
      }
    });

    // Return other sections first, then 'Failure photo' sections
    return [...otherSections, ...failurePhotoSections];
  }

  /**
   * Sort panels to ensure panels with 'Failure photo' are always displayed last
   * @private
   */
  private _sortPanelsWithFailurePhotoLast(): void {
    const panelsArray = this.getPanelsArray();

    if (panelsArray.length <= 1) {
      return; // No need to sort if there's only one or no panels
    }

    const failurePanelIndices: number[] = [];
    const otherPanelIndices: number[] = [];

    // Identify panels by their sectionName
    for (let i = 0; i < panelsArray.length; i++) {
      const sectionNameValue = panelsArray.at(i).get('sectionName')?.value as string;

      if (sectionNameValue === PHOTO_SECTION_FAILURE) {
        failurePanelIndices.push(i);
      } else {
        otherPanelIndices.push(i);
      }
    }

    // If no failure photo panels or they are already at the end, no need to reorder
    if (failurePanelIndices.length === 0) {
      return;
    }

    // Check if failure photo panels are already at the end
    const expectedOrder = [...otherPanelIndices, ...failurePanelIndices];
    const currentOrder = Array.from({ length: panelsArray.length }, (_, i): number => i);
    const isAlreadySorted = expectedOrder.every((expectedIndex, i): boolean => expectedIndex === currentOrder[i]);

    if (isAlreadySorted) {
      return; // Already in correct order
    }

    // Create new ordered arrays
    const newPanelsArray: FormGroup[] = [];
    const newPanelStates: IPanelState[] = [];
    const newAvailableSections: { label: string; value: string }[][] = [];

    // First add non-failure panels
    otherPanelIndices.forEach((index): void => {
      newPanelsArray.push(panelsArray.at(index) as FormGroup);

      if (this.panelStates[index]) {
        newPanelStates.push(this.panelStates[index]);
      }

      if (this.availableSectionsForPanels[index]) {
        newAvailableSections.push(this.availableSectionsForPanels[index]);
      }
    });

    // Then add failure photo panels
    failurePanelIndices.forEach((index): void => {
      newPanelsArray.push(panelsArray.at(index) as FormGroup);

      if (this.panelStates[index]) {
        newPanelStates.push(this.panelStates[index]);
      }

      if (this.availableSectionsForPanels[index]) {
        newAvailableSections.push(this.availableSectionsForPanels[index]);
      }
    });

    // Clear and rebuild the FormArray
    while (panelsArray.length !== 0) {
      panelsArray.removeAt(0);
    }

    newPanelsArray.forEach((panel): void => {
      panelsArray.push(panel);
    });

    // Update related arrays
    this.panelStates = newPanelStates;
    this.availableSectionsForPanels = newAvailableSections;
  }

  /**
   * Update custom name validation for all panels
   * @private
   */
  private _updateCustomNameValidation(): void {
    const panelsArray = this.getPanelsArray();

    for (let i = 0; i < panelsArray.length; i++) {
      const panel = panelsArray.at(i);
      const sectionNameValue = panel.get('sectionName')?.value;
      const customNameControl = panel.get('customName');

      if (sectionNameValue === this._specialCharacter) {
        customNameControl?.setValidators([Validators.required, this._customNameForbiddenValidator(), this._customNameUniqueValidator(i)]);
      } else {
        customNameControl?.clearValidators();
      }

      customNameControl?.updateValueAndValidity({ emitEvent: false });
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
}
