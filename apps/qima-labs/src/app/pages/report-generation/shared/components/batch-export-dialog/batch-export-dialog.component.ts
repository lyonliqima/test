import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { FileExportService } from '@qima-labs/app/shared/services/export-services/file-export.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaSnackbarType, IQimaTreeNode, QimaButtonModule, QimaIconModule, QimaInputDateModule } from '@qima/ngx-qima';
import dayjs from 'dayjs';

export interface IBatchExportFormData {
  office?: string;
  reportDueFrom?: Date;
  reportDueTo?: Date;
}

@UntilDestroy()
@Component({
  selector: 'app-batch-export-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, QimaIconModule, QimaButtonModule, QimaInputDateModule, DropdownSelectComponent],
  templateUrl: './batch-export-dialog.component.html',
  styleUrls: ['./batch-export-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class BatchExportDialogComponent implements OnInit {
  public formData: IBatchExportFormData = {};
  public officeOptions: IQimaTreeNode[] = [];
  public isSubmitting: boolean = false;
  public maxReportDueTo?: Date;

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    private readonly _dialogRef: DialogRef<boolean>,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _fileExportService: FileExportService,
    private readonly _appOrderService: AppOrderService,
    private readonly _overlayService: AppOverlayService,
    private readonly _appSnackbarService: AppSnackbarService
  ) {}

  public ngOnInit(): void {
    this._loadOfficeOptions();
  }

  public onClose(): void {
    this._dialogRef.close(false);
  }

  public onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    const criteria: Record<string, string | string[] | boolean> = {};

    // Add includeApprovedTests parameter
    criteria.includeApprovedTests = true;

    // Add report due date range
    if (this.formData.reportDueFrom) {
      criteria.reportDueFrom = dayjs(this.formData.reportDueFrom).format('DD-MMM-YYYY');
    }

    if (this.formData.reportDueTo) {
      criteria.reportDueTo = dayjs(this.formData.reportDueTo).format('DD-MMM-YYYY');
    }

    // Add office - convert IDs to names and use officeList array format
    if (this.formData.office) {
      const officeIds = this.formData.office.split(',').filter((id): boolean => Boolean(id.trim()));
      const officeNames: string[] = [];

      officeIds.forEach((id): void => {
        const officeNode = this.officeOptions.find((node): boolean => node.id === id.trim());

        if (officeNode) {
          const officeName = (officeNode.value || officeNode.name || officeNode.key || '') as string;

          if (officeName) {
            officeNames.push(officeName);
          }
        }
      });

      if (officeNames.length > 0) {
        criteria.officeList = officeNames;
      }
    }

    this.isSubmitting = true;
    this._overlayService.updateIsLoading(true);
    this._changeDetectorRef.markForCheck();

    this._fileExportService
      .export$('/v1.0/report/unapproved-tests/export', criteria)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this._overlayService.updateIsLoading(false);
          this.isSubmitting = false;

          // Verify response.body exists before proceeding
          if (!response.body) {
            this._appSnackbarService.showSnackbar('QIMA-LABS.GENERATE_BREAKDOWN_LIST.DOWNLOAD_FAILED', EQimaSnackbarType.ERROR, 2000);
            this._changeDetectorRef.markForCheck();

            return;
          }

          // Use the service's downloadFile method
          this._fileExportService.downloadFile(response, 'unapproved_tests_export.xlsx');

          // Show success message
          this._appSnackbarService.showSnackbar('QIMA-LABS.GENERATE_BREAKDOWN_LIST.DOWNLOAD_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          this._dialogRef.close(true);
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this._overlayService.updateIsLoading(false);
          this.isSubmitting = false;
          this._appSnackbarService.showSnackbar('QIMA-LABS.GENERATE_BREAKDOWN_LIST.DOWNLOAD_FAILED', EQimaSnackbarType.ERROR, 2000);
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  public onMultiselectDone($event: string | Set<IQimaTreeNode>): void {
    if (!$event) {
      this.formData.office = '';

      return;
    }

    if ($event instanceof Set) {
      // Extract IDs from Set<IQimaTreeNode>
      const idArray = Array.from($event)
        .map((node): string => node.id)
        .filter((id): boolean => Boolean(id));

      this.formData.office = idArray.join(',');
    } else {
      // Handle string (comma-separated IDs)
      const idArray = ($event as string).split(',').filter((id): boolean => Boolean(id.trim()));

      this.formData.office = idArray.join(',');
    }
  }

  public onReportDueFromChange(date: Date | null): void {
    if (date) {
      this.maxReportDueTo = dayjs(date).add(3, 'month').toDate();

      if (this.formData.reportDueTo && dayjs(this.formData.reportDueTo).isAfter(this.maxReportDueTo)) {
        this.formData.reportDueTo = undefined;
        this._changeDetectorRef.markForCheck();
      }
    } else {
      this.maxReportDueTo = undefined;
    }
  }

  public onReportDueToChange(date: Date | null): void {
    if (date && this.formData.reportDueFrom) {
      const maxDate = dayjs(this.formData.reportDueFrom).add(3, 'month').toDate();

      if (dayjs(date).isAfter(maxDate)) {
        this.formData.reportDueTo = maxDate;
        this._changeDetectorRef.markForCheck();
      }
    }
  }

  private _loadOfficeOptions(): void {
    this._appOrderService
      .batchGetCategoryDataConfigByKey$(['OFFICE'])
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        if (response?.length) {
          response.forEach((item): void => {
            if (item.key === 'OFFICE') {
              this.officeOptions =
                item.dataConfigValueList?.map((dataItem): IQimaTreeNode => this._getTreeNode(dataItem.id as string, dataItem.key as string, dataItem.value as string)) || [];
            }
          });
        }

        this._changeDetectorRef.markForCheck();
      });
  }

  private _getTreeNode(id: string, label: string, value: string, key?: string): IQimaTreeNode {
    return { id, label, value, key: key ?? value, name: value, level: 0 };
  }
}
