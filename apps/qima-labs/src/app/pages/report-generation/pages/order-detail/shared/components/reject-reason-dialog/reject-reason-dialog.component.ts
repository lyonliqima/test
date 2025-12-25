import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonModule, QimaInputSelectModule, QimaInputTextareaModule, QimaMenuModule, QimaMenuItemTextModule } from '@qima/ngx-qima';

export interface IRejectReasonOption {
  id: string;
  label: string;
  text: string;
  value: string;
}

export interface IRejectReasonDialogData {
  rejectReasonOptions: IRejectReasonOption[];
  /**
   * Whether to require details for the "Other" option
   */
  requireDetailForOther?: boolean;
  title: string;
}

export interface IRejectReasonResult {
  rejectReasonDetail: string;
  rejectReasonId: string;
  rejectReasonText: string;
}

@UntilDestroy()
@Component({
  selector: 'app-reject-reason-dialog',
  standalone: true,
  imports: [
    CommonModule,
    DialogCommonModule,
    ReactiveFormsModule,
    TranslateModule,
    QimaButtonModule,
    QimaInputSelectModule,
    QimaInputTextareaModule,
    QimaMenuModule,
    QimaMenuItemTextModule,
  ],
  templateUrl: './reject-reason-dialog.component.html',
  styleUrl: './reject-reason-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RejectReasonDialogComponent implements OnInit {
  public rejectForm!: FormGroup;
  public isLoading = false;
  public isOtherSelected = false;

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<IRejectReasonResult>,
    @Inject(DIALOG_DATA) public readonly dialogData: IRejectReasonDialogData,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService
  ) {}

  public ngOnInit(): void {
    this._initForm();
    this._setupFormSubscriptions();
  }

  public onCancel(): void {
    this._dialogRef.close();
  }

  public onSubmit(): void {
    if (this.rejectForm.valid) {
      const formValue = this.rejectForm.value;
      const selectedOption = this._getSelectedRejectReason(formValue.rejectReason as string);
      const result: IRejectReasonResult = {
        rejectReasonDetail: formValue.rejectDetail || '',
        rejectReasonId: selectedOption?.id || formValue.rejectReason,
        rejectReasonText: selectedOption?.text || 'Other',
      };

      this._dialogRef.close(result);
    } else {
      // Mark all fields as touched to show validation errors
      this.rejectForm.markAllAsTouched();

      // Show specific warning for "Other" option without details
      if (this.isOtherSelected && !this.rejectForm.get('rejectDetail')?.value?.trim()) {
        console.warn('Details are required when "Other" is selected');
        // You can also show a toast/snackbar message here if needed
      }

      this._changeDetectorRef.markForCheck();
    }
  }

  public get rejectReasonOptions(): IRejectReasonOption[] {
    return this.dialogData.rejectReasonOptions || [];
  }

  public get isSubmitDisabled(): boolean {
    const rejectReasonValue = this.rejectForm.get('rejectReason')?.value;

    // Disable if no reject reason is selected
    if (!rejectReasonValue) {
      return true;
    }

    // Disable if form is invalid (e.g., "Other" selected without details)
    if (this.rejectForm.invalid) {
      return true;
    }

    return false;
  }

  private _initForm(): void {
    this.rejectForm = new FormGroup({
      rejectDetail: new FormControl('', [Validators.maxLength(500)]),
      rejectReason: new FormControl('', [Validators.required]),
    });

    // Set initial validation state
    this.isOtherSelected = false;
  }

  private _setupFormSubscriptions(): void {
    this.rejectForm
      .get('rejectReason')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe((value: string): void => {
        this._updateDetailValidation(value);
      });
  }

  private _updateDetailValidation(selectedReasonId: string): void {
    const detailControl = this.rejectForm.get('rejectDetail');
    const selectedOption = this._getSelectedRejectReason(selectedReasonId);
    const isOtherOption = selectedOption?.text?.toLowerCase() === 'other';
    const isRequireDetailForOther = this.dialogData.requireDetailForOther !== false;
    const isRequiresDetail = isOtherOption && isRequireDetailForOther;

    this.isOtherSelected = isRequiresDetail;

    if (isRequiresDetail) {
      detailControl?.setValidators([Validators.required, Validators.maxLength(500)]);
    } else {
      detailControl?.setValidators([Validators.maxLength(500)]);
    }

    detailControl?.updateValueAndValidity();
    this._changeDetectorRef.markForCheck();
  }

  private _getSelectedRejectReason(reasonId: string): IRejectReasonOption | undefined {
    return this.rejectReasonOptions.find((option: IRejectReasonOption): boolean => option.value === reasonId);
  }
}
