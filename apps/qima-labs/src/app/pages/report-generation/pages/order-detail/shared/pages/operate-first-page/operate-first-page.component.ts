import { EFormFieldType, IFormFieldConfig, IOperateBasicData, IOperateFirstPageForm } from '../../interfaces/operate-first-page.interface';
import { UploadPhotoDialogComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/upload-photo-dialog/upload-photo-dialog.component';
import { PHOTO_SECTION_MAIN, PHOTO_SECTION_SAMPLE } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/constants/photo-section.constants';
import {
  IFirstPage,
  IGetOrderDetailResponse,
  IReportPhoto,
  IThumbnailImage,
  IUploadImage,
  IUploadPanel,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IUploadPhotoSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-photo.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { InstructionService } from '@qima-labs/app/pages/test-assignment/shared/components/instruction/shared/services/instruction.service';
import { FormDialogModalComponent } from '@qima-labs/app/pages/test-set-up/shared/components/form-dialog-modal/form-dialog-modal.component';
import { IFormControl } from '@qima-labs/app/pages/test-set-up/shared/interfaces/form-control.interface';
import { IDropdownButtonMenuItem } from '@qima-labs/app/shared/components/dropdown-button/dropdown-button.component';
import { ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { ImageSelectComponent } from '@qima-labs/app/shared/components/image-select/image-select.component';
import { IQimaImageSelectGroup, IQimaImageSelectItem } from '@qima-labs/app/shared/components/image-select/qima-image-select-config.interface';
import { PhotoDragSortComponent } from '@qima-labs/app/shared/components/photo-drag-sort/photo-drag-sort.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { LogService } from '@qima-labs/app/shared/services/log-services/log.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaIconName,
  EQimaInputTextAutocompleteValue,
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
import dayjs from 'dayjs';
import { BehaviorSubject, forkJoin, Observable, Subject } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

@UntilDestroy()
@Component({
  selector: 'app-operate-first-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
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
    PhotoDragSortComponent,
    ImageSelectComponent,
    ImagePreviewComponent,
    QimaPixelsToEmPipeModule,
    TrackByUuidDirective,
    UserPermissionDirective,
  ],
  templateUrl: './operate-first-page.component.html',
  styleUrl: './operate-first-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    // Testing period animations
    trigger('testingPeriodAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateY(-20px) scale(0.95)',
          height: '0px',
          overflow: 'hidden',
        }),
        animate(
          '300ms ease-out',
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
          '250ms ease-in',
          style({
            opacity: 0,
            transform: 'translateY(-10px) scale(0.95)',
            height: '0px',
          })
        ),
      ]),
    ]),
    trigger('testingPeriodsListAnimation', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({
              opacity: 0,
              transform: 'translateY(-20px) scale(0.95)',
            }),
            stagger('100ms', [
              animate(
                '300ms ease-out',
                style({
                  opacity: 1,
                  transform: 'translateY(0) scale(1)',
                })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
    // Form elements entrance animations
    trigger('formGridAnimation', [
      transition(':enter', [
        query(
          '.operate-first-page__form-field',
          [
            style({
              opacity: 0,
              transform: 'translateY(30px)',
            }),
            stagger('80ms', [
              animate(
                '400ms ease-out',
                style({
                  opacity: 1,
                  transform: 'translateY(0)',
                })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
    trigger('formFieldAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateY(20px)',
        }),
        animate(
          '350ms ease-out',
          style({
            opacity: 1,
            transform: 'translateY(0)',
          })
        ),
      ]),
    ]),
    trigger('sectionAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateY(25px)',
        }),
        animate(
          '400ms 200ms ease-out',
          style({
            opacity: 1,
            transform: 'translateY(0)',
          })
        ),
      ]),
    ]),
    trigger('photoUploadAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateX(-30px)',
        }),
        animate(
          '350ms 400ms ease-out',
          style({
            opacity: 1,
            transform: 'translateX(0)',
          })
        ),
      ]),
    ]),
    trigger('formActionsAnimation', [
      transition(':enter', [
        style({
          opacity: 0,
          transform: 'translateY(20px)',
        }),
        animate(
          '300ms 600ms ease-out',
          style({
            opacity: 1,
            transform: 'translateY(0)',
          })
        ),
      ]),
    ]),
  ],
})
export class OperateFirstPageComponent implements OnInit {
  public autoComplete = EQimaInputTextAutocompleteValue;
  public formFieldType = EFormFieldType;
  public iconName = EQimaIconName;
  public operateFirstPageForm: FormGroup;
  public orderId: string = '';
  public urlOrderId: string = '';
  public aimsOrderId: string | null = null;
  public basicInfo: IOperateBasicData | null = null;
  public editDetailData: IFirstPage | null = null;
  public isAddRoute: boolean = true;

  // Image dropdown data from API
  public imageDropdownList: IQimaImageSelectGroup[] = [];
  public selectedMainPhoto: (IQimaImageSelectItem & { upload: boolean }) | null = null;
  public mainPhotoPreviewList: { title: string; url: string | IThumbnailImage }[] = [];

  // Template dropdown data from API
  public templateDropdownList: { id: string; level: number; name: string }[] = [];

  // Sample photo data (cloned from imageDropdownList)
  public samplePhotoImageList: IQimaImageSelectGroup[] = [];
  public selectedSamplePhotos: IQimaImageSelectItem[] = [];
  public samplePhotosList: (IUploadImage & { aimsAttachmentId?: string })[] = [];
  public isImageDataInitialized: boolean = false;
  public largeHoleIcon = LOCAL_IMAGES.largeHoleIcon;

  // Unified form field configuration (in correct field order)
  public formFieldsConfig: IFormFieldConfig[] = [
    // 1. Report number (Custom report ID)
    {
      key: 'customReportNumber',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_NUMBER.LABEL',
      type: EFormFieldType.TEXT,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_NUMBER.PLACEHOLDER',
      required: false,
      defaultValue: '',
    },
    // 2. Report file name
    {
      key: 'reportFileName',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_FILE_NAME.LABEL',
      type: EFormFieldType.TEXT,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_FILE_NAME.PLACEHOLDER',
      required: false,
      defaultValue: '',
    },
    // 3. Description
    {
      key: 'reportDescription',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.DESCRIPTION.LABEL',
      type: EFormFieldType.TEXT,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.DESCRIPTION.PLACEHOLDER',
      required: true,
      defaultValue: '',
      isFullWidth: true, // Make description span full width
    },
    // 4. Report due date
    {
      key: 'reportDueDate',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_DUE_DATE.LABEL',
      type: EFormFieldType.DATE,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_DUE_DATE.PLACEHOLDER',
      required: true,
      defaultValue: null,
    },
    // 5. Client result due
    {
      key: 'clientResultDueDate',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.CLIENT_RESULT_DUE.LABEL',
      type: EFormFieldType.DATE,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.CLIENT_RESULT_DUE.PLACEHOLDER',
      required: false,
      defaultValue: null,
    },
    // 6. Turnaround time
    {
      key: 'reportTurnaroundTime',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.TURNAROUND_TIME.LABEL',
      type: EFormFieldType.DROPDOWN_NO_SEARCH,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.TURNAROUND_TIME.PLACEHOLDER',
      required: true,
      defaultValue: '',
      options: [],
    },
    // 7. Report template
    {
      key: 'reportTemplateId',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_TEMPLATE.LABEL',
      type: EFormFieldType.DROPDOWN_NO_SEARCH,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_TEMPLATE.PLACEHOLDER',
      required: true,
      defaultValue: '',
      options: [],
    },
    // 8. Report type
    {
      key: 'reportType',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_TYPE.LABEL',
      type: EFormFieldType.DROPDOWN_NO_SEARCH,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.REPORT_TYPE.PLACEHOLDER',
      required: true,
      defaultValue: '',
      options: [
        { id: 'Final', name: 'Final', level: 0 },
        { id: 'Preliminary', name: 'Preliminary', level: 0 },
        { id: 'Draft', name: 'Draft', level: 0 },
      ],
    },
    // 9. Accreditation
    {
      key: 'accreditationType',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.ACCREDITATION.LABEL',
      type: EFormFieldType.DROPDOWN_NO_SEARCH,
      required: true,
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.ACCREDITATION.PLACEHOLDER',
      defaultValue: '',
      options: [],
    },
    // 9. Mail subject
    // {
    //   key: 'mailSubject',
    //   label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.MAIL_SUBJECT.LABEL',
    //   type: EFormFieldType.TEXT,
    //   placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.MAIL_SUBJECT.PLACEHOLDER',
    //   required: true,
    //   defaultValue: '',
    // },
    // 10. Recipient
    // {
    //   key: 'recipient',
    //   label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.RECIPIENT.LABEL',
    //   type: EFormFieldType.EMAIL_MULTIPLE,
    //   placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.FORM_FIELDS.RECIPIENT.PLACEHOLDER',
    //   required: true,
    //   defaultValue: ['name.surname@email.com'],
    //     },
  ];

  // Store pending edit data to be processed after _getInitData completes
  private _pendingEditData: { basicInfo: IOperateBasicData; editInfo: IFirstPage } | null = null;

  public constructor(
    public readonly qimaInput: QimaInputService,
    public readonly qimaButtonIcon: QimaButtonIconService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    private readonly _formBuilder: FormBuilder,
    private readonly _dialog: DialogService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _router: Router,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _appOverlayService: AppOverlayService,
    private readonly _logService: LogService,
    private readonly _instructionService: InstructionService
  ) {
    this.operateFirstPageForm = this._buildForm();
  }

  public get customNewPhoto(): IUploadPanel[] {
    return this.operateFirstPageForm.get('uploadPanels')?.value || [];
  }

  public set customNewPhoto(value: IUploadPanel[]) {
    const { uploadPanelsArray } = this;

    // Clear existing FormArray
    uploadPanelsArray.clear();

    // Create FormGroup for each panel and add to FormArray
    value.forEach((panel): void => {
      // Ensure images have isLocalUpload property set
      const processedImages = (panel.images || []).map(
        (img): IUploadImage => ({
          ...img,
          isLocalUpload: img.isLocalUpload ?? false,
        })
      );
      const panelGroup = this._formBuilder.group({
        sectionName: [panel.sectionName || ''],
        customName: [panel.customName || ''],
        customSection: [panel.customSection || false],
        images: [processedImages],
        isCollapsed: [panel.isCollapsed || false],
      });

      uploadPanelsArray.push(panelGroup);
    });

    // Mark form as dirty when photos change
    uploadPanelsArray.markAsDirty();
    uploadPanelsArray.markAsTouched();

    // Force trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Get field configuration for two-column layout
   * @returns {IFormFieldConfig[]} Filtered field configuration array
   */
  public get twoColumnFields(): IFormFieldConfig[] {
    return this.formFieldsConfig;
    // return this.formFieldsConfig.filter((field: IFormFieldConfig): boolean => !field.isFullWidth).sort((a: IFormFieldConfig, b: IFormFieldConfig): number => a.order - b.order);
  }

  /**
   * Get Testing Periods FormArray
   * @returns {FormArray} Testing Periods FormArray
   */
  public get testingPeriodsArray(): FormArray {
    const testingPeriods = this.operateFirstPageForm.get('testingPeriods');

    return testingPeriods as FormArray;
  }

  /**
   * Get Upload Panels FormArray
   * @returns {FormArray} Upload Panels FormArray
   */
  public get uploadPanelsArray(): FormArray {
    const uploadPanels = this.operateFirstPageForm.get('uploadPanels');

    return uploadPanels as FormArray;
  }

  /**
   * Get form data
   * @returns {IOperateFirstPageForm} Form data
   */
  public get formValue(): IOperateFirstPageForm {
    return this.operateFirstPageForm.getRawValue() as IOperateFirstPageForm;
  }

  /**
   * Check if the entire form is invalid
   * @returns {boolean} Whether the form is invalid
   */
  public get isFormInvalid(): boolean {
    return !this.operateFirstPageForm.valid;
  }

  /**
   * Check if main photo field has error (as property)
   * @returns {boolean} Whether there is an error
   */
  public get mainPhotoHasError(): boolean {
    const control = this.operateFirstPageForm.get('mainPhoto');

    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  /**
   * Get main photo field error message (as property)
   * @returns {string} Error message
   */
  public get mainPhotoErrorMessage(): string {
    // Main photo is optional, so no error messages are needed
    return '';
  }

  /**
   * Get selected main photo ID for image select component
   * @returns {string | null} Selected main photo ID or null
   */
  public get selectedMainPhotoId(): string | null {
    return this.selectedMainPhoto?.aimsAttachmentId || null;
  }

  /**
   * Get selected sample photo IDs for image select component
   * @returns {string[]} Array of selected photo IDs
   */
  public get selectedSamplePhotoIds(): string[] {
    return this.selectedSamplePhotos.map((photo): string => photo.aimsAttachmentId || '');
  }

  /**
   * Get data source for main photo image select component
   * @returns {IQimaImageSelectGroup[]} Data for image select component
   */
  public get mainPhotoImageSelectData(): IQimaImageSelectGroup[] {
    return this.imageDropdownList;
  }

  /**
   * Get data source for sample photo image select component
   * @returns {IQimaImageSelectGroup[]} Data for image select component
   */
  public get samplePhotoImageSelectData(): IQimaImageSelectGroup[] {
    return this.samplePhotoImageList;
  }

  /**
   * Check if main photo preview list has content
   * @returns {boolean} Whether has preview content
   */
  public get hasMainPhotoPreview(): boolean {
    return this.mainPhotoPreviewList.length > 0;
  }

  /**
   * Check if sample photo list has content
   * @returns {boolean} Whether has sample photos
   */
  public get hasSamplePhotos(): boolean {
    return this.samplePhotosList.length > 0;
  }

  /**
   * @description Angular lifecycle hook - component initialization
   */
  public ngOnInit(): void {
    // Check if current route path contains 'add' or 'edit'
    const currentUrl = this._router.url;

    this.isAddRoute = currentUrl.includes('/add');

    this.urlOrderId = this._activeRouter.parent?.snapshot.params['id'] || '';

    if (this.isAddRoute) {
      // If route path contains 'add', use temporary UUID
      this.orderId = `temp-${uuidv4()}`;
      this._getBasicInfo();
    } else {
      // If route path contains 'edit', enter edit mode
      this.orderId = this._activeRouter.snapshot.queryParams.id || '';
      this._getEditData();
    }
  }

  /**
   * @description Add testing period
   */
  public onAddTestingPeriod(): void {
    const testingPeriodGroup = this._formBuilder.group(
      {
        id: [null], // New testing period has no id
        startDate: [null],
        endDate: [null],
      },
      { validators: this._testingPeriodValidator }
    );
    // Add value change listeners for date fields to trigger overlap validation
    const startDateControl = testingPeriodGroup.get('startDate');
    const endDateControl = testingPeriodGroup.get('endDate');

    if (startDateControl) {
      startDateControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
        this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
      });
    }

    if (endDateControl) {
      endDateControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
        this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
      });
    }

    this.testingPeriodsArray.push(testingPeriodGroup);
  }

  /**
   * @description Remove testing period
   * @param {number} index - Index to remove
   */
  public onRemoveTestingPeriod(index: number): void {
    if (this.testingPeriodsArray.length > 1) {
      this.testingPeriodsArray.removeAt(index);
    }
  }

  /**
   * @description Remove upload section
   * @param {number} index - Index of the section to remove
   */
  public onRemoveUploadSection(index: number): void {
    const currentSections = this.customNewPhoto;

    if (index >= 0 && index < currentSections.length) {
      // Update customNewPhoto, which will trigger the setter to sync FormArray
      this.customNewPhoto = currentSections.filter((_section, i): boolean => i !== index);

      // Mark form as dirty
      this.operateFirstPageForm.markAsDirty();
    }
  }

  /**
   * TrackBy function for optimizing ngFor performance and animations
   * @param {number} index - Index value
   * @returns {number} Index value
   */
  public trackByIndex(index: number): number {
    return index;
  }

  /**
   * @description Handle upload photo action
   */
  public onUploadPhoto(): void {
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.UPLOAD_PHOTO.TITLE',
      notCloseOnConfirm: true,
      isLoading$: new BehaviorSubject<boolean>(false),
      masterDataId: this.orderId,
      originData: this.customNewPhoto,
      extraIds: [this.aimsOrderId],
    };
    const dialogRef = this._dialog.open(UploadPhotoDialogComponent, {
      data: config,
      stopCloseWhenClickBackdrop: true,
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result): void => {
        if (result) {
          this.customNewPhoto = result as IUploadPanel[];
          this.customNewPhoto = this.customNewPhoto.map((section): IUploadPanel => {
            section.images = section.images.map((photo): IUploadImage => {
              const fileUrl = photo.fileUrl as unknown as IThumbnailImage | string;

              // @ts-expect-error - Type assertion needed for fileUrl property assignment
              photo.fileUrl =
                typeof fileUrl === 'string'
                  ? {
                      originalUrl: photo.fileUrl as string,
                      // @ts-expect-error - thumbnailUrls property type mismatch
                      thumbnails: photo.thumbnailUrls,
                    }
                  : photo.fileUrl;

              return photo;
            });

            return section;
          });
          this._changeDetectorRef.detectChanges();
        }
      });
  }

  /**
   * @description Handle section photos order change
   * @param {number} sectionIndex - Index of the section
   * @param {IUploadImage[]} newPhotos - New photos array
   */
  public onSectionPhotosChanged(sectionIndex: number, newPhotos: IUploadImage[]): void {
    const { uploadPanelsArray } = this;
    const sectionControl = uploadPanelsArray.at(sectionIndex) as FormGroup;

    if (sectionControl) {
      const imagesControl = sectionControl.get('images');

      if (imagesControl) {
        imagesControl.setValue(newPhotos);
      }
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Update the internal state
    const currentSections = this.customNewPhoto;

    currentSections[sectionIndex].images = newPhotos;
    this.customNewPhoto = [...currentSections];

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle main photo selection change from image select component
   * @param {IQimaImageSelectItem | IQimaImageSelectItem[] | null} selectedData - Selected image data from image select component
   */
  public onMainPhotoSelectionChange(selectedData: IQimaImageSelectItem | IQimaImageSelectItem[] | null): void {
    // For main photo, we only handle single selection
    const selectedPhoto = Array.isArray(selectedData) ? selectedData[0] : selectedData;

    // Add upload: false property to selected photo for consistency
    if (selectedPhoto) {
      this.selectedMainPhoto = {
        ...selectedPhoto,
        upload: false,
      } as IQimaImageSelectItem & { upload: boolean };
    } else {
      this.selectedMainPhoto = null;
    }

    // Update form data with main photo
    const mainPhotoControl = this.operateFirstPageForm.get('mainPhoto');

    if (mainPhotoControl) {
      mainPhotoControl.setValue(this.selectedMainPhoto);
      mainPhotoControl.markAsDirty();
      mainPhotoControl.markAsTouched();
    }

    // Update preview list for image preview component
    if (selectedPhoto?.thumbnail || selectedPhoto?.thumbnailUrls) {
      let url: string | IThumbnailImage;

      if (selectedPhoto.thumbnailUrls) {
        // If thumbnailUrls exists, create IThumbnailImage format
        url = {
          originalUrl: selectedPhoto.thumbnail || '',
          thumbnails: selectedPhoto.thumbnailUrls,
        };
      } else {
        // Fallback to thumbnail if thumbnailUrls doesn't exist
        url = selectedPhoto.thumbnail || '';
      }

      this.mainPhotoPreviewList = [
        {
          title: selectedPhoto.fileName,
          url,
        },
      ];
    } else {
      this.mainPhotoPreviewList = [];
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle main photo clear button click
   */
  public onMainPhotoClear(): void {
    this.selectedMainPhoto = null;
    this.mainPhotoPreviewList = [];

    // Clear form data
    const mainPhotoControl = this.operateFirstPageForm.get('mainPhoto');

    if (mainPhotoControl) {
      mainPhotoControl.setValue(null);
      mainPhotoControl.markAsDirty();
      mainPhotoControl.markAsTouched();
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle sample photo selection change from image select component
   * @param {IQimaImageSelectItem | IQimaImageSelectItem[] | null} selectedData - Selected image data from image select component
   */
  public onSamplePhotoSelectionChange(selectedData: IQimaImageSelectItem | IQimaImageSelectItem[] | null): void {
    // Convert to array format
    const selectedPhotos = selectedData ? (Array.isArray(selectedData) ? selectedData : [selectedData]) : [];

    this.selectedSamplePhotos = selectedPhotos;

    // Convert to upload image format for photo drag sort component
    this.samplePhotosList = selectedPhotos.map((photo): IUploadImage & { aimsAttachmentId: string } => {
      const fileUrl = {
        originalUrl: photo.thumbnail || '',
        thumbnails: photo.thumbnailUrls,
      };

      return {
        ...photo,
        aimsAttachmentId: photo.aimsAttachmentId || photo.id,
        description: photo.extraInfo || '',
        fileId: photo.fileId || '',
        // @ts-expect-error - fileUrl property type assertion required
        fileUrl,
        isLocalUpload: false,
        name: photo.fileName,
        sectionName: PHOTO_SECTION_SAMPLE,
        upload: false,
        url: photo.thumbnail || '',
      };
    });

    // Update form data
    const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

    if (samplePhotoControl) {
      samplePhotoControl.setValue(this.samplePhotosList);
      samplePhotoControl.markAsDirty();
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle sample photo clear button click
   */
  public onSamplePhotoClear(): void {
    this.selectedSamplePhotos = [];
    this.samplePhotosList = [];

    // Clear form data
    const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

    if (samplePhotoControl) {
      samplePhotoControl.setValue([]);
      samplePhotoControl.markAsDirty();
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle sample photos order change from drag sort component
   * @param {IUploadImage[]} newPhotos - New photos array with updated order
   */
  public onSamplePhotosChanged(newPhotos: IUploadImage[]): void {
    this.samplePhotosList = newPhotos;

    // Update form data
    const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

    if (samplePhotoControl) {
      samplePhotoControl.setValue(newPhotos);
      samplePhotoControl.markAsDirty();
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle sample photo action menu item click
   * @param {object} event - Event data containing menu item and photo
   * @param {IDropdownButtonMenuItem} event.menuItem - The menu item that was clicked
   * @param {IReportPhoto} event.photo - The photo associated with the menu item
   */
  public onSamplePhotoActionClick(event: { menuItem: IDropdownButtonMenuItem; photo: IReportPhoto }): void {
    switch (event.menuItem.id) {
      case 'edit':
        this._handleEditSamplePhotoDescription(event.photo);
        break;
      case 'delete':
        this._handleDeleteSamplePhoto(event.photo);
        break;
      case 'display':
        this._handleDisplayLargeSamplePhoto(event.photo);
        break;
      default:
        break;
    }
  }

  /**
   * @description Handle photo action menu item click
   * @param {object} event - Event data containing menu item and photo
   * @param {IDropdownButtonMenuItem} event.menuItem - The menu item that was clicked
   * @param {IReportPhoto} event.photo - The photo associated with the menu item
   * @param {number} sectionIndex - Index of the section containing the photo
   */
  public onPhotoActionClick(
    event: {
      menuItem: IDropdownButtonMenuItem;
      photo: IReportPhoto;
    },
    sectionIndex: number
  ): void {
    switch (event.menuItem.id) {
      case 'edit':
        this._handleEditPhotoDescription(event.photo, sectionIndex);
        break;
      case 'display':
        this._handleDisplayLargePhoto(event.photo, sectionIndex);
        break;
      case 'delete':
        this._handleDeletePhoto(event.photo, sectionIndex);
        break;
      default:
        break;
    }
  }

  /**
   * @description Cancel operation
   */
  public onCancel(): void {
    if (this.isAddRoute) {
      void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.urlOrderId, ERouters.OVERVIEW]).then((): void => {
        location.reload();
      });
    } else {
      void this._router
        .navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.urlOrderId, ERouters.FIRST_PAGE], { queryParams: { id: this.orderId } })
        .then((): void => {
          location.reload();
        });
    }
  }

  /**
   * @description Submit form data
   */
  public onSubmit(): void {
    if (this.operateFirstPageForm.valid) {
      const formData = this._getFormattedFormData();
      const postData = this._prepareSubmitData(formData) as unknown as IFirstPage;

      this._submit(postData);
    }

    this._markAllFieldsAsTouched();
  }

  /**
   * @description Generate menu items for a specific photo based on its properties
   * @param {IReportPhoto} photo - Photo object to generate menu for
   * @returns {IDropdownButtonMenuItem[]} Generated menu items
   */
  public getPhotoActionMenuItems = (photo: IReportPhoto): IDropdownButtonMenuItem[] => {
    const baseMenuItems: IDropdownButtonMenuItem[] = [
      {
        id: 'edit',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.EDIT_DESCRIPTION',
        iconName: EQimaIconName.EDIT,
      },
    ];
    // Dynamic display menu item based on largeImage property
    const displayMenuItem: IDropdownButtonMenuItem = photo.largeImage
      ? {
          id: 'display',
          label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DISPLAY_REGULAR_PHOTO',

          iconName: EQimaIconName.IMAGE,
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
      iconName: EQimaIconName.DELETE,
    };

    return [...baseMenuItems, displayMenuItem, deleteMenuItem];
  };

  // Testing period validator
  private readonly _testingPeriodValidator = (group: FormGroup): ValidationErrors | null => {
    const startDate = group.get('startDate')?.value;
    const endDate = group.get('endDate')?.value;
    const hasStartDate = startDate !== null && startDate !== undefined && startDate !== '';
    const hasEndDate = endDate !== null && endDate !== undefined && endDate !== '';

    // Valid cases: both empty or both filled
    if ((!hasStartDate && !hasEndDate) || (hasStartDate && hasEndDate)) {
      return null;
    }

    // Invalid cases: one filled, one empty
    return { testingPeriodIncomplete: true };
  };

  /**
   * Validator for testing periods array to check for date range overlaps
   * @param {AbstractControl} control - FormArray control
   * @returns {ValidationErrors | null} Validation errors or null if valid
   * @private
   */
  private readonly _testingPeriodsOverlapValidator = (control: AbstractControl): ValidationErrors | null => {
    if (!(control instanceof FormArray)) {
      return null;
    }

    const validPeriods: Array<{ endDate: Date | string; index: number; startDate: Date | string }> = [];

    // Collect all valid periods (both dates filled) with their actual indices
    control.controls.forEach((periodControl, index): void => {
      if (periodControl instanceof FormGroup) {
        const startDate = periodControl.get('startDate')?.value;
        const endDate = periodControl.get('endDate')?.value;
        const hasStartDate = startDate !== null && startDate !== undefined && startDate !== '';
        const hasEndDate = endDate !== null && endDate !== undefined && endDate !== '';

        // Only validate periods that have both dates filled
        if (hasStartDate && hasEndDate) {
          validPeriods.push({ startDate, endDate, index });
        }
      }
    });

    // Clear previous overlap errors from all periods
    control.controls.forEach((periodControl): void => {
      if (periodControl instanceof FormGroup) {
        const currentErrors = periodControl.errors;

        if (currentErrors?.['testingPeriodOverlap']) {
          const newErrors = { ...currentErrors };

          delete newErrors['testingPeriodOverlap'];
          const hasOtherErrors = Object.keys(newErrors).length > 0;

          periodControl.setErrors(hasOtherErrors ? newErrors : null);
        }
      }
    });

    // Check for invalid date ranges within each period (startDate > endDate)
    validPeriods.forEach((period): void => {
      const currentStart = dayjs(period.startDate);
      const currentEnd = dayjs(period.endDate);

      // Check if endDate is before startDate within the same period (allow same day)
      if (currentEnd.isBefore(currentStart, 'day')) {
        const periodControl = control.controls[period.index] as FormGroup;

        if (periodControl) {
          const currentErrors = periodControl.errors || {};

          periodControl.setErrors({
            ...currentErrors,
            testingPeriodOverlap: true,
          });
          periodControl.markAsTouched();
        }
      }
    });

    // Check for duplicate periods (same startDate and endDate)
    const periodMap = new Map<string, number[]>();

    validPeriods.forEach((period): void => {
      const startDate = dayjs(period.startDate).format('YYYY-MM-DD');
      const endDate = dayjs(period.endDate).format('YYYY-MM-DD');
      const periodKey = `${startDate}_${endDate}`;

      if (!periodMap.has(periodKey)) {
        periodMap.set(periodKey, []);
      }

      periodMap.get(periodKey)?.push(period.index);
    });

    // Mark duplicate periods as errors
    periodMap.forEach((indices): void => {
      if (indices.length > 1) {
        indices.forEach((index): void => {
          const periodControl = control.controls[index] as FormGroup;

          if (periodControl) {
            const currentErrors = periodControl.errors || {};

            periodControl.setErrors({
              ...currentErrors,
              testingPeriodOverlap: true,
            });
            periodControl.markAsTouched();
          }
        });
      }
    });

    // Check for overlaps between all period pairs
    // Rule: periods can have adjacent boundaries (startDate == previous endDate), but cannot have actual time overlap
    for (let i = 0; i < validPeriods.length; i++) {
      for (let j = i + 1; j < validPeriods.length; j++) {
        const period1 = validPeriods[i];
        const period2 = validPeriods[j];
        const start1 = dayjs(period1.startDate as string | number | Date);
        const end1 = dayjs(period1.endDate as string | number | Date);
        const start2 = dayjs(period2.startDate as string | number | Date);
        const end2 = dayjs(period2.endDate as string | number | Date);

        // Check if periods actually overlap (excluding boundary touching)
        // Two periods overlap if: start1 < end2 && start2 < end1
        // This excludes cases where one period's start equals another's end (boundary touching is allowed)
        const hasOverlap = start1.isBefore(end2, 'day') && start2.isBefore(end1, 'day');
        if (hasOverlap) {
          // Mark both periods with error
          const period1Control = control.controls[period1.index] as FormGroup;
          const period2Control = control.controls[period2.index] as FormGroup;

          if (period1Control) {
            const currentErrors = period1Control.errors || {};

            period1Control.setErrors({
              ...currentErrors,
              testingPeriodOverlap: true,
            });
            period1Control.markAsTouched();
          }

          if (period2Control) {
            const currentErrors = period2Control.errors || {};

            period2Control.setErrors({
              ...currentErrors,
              testingPeriodOverlap: true,
            });
            period2Control.markAsTouched();
          }
        }
      }
    }

    // Check if any period has overlap error
    const hasOverlapError = control.controls.some((periodControl): boolean => {
      if (periodControl instanceof FormGroup) {
        return periodControl.hasError('testingPeriodOverlap');
      }

      return false;
    });

    return hasOverlapError ? { testingPeriodsOverlap: true } : null;
  };

  /**
   * Custom validator for string length with Chinese character support
   * Chinese characters count as 2 characters, others count as 1
   * @param {number} maxLength - Maximum allowed length
   * @returns {ValidatorFn} Validator function
   * @private
   */
  private readonly _stringLengthValidator = (maxLength: number): ValidatorFn => {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null; // Allow empty values
      }

      const value = control.value.toString();
      let actualLength = 0;

      // Calculate actual length considering Chinese characters
      for (let i = 0; i < value.length; i++) {
        const char = value.charAt(i);

        // Check if character is Chinese (CJK Unified Ideographs range)
        if (/[\u4e00-\u9fff]/.test(char as string)) {
          actualLength += 2; // Chinese characters count as 2
        } else {
          actualLength += 1; // Other characters count as 1
        }
      }

      return actualLength > maxLength ? { stringLengthExceeded: { maxLength, actualLength } } : null;
    };
  };

  private _getEditData(): void {
    this._appOverlayService.updateIsLoading(true);
    forkJoin({
      basicInfo$: this._orderDetailService.getOrderInfoBasicInfo$(this.urlOrderId),
      editInfo$: this._orderDetailService.getFirstPageData$(this.urlOrderId, this.orderId, 'REPORT_PHOTO'),
    })
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        this.editDetailData = response.editInfo$;

        if (response.basicInfo$) {
          this._basicInfoOperate(response.basicInfo$);
        }

        if (response.editInfo$) {
          // Store edit data for later processing after _getInitData completes
          this._pendingEditData = {
            editInfo: response.editInfo$,
            basicInfo: response.basicInfo$,
          };
        }
      });
  }

  /**
   * @description Get basic information for the order
   * @private
   */
  private _getBasicInfo(): void {
    this._appOverlayService.updateIsLoading(true);
    this._orderDetailService
      .getOrderInfoBasicInfo$(this.urlOrderId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this._basicInfoOperate(response);
        },
      });
  }

  private _basicInfoOperate(response: IOperateBasicData): void {
    this.basicInfo = response;
    this._appOverlayService.updateIsLoading(false);
    this.aimsOrderId = response.aimsOrderId;
    this._instructionService.updateAIMSOrderId(response.aimsOrderId);
    this._logService.aimsSourceId = response.aimsOrderId;
    this._logService.labsSourceId = this.isAddRoute ? this.urlOrderId : this.orderId;

    // Set default values for date fields
    if (response.reportDueDate) {
      const reportDueDateControl = this.operateFirstPageForm.get('reportDueDate');

      if (reportDueDateControl) {
        reportDueDateControl.setValue(response.reportDueDate);
      }
    }

    if (response.clientDueDate) {
      const clientResultDueControl = this.operateFirstPageForm.get('clientResultDueDate');

      if (clientResultDueControl) {
        clientResultDueControl.setValue(response.clientDueDate);
      }
    }

    // Set default testing period: testStartDate as start date, reportDueDate as end date
    const firstPeriod = this.testingPeriodsArray.at(0);

    if (firstPeriod) {
      if (response.testStartDate) {
        firstPeriod.get('startDate')?.setValue(response.testStartDate);
      }

      if (response.reportDueDate) {
        firstPeriod.get('endDate')?.setValue(response.reportDueDate);
      }

      // Trigger validation after setting default values to detect invalid date ranges
      // This will catch cases where testStartDate > reportDueDate
      this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
      // Mark as touched so validation errors are visible if backend data is invalid
      firstPeriod.markAllAsTouched();
    }

    // Set accreditation options and default value
    this._setAccreditationOptions(response.accreditationType as string);

    // Set default value for reportType in add mode
    if (this.isAddRoute) {
      const reportTypeField = this.formFieldsConfig.find((field): boolean => field.key === 'reportType');

      if (reportTypeField?.options && reportTypeField.options.length > 0) {
        const reportTypeControl = this.operateFirstPageForm.get('reportType');

        if (reportTypeControl) {
          reportTypeControl.setValue(reportTypeField.options[0].id);
        }
      }
    }

    this._getInitData(this.aimsOrderId);
  }

  /**
   * @description Get initial data for the component
   * @param {string} aimsOrderId - AIMS order ID
   * @private
   */
  private _getInitData(aimsOrderId: string): void {
    this._appOverlayService.updateIsLoading(true);
    forkJoin({
      initReportFileName$: this._orderDetailService.getInitialReportFileName$(aimsOrderId || ''),
      imageDropdownList$: this._orderDetailService.getImageDropdownList$(aimsOrderId || ''),
      templateDropdownList$: this._orderDetailService.getReportTemplateList$(aimsOrderId || ''),
      turnAroundTimeDropdownList$: this._orderDetailService.getReportTATList$(aimsOrderId || ''),
      defaultSelectPhotoData$: this._orderDetailService.getGenerateFirstPageDefaultPhoto$(aimsOrderId || ''),
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this._appOverlayService.updateIsLoading(false);

          // Set initial report file name value
          if (response.initReportFileName$) {
            const reportFileNameControl = this.operateFirstPageForm.get('reportFileName');

            if (reportFileNameControl) {
              reportFileNameControl.setValue(response.initReportFileName$);
            }
          }

          // Update image dropdown list data
          this.imageDropdownList = this._convertToImageSelectFormat((response.imageDropdownList$ as IUploadPhotoSection[]) || []);

          // Clone data for sample photo to avoid confusion with main photo
          this.samplePhotoImageList = JSON.parse(JSON.stringify(this.imageDropdownList));

          // Update template dropdown list data
          this.templateDropdownList = this._convertTemplateDataToDropdownFormat(response.templateDropdownList$ || []);

          // Update reportTemplate field options
          const reportTemplateField = this.formFieldsConfig.find((field): boolean => field.key === 'reportTemplateId');

          if (reportTemplateField) {
            reportTemplateField.options = this.templateDropdownList;
          }

          // Set default value for reportTemplateId in add mode
          if (this.isAddRoute && this.templateDropdownList.length > 0) {
            const reportTemplateControl = this.operateFirstPageForm.get('reportTemplateId');

            if (reportTemplateControl) {
              reportTemplateControl.setValue(this.templateDropdownList[0].id);
            }
          }

          // Update turnaround time dropdown list data
          if (response.turnAroundTimeDropdownList$) {
            this._setTurnaroundTimeOptions(response.turnAroundTimeDropdownList$ as string[], this.basicInfo?.requestTurnaroundTime || '');
          }

          // Mark image data as initialized
          this.isImageDataInitialized = true;

          // Set default main photo and sample photos for add mode
          if (this.isAddRoute) {
            this._setDefaultMainPhoto();
            this._setDefaultSamplePhotosFromAPI(response.defaultSelectPhotoData$);
          }

          // Process pending edit data if exists
          if (this._pendingEditData) {
            this._handleEditInfoData(this._pendingEditData.editInfo, this._pendingEditData.basicInfo);
            this._pendingEditData = null;
          }

          // Only turn off loading after all processing is complete
          this._appOverlayService.updateIsLoading(false);

          // Trigger change detection
          this._changeDetectorRef.markForCheck();
        },
        error: (error): void => {
          console.error(error);
          this._appOverlayService.updateIsLoading(false);
        },
      });
  }

  /**
   * @description Mark all form fields as touched to show validation errors
   * @private
   */
  private _markAllFieldsAsTouched(): void {
    this.operateFirstPageForm.markAllAsTouched();
  }

  /**
   * Get formatted form data, converting date fields to DD-MMM-YYYY format
   * @returns {IOperateFirstPageForm} Formatted form data
   * @private
   */
  private _getFormattedFormData(): IOperateFirstPageForm {
    const rawFormData = this.formValue;
    const formattedData = { ...rawFormData };

    // Format date fields
    if (formattedData.reportDueDate) {
      formattedData.reportDueDate = this._formatDate(formattedData.reportDueDate) as unknown as Date;
    }

    if (formattedData.clientResultDueDate) {
      formattedData.clientResultDueDate = this._formatDate(formattedData.clientResultDueDate) as unknown as Date;
    }

    // Format dates in testing periods (excluding time) and filter out empty periods
    if (formattedData.testingPeriods && Array.isArray(formattedData.testingPeriods)) {
      formattedData.testingPeriods = formattedData.testingPeriods
        .filter((period): boolean => {
          // Filter out periods where both startDate and endDate are null/empty
          const hasStartDate = period.startDate !== null && period.startDate !== undefined;
          const hasEndDate = period.endDate !== null && period.endDate !== undefined;

          return hasStartDate || hasEndDate;
        })
        .map((period): { endDate: Date | null; id?: string | null; startDate: Date | null } => ({
          endDate: period.endDate ? (this._formatDate(period.endDate, false) as unknown as Date) : null,
          id: period.id || null, // Preserve id from backend for edit mode
          startDate: period.startDate ? (this._formatDate(period.startDate, false) as unknown as Date) : null,
        }));
    }

    return formattedData;
  }

  /**
   * Format date to DD-MMM-YYYY or DD-MMM-YYYY HH:mm:ss format
   * @param {Date | string | null} dateValue - Date value
   * @param {boolean} shouldIncludeTime - Whether to include time part, defaults to true
   * @returns {string} Formatted date string
   * @private
   */
  private _formatDate(dateValue: Date | string | null, shouldIncludeTime: boolean = true): string {
    if (!dateValue) {
      return '';
    }

    try {
      const dayjsDate = dayjs(dateValue);

      if (!shouldIncludeTime) {
        // 如果不需要时间部分，直接返回日期
        return dayjsDate.format('DD-MMM-YYYY');
      }

      // Check if original date already contains time information
      const hasTimeInfo = dayjsDate.hour() !== 0 || dayjsDate.minute() !== 0 || dayjsDate.second() !== 0;

      if (hasTimeInfo) {
        // If already contains time, keep original time
        return dayjsDate.format('DD-MMM-YYYY HH:mm:ss');
      }

      // If doesn't contain time, set to 00:00:00
      return dayjsDate.format('DD-MMM-YYYY 00:00:00');
    } catch (error) {
      console.warn('Date formatting error:', error, 'Original value:', dateValue);

      return dateValue.toString();
    }
  }

  /**
   * Prepare submit data, converting form data to API required format
   * @param {IOperateFirstPageForm} formData - Formatted form data
   * @returns {unknown} Processed submit data
   * @private
   */
  private _prepareSubmitData(formData: IOperateFirstPageForm): unknown {
    const reportPhotos: Array<{
      customSection: boolean;
      photos: unknown[];
      sectionName: string;
    }> = [];

    // Handle main photo (single selection)
    if (this.selectedMainPhoto) {
      const mainPhoto = this.selectedMainPhoto as IQimaImageSelectItem & { upload: boolean };

      reportPhotos.push({
        sectionName: PHOTO_SECTION_MAIN,
        customSection: false,
        photos: [
          {
            sectionName: PHOTO_SECTION_MAIN,
            ...mainPhoto,
            description: mainPhoto.extraInfo || '',
            aimsAttachmentId: mainPhoto.id,
            fileUrl: null,
            isLocalUpload: false,
            upload: false,
          },
        ],
      });
    }

    // Handle sample photos
    if (this.samplePhotosList.length > 0) {
      reportPhotos.push({
        sectionName: PHOTO_SECTION_SAMPLE,
        customSection: false,
        photos: this.samplePhotosList.map((photo): unknown => ({
          ...photo,
          sectionName: PHOTO_SECTION_SAMPLE,
          description: photo.description || '',
          aimsAttachmentId: photo.id,
          fileUrl: null,
          isLocalUpload: false,
          upload: false,
        })),
      });
    }

    // Handle photos in upload panels
    if (formData.uploadPanels && formData.uploadPanels.length > 0) {
      formData.uploadPanels.forEach((panel): void => {
        if (panel.images && panel.images.length > 0) {
          // Determine section name based on customName or sectionName
          const sectionName = panel.customName || panel.sectionName;

          reportPhotos.push({
            sectionName,
            customSection: panel.customSection ?? false,
            photos: panel.images.map((image): unknown => ({
              ...image,
              sectionName,
              fileUrl: null,
              isLocalUpload: image.isLocalUpload ?? false,
              upload: image.upload ?? true,
            })),
          });
        }
      });
    }

    // When adding, remove the `id` field from all photos in reportPhotos
    if (this.isAddRoute) {
      reportPhotos.forEach((section): void => {
        const sanitizedPhotos = (section.photos as Array<Record<string, unknown>>).map((photo): Record<string, unknown> => {
          const clonedPhoto = { ...(photo as Record<string, unknown>) };

          delete clonedPhoto.id;

          return clonedPhoto;
        });

        section.photos = sanitizedPhotos as unknown[];
      });
    }

    return {
      id: this.isAddRoute ? '' : this.orderId,
      mainPhotoId: this.selectedMainPhoto?.fileId || '',
      reportNumber: this.basicInfo?.reportNumber,
      aimsOrderId: this.basicInfo?.aimsOrderId,
      orderId: this.urlOrderId,
      ...formData,
      reportPhotos,
    };
  }

  /**
   * @description Handle edit photo description action
   * @param {IReportPhoto} photo - Photo to edit description for
   * @param {number} sectionIndex - Index of the section containing the photo
   * @private
   */
  private _handleEditPhotoDescription(photo: IReportPhoto, sectionIndex: number): void {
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

          this._updatePhotoDescription(photo.id, trimmedDescription, sectionIndex);
        }
      });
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
   * @description Update description of specified photo
   * @param {string} id - Photo file ID
   * @param {string} description - New description
   * @param {number} sectionIndex - Section index to directly locate the photo
   * @private
   */
  private _updatePhotoDescription(id: string, description: string, sectionIndex: number): void {
    const { uploadPanelsArray } = this;

    // Directly locate the corresponding panel by sectionIndex
    if (sectionIndex >= 0 && sectionIndex < uploadPanelsArray.length) {
      const panelGroup = uploadPanelsArray.at(sectionIndex) as FormGroup;
      const imagesControl = panelGroup.get('images') as FormControl;

      if (imagesControl) {
        const images: IUploadImage[] = imagesControl.value || [];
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
          this.operateFirstPageForm.markAsDirty();

          // Update internal state to ensure data synchronization
          const currentSections = this.customNewPhoto;

          currentSections[sectionIndex].images = updatedImages;
          this.customNewPhoto = [...currentSections];

          // Trigger change detection
          this._changeDetectorRef.detectChanges();
        } else {
          console.warn('Photo not found in specified section:', { sectionIndex, id });
        }
      }
    } else {
      console.error('Invalid section index:', sectionIndex);
    }
  }

  /**
   * @description Handle display large photo on report action
   * @param {IReportPhoto} photo - Photo to display large
   * @param {number} sectionIndex - Index of the section containing the photo
   * @private
   */
  private _handleDisplayLargePhoto(photo: IReportPhoto, sectionIndex: number): void {
    const { uploadPanelsArray } = this;

    // Directly locate the corresponding panel by sectionIndex
    if (sectionIndex >= 0 && sectionIndex < uploadPanelsArray.length) {
      const panelGroup = uploadPanelsArray.at(sectionIndex) as FormGroup;
      const imagesControl = panelGroup.get('images') as FormControl;

      if (imagesControl) {
        const images: IUploadImage[] = imagesControl.value || [];
        const targetImageIndex = images.findIndex((img): boolean => img.id === photo.id);

        if (targetImageIndex !== -1) {
          // Toggle largeImage property: false/undefined -> true, true -> false
          const isLargeImage = (images[targetImageIndex] as unknown as IReportPhoto).largeImage;

          (images[targetImageIndex] as unknown as IReportPhoto).largeImage = !isLargeImage;

          // Update FormControl value
          imagesControl.setValue([...images]);
          imagesControl.markAsDirty();

          // Mark form as modified
          this.operateFirstPageForm.markAsDirty();

          // Update internal state to ensure data synchronization
          const currentSections = this.customNewPhoto;

          currentSections[sectionIndex].images = [...images];
          this.customNewPhoto = [...currentSections];

          // Trigger change detection
          this._changeDetectorRef.detectChanges();
        } else {
          console.error('Photo not found in section:', photo.fileId, sectionIndex);
        }
      }
    } else {
      console.error('Invalid section index for photo display toggle:', sectionIndex);
    }
  }

  /**
   * @description Handle delete photo action
   * @param {IReportPhoto} photo - Photo to delete
   * @param {number} sectionIndex - Index of the section containing the photo
   * @private
   */
  private _handleDeletePhoto(photo: IReportPhoto, sectionIndex: number): void {
    // Determine the source of the photo
    if (photo.upload === false) {
      // If it's a selected photo, only remove from local data without calling API
      this._removePhotoFromLocal(photo, sectionIndex);
    } else {
      // If it's an uploaded photo, check if it's locally uploaded
      if (photo.isLocalUpload) {
        // If it's a locally uploaded photo, call API to delete
        this._appOverlayService.updateIsLoading(true);
        // Show confirmation message
        this._orderDetailService
          .removeFiles$([photo.id])
          .pipe(untilDestroyed(this))
          .subscribe({
            next: (): void => {
              this._appOverlayService.updateIsLoading(false);
              // API call successful, remove photo from local data
              this._removePhotoFromLocal(photo, sectionIndex);
            },
            error: (error): void => {
              console.error('Failed to delete photo:', error);
              this._appOverlayService.updateIsLoading(false);
              this._changeDetectorRef.detectChanges();
            },
          });
      } else {
        // If it's an uploaded photo but not locally uploaded, only remove from local data
        this._removePhotoFromLocal(photo, sectionIndex);
      }
    }
  }

  /**
   * @description Remove specified photo from local data
   * @param {IReportPhoto} photo - Photo to remove
   * @param {number} sectionIndex - Section index to directly locate the photo
   * @private
   */
  private _removePhotoFromLocal(photo: IReportPhoto, sectionIndex: number): void {
    const { uploadPanelsArray } = this;

    // Directly locate the corresponding panel by sectionIndex
    if (sectionIndex >= 0 && sectionIndex < uploadPanelsArray.length) {
      const panelGroup = uploadPanelsArray.at(sectionIndex) as FormGroup;
      const imagesControl = panelGroup.get('images') as FormControl;

      if (imagesControl) {
        const images: IUploadImage[] = imagesControl.value || [];
        const filteredImages = images.filter((img): boolean => img.id !== photo.id);

        // Update FormControl value
        imagesControl.setValue(filteredImages);
        imagesControl.markAsDirty();

        // Mark form as modified
        this.operateFirstPageForm.markAsDirty();

        // Update internal state to ensure data synchronization
        const currentSections = this.customNewPhoto;

        currentSections[sectionIndex].images = filteredImages;
        this.customNewPhoto = [...currentSections];

        // Check if section has no images left after removal
        if (filteredImages.length === 0) {
          // If no images left, remove the entire section
          this.onRemoveUploadSection(sectionIndex);

          return;
        }

        // Trigger change detection
        this._changeDetectorRef.detectChanges();
      }
    } else {
      console.error('Invalid section index for photo removal:', sectionIndex);
    }
  }

  /**
   * Convert template data to dropdown format
   * @param {unknown[]} templates - Template data from API
   * @returns {{ id: string; level: number; name: string }[]} Converted dropdown options
   * @private
   */
  private _convertTemplateDataToDropdownFormat(templates: unknown[]): { id: string; level: number; name: string }[] {
    return (templates as { reportTemplateName: string; templateFileId: string }[]).map(
      (
        template
      ): {
        id: string;
        level: number;
        name: string;
      } => ({
        id: template.templateFileId,
        level: 0,
        name: template.reportTemplateName,
      })
    );
  }

  /**
   * Convert API response to image select format
   * @param {IUploadPhotoSection[]} sections - API response sections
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
            children: child.children.map((grandChild): IQimaImageSelectItem & { default?: boolean } => ({
              ...grandChild,
              aimsAttachmentId: grandChild.id,
              fileName: grandChild.fileName || 'Untitled',
              thumbnail: grandChild.url || undefined,
              extraInfo: grandChild.title || undefined,
              default: grandChild.default || false,
            })),
          });
        } else {
          // This child is a direct item (no nested children)
          directItems.push({
            ...child,
            aimsAttachmentId: child.id,
            fileName: child.fileName || 'Untitled',
            thumbnail: child.url || undefined,
            extraInfo: child.title || undefined,
            default: child.default || false,
          } as IQimaImageSelectItem & { default?: boolean });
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
   * Find default photo from image dropdown list
   * @returns {(IQimaImageSelectItem & { default?: boolean }) | null} Default photo or null
   * @private
   */
  private _findDefaultPhoto(): (IQimaImageSelectItem & { default?: boolean }) | null {
    for (const group of this.imageDropdownList) {
      // Check direct children in the group
      const defaultDirectItem = group.children?.find(
        (item): boolean =>
          (
            item as IQimaImageSelectItem & {
              default?: boolean;
            }
          ).default === true
      );

      if (defaultDirectItem) {
        return defaultDirectItem as IQimaImageSelectItem & { default?: boolean };
      }

      // Check subgroups if they exist
      if (group.subGroups) {
        for (const subGroup of group.subGroups) {
          const defaultSubItem = subGroup.children?.find(
            (item): boolean =>
              (
                item as IQimaImageSelectItem & {
                  default?: boolean;
                }
              ).default === true
          );

          if (defaultSubItem) {
            return defaultSubItem as IQimaImageSelectItem & { default?: boolean };
          }
        }
      }
    }

    return null;
  }

  /**
   * Set default main photo for add mode or invalid edit mode
   * @private
   */
  private _setDefaultMainPhoto(): void {
    const defaultPhoto = this._findDefaultPhoto();

    if (defaultPhoto) {
      this.selectedMainPhoto = {
        ...defaultPhoto,
        aimsAttachmentId: defaultPhoto.id,
        upload: false,
      } as IQimaImageSelectItem & { upload: boolean };

      // Update form control
      const mainPhotoControl = this.operateFirstPageForm.get('mainPhoto');

      if (mainPhotoControl) {
        mainPhotoControl.setValue(this.selectedMainPhoto);
      }

      // Update preview list
      if (defaultPhoto.thumbnail || defaultPhoto.thumbnailUrls) {
        let url: string | IThumbnailImage;

        if (defaultPhoto.thumbnailUrls) {
          // If thumbnailUrls exists, create IThumbnailImage format
          url = {
            originalUrl: defaultPhoto.thumbnail || '',
            thumbnails: defaultPhoto.thumbnailUrls,
          };
        } else {
          // Fallback to thumbnail if thumbnailUrls doesn't exist
          url = defaultPhoto.thumbnail || '';
        }

        this.mainPhotoPreviewList = [
          {
            title: defaultPhoto.fileName,
            url,
          },
        ];
      }

      // Trigger change detection
      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Set default sample photos from API data for add mode
   * @param {IGetOrderDetailResponse} defaultSelectPhotoData - Default photo data from API
   * @private
   */
  private _setDefaultSamplePhotosFromAPI(defaultSelectPhotoData: IGetOrderDetailResponse): void {
    if (!defaultSelectPhotoData || typeof defaultSelectPhotoData !== 'object') {
      return;
    }

    const apiData = defaultSelectPhotoData;

    if (!apiData.attachments || !Array.isArray(apiData.attachments) || apiData.attachments.length === 0) {
      return;
    }

    // Extract photo IDs from attachment data
    const defaultPhotoIds = apiData.attachments
      .map((item): string => {
        return item.id || '';
      })
      .filter((id: string): boolean => id !== '');

    if (defaultPhotoIds.length === 0) {
      return;
    }

    // Find corresponding photos from samplePhotoImageList
    const defaultPhotos: IQimaImageSelectItem[] = [];

    for (const photoId of defaultPhotoIds) {
      for (const group of this.samplePhotoImageList) {
        // Check direct children in the group
        const foundPhoto = group.children?.find((item): boolean => item.id === photoId);

        if (foundPhoto) {
          defaultPhotos.push(foundPhoto);
          break;
        }

        // Check subgroups if they exist
        if (group.subGroups) {
          for (const subGroup of group.subGroups) {
            const foundSubPhoto = subGroup.children?.find((item): boolean => item.id === photoId);

            if (foundSubPhoto) {
              defaultPhotos.push(foundSubPhoto);
              break;
            }
          }

          if (defaultPhotos.some((photo): boolean => photo.id === photoId)) {
            break;
          }
        }
      }
    }

    if (defaultPhotos.length > 0) {
      defaultPhotos.forEach((photo): void => {
        if (!photo.aimsAttachmentId) {
          photo.aimsAttachmentId = photo.id;
        }
      });

      // Set selected sample photos
      this.selectedSamplePhotos = defaultPhotos;

      // Convert to upload image format for photo drag sort component
      this.samplePhotosList = defaultPhotos.map((photo): IUploadImage & { aimsAttachmentId: string } => ({
        ...photo,
        aimsAttachmentId: photo.id,
        description: photo.extraInfo || '',
        fileId: photo.fileId || '',
        fileUrl: photo.thumbnail || '',
        isLocalUpload: false,
        name: photo.fileName,
        sectionName: PHOTO_SECTION_SAMPLE,
        upload: false,
        url: photo.thumbnail || '',
      }));

      // Update form data
      const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

      if (samplePhotoControl) {
        samplePhotoControl.setValue(this.samplePhotosList);
      }

      // Trigger change detection
      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Check if current main photo is valid (exists in dropdown list)
   * @param {string} photoId - Photo ID to check
   * @returns {boolean} Whether the photo exists in dropdown list
   * @private
   */
  // TODO: SAVE FOR FUTURE USE
  // private _isMainPhotoValid(photoId: string): boolean {
  //   if (!photoId) {
  //     return false;
  //   }
  //
  //   for (const group of this.imageDropdownList) {
  //     // Check direct children in the group
  //     if (group.children?.some((item): boolean => item.id === photoId)) {
  //       return true;
  //     }
  //
  //     // Check subgroups if they exist
  //     if (group.subGroups) {
  //       for (const subGroup of group.subGroups) {
  //         if (subGroup.children?.some((item): boolean => item.id === photoId)) {
  //           return true;
  //         }
  //       }
  //     }
  //   }
  //
  //   return false;
  // }

  /**
   * Build reactive form
   * @returns {FormGroup} Built form group
   * @private
   */
  private _buildForm(): FormGroup {
    const formControls: { [key: string]: unknown } = {};

    // Dynamically create form controls based on configuration
    this.formFieldsConfig.forEach((field: IFormFieldConfig): void => {
      const validators: ValidatorFn[] = [];

      if (field.required) {
        validators.push(Validators.required);
      }

      // Add string length validator for reportFileName and reportDescription fields
      if (field.key === 'reportFileName' || field.key === 'reportDescription') {
        validators.push(this._stringLengthValidator(200));
      }

      formControls[field.key] = [field.defaultValue, validators];
    });

    // Add main photo field (optional)
    formControls['mainPhoto'] = [null];

    // Add sample photo field (optional)
    formControls['samplePhoto'] = [[]];

    // Add testing periods array, with one empty testing period by default
    const testingPeriodsArray = this._formBuilder.array(
      [
        this._formBuilder.group(
          {
            id: [null], // Include id field for edit mode
            startDate: [null],
            endDate: [null],
          },
          { validators: this._testingPeriodValidator }
        ),
      ],
      { validators: this._testingPeriodsOverlapValidator }
    );

    formControls['testingPeriods'] = testingPeriodsArray;

    // Add upload panels array
    formControls['uploadPanels'] = this._formBuilder.array([]);

    // Add report template name field (hidden field to store template name)
    formControls['reportTemplateName'] = [''];

    const formGroup = this._formBuilder.group(formControls);

    // Listen to reportTemplateId changes to automatically set reportTemplateName
    formGroup
      .get('reportTemplateId')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe((value: unknown): void => {
        this._onReportTemplateIdChange(value as string);
      });

    // Listen to testing periods date changes to trigger overlap validation
    testingPeriodsArray.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
      // Trigger validation for the entire array when any date changes
      testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
    });

    // Also listen to individual period date changes
    testingPeriodsArray.controls.forEach((periodControl): void => {
      if (periodControl instanceof FormGroup) {
        const startDateControl = periodControl.get('startDate');
        const endDateControl = periodControl.get('endDate');

        if (startDateControl) {
          startDateControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
            testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
          });
        }

        if (endDateControl) {
          endDateControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
            testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
          });
        }
      }
    });

    return formGroup;
  }

  /**
   * @description Handle report template ID change and set corresponding template name
   * @param {string} templateId - Selected template ID
   * @private
   */
  private _onReportTemplateIdChange(templateId: string): void {
    if (!templateId) {
      // Clear template name if no template is selected
      const reportTemplateNameControl = this.operateFirstPageForm.get('reportTemplateName');

      if (reportTemplateNameControl) {
        reportTemplateNameControl.setValue('');
      }

      return;
    }

    // Find the template name by ID from templateDropdownList
    const selectedTemplate = this.templateDropdownList.find((template): boolean => template.id === templateId);

    if (selectedTemplate) {
      const reportTemplateNameControl = this.operateFirstPageForm.get('reportTemplateName');

      if (reportTemplateNameControl) {
        reportTemplateNameControl.setValue(selectedTemplate.name);
      }
    }
  }

  /**
   * @description Handle edit sample photo description action
   * @param {IReportPhoto} photo - Photo to edit description for
   * @private
   */
  private _handleEditSamplePhotoDescription(photo: IReportPhoto): void {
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
    };

    this._dialog
      .open(FormDialogModalComponent, { data: config, stopCloseWhenClickBackdrop: true })
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((formData: unknown): void => {
        if (formData && typeof formData === 'object' && 'description' in formData) {
          // 对描述进行去除前后空格处理
          const trimmedDescription = (formData as { description: string }).description?.trim() || '';

          // 更新对应图片的描述
          this._updateSamplePhotoDescription(photo.id, trimmedDescription);
        }
      });
  }

  /**
   * @description Handle delete sample photo action
   * @param {IReportPhoto} photo - Photo to delete
   * @private
   */
  private _handleDeleteSamplePhoto(photo: IReportPhoto): void {
    // Remove from sample photos list
    this.samplePhotosList = this.samplePhotosList.filter((img): boolean => img.id !== photo.id);

    // Remove from selected sample photos (for image select component)
    this.selectedSamplePhotos = this.selectedSamplePhotos.filter((img): boolean => img.id !== photo.id);

    // Update form data
    const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

    if (samplePhotoControl) {
      samplePhotoControl.setValue(this.samplePhotosList);
      samplePhotoControl.markAsDirty();
    }

    // Mark form as dirty
    this.operateFirstPageForm.markAsDirty();

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Update sample photo description
   * @param {string} id - Photo file ID
   * @param {string} description - New description
   * @private
   */
  private _updateSamplePhotoDescription(id: string, description: string): void {
    // Update in sample photos list
    const photoIndex = this.samplePhotosList.findIndex((img): boolean => img.id === id);

    if (photoIndex !== -1) {
      // Create a new array with updated photo to ensure change detection
      this.samplePhotosList = this.samplePhotosList.map((img, index): IUploadImage => {
        if (index === photoIndex) {
          return {
            ...img,
            description,
          };
        }

        return img;
      });

      // Update form data
      const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

      if (samplePhotoControl) {
        samplePhotoControl.setValue([...this.samplePhotosList]);
        samplePhotoControl.markAsDirty();
      }

      // Mark form as dirty
      this.operateFirstPageForm.markAsDirty();

      // Force change detection to ensure the UI updates
      this._changeDetectorRef.detectChanges();
    }
  }

  /**
   * @description Set accreditation options and default value based on API response
   * @param {string} accreditationType - Comma-separated string of accreditation types
   * @private
   */
  private _setAccreditationOptions(accreditationType: string): void {
    // Split the string by comma and create options
    const accreditationValues =
      accreditationType
        .split(',')
        .map((value): string => value.trim())
        .filter((value): boolean => value.length > 0) || [];
    // Create options array where label and value are the same
    const accreditationOptions = accreditationValues.map((value): { id: string; level: number; name: string } => ({
      id: value,
      name: value,
      level: 0,
    }));

    // Add N/A option at the end
    accreditationOptions.push({
      id: 'N/A',
      name: 'N/A',
      level: 0,
    });

    // Find and update the accreditation field options
    const accreditationField = this.formFieldsConfig.find((field): boolean => field.key === 'accreditationType');

    if (accreditationField) {
      accreditationField.options = accreditationOptions;
    }

    // Set default value for add mode (required field, so must have a value)
    // In edit mode, we'll handle the default value in _handleEditInfoData
    if (this.isAddRoute && accreditationOptions.length > 0) {
      const accreditationControl = this.operateFirstPageForm.get('accreditationType');

      if (accreditationControl) {
        // Always set the first option as default since accreditationType is now required
        accreditationControl.setValue(accreditationOptions[0].id);
      }
    }

    // Trigger change detection to update the UI
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Set turnaround time options based on API response
   * @param {string[]} turnaroundTimeList - Array of turnaround time strings
   * @param {string} basicInfoRequestTurnaroundTime - Request turnaround time from basic info
   * @private
   */
  private _setTurnaroundTimeOptions(turnaroundTimeList: string[], basicInfoRequestTurnaroundTime: string = ''): void {
    // Create options array where label and value are the same
    const turnaroundTimeOptions = turnaroundTimeList.map((value): { id: string; level: number; name: string } => ({
      id: value,
      name: value,
      level: 0,
    }));
    // Find and update the turnaroundTime field options
    const turnaroundTimeField = this.formFieldsConfig.find((field): boolean => field.key === 'reportTurnaroundTime');

    if (turnaroundTimeField) {
      turnaroundTimeField.options = turnaroundTimeOptions;
    }

    // Set default value only for add mode (edit mode will be handled in _handleEditInfoData)
    if (this.isAddRoute) {
      const turnaroundTimeControl = this.operateFirstPageForm.get('reportTurnaroundTime');

      if (turnaroundTimeControl && turnaroundTimeOptions.length > 0) {
        let defaultValue = '';

        // Add mode: priority is basicInfoRequestTurnaroundTime > first option
        if (basicInfoRequestTurnaroundTime && turnaroundTimeOptions.some((option): boolean => option.id === basicInfoRequestTurnaroundTime)) {
          defaultValue = basicInfoRequestTurnaroundTime;
        } else {
          defaultValue = turnaroundTimeOptions[0].id;
        }

        turnaroundTimeControl.setValue(defaultValue);
      }
    }

    // Trigger change detection to update the UI
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Handle edit info data and set form values
   * @param {IFirstPage} editInfo - Edit info data from API
   * @param {IOperateBasicData} basicInfo - Basic info data from API
   * @private
   */
  private _handleEditInfoData(editInfo: IFirstPage, basicInfo: IOperateBasicData): void {
    const editData = editInfo as unknown as IOperateFirstPageForm & {
      mainPhoto?: IQimaImageSelectItem;
      reportPhotos?: { [key: string]: IUploadImage[] };
      samplePhoto?: IUploadImage[];
    };

    // Set form values with priority: editInfo$ first, then basicInfo fallback
    this.formFieldsConfig.forEach((field: IFormFieldConfig): void => {
      const control = this.operateFirstPageForm.get(field.key);

      if (control) {
        // Try to get value from editInfo first, then fallback to basicInfo
        let value = editData[field.key as keyof IOperateFirstPageForm];

        // If value doesn't exist in editInfo, try to get from basicInfo
        if (value === undefined || value === null || value === '') {
          switch (field.key) {
            case 'reportDueDate':
              value = basicInfo.reportDueDate as unknown as string | Date;
              break;
            case 'clientResultDueDate':
              value = basicInfo.clientDueDate as unknown as string | Date;
              break;
            case 'accreditationType':
              value = basicInfo.accreditationType as string;
              break;
            default:
              // Keep the existing editInfo value (might be empty)
              break;
          }
        }

        // Special handling for accreditationType in edit mode
        if (field.key === 'accreditationType') {
          const hasEditValue = editData.accreditationType !== undefined && editData.accreditationType !== null && editData.accreditationType !== '';

          if (hasEditValue) {
            // Check if the edit value exists in the available options
            const isEditValueInOptions = field.options?.some((option): boolean => option.id === editData.accreditationType);

            if (isEditValueInOptions) {
              // Use value from editData if it exists in options
              value = editData.accreditationType;
            } else {
              // Use first option as default if edit value doesn't exist in options
              if (field.options && field.options.length > 0) {
                value = field.options[0].id;
              }
            }
          } else {
            // Use first option from dropdown as default if no edit value exists
            const accreditationField = this.formFieldsConfig.find((f): boolean => f.key === 'accreditationType');

            if (accreditationField?.options && accreditationField.options.length > 0) {
              value = accreditationField.options[0].id;
            }
          }
        }

        // Special handling for reportTurnaroundTime in edit mode
        if (field.key === 'reportTurnaroundTime') {
          // Priority: editInfoReportTurnaroundTime > basicInfoRequestTurnaroundTime > first option
          if (editData.reportTurnaroundTime && field.options?.some((option): boolean => option.id === editData.reportTurnaroundTime)) {
            value = editData.reportTurnaroundTime;
          } else if (basicInfo.requestTurnaroundTime && field.options?.some((option): boolean => option.id === basicInfo.requestTurnaroundTime)) {
            value = basicInfo.requestTurnaroundTime;
          } else if (field.options && field.options.length > 0) {
            value = field.options[0].id;
          }
        }

        // Special handling for reportTemplateId in edit mode
        if (field.key === 'reportTemplateId') {
          // If editData.reportTemplateId exists in options, use it; otherwise clear both fields
          if (editData.reportTemplateId && field.options?.some((option): boolean => option.id === editData.reportTemplateId)) {
            value = editData.reportTemplateId;
          } else {
            // Clear reportTemplateId and reportTemplateName if value not found in options
            value = '';
            const reportTemplateNameControl = this.operateFirstPageForm.get('reportTemplateName');

            if (reportTemplateNameControl) {
              reportTemplateNameControl.setValue('');
            }
          }
        }

        // Special handling for reportType in edit mode
        if (field.key === 'reportType') {
          // Priority: editData.reportType > first option
          if (editData.reportType && field.options?.some((option): boolean => option.id === editData.reportType)) {
            value = editData.reportType;
          } else if (field.options && field.options.length > 0) {
            value = field.options[0].id;
          }
        }

        if (value !== undefined && value !== null) {
          control.setValue(value);
        }
      }
    });

    // Handle reportTemplateName separately since it's not in formFieldsConfig
    const reportTemplateNameControl = this.operateFirstPageForm.get('reportTemplateName');

    if (reportTemplateNameControl && editData.reportTemplateName) {
      reportTemplateNameControl.setValue(editData.reportTemplateName);
    }

    // Handle testing periods array conversion
    if (editData.testingPeriods && Array.isArray(editData.testingPeriods) && editData.testingPeriods.length > 0) {
      // Update the first existing testing period with data from editInfo
      if (this.testingPeriodsArray.length > 0) {
        const [firstPeriod] = editData.testingPeriods;
        const firstFormGroup = this.testingPeriodsArray.at(0) as FormGroup;

        firstFormGroup.get('id')?.setValue(firstPeriod.id || null);
        firstFormGroup.get('startDate')?.setValue(firstPeriod.startDate || null);
        firstFormGroup.get('endDate')?.setValue(firstPeriod.endDate || null);
        // Mark as touched so validation errors are visible if backend data is invalid
        firstFormGroup.markAllAsTouched();
      }

      // Add additional testing periods if there are more than one
      for (let i = 1; i < editData.testingPeriods.length; i++) {
        const period = editData.testingPeriods[i];
        const testingPeriodGroup = this._formBuilder.group(
          {
            id: [period.id || null], // Preserve id from backend
            startDate: [period.startDate || null],
            endDate: [period.endDate || null],
          },
          { validators: this._testingPeriodValidator }
        );
        // Add value change listeners for date fields to trigger overlap validation
        const startDateControl = testingPeriodGroup.get('startDate');
        const endDateControl = testingPeriodGroup.get('endDate');

        if (startDateControl) {
          startDateControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
            this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
          });
        }

        if (endDateControl) {
          endDateControl.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
            this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
          });
        }

        this.testingPeriodsArray.push(testingPeriodGroup);
      }

      // Trigger validation for all testing periods after loading from backend
      // This will detect any date overlap issues from backend data
      this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
      // Mark all periods as touched so validation errors are visible
      this.testingPeriodsArray.controls.forEach((periodControl): void => {
        if (periodControl instanceof FormGroup) {
          periodControl.markAllAsTouched();
        }
      });
    }

    // Handle main photo from reportPhotos (support both array and object formats)
    let mainPhotoFromReports: unknown[] | undefined;

    if (editData.reportPhotos) {
      if (Array.isArray(editData.reportPhotos)) {
        // New array format: find section with sectionName 'Main Photo'
        const mainPhotoSection = editData.reportPhotos.find(
          (section: { photos: unknown[]; sectionName: string }): boolean => section.sectionName.toLowerCase() === PHOTO_SECTION_MAIN.toLowerCase()
        );

        mainPhotoFromReports = mainPhotoSection?.photos;
      } else {
        // Old object format: backward compatibility
        mainPhotoFromReports = editData.reportPhotos[PHOTO_SECTION_MAIN];
      }
    }

    if (mainPhotoFromReports && mainPhotoFromReports.length > 0) {
      const mainPhotoData = mainPhotoFromReports[0] as {
        description?: string;
        fileId: string;
        fileName: string;
        fileUrl: IThumbnailImage | string;
        id: string;
      };

      // Convert to IQimaImageSelectItem format with upload: false
      this.selectedMainPhoto = {
        ...mainPhotoData,
        thumbnail: mainPhotoData.fileUrl,
        extraInfo: mainPhotoData.description,
        upload: false,
      } as IQimaImageSelectItem & { upload: boolean };

      const mainPhotoControl = this.operateFirstPageForm.get('mainPhoto');

      if (mainPhotoControl) {
        mainPhotoControl.setValue(this.selectedMainPhoto);
      }

      // Update preview list
      if (this.selectedMainPhoto?.thumbnail || this.selectedMainPhoto?.thumbnailUrls) {
        let url: string | IThumbnailImage;

        if (this.selectedMainPhoto.thumbnailUrls) {
          // If thumbnailUrls exists, create IThumbnailImage format
          url = {
            originalUrl: this.selectedMainPhoto.thumbnail || '',
            thumbnails: this.selectedMainPhoto.thumbnailUrls,
          };
        } else {
          // Fallback to thumbnail if thumbnailUrls doesn't exist
          url = this.selectedMainPhoto.thumbnail || '';
        }

        this.mainPhotoPreviewList = [
          {
            title: this.selectedMainPhoto.fileName,
            url,
          },
        ];
      }
    } else if (editData.mainPhoto) {
      // Fallback to direct mainPhoto if reportPhotos is not available
      // Add upload: false property for consistency
      this.selectedMainPhoto = {
        ...editData.mainPhoto,
        upload: false,
      } as IQimaImageSelectItem & { upload: boolean };

      const mainPhotoControl = this.operateFirstPageForm.get('mainPhoto');

      if (mainPhotoControl) {
        mainPhotoControl.setValue(this.selectedMainPhoto);
      }

      // Update preview list
      if (this.selectedMainPhoto?.thumbnail || this.selectedMainPhoto?.thumbnailUrls) {
        let url: string | IThumbnailImage;

        if (this.selectedMainPhoto.thumbnailUrls) {
          // If thumbnailUrls exists, create IThumbnailImage format
          url = {
            originalUrl: this.selectedMainPhoto.thumbnail || '',
            thumbnails: this.selectedMainPhoto.thumbnailUrls,
          };
        } else {
          // Fallback to thumbnail if thumbnailUrls doesn't exist
          url = this.selectedMainPhoto.thumbnail || '';
        }

        this.mainPhotoPreviewList = [
          {
            title: this.selectedMainPhoto.fileName,
            url,
          },
        ];
      }
    }

    // Handle sample photos from reportPhotos (support both array and object formats)
    let samplePhotoFromReports: unknown[] | undefined;

    if (editData.reportPhotos) {
      if (Array.isArray(editData.reportPhotos)) {
        // New array format: find section with sectionName 'Sample Photo'
        const samplePhotoSection = editData.reportPhotos.find(
          (section: { photos: unknown[]; sectionName: string }): boolean => section.sectionName.toLowerCase() === PHOTO_SECTION_SAMPLE.toLowerCase()
        );

        samplePhotoFromReports = samplePhotoSection?.photos;
      } else {
        // Old object format: backward compatibility
        samplePhotoFromReports = editData.reportPhotos[PHOTO_SECTION_SAMPLE];
      }
    }

    if (samplePhotoFromReports && samplePhotoFromReports.length > 0) {
      // Ensure sample photos have isLocalUpload property set
      this.samplePhotosList = (samplePhotoFromReports as IUploadImage[]).map(
        (img): IUploadImage => ({
          ...img,
          isLocalUpload: img.isLocalUpload ?? false,
        })
      );

      // Convert to selectedSamplePhotos format for image select
      this.selectedSamplePhotos = this.samplePhotosList.map(
        (photo): IQimaImageSelectItem => ({
          ...photo,
          thumbnail: photo.fileUrl,
          extraInfo: photo.description,
        })
      );

      const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

      if (samplePhotoControl) {
        samplePhotoControl.setValue(this.samplePhotosList);
      }
    } else if (editData.samplePhoto && Array.isArray(editData.samplePhoto)) {
      // Fallback to direct samplePhoto if reportPhotos is not available
      // Ensure sample photos have isLocalUpload property set
      this.samplePhotosList = editData.samplePhoto.map(
        (img): IUploadImage => ({
          ...img,
          isLocalUpload: img.isLocalUpload ?? false,
        })
      );

      // Convert to selectedSamplePhotos format for image select
      this.selectedSamplePhotos = this.samplePhotosList.map(
        (photo): IQimaImageSelectItem => ({
          ...photo,
          thumbnail: photo.fileUrl,
          extraInfo: photo.description,
        })
      );

      const samplePhotoControl = this.operateFirstPageForm.get('samplePhoto');

      if (samplePhotoControl) {
        samplePhotoControl.setValue(this.samplePhotosList);
      }
    }

    // Handle upload panels from reportPhotos (support both array and object formats)
    if (editData.reportPhotos) {
      const uploadPanels: IUploadPanel[] = [];

      if (Array.isArray(editData.reportPhotos)) {
        // New array format: process each section, excluding Main Photo and Sample Photo
        editData.reportPhotos.forEach((section: { customSection: boolean; photos: unknown[]; sectionName: string }): void => {
          if (section.sectionName.toLowerCase() !== PHOTO_SECTION_MAIN.toLowerCase() && section.sectionName.toLowerCase() !== PHOTO_SECTION_SAMPLE.toLowerCase()) {
            const images = section.photos;

            if (images && images.length > 0) {
              // Ensure images have isLocalUpload property set
              const processedImages = (images as IUploadImage[]).map(
                (img): IUploadImage => ({
                  ...img,
                  isLocalUpload: img.isLocalUpload ?? false,
                })
              );

              uploadPanels.push({
                sectionName: section.customSection ? 'Other' : section.sectionName,
                customName: section.customSection ? section.sectionName : '',
                customSection: section.customSection || false,
                images: processedImages,
                isCollapsed: false,
              });
            }
          }
        });
      } else {
        // Old object format: backward compatibility
        Object.keys(editData.reportPhotos).forEach((sectionKey): void => {
          if (sectionKey.toLowerCase() !== PHOTO_SECTION_MAIN.toLowerCase() && sectionKey.toLowerCase() !== PHOTO_SECTION_SAMPLE.toLowerCase()) {
            const images = editData.reportPhotos![sectionKey];

            if (images && images.length > 0) {
              // Ensure images have isLocalUpload property set
              const processedImages = (images as IUploadImage[]).map(
                (img): IUploadImage => ({
                  ...img,
                  isLocalUpload: img.isLocalUpload ?? false,
                })
              );

              uploadPanels.push({
                sectionName: sectionKey === 'Other' ? 'Other' : sectionKey,
                customName: sectionKey === 'Other' ? images[0].sectionName || '' : '',
                customSection: sectionKey === 'Other',
                images: processedImages,
                isCollapsed: false,
              });
            }
          }
        });
      }

      if (uploadPanels.length > 0) {
        this.customNewPhoto = uploadPanels;
      }
    } else if (editData.uploadPanels && Array.isArray(editData.uploadPanels)) {
      // Fallback to direct uploadPanels if reportPhotos is not available
      // Ensure customSection property is set for each panel and images have isLocalUpload property
      this.customNewPhoto = editData.uploadPanels.map(
        (panel): IUploadPanel => ({
          ...panel,
          customSection: panel.sectionName === 'Other',
          images:
            panel.images?.map(
              (img): IUploadImage => ({
                ...img,
                isLocalUpload: img.isLocalUpload ?? false,
              })
            ) || [],
        })
      );
    }

    // TODO: SAVE FOR FUTURE USE
    // Validate main photo in edit mode: if current main photo is empty or invalid, set default photo
    // if (!this.selectedMainPhoto || !this._isMainPhotoValid(this.selectedMainPhoto.id)) {
    //   this._setDefaultMainPhoto();
    // }

    // Trigger change detection
    this._changeDetectorRef.markForCheck();
  }

  /**
   * @description Submit data to server
   * @param {IFirstPage} data - First page data to submit
   * @private
   */
  private _submit(data: IFirstPage): void {
    this._appOverlayService.updateIsLoading(true);
    this._orderDetailService
      .saveFirstPage$(data)
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        void this._router
          .navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.urlOrderId, ERouters.FIRST_PAGE], { queryParams: { id: response.id } })
          .then((): void => {
            location.reload();
          });
        this._appOverlayService.updateIsLoading(false);
      });
  }

  /**
   * @description Handle display large photo on report action for sample photos
   * @param {IReportPhoto} photo - Photo to display large
   * @private
   */
  private _handleDisplayLargeSamplePhoto(photo: IReportPhoto): void {
    // Find and update the photo in samplePhotosList
    const targetPhotoIndex = this.samplePhotosList.findIndex((img): boolean => img.id === photo.id);

    if (targetPhotoIndex !== -1) {
      // Toggle largeImage property: false/undefined -> true, true -> false
      const isLargeImage = (this.samplePhotosList[targetPhotoIndex] as unknown as IReportPhoto).largeImage;
      // Create a new photo object with the updated largeImage property
      const currentPhoto = this.samplePhotosList[targetPhotoIndex] as unknown as IReportPhoto;
      const updatedPhoto = {
        ...currentPhoto,
        largeImage: !isLargeImage,
      } as unknown as IUploadImage;

      // Create a new array with the updated photo object
      this.samplePhotosList = [...this.samplePhotosList.slice(0, targetPhotoIndex), updatedPhoto, ...this.samplePhotosList.slice(targetPhotoIndex + 1)];

      // Trigger change detection
      this._changeDetectorRef.markForCheck();
    }
  }
}
