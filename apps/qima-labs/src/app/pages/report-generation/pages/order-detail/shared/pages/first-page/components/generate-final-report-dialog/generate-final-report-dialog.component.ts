import { EGenerateFinalReportDialogActionType } from './generate-final-report-dialog-action.enum';
import { PdfPreviewComponent } from './pdf-preview/pdf-preview.component';
import { IGenerateFinalReportRequest, ITestingPeriod } from '../../../../interfaces/operate-first-page.interface';
import { IFinalReportPreview, IGenerateFinalReport } from '../../../../interfaces/order-detail.interface';
import { OrderDetailService } from '../../../../services/order-detail.service';
import { QimaStepComponent } from '@qima-labs/app/pages/report-generation/shared/components/stepper/qima-step.component';
import { QimaStepperComponent } from '@qima-labs/app/pages/report-generation/shared/components/stepper/qima-stepper.component';
import { EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { NgFor } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  EQimaIconName,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaDropdownSelectModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputDateModule,
  QimaInputDropdownSelectModule,
  QimaInputSelectModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
} from '@qima/ngx-qima';
import dayjs from 'dayjs';
import { EMPTY, Observable, timer } from 'rxjs';
import { switchMap, takeWhile, tap } from 'rxjs/operators';

export interface IGenerateFinalReportDialogData {
  goToStep2Directly?: boolean;
  orderId: string;
  reportId: string;
  title?: string;
}

export interface IGenerateFinalReportResult {
  action?: EGenerateFinalReportDialogActionType;
  pdfStatus?: EFinalReportPdfStatus | null;
  reportId?: string;
  success: boolean;
  testingPeriods?: ITestingPeriod[];
}

@UntilDestroy()
@Component({
  selector: 'app-generate-final-report-dialog',
  standalone: true,
  imports: [
    DialogCommonModule,
    TranslateModule,
    NgFor,
    ReactiveFormsModule,
    FormsModule,
    QimaButtonModule,
    QimaInputDateModule,
    LoadingDirective,
    QimaButtonIconModule,
    QimaStepperComponent,
    QimaStepComponent,
    QimaIconModule,
    PdfPreviewComponent,
    TrackByUuidDirective,
    QimaDropdownSelectModule,
    QimaInputDropdownSelectModule,
    QimaInputSelectModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    QimaInputCheckboxModule,
  ],
  providers: [OrderDetailService, UploadService],
  templateUrl: './generate-final-report-dialog.component.html',
  styleUrls: ['./generate-final-report-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerateFinalReportDialogComponent implements OnInit, AfterViewInit {
  public isLoading = false;
  public pdfStatus: EFinalReportPdfStatus | null = null;
  public currentStep: number = 0;
  public dialogTitle: string = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_FINAL_REPORT.TITLE';
  public isStep1Completed: boolean = false;

  public reportTypeOptions: ISimpleSelectItem[] = [
    { id: 'Final', name: 'Final', level: 0 },
    { id: 'Preliminary', name: 'Preliminary', level: 0 },
    { id: 'Draft', name: 'Draft', level: 0 },
  ];

  @ViewChild('stepper') public stepper!: QimaStepperComponent;

  public generateReportForm: FormGroup;

  public pdfPreviewUrl: string | null = null;
  public orderId: string = '';
  public reportId: string = '';

  public iconName = EQimaIconName;
  public isGenerating: boolean = true;
  public generatingGif: string = 'assets/images/generating.gif';
  public enumGenerateFinalReportDialogActionType = EGenerateFinalReportDialogActionType;
  public readonly eQimaCheckboxState = EQimaCheckboxState;

  private readonly _pollingInterval = 5000;

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<IGenerateFinalReportResult>,
    @Inject(DIALOG_DATA) public readonly dialogData: IGenerateFinalReportDialogData,
    public readonly qimaInput: QimaInputService,
    public readonly qimaButton: QimaButtonService,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _formBuilder: FormBuilder,
    public readonly qimaIcon: QimaIconService
  ) {
    this.generateReportForm = this._createForm();
  }

  public ngOnInit(): void {
    this.dialogTitle = this.dialogData.title || this.dialogTitle;
    this.orderId = this.dialogData.orderId;
    this.reportId = this.dialogData.reportId;

    // Check if should go directly to step 2
    if (this.dialogData.goToStep2Directly) {
      this.currentStep = 1;
      this.isStep1Completed = true; // Mark step 1 as completed when going directly to step 2
      document.querySelector('.generate-final-report-dialog-cdk')?.classList.add('step2-active');
      this.isGenerating = false;
      this._loadPreview();
    } else {
      this._initializeDefaultData();
    }
  }

  public ngAfterViewInit(): void {
    // Call stepper.next() if going directly to step 2
    if (this.dialogData.goToStep2Directly && this.stepper) {
      this.stepper.next();
    }
  }

  public get formValue(): IGenerateFinalReportRequest {
    const rawValue = this.generateReportForm.getRawValue();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { nablCheckboxState, ...formValue } = rawValue; // Exclude intermediate checkbox control

    return formValue as IGenerateFinalReportRequest;
  }

  // Form getters
  public get testingPeriodsArray(): FormArray {
    const testingPeriods = this.generateReportForm.get('testingPeriods');

    return testingPeriods as FormArray;
  }

  public get hasOverlapErrors(): boolean {
    const arrayErrors = this.testingPeriodsArray.errors;

    return !!arrayErrors?.['testingPeriodsOverlap'];
  }

  public get hasEmptyTestingPeriods(): boolean {
    if (!this.testingPeriodsArray || this.testingPeriodsArray.length === 0) {
      return true;
    }

    // Check if any testing period has empty startDate or endDate
    return this.testingPeriodsArray.controls.some((control): boolean => {
      const startDate = control.get('startDate')?.value;
      const endDate = control.get('endDate')?.value;
      const hasStartDate = startDate !== null && startDate !== undefined && startDate !== '';
      const hasEndDate = endDate !== null && endDate !== undefined && endDate !== '';

      return !hasStartDate || !hasEndDate;
    });
  }

  public trackByIndex(index: number): number {
    return index;
  }

  /**
   * Get the endDate of the previous testing period for minimum date constraint
   * @param {number} currentIndex - Current period index
   * @returns {Date | null} Previous period's endDate or null
   */
  public getPreviousPeriodEndDate(currentIndex: number): Date | null {
    if (currentIndex === 0 || this.testingPeriodsArray.length === 0) {
      return null;
    }

    const previousPeriod = this.testingPeriodsArray.at(currentIndex - 1) as FormGroup;

    return previousPeriod?.get('endDate')?.value || null;
  }

  public onDateChange(): void {
    this.testingPeriodsArray.updateValueAndValidity();
    this._changeDetectorRef.markForCheck();
  }

  public onDateValueChange(formControl: AbstractControl, fieldName: 'startDate' | 'endDate', dateValue: unknown): void {
    if (dateValue) {
      const formattedDate = this._convertToDate(dateValue as string | Date | null);

      formControl.get(fieldName)?.setValue(formattedDate);
    }

    this.onDateChange();
  }

  public onNablReportClick(): void {
    const checkboxControl = this.generateReportForm.get('nablCheckboxState');
    const currentValue = checkboxControl?.value as EQimaCheckboxState;
    const newValue = currentValue === this.eQimaCheckboxState.CHECKED ? this.eQimaCheckboxState.UNCHECKED : this.eQimaCheckboxState.CHECKED;

    checkboxControl?.setValue(newValue);
    this._changeDetectorRef.markForCheck();
  }

  public nextStep(stepper: QimaStepperComponent): void {
    if (this.testingPeriodsArray.invalid) {
      return;
    }

    this.isStep1Completed = true;
    stepper.next();
    this.currentStep++;

    if (this.currentStep === 1) {
      document.querySelector('.generate-final-report-dialog-cdk')?.classList.add('step2-active');
    }

    const rawValue = this.generateReportForm.getRawValue();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { nablCheckboxState, ...previewData } = rawValue; // Exclude intermediate checkbox control

    this._generatePreview(previewData as IGenerateFinalReport);
    this._changeDetectorRef.markForCheck();
  }

  public onAddTestingPeriod(): void {
    const testingPeriodGroup = this._createTestingPeriodGroup();

    this.testingPeriodsArray.push(testingPeriodGroup);
    this.testingPeriodsArray.updateValueAndValidity();
    this._changeDetectorRef.markForCheck();
  }

  public onRemoveTestingPeriod(index: number): void {
    this.testingPeriodsArray.removeAt(index);
    this.testingPeriodsArray.updateValueAndValidity();
    this._changeDetectorRef.markForCheck();
  }

  public cancel(action?: EGenerateFinalReportDialogActionType): void {
    this._dialogRef.close({ success: false, action, pdfStatus: this.pdfStatus });
  }

  public reject(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .finalReportAction$(EGenerateFinalReportDialogActionType.REJECT, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isSuccess: boolean): void => {
          if (isSuccess) {
            this._dialogRef.close({
              success: true,
              action: EGenerateFinalReportDialogActionType.REJECT,
              pdfStatus: this.pdfStatus,
            });
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  public confirm(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .finalReportAction$(EGenerateFinalReportDialogActionType.CONFIRM, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (isSuccess: boolean): void => {
          if (isSuccess) {
            this._dialogRef.close({
              success: true,
              action: EGenerateFinalReportDialogActionType.CONFIRM,
              pdfStatus: this.pdfStatus,
            });
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  /**
   * Initialize default data including report type and testing periods
   * @private
   */
  private _initializeDefaultData(): void {
    this._loadingStatus(true);

    this._orderDetailService
      .getFinalReportData$(this.orderId, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (finalReportData: IGenerateFinalReport): void => {
          // Handle report type
          if (finalReportData?.reportType) {
            this.generateReportForm.get('reportType')?.setValue(finalReportData.reportType);
          }

          // Handle eSignatureReportType

          const eSignatureReportType = finalReportData?.eSignatureReportType;
          const stringValue = eSignatureReportType === 'NABL' || eSignatureReportType === 'NON_NABL' ? eSignatureReportType : 'NON_NABL';
          const checkboxState = stringValue === 'NABL' ? this.eQimaCheckboxState.CHECKED : this.eQimaCheckboxState.UNCHECKED;

          // Set both values, but only emit event from string field to avoid circular updates
          this.generateReportForm.get('eSignatureReportType')?.setValue(stringValue, { emitEvent: false });
          this.generateReportForm.get('nablCheckboxState')?.setValue(checkboxState, { emitEvent: false });
          this._changeDetectorRef.markForCheck();

          // Handle testing periods
          const testingPeriods = finalReportData?.testingPeriods;

          if (testingPeriods && Array.isArray(testingPeriods) && testingPeriods.length > 0) {
            if (this.testingPeriodsArray.length > 0) {
              const [{ id, startDate, endDate }] = testingPeriods;
              const firstFormGroup = this.testingPeriodsArray.at(0) as FormGroup;

              firstFormGroup.get('id')?.setValue(id || null);
              firstFormGroup.get('startDate')?.setValue(startDate || null);
              firstFormGroup.get('endDate')?.setValue(endDate || null);
              // Mark as touched so validation errors are visible if backend data is invalid
              firstFormGroup.markAllAsTouched();
            }

            for (let i = 1; i < testingPeriods.length; i++) {
              const { id, startDate, endDate } = testingPeriods[i];
              const testingPeriodGroup = this._formBuilder.group(
                {
                  id: [id || null],
                  startDate: [startDate || null],
                  endDate: [endDate || null],
                },
                { validators: this._testingPeriodValidator }
              );

              this.testingPeriodsArray.push(testingPeriodGroup);
              // Mark as touched so validation errors are visible if backend data is invalid
              testingPeriodGroup.markAllAsTouched();
            }

            // Trigger validation for all testing periods after loading from backend
            // This will detect any date overlap issues from backend data
            this.testingPeriodsArray.updateValueAndValidity({ emitEvent: false });
          }

          // Add default testing period if array is empty
          if (this.testingPeriodsArray.length === 0) {
            this.onAddTestingPeriod();
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          // Add default testing period if array is empty even on error
          if (this.testingPeriodsArray.length === 0) {
            this.onAddTestingPeriod();
          }

          this._loadingStatus(false);
        },
      });
  }

  private _generatePreview(postData: IGenerateFinalReport): void {
    this.isGenerating = true;
    this._loadingStatus(true);

    this._orderDetailService
      .generateFinalReport$(this.orderId, this.reportId, postData)
      .pipe(
        switchMap((isSuccess: boolean): Observable<IFinalReportPreview> => {
          if (isSuccess) {
            return this._startPollingPreview$();
          }

          return EMPTY;
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next: (finalReportPdfPreview: IFinalReportPreview): void => {
          if (finalReportPdfPreview.pdfStatus === EFinalReportPdfStatus.AWAITING_CONFIRMATION) {
            this.isGenerating = false;
            this.pdfPreviewUrl = finalReportPdfPreview.pdfFileUrl;
          } else {
            this.isGenerating = true;
          }

          this.pdfStatus = finalReportPdfPreview.pdfStatus;
          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
          this.isGenerating = true;
        },
      });
  }

  /**
   * Start polling to get final report preview data
   * @returns {Observable<IFinalReportPreview>} polling Observable
   * @private
   */
  private _startPollingPreview$(): Observable<IFinalReportPreview> {
    return timer(0, this._pollingInterval).pipe(
      tap((): void => {
        // Show loading before each API call
        this._loadingStatus(true);
      }),
      switchMap((): Observable<IFinalReportPreview> => this._orderDetailService.getFinalReportPreview$(this.orderId, this.reportId)),
      tap((_res: IFinalReportPreview): void => {
        // Hide loading after each API call, but keep generating state
        this._loadingStatus(false);
      }),
      takeWhile((res: IFinalReportPreview): boolean => res.pdfStatus === EFinalReportPdfStatus.GENERATING, true),
      untilDestroyed(this)
    );
  }

  private _createForm(): FormGroup {
    const form = this._formBuilder.group({
      reportType: ['', [Validators.required]],
      eSignatureReportType: ['NON_NABL'],
      nablCheckboxState: [this.eQimaCheckboxState.UNCHECKED], // Intermediate control for checkbox binding
      testingPeriods: this._formBuilder.array([
        this._formBuilder.group(
          {
            id: [null],
            startDate: [null],
            endDate: [null],
          },
          { validators: this._testingPeriodValidator }
        ),
      ]),
    });

    // Sync checkbox state to string value
    form
      .get('nablCheckboxState')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe((checkboxState: EQimaCheckboxState | null): void => {
        if (checkboxState !== null) {
          const stringValue = checkboxState === this.eQimaCheckboxState.CHECKED ? 'NABL' : 'NON_NABL';

          form.get('eSignatureReportType')?.setValue(stringValue, { emitEvent: false });
        }
      });

    // Sync string value to checkbox state (for initialization)
    form
      .get('eSignatureReportType')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe((stringValue: string | null): void => {
        if (stringValue !== null) {
          const checkboxState = stringValue === 'NABL' ? this.eQimaCheckboxState.CHECKED : this.eQimaCheckboxState.UNCHECKED;

          form.get('nablCheckboxState')?.setValue(checkboxState, { emitEvent: false });
        }
      });

    form.get('testingPeriods')?.setValidators(this._testingPeriodsArrayValidator);

    return form;
  }

  private _createTestingPeriodGroup(): FormGroup {
    return this._formBuilder.group(
      {
        id: [null],
        startDate: [null],
        endDate: [null],
      },
      { validators: this._testingPeriodValidator }
    );
  }

  private readonly _testingPeriodValidator = (group: FormGroup): ValidationErrors | null => {
    const startDate = group.get('startDate')?.value;
    const endDate = group.get('endDate')?.value;
    const hasStartDate = startDate !== null && startDate !== undefined && startDate !== '';
    const hasEndDate = endDate !== null && endDate !== undefined && endDate !== '';

    if ((!hasStartDate && !hasEndDate) || (hasStartDate && hasEndDate)) {
      return null;
    }

    return { testingPeriodIncomplete: true };
  };

  private readonly _testingPeriodsArrayValidator = (control: AbstractControl): ValidationErrors | null => {
    if (!(control instanceof FormArray)) {
      return null;
    }

    const validPeriods: Array<{ endDate: Date; index: number; startDate: Date }> = [];

    // Collect all valid periods (both dates filled) with their actual indices
    control.controls.forEach((periodControl, index): void => {
      if (periodControl instanceof FormGroup) {
        const startDate = periodControl.get('startDate')?.value;
        const endDate = periodControl.get('endDate')?.value;
        const hasStartDate = startDate !== null && startDate !== undefined && startDate !== '';
        const hasEndDate = endDate !== null && endDate !== undefined && endDate !== '';

        // Only validate periods that have both dates filled
        if (hasStartDate && hasEndDate) {
          validPeriods.push({
            startDate: new Date(startDate as string | number | Date),
            endDate: new Date(endDate as string | number | Date),
            index,
          });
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
      const currentStart = dayjs(period.startDate as string | number | Date);
      const currentEnd = dayjs(period.endDate as string | number | Date);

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
      const startDate = dayjs(period.startDate as string | number | Date).format('YYYY-MM-DD');
      const endDate = dayjs(period.endDate as string | number | Date).format('YYYY-MM-DD');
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
   * Convert date value to formatted string with timezone handling using dayjs
   * @param {string | Date | null} dateValue - Date value
   * @returns {string | null} Formatted date string (DD-MMM-YYYY) or null
   * @private
   */
  private _convertToDate(dateValue: string | Date | null): string | null {
    if (!dateValue) {
      return null;
    }

    if (dateValue instanceof Date) {
      return dayjs(dateValue).format('DD-MMM-YYYY');
    }

    try {
      // Use dayjs for consistent timezone handling
      const dayjsDate = dayjs(dateValue);

      if (!dayjsDate.isValid()) {
        return null;
      }

      // Return formatted string in DD-MMM-YYYY format
      return dayjsDate.format('DD-MMM-YYYY');
    } catch (error) {
      return null;
    }
  }

  private _loadPreview(): void {
    this._loadingStatus(true);
    this._orderDetailService
      .getFinalReportPreview$(this.orderId, this.reportId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (finalReportPdfPreview: IFinalReportPreview): void => {
          if (finalReportPdfPreview.pdfStatus === EFinalReportPdfStatus.AWAITING_CONFIRMATION) {
            this.pdfPreviewUrl = finalReportPdfPreview.pdfFileUrl;
            this.pdfStatus = EFinalReportPdfStatus.AWAITING_CONFIRMATION;
          }

          this._loadingStatus(false);
        },
        error: (): void => {
          this._loadingStatus(false);
        },
      });
  }

  private _loadingStatus(isLoading: boolean): void {
    this.isLoading = isLoading;
    this._changeDetectorRef.detectChanges();
  }
}
