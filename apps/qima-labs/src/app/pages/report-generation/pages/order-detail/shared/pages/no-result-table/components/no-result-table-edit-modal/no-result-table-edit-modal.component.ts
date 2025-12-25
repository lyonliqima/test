import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaInputNumberModule, QimaInputTextModule, QimaOptionalType } from '@qima/ngx-qima';
import { BehaviorSubject } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-no-result-table-edit-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, QimaInputNumberModule, QimaInputTextModule, TranslateModule],
  templateUrl: './no-result-table-edit-modal.component.html',
  styleUrl: './no-result-table-edit-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoResultTableEditModalComponent implements OnInit {
  public submitDisabled$ = new BehaviorSubject<boolean>(true);
  public loadingStatus$ = new BehaviorSubject<boolean>(false);
  public formGroup!: FormGroup;
  public dialogData: QimaOptionalType<unknown> = undefined;

  public constructor(
    @Inject(DIALOG_DATA) public readonly postDialogData: IAbstractTableDialog,
    public qimaInput: QimaInputService,
    private readonly _fb: FormBuilder
  ) {}

  public ngOnInit(): void {
    this._initForm();
    this._listenFormChange();
  }

  /**
   * Initialize form
   * @private
   */
  private _initForm(): void {
    this.formGroup = this._fb.group({
      invoiceNumberOfTest: [this.postDialogData.originData?.invoiceNumberOfTest || 0],
      invoiceNumberOfFoc: [this.postDialogData.originData?.invoiceNumberOfFoc || 0],
      testReportingName: [this.postDialogData.originData?.testReportingName, [Validators.required, Validators.pattern(/\S/)]],
    });

    this.dialogData = this.formGroup;
  }

  /**
   * Listen to form changes
   * @private
   */
  private _listenFormChange(): void {
    this.formGroup.valueChanges.pipe(untilDestroyed(this)).subscribe((): void => {
      this.submitDisabled$.next(!this.formGroup.valid);
    });

    // Listen to testReportingName changes to trim whitespace
    this.formGroup
      .get('testReportingName')
      ?.valueChanges.pipe(untilDestroyed(this))
      .subscribe((value: string): void => {
        if (value && typeof value === 'string') {
          const trimmedValue = value.trim();

          if (value !== trimmedValue) {
            this.formGroup.get('testReportingName')?.setValue(trimmedValue, { emitEvent: false });
          }
        }
      });

    // Initial check
    this.submitDisabled$.next(!this.formGroup.valid);
  }
}
