import { IFirstPage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaCheckboxState, QimaButtonIconModule, QimaButtonModule, QimaIconModule, QimaInputCheckboxModule } from '@qima/ngx-qima';

interface ISelectReportsModalData {
  reports: IFirstPage[];
  title?: string;
}

interface ISelectReportsModalResult {
  selectedReports: IFirstPage[];
}

interface IReportItem {
  checked: EQimaCheckboxState;
  report: IFirstPage;
}

@Component({
  selector: 'app-select-reports-modal',
  standalone: true,
  imports: [
    DialogCommonModule,
    DialogHeaderModule,
    FormsModule,
    LoadingDirective,
    NgFor,
    NgIf,
    QimaButtonIconModule,
    QimaButtonModule,
    QimaIconModule,
    QimaInputCheckboxModule,
    TranslateModule,
  ],
  templateUrl: './select-reports-modal.component.html',
  styleUrl: './select-reports-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectReportsModalComponent implements OnInit {
  public isLoading: boolean = false;
  public reportItems: IReportItem[] = [];
  public headerCheckboxState: EQimaCheckboxState = EQimaCheckboxState.CHECKED;

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<ISelectReportsModalResult>,
    @Inject(DIALOG_DATA) public readonly dialogData: ISelectReportsModalData,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    private readonly _changeDetectorRef: ChangeDetectorRef
  ) {}

  public ngOnInit(): void {
    this._initializeReportItems();
  }

  /**
   * Get the number of selected reports
   * @returns {number} Number of selected reports
   */
  public get selectedCount(): number {
    return this.reportItems.filter((item): boolean => item.checked === EQimaCheckboxState.CHECKED).length;
  }

  /**
   * Check if Next button should be disabled
   * @returns {boolean} True if no reports are selected
   */
  public get isNextDisabled(): boolean {
    return this.selectedCount === 0;
  }

  /**
   * Handle header checkbox click (select/deselect all)
   */
  public onHeaderCheckboxClick(): void {
    const newState = this.headerCheckboxState === EQimaCheckboxState.CHECKED ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED;

    this.headerCheckboxState = newState;
    this.reportItems.forEach((item): void => {
      item.checked = newState;
    });

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle individual report checkbox click
   * @param {number} index - Index of the report item
   */
  public onReportCheckboxClick(index: number): void {
    const item = this.reportItems[index];

    item.checked = item.checked === EQimaCheckboxState.CHECKED ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED;

    this._updateHeaderCheckboxState();
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle Cancel button click
   */
  public onCancel(): void {
    this._dialogRef.close();
  }

  /**
   * Handle Next button click
   */
  public onNext(): void {
    const selectedReports = this.reportItems.filter((item): boolean => item.checked === EQimaCheckboxState.CHECKED).map((item): IFirstPage => item.report);

    this._dialogRef.close({ selectedReports });
  }

  /**
   * Close dialog
   */
  public closeDialog(): void {
    this._dialogRef.close();
  }

  /**
   * Initialize report items from dialog data
   * @private
   */
  private _initializeReportItems(): void {
    if (this.dialogData?.reports) {
      this.reportItems = this.dialogData.reports.map(
        (report): IReportItem => ({
          checked: EQimaCheckboxState.CHECKED,
          report,
        })
      );

      this._updateHeaderCheckboxState();
    }
  }

  /**
   * Update header checkbox state based on individual items
   * @private
   */
  private _updateHeaderCheckboxState(): void {
    const checkedCount = this.reportItems.filter((item): boolean => item.checked === EQimaCheckboxState.CHECKED).length;
    const totalCount = this.reportItems.length;

    if (checkedCount === 0) {
      this.headerCheckboxState = EQimaCheckboxState.UNCHECKED;
    } else if (checkedCount === totalCount) {
      this.headerCheckboxState = EQimaCheckboxState.CHECKED;
    } else {
      this.headerCheckboxState = EQimaCheckboxState.PARTIALLY_CHECKED;
    }
  }
}

export { ISelectReportsModalData, ISelectReportsModalResult };
