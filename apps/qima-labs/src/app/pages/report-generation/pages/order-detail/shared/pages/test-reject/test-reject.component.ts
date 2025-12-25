import { PHOTO_SECTION_NAMES, PHOTO_SECTION_FAILURE } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/constants/photo-section.constants';
import { IHistory, IPhotoSection, IRejectHistory } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-approval.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestApprovalService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-approval.sevice';
import { ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaCheckboxState, QimaButtonModule, QimaCheckboxModule, QimaInputCheckboxModule, QimaInputTextareaModule } from '@qima/ngx-qima';
import { forkJoin } from 'rxjs';

/**
 * Custom validator to check if input contains only whitespace
 * @param {AbstractControl} control - Form control to validate
 * @returns {ValidationErrors | null} Validation errors or null
 */
function noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
  const { value } = control;

  if (!value) {
    return null; // Let required validator handle empty values
  }

  const isWhitespace = (value || '').trim().length === 0;

  return isWhitespace ? { whitespace: true } : null;
}

interface TestSection {
  history: IHistory[] | null;
  reason: string | null;
  reportTestId: string;
  testName: string;
}

interface PhotoSection {
  description: string;
  history: IHistory[] | null;
  largeImage: boolean;
  photoName: string;
  photoUrl: { originalUrl: string };
  reason: string | null;
  reportPhotoId: string;
  reportTestId: string | null;
  sectionName: string;
  testName: string;
}

interface PhotoGroup {
  photos: PhotoSection[];
  sectionName: string;
}

// Table header configuration interface
interface ITableHeaderData {
  key: string | null;
  label: string | null;
  type: 'checkbox' | 'photo' | 'text';
  width?: string | number;
}

@UntilDestroy()
@Component({
  selector: 'app-test-reject',
  providers: [TestApprovalService],
  templateUrl: './test-reject.component.html',
  styleUrl: './test-reject.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule, QimaButtonModule, QimaCheckboxModule, QimaInputCheckboxModule, QimaInputTextareaModule, ReactiveFormsModule, ImagePreviewComponent],
})
export class TestRejectComponent implements OnInit, OnDestroy {
  public firstPageIcon: string = LOCAL_IMAGES.firstPageFull;
  public testSectionsIcon: string = LOCAL_IMAGES.testSection;
  public photoIcon = LOCAL_IMAGES.photoArea;
  public largeHoleIcon = LOCAL_IMAGES.largeIcon;
  public rejectForm!: FormGroup;
  public isShowRejectReason: boolean = false;
  public testSections: TestSection[] = [];
  public selectedTestSections: Set<string> = new Set();
  public headerCheckboxState: EQimaCheckboxState = EQimaCheckboxState.UNCHECKED;
  public photoGroups: PhotoGroup[] = [];
  public selectedPhotoSections: Set<string> = new Set();
  public photoHeaderCheckboxState: EQimaCheckboxState = EQimaCheckboxState.UNCHECKED;
  public photoFormIndices: Map<string, number> = new Map();
  public photoGroupsWithIndices: Array<PhotoGroup & { startIndex: number }> = [];
  public photoTableHeaderData: ITableHeaderData[] = [];
  public qimaButton = this._qimaButtonService;
  public isSubmitDisabled: boolean = true;

  private _orderId: string = '';
  private _reportId: string = '';
  private _department: string = '';
  private _isFormTouched: boolean = false;

  // Default table header configuration for photo sections
  private readonly _defaultPhotoTableHeaderData: ITableHeaderData[] = [
    {
      key: null,
      label: null,
      type: 'checkbox',
      width: '30px',
    },
    {
      key: 'photoName',
      label: 'Name',
      type: 'photo',
    },
    {
      key: 'testName',
      label: 'Test name',
      type: 'text',
      width: '30%',
    },
  ];

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _testApprovalService: TestApprovalService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _appOverLayService: AppOverlayService,
    private readonly _activeRoute: ActivatedRoute,
    private readonly _router: Router,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _formBuilder: FormBuilder,
    private readonly _qimaButtonService: QimaButtonService
  ) {
    this._initializeForm();
  }

  public ngOnInit(): void {
    const target = this._activeRoute.parent;

    this._orderId = target?.snapshot.params['id'];
    this._reportId = this._activeRoute.snapshot.params['reportId'];
    this._department = this._activeRoute.snapshot.queryParams['id'];

    this._init();
  }

  public ngOnDestroy(): void {
    this._subscribeService.setTestRejectData(undefined);
  }

  /**
   * Get test sections count
   * @returns {number} Test sections count
   * @public
   */
  public get testSectionsCount(): number {
    return this.testSections.length;
  }

  /**
   * Get photo sections count
   * @returns {number} Photo sections count
   * @public
   */
  public get photoSectionsCount(): number {
    return this.photoGroups.reduce((total: number, group: PhotoGroup): number => total + group.photos.length, 0);
  }

  /**
   * Get effective table header data for photo sections
   * @returns {ITableHeaderData[]} Table header configuration array
   * @public
   */
  public get effectivePhotoTableHeaderData(): ITableHeaderData[] {
    return this.photoTableHeaderData.length > 0 ? this.photoTableHeaderData : this._defaultPhotoTableHeaderData;
  }

  /**
   * Get test sections form array
   * @returns {FormArray} Test sections form array
   * @public
   */
  public get testSectionsFormArray(): FormArray {
    return this.rejectForm.get('testSections') as FormArray;
  }

  /**
   * Get photo sections form array
   * @returns {FormArray} Photo sections form array
   * @public
   */
  public get photoSectionsFormArray(): FormArray {
    return this.rejectForm.get('photoSections') as FormArray;
  }

  /**
   * Get test section selected state for template
   * @returns {Record<string, boolean>} Object of test section IDs to selected state
   * @public
   */
  public get testSectionSelectedMap(): Record<string, boolean> {
    const map: Record<string, boolean> = {};

    this.testSections.forEach((testSection: TestSection): void => {
      map[testSection.reportTestId] = this.selectedTestSections.has(testSection.reportTestId);
    });

    return map;
  }

  /**
   * Get test section history map for template
   * @returns {Record<string, IHistory[]>} Object of test section IDs to history arrays
   * @public
   */
  public get testSectionHistoryMap(): Record<string, IHistory[]> {
    const map: Record<string, IHistory[]> = {};

    this.testSections.forEach((testSection: TestSection): void => {
      const testSectionIndex = this.testSections.findIndex((ts: TestSection): boolean => ts.reportTestId === testSection.reportTestId);

      if (testSectionIndex !== -1) {
        const testSectionsArray = this.rejectForm.get('testSections') as FormArray;
        const testSectionGroup = testSectionsArray.at(testSectionIndex);

        map[testSection.reportTestId] = testSectionGroup?.get('history')?.value || [];
      } else {
        map[testSection.reportTestId] = [];
      }
    });

    return map;
  }

  /**
   * Get photo section history map for template
   * @returns {Record<string, IHistory[]>} Object of photo section IDs to history arrays
   * @public
   */
  public get photoSectionHistoryMap(): Record<string, IHistory[]> {
    const map: Record<string, IHistory[]> = {};
    const photoSectionsArray = this.rejectForm.get('photoSections') as FormArray;
    let formIndex = 0;

    this.photoGroups.forEach((group: PhotoGroup): void => {
      group.photos.forEach((photo: PhotoSection): void => {
        const photoSectionGroup = photoSectionsArray.at(formIndex);

        map[photo.reportPhotoId] = photoSectionGroup?.get('history')?.value || [];
        formIndex++;
      });
    });

    return map;
  }

  /**
   * Get photo section selected state for template
   * @returns {Record<string, boolean>} Object of photo section IDs to selected state
   * @public
   */
  public get photoSectionSelectedMap(): Record<string, boolean> {
    const map: Record<string, boolean> = {};

    this.photoGroups.forEach((group: PhotoGroup): void => {
      group.photos.forEach((photo: PhotoSection): void => {
        map[photo.reportPhotoId] = this.selectedPhotoSections.has(photo.reportPhotoId);
      });
    });

    return map;
  }

  /**
   * Get first page section history
   * @returns {IHistory[]} History array for first page section
   * @public
   */
  public get firstPageHistory(): IHistory[] {
    const firstPageSection = this.rejectForm.get('firstPageSection');

    return firstPageSection?.get('history')?.value || [];
  }

  /**
   * Get test section history by test ID
   * @param {string} testId - Test section ID
   * @returns {IHistory[]} History array for the test section
   * @public
   */
  public getTestSectionHistory(testId: string): IHistory[] {
    const testSectionIndex = this.testSections.findIndex((ts: TestSection): boolean => ts.reportTestId === testId);

    if (testSectionIndex !== -1) {
      const testSectionsArray = this.rejectForm.get('testSections') as FormArray;
      const testSectionGroup = testSectionsArray.at(testSectionIndex);

      return testSectionGroup?.get('history')?.value || [];
    }

    return [];
  }

  /**
   * Get photo section history by photo ID
   * @param {string} photoId - Photo section ID
   * @returns {IHistory[]} History array for the photo section
   * @public
   */
  public getPhotoSectionHistory(photoId: string): IHistory[] {
    const photoSectionsArray = this.rejectForm.get('photoSections') as FormArray;
    let formIndex = 0;

    for (const group of this.photoGroups) {
      for (const photo of group.photos) {
        if (photo.reportPhotoId === photoId) {
          const photoSectionGroup = photoSectionsArray.at(formIndex);

          return photoSectionGroup?.get('history')?.value || [];
        }

        formIndex++;
      }
    }

    return [];
  }

  /**
   * Handle checkbox change
   * @public
   */
  public onCheckboxChange(): void {
    this._updateCheckboxState();
  }

  /**
   * Handle label click event
   * @public
   */
  public onLabelClick(): void {
    const currentValue = this.rejectForm.get('firstPageSection.isShowRejectReason')?.value;
    const newValue = currentValue === EQimaCheckboxState.CHECKED ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED;

    this.rejectForm.patchValue({
      firstPageSection: {
        isShowRejectReason: newValue,
      },
    });

    this._updateCheckboxState();
  }

  /**
   * Handle header checkbox click
   * @public
   */
  public onHeaderCheckboxClick(): void {
    const testSectionsArray = this.rejectForm.get('testSections') as FormArray;
    const totalCount = testSectionsArray.length;
    const selectedCount = this.selectedTestSections.size;
    // If all selected, unselect all; otherwise select all
    const shouldSelectAll = selectedCount < totalCount;

    if (shouldSelectAll) {
      // Select all
      this.testSections.forEach((testSection: TestSection, index: number): void => {
        const testSectionGroup = testSectionsArray.at(index);
        const reasonControl = testSectionGroup.get('reason');

        testSectionGroup.patchValue({ isSelected: EQimaCheckboxState.CHECKED });
        this.selectedTestSections.add(testSection.reportTestId);
        reasonControl?.setValidators([Validators.required, noWhitespaceValidator]);
        reasonControl?.updateValueAndValidity();
      });

      // Mark all as touched after DOM is fully rendered
      setTimeout((): void => {
        this.testSections.forEach((_testSection: TestSection, index: number): void => {
          const testSectionGroup = testSectionsArray.at(index);
          const reasonControl = testSectionGroup.get('reason');

          reasonControl?.markAsTouched();
          reasonControl?.markAsDirty();
        });
        this._changeDetectorRef.detectChanges();
      }, 0);
    } else {
      // Unselect all
      this.testSections.forEach((testSection: TestSection, index: number): void => {
        const testSectionGroup = testSectionsArray.at(index);
        const reasonControl = testSectionGroup.get('reason');

        testSectionGroup.patchValue({
          isSelected: EQimaCheckboxState.UNCHECKED,
          reason: '', // Clear reject reason
        });
        this.selectedTestSections.delete(testSection.reportTestId);
        reasonControl?.clearValidators();
        reasonControl?.markAsUntouched();
        reasonControl?.markAsPristine();
        reasonControl?.updateValueAndValidity();
      });
    }

    this._updateHeaderCheckboxState();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Handle test section checkbox change
   * @param {string} testId - Test section ID
   * @public
   */
  public onTestSectionCheckboxChange(testId: string): void {
    this._handleSectionToggle('testSections', testId, this.testSections, this.selectedTestSections, false);
    this._updateHeaderCheckboxState();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Handle test section label click
   * @param {string} testId - Test section ID
   * @public
   */
  public onTestSectionLabelClick(testId: string): void {
    this._handleSectionToggle('testSections', testId, this.testSections, this.selectedTestSections, true);
    this._updateHeaderCheckboxState();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Check if test section is selected
   * @param {string} testId - Test section ID
   * @returns {boolean} Whether selected
   * @public
   */
  public isTestSectionSelected(testId: string): boolean {
    const testSectionsArray = this.rejectForm.get('testSections') as FormArray;
    const testSectionIndex = this.testSections.findIndex((ts: TestSection): boolean => ts.reportTestId === testId);

    if (testSectionIndex !== -1) {
      const testSectionGroup = testSectionsArray.at(testSectionIndex);
      const isSelectedValue = testSectionGroup.get('isSelected')?.value;

      return isSelectedValue === EQimaCheckboxState.CHECKED;
    }

    return false;
  }

  /**
   * Handle photo header checkbox click
   * @public
   */
  public onPhotoHeaderCheckboxClick(): void {
    const photoSectionsArray = this.rejectForm.get('photoSections') as FormArray;
    const totalCount = this.photoGroups.reduce((total: number, group: PhotoGroup): number => total + group.photos.length, 0);
    const selectedCount = this.selectedPhotoSections.size;
    // If all selected, unselect all; otherwise select all
    const shouldSelectAll = selectedCount < totalCount;

    if (shouldSelectAll) {
      // Select all
      let formIndex = 0;

      this.photoGroups.forEach((group: PhotoGroup): void => {
        group.photos.forEach((photo: PhotoSection): void => {
          const photoSectionGroup = photoSectionsArray.at(formIndex);
          const reasonControl = photoSectionGroup.get('reason');

          photoSectionGroup.patchValue({ isSelected: EQimaCheckboxState.CHECKED });
          this.selectedPhotoSections.add(photo.reportPhotoId);
          reasonControl?.setValidators([Validators.required, noWhitespaceValidator]);
          reasonControl?.updateValueAndValidity();
          formIndex++;
        });
      });

      // Mark all as touched after DOM is fully rendered
      setTimeout((): void => {
        let index = 0;

        this.photoGroups.forEach((group: PhotoGroup): void => {
          group.photos.forEach((): void => {
            const photoSectionGroup = photoSectionsArray.at(index);
            const reasonControl = photoSectionGroup.get('reason');

            reasonControl?.markAsTouched();
            reasonControl?.markAsDirty();
            index++;
          });
        });
        this._changeDetectorRef.detectChanges();
      }, 0);
    } else {
      // Unselect all
      let formIndex = 0;

      this.photoGroups.forEach((group: PhotoGroup): void => {
        group.photos.forEach((photo: PhotoSection): void => {
          const photoSectionGroup = photoSectionsArray.at(formIndex);
          const reasonControl = photoSectionGroup.get('reason');

          photoSectionGroup.patchValue({
            isSelected: EQimaCheckboxState.UNCHECKED,
            reason: '', // Clear reject reason
          });
          this.selectedPhotoSections.delete(photo.reportPhotoId);
          reasonControl?.clearValidators();
          reasonControl?.markAsUntouched();
          reasonControl?.markAsPristine();
          reasonControl?.updateValueAndValidity();
          formIndex++;
        });
      });
    }

    this._updatePhotoHeaderCheckboxState();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Handle photo section checkbox change
   * @param {string} photoId - Photo section ID
   * @public
   */
  public onPhotoSectionCheckboxChange(photoId: string): void {
    this._handlePhotoSectionToggle(photoId, false);
    this._updatePhotoHeaderCheckboxState();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Handle photo section label click
   * @param {string} photoId - Photo section ID
   * @public
   */
  public onPhotoSectionLabelClick(photoId: string): void {
    this._handlePhotoSectionToggle(photoId, true);
    this._updatePhotoHeaderCheckboxState();
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Check if photo section is selected
   * @param {string} photoId - Photo section ID
   * @returns {boolean} Whether selected
   * @public
   */
  public isPhotoSectionSelected(photoId: string): boolean {
    const photoSectionsArray = this.rejectForm.get('photoSections') as FormArray;
    let formIndex = 0;

    for (const group of this.photoGroups) {
      for (const photo of group.photos) {
        if (photo.reportPhotoId === photoId) {
          const photoSectionGroup = photoSectionsArray.at(formIndex);
          const isSelectedValue = photoSectionGroup.get('isSelected')?.value;

          return isSelectedValue === EQimaCheckboxState.CHECKED;
        }

        formIndex++;
      }
    }

    return false;
  }

  /**
   * Handle cancel button click
   * @public
   */
  public onCancelClick(): void {
    void this._router
      .navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this._orderId, ERouters.TEST_APPROVAL], { queryParams: this._activeRoute.snapshot.queryParams })
      .then((): void => {
        this._window.location.reload();
      });
  }

  /**
   * Handle submit button click
   * @public
   */
  public onSubmitClick(): void {
    const formData = this.rejectForm.getRawValue();
    const photoSectionsObject = this._convertPhotoSectionsToObject((formData.photoSections as unknown[]) || []);
    const rejectData: IRejectHistory = {
      reportId: this._reportId,
      firstPageSection: formData.firstPageSection,
      testSections: formData.testSections,
      photoSections: photoSectionsObject,
    };

    this._saveRejectReason(this._reportId, this._department.toUpperCase(), rejectData);
  }

  /**
   * Handle section toggle (common logic for test and photo sections)
   * @param {string} formArrayName - Form array name
   * @param {string} itemId - Item ID
   * @param {TestSection[] | PhotoSection[]} items - Items array
   * @param {Set<string>} selectedSet - Selected items set
   * @param {boolean} shouldToggle - Whether to manually toggle the checkbox
   * @private
   */
  private _handleSectionToggle(formArrayName: string, itemId: string, items: TestSection[] | PhotoSection[], selectedSet: Set<string>, shouldToggle: boolean): void {
    const formArray = this.rejectForm.get(formArrayName) as FormArray;
    const itemIndex = items.findIndex((item: TestSection | PhotoSection): boolean => {
      if ('reportTestId' in item) {
        return item.reportTestId === itemId;
      }

      return (item as PhotoSection).reportPhotoId === itemId;
    });

    if (itemIndex !== -1) {
      const itemGroup = formArray.at(itemIndex);
      const currentValue = itemGroup.get('isSelected')?.value;
      const newValue = shouldToggle ? (currentValue === EQimaCheckboxState.CHECKED ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED) : currentValue;

      if (shouldToggle) {
        itemGroup.patchValue({ isSelected: newValue });
      }

      const reasonControl = itemGroup.get('reason');

      // Update selected set and validators
      if (newValue === EQimaCheckboxState.CHECKED) {
        selectedSet.add(itemId);
        reasonControl?.setValidators([Validators.required, noWhitespaceValidator]);
        reasonControl?.updateValueAndValidity();

        // Mark as touched after DOM is fully rendered
        setTimeout((): void => {
          reasonControl?.markAsTouched();
          reasonControl?.markAsDirty();
          this._changeDetectorRef.detectChanges();
        }, 0);
      } else {
        selectedSet.delete(itemId);
        reasonControl?.clearValidators();
        reasonControl?.patchValue('');
        reasonControl?.markAsUntouched();
        reasonControl?.markAsPristine();
        reasonControl?.updateValueAndValidity();
      }
    }
  }

  /**
   * Handle photo section toggle
   * @param {string} photoId - Photo section ID
   * @param {boolean} shouldToggle - Whether to manually toggle the checkbox
   * @private
   */
  private _handlePhotoSectionToggle(photoId: string, shouldToggle: boolean): void {
    const photoSectionsArray = this.rejectForm.get('photoSections') as FormArray;
    let formIndex = 0;
    let isFound = false;

    for (const group of this.photoGroups) {
      for (const photo of group.photos) {
        if (photo.reportPhotoId === photoId) {
          const photoSectionGroup = photoSectionsArray.at(formIndex);
          const currentValue = photoSectionGroup.get('isSelected')?.value;
          const newValue = shouldToggle ? (currentValue === EQimaCheckboxState.CHECKED ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED) : currentValue;

          if (shouldToggle) {
            photoSectionGroup.patchValue({ isSelected: newValue });
          }

          const reasonControl = photoSectionGroup.get('reason');

          // Update selectedPhotoSections set and validators
          if (newValue === EQimaCheckboxState.CHECKED) {
            this.selectedPhotoSections.add(photoId);
            reasonControl?.setValidators([Validators.required, noWhitespaceValidator]);
            reasonControl?.updateValueAndValidity();

            // Mark as touched after DOM is fully rendered
            setTimeout((): void => {
              reasonControl?.markAsTouched();
              reasonControl?.markAsDirty();
              this._changeDetectorRef.detectChanges();
            }, 0);
          } else {
            this.selectedPhotoSections.delete(photoId);
            reasonControl?.clearValidators();
            reasonControl?.patchValue('');
            reasonControl?.markAsUntouched();
            reasonControl?.markAsPristine();
            reasonControl?.updateValueAndValidity();
          }

          isFound = true;
          break;
        }

        formIndex++;
      }

      if (isFound) {
        break;
      }
    }
  }

  /**
   * Update checkbox state and related logic
   * @private
   */
  private _updateCheckboxState(): void {
    const checkboxValue = this.rejectForm.get('firstPageSection.isShowRejectReason')?.value;
    const isChecked = checkboxValue === EQimaCheckboxState.CHECKED;
    const reasonControl = this.rejectForm.get('firstPageSection.reason');

    this.isShowRejectReason = isChecked;

    // Update validators based on checkbox state
    if (isChecked) {
      reasonControl?.setValidators([Validators.required, noWhitespaceValidator]);
      reasonControl?.updateValueAndValidity();

      // Mark as touched after DOM is fully rendered
      setTimeout((): void => {
        reasonControl?.markAsTouched();
        reasonControl?.markAsDirty();
        this._changeDetectorRef.detectChanges();
      }, 0);
    } else {
      reasonControl?.clearValidators();
      reasonControl?.patchValue('');
      reasonControl?.markAsUntouched();
      reasonControl?.markAsPristine();
      reasonControl?.updateValueAndValidity();
    }

    this._changeDetectorRef.detectChanges();
  }

  /**
   * Initialize test sections form
   * @private
   */
  private _initializeTestSectionsForm(): void {
    const testSectionsArray = this.rejectForm.get('testSections') as FormArray;

    testSectionsArray.clear();

    this.testSections.forEach((testSection: TestSection): void => {
      const hasReason = testSection.reason && testSection.reason.trim() !== '';
      const isSelected = hasReason ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED;
      const testSectionGroup = this._formBuilder.group({
        reportTestId: [testSection.reportTestId],
        testName: [testSection.testName],
        reason: [testSection.reason || '', hasReason ? [Validators.required, noWhitespaceValidator] : []],
        history: [testSection.history || []],
        isSelected: [isSelected],
      });

      testSectionsArray.push(testSectionGroup);

      // If already has reject reason, mark as selected
      if (hasReason) {
        this.selectedTestSections.add(testSection.reportTestId);
      }
    });

    this._updateHeaderCheckboxState();
  }

  /**
   * Initialize form
   * @private
   */
  private _initializeForm(): void {
    this.rejectForm = this._formBuilder.group({
      firstPageSection: this._formBuilder.group({
        isShowRejectReason: [EQimaCheckboxState.UNCHECKED],
        reason: [''],
        reportId: [this._reportId],
        history: [[]],
      }),
      testSections: this._formBuilder.array([]),
      photoSections: this._formBuilder.array([]),
    });
  }

  /**
   * update header checkbox state
   * @private
   */
  private _updateHeaderCheckboxState(): void {
    const totalCount = this.testSections.length;
    const selectedCount = this.selectedTestSections.size;

    if (selectedCount === 0) {
      this.headerCheckboxState = EQimaCheckboxState.UNCHECKED;
    } else if (selectedCount === totalCount) {
      this.headerCheckboxState = EQimaCheckboxState.CHECKED;
    } else {
      this.headerCheckboxState = EQimaCheckboxState.PARTIALLY_CHECKED;
    }
  }

  /**
   * Update photo header checkbox state
   * @private
   */
  private _updatePhotoHeaderCheckboxState(): void {
    const totalCount = this.photoGroups.reduce((total: number, group: PhotoGroup): number => total + group.photos.length, 0);
    const selectedCount = this.selectedPhotoSections.size;

    if (selectedCount === 0) {
      this.photoHeaderCheckboxState = EQimaCheckboxState.UNCHECKED;
    } else if (selectedCount === totalCount) {
      this.photoHeaderCheckboxState = EQimaCheckboxState.CHECKED;
    } else {
      this.photoHeaderCheckboxState = EQimaCheckboxState.PARTIALLY_CHECKED;
    }
  }

  /**
   * Initialize photo sections form
   * @private
   */
  private _initializePhotoSectionsForm(): void {
    const photoSectionsArray = this.rejectForm.get('photoSections') as FormArray;

    photoSectionsArray.clear();
    this.photoFormIndices.clear();

    let formIndex = 0;

    this.photoGroups.forEach((group: PhotoGroup): void => {
      group.photos.forEach((photoSection: PhotoSection): void => {
        const hasReason = photoSection.reason && photoSection.reason.trim() !== '';
        const isSelected = hasReason ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED;
        const photoSectionGroup = this._formBuilder.group({
          reportPhotoId: [photoSection.reportPhotoId],
          photoName: [photoSection.photoName],
          photoUrl: [photoSection.photoUrl],
          testName: [photoSection.testName],
          sectionName: [photoSection.sectionName],
          reason: [photoSection.reason || '', hasReason ? [Validators.required, noWhitespaceValidator] : []],
          history: [photoSection.history || []],
          isSelected: [isSelected],
        });

        photoSectionsArray.push(photoSectionGroup);
        this.photoFormIndices.set(photoSection.reportPhotoId, formIndex);

        // If already has reject reason, mark as selected
        if (hasReason) {
          this.selectedPhotoSections.add(photoSection.reportPhotoId);
        }

        formIndex++;
      });
    });

    this._updatePhotoHeaderCheckboxState();
  }

  /**
   * Convert photo sections array to object structure
   * @param {unknown[]} photoSectionsArray - Array of photo sections from form
   * @returns {{ [key: string]: IPhotoSection[] }} Object with sectionName as key
   * @private
   */
  private _convertPhotoSectionsToObject(photoSectionsArray: unknown[]): { [key: string]: IPhotoSection[] } {
    const photoSectionsObject: { [key: string]: IPhotoSection[] } = {};

    if (Array.isArray(photoSectionsArray)) {
      photoSectionsArray.forEach((photoSection: unknown): void => {
        const section = photoSection as Record<string, unknown>;
        const sectionName = (section.sectionName as string) || 'Other';

        if (!photoSectionsObject[sectionName]) {
          photoSectionsObject[sectionName] = [];
        }

        // Remove form-specific fields and keep only the data needed for API
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { isSelected, ...photoData } = section;

        photoSectionsObject[sectionName].push(photoData as unknown as IPhotoSection);
      });
    }

    return photoSectionsObject;
  }

  /**
   * Process photoSections from object structure to array
   * @param {unknown} photoSections - Photo sections object or array
   * @returns {PhotoSection[]} Array of photo sections
   * @private
   */
  private _processPhotoSectionsFromObject(photoSections: unknown): PhotoSection[] {
    // Handle both old array structure and new object structure
    if (Array.isArray(photoSections)) {
      return photoSections as PhotoSection[];
    }

    // Handle new object structure: { [key: string]: IPhotoSection[] }
    if (photoSections && typeof photoSections === 'object') {
      const photoArray: PhotoSection[] = [];
      const sectionsObject = photoSections as Record<string, unknown>;

      Object.keys(sectionsObject).forEach((sectionName: string): void => {
        const sectionPhotos = sectionsObject[sectionName];

        if (Array.isArray(sectionPhotos)) {
          sectionPhotos.forEach((photo: unknown): void => {
            const photoData = photo as Record<string, unknown>;

            photoArray.push({
              ...photoData,
              sectionName, // Ensure sectionName is set from the key
            } as PhotoSection);
          });
        }
      });

      return photoArray;
    }

    return [];
  }

  /**
   * Group photos by section name
   * @param {PhotoSection[]} photos - Array of photo sections
   * @returns {PhotoGroup[]} Grouped photos
   * @private
   */
  private _groupPhotosBySection(photos: PhotoSection[]): PhotoGroup[] {
    const groupsMap = new Map<string, PhotoSection[]>();

    photos.forEach((photo: PhotoSection): void => {
      const sectionName = photo.sectionName || 'Other';

      if (!groupsMap.has(sectionName)) {
        groupsMap.set(sectionName, []);
      }

      groupsMap.get(sectionName)?.push(photo);
    });

    const groups = Array.from(groupsMap.entries()).map(
      ([sectionName, photos]: [string, PhotoSection[]]): PhotoGroup => ({
        photos,
        sectionName,
      })
    );
    // Sort groups by sectionName according to specified order
    const sectionOrder = [...PHOTO_SECTION_NAMES];
    const failurePhotoIndex = sectionOrder.indexOf(PHOTO_SECTION_FAILURE);
    const sortedGroups = groups.sort((a: PhotoGroup, b: PhotoGroup): number => {
      const indexA = sectionOrder.indexOf(a.sectionName);
      const indexB = sectionOrder.indexOf(b.sectionName);

      // Check for "Failure photo" first - it should always be last
      if (indexA === failurePhotoIndex) {
        return 1;
      }

      if (indexB === failurePhotoIndex) {
        return -1;
      }

      // If both are in the order list (and neither is Failure photo), sort by their index
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }

      // If only A is in the order list, A comes first
      if (indexA !== -1) {
        return -1;
      }

      // If only B is in the order list, B comes first
      if (indexB !== -1) {
        return 1;
      }

      // If neither is in the order list, maintain original order (or sort alphabetically)
      return a.sectionName.localeCompare(b.sectionName);
    });
    // Calculate start indices for each group
    let currentIndex = 0;

    this.photoGroupsWithIndices = sortedGroups.map((group: PhotoGroup): PhotoGroup & { startIndex: number } => {
      const groupWithIndex = { ...group, startIndex: currentIndex };

      currentIndex += group.photos.length;

      return groupWithIndex;
    });

    return sortedGroups;
  }

  private _init(): void {
    this._loadInitialData();
  }

  /**
   * use forkJoin to load initial data
   * @private
   */
  private _loadInitialData(): void {
    this._appOverLayService.updateIsLoading(true);
    this._changeDetectorRef.detectChanges();

    forkJoin({
      // eslint-disable-next-line rxjs/finnish
      firstPageData: this._orderDetailService.getFirstPageData$(this._orderId, this._reportId),
      // eslint-disable-next-line rxjs/finnish
      rejectReason: this._testApprovalService.getRejectReason$(this._reportId, this._department.toUpperCase()),
    })
      .pipe(untilDestroyed(this))
      .subscribe(({ firstPageData, rejectReason }): void => {
        this._subscribeService.setTestRejectData(firstPageData);
        this._appOverLayService.updateIsLoading(false);

        // set form value from rejectReason
        if (rejectReason) {
          const rejectReasonData = rejectReason as unknown as Record<string, unknown>;
          const firstPageSection = rejectReasonData.firstPageSection as { history?: IHistory[]; reason?: string };
          const testSections = (rejectReasonData.testSections as TestSection[]) || [];
          const photoSections = (rejectReasonData.photoSections as PhotoSection[]) || [];
          // Set checkbox state based on whether reason has value
          const hasReason = firstPageSection?.reason && firstPageSection.reason.trim() !== '';

          // Set firstPageSection
          this.rejectForm.patchValue({
            firstPageSection: {
              reason: firstPageSection?.reason || '',
              reportId: this._reportId,
              history: firstPageSection?.history || [],
              isShowRejectReason: hasReason ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED,
            },
          });

          // Update display state and validators
          this.isShowRejectReason = Boolean(hasReason);
          const reasonControl = this.rejectForm.get('firstPageSection.reason');

          if (hasReason) {
            reasonControl?.setValidators([Validators.required, noWhitespaceValidator]);
          } else {
            reasonControl?.clearValidators();
          }

          reasonControl?.updateValueAndValidity();

          // Set testSections
          this.testSections = testSections;

          // Process photoSections from new object structure
          const photoSectionsArray = this._processPhotoSectionsFromObject(photoSections);

          this.photoGroups = this._groupPhotosBySection(photoSectionsArray);

          // Ensure form initialization after next change detection cycle
          setTimeout((): void => {
            this._initializeTestSectionsForm();
            this._initializePhotoSectionsForm();
            this._updateSubmitButtonState();
            // Subscribe to form changes after initial data is loaded
            this._subscribeToFormChanges();
            this._changeDetectorRef.detectChanges();
          }, 0);
        } else {
          // If no rejectReason data, ensure reportId is set in firstPageSection
          this.rejectForm.patchValue({
            firstPageSection: {
              reportId: this._reportId,
            },
          });
          this._updateSubmitButtonState();
          // Subscribe to form changes after initial data is loaded
          this._subscribeToFormChanges();
        }

        this._changeDetectorRef.detectChanges();
      });
  }

  private _saveRejectReason(reportId: string, department: string, rejectData: IRejectHistory): void {
    this._appOverLayService.updateIsLoading(true);
    this._testApprovalService
      .saveRejectReason$(reportId, department, rejectData)
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this.onCancelClick();
        this._appOverLayService.updateIsLoading(false);
        this._changeDetectorRef.detectChanges();
      });
  }

  /**
   * Subscribe to form value changes to update submit button state
   * @private
   */
  private _subscribeToFormChanges(): void {
    this.rejectForm.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
      this._isFormTouched = true;
      this._updateSubmitButtonState();
    });
  }

  /**
   * Validate form and update submit button state
   * @private
   */
  private _updateSubmitButtonState(): void {
    if (!this._isFormTouched) {
      this.isSubmitDisabled = true;

      return;
    }

    const isValid = this._validateForm();

    this.isSubmitDisabled = !isValid;
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Validate form according to business rules
   * @returns {boolean} Whether form is valid
   * @private
   */
  private _validateForm(): boolean {
    return this.rejectForm.valid;
  }
}
