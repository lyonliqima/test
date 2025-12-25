import { ITestResultResponse } from '../../../../interfaces/test-result-response.interface';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { IParameterSelectInfo } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/interfaces/parameter-select-info.interface';
import { ResultTablesComponent } from '@qima-labs/app/pages/report-generation/shared/components/result-tables/result-tables.component';
import { ETestPageAction } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-action.enum';
import { IResultTable } from '@qima-labs/app/pages/report-generation/shared/models/result-table-response.interface';
import { AddParameterDialogComponent } from '@qima-labs/app/pages/test-assignment/pages/confirm-parameters/shared/components/add-parameter-dialog/add-parameter-dialog.component';
import { ConfirmParametersService } from '@qima-labs/app/pages/test-assignment/pages/confirm-parameters/shared/services/confirm-parameters.service';
import { IDataVersion } from '@qima-labs/app/pages/test-assignment/shared/interfaces/data-version.interface';
import { BasicDialogModalComponent } from '@qima-labs/app/shared/components/basic-dialog-modal/basic-dialog-modal.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { IOrderTestParameter } from '@qima-labs/app/shared/models/interfaces/confirm-parameters.interface';
import { IHttpResponseBody } from '@qima-labs/app/shared/models/interfaces/http-response-body.interface';
import { ActionKeyService } from '@qima-labs/app/shared/services/action-key-services/action-key.service';
import { EActionKeysType } from '@qima-labs/app/shared/services/action-key-services/action-key.types';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogConfirmComponent } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/dialog-confirm.component';
import { IDialogConfirm } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/shared/interfaces/dialog-confirm.interface';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { ITableBodyRow } from '@qsp-ui-library/components/table/shared/interfaces/table-data.interface';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Inject, OnInit, Output, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  EQimaSnackbarType,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputFileSelectModule,
  QimaInputGroupModule,
  QimaInputNumberModule,
  QimaInputRadioGroupModule,
  QimaInputRadioModule,
  QimaInputSearchSelectModule,
  QimaInputSelectModule,
  QimaInputSwitchModule,
  QimaInputTextareaModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { cloneDeep, omit } from 'lodash/index';
import { filter, Observable, of, switchMap } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-test-result-form',
  standalone: true,
  providers: [ConfirmParametersService, ActionKeyService],
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    QimaButtonModule,
    QimaIconModule,
    QimaInputTextModule,
    QimaInputTextareaModule,
    DialogHeaderModule,
    FormItemModule,
    QimaFileModule,
    QimaInputFileSelectModule,
    QimaInputGroupModule,
    QimaInputNumberModule,
    QimaInputRadioGroupModule,
    QimaInputRadioModule,
    QimaInputSearchSelectModule,
    QimaInputSelectModule,
    QimaInputSwitchModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    QimaButtonIconModule,
    QimaTooltipDirectiveModule,
    LoadingDirective,
    ResultTablesComponent,
  ],
  templateUrl: './test-result-form.component.html',
  styleUrl: './test-result-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResultFormComponent implements OnInit {
  @Output() public readonly closeDialog = new EventEmitter<void>();

  public isLoading: boolean = false;
  public readonly lockSelf: string = LOCAL_IMAGES.lockSelf;
  public department: string = '';
  public orderId: string = '';
  public orderTestId: string = '';
  public testId: string = '';
  public testResultData: ITestResultResponse | null = null;
  public isExistParameter = true;
  public parameterSelectionInfo: Map<string, EQimaCheckboxState> = new Map();
  public isDisabledRemoveButton = signal<boolean>(false);
  public isAllTableReady = signal<boolean>(false);
  public isShowGetSetupDataButton: boolean = false;

  private _selectedParameter: ITableBodyRow[] = [];
  private _isParameterOperated: boolean = false;

  public constructor(
    private readonly _snackbarService: AppSnackbarService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _dialog: DialogService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _confirmParameterService: ConfirmParametersService,
    private readonly _translateService: TranslateService,
    private readonly _actionKeyService: ActionKeyService,
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(WINDOW) private readonly _window: IMyWindow,
    @Inject(DIALOG_DATA)
    public readonly dialogData: {
      department?: string;
      orderId?: string;
      orderTestId?: string;
      testId: string;
      testResultData: ITestResultResponse;
      testResultService: TestResultService;
    },
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService
  ) {
    this.testId = this.dialogData.testId || '';
    this.orderTestId = this.dialogData.orderTestId || '';
    this.orderId = this.dialogData.orderId || '';
    this.testResultData = cloneDeep(this.dialogData.testResultData);

    this.isExistParameter = this._checkIfParameterExists();
  }

  public ngOnInit(): void {
    if (this.orderTestId) {
      this._actionKeyService
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        .getActionStatus$(EActionKeysType.RG_TEST_RESULT_TABLE_SYNC_PARAMETER, {
          parameter: {
            orderTestId: this.orderTestId,
          },
        })
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (actionStatus): void => {
            const status = actionStatus[EActionKeysType.RG_TEST_RESULT_TABLE_SYNC_PARAMETER];

            this.isShowGetSetupDataButton = status?.executable === true;
            this._changeDetectorRef.markForCheck();
          },
          error: (): void => {
            this.isShowGetSetupDataButton = false;
            this._changeDetectorRef.markForCheck();
          },
        });
    }
  }

  public close(isReload: boolean = false): void {
    this.closeDialog.emit();

    if (this._isParameterOperated) {
      this._dialogRef.close(this.testResultData);
    } else {
      this._dialogRef.close(isReload);
    }
  }

  public openAddParameterDialog(): void {
    const config = {
      title: 'QIMA-LABS.CONFIRM_PARAMETERS.ADD_PARAMETER',
      submitCallback: this.getParameter$.bind(this),
      component: AddParameterDialogComponent,
      width: '60vw',
      isShowCounter: false,
    };
    const dialogRef = this._dialog.open(BasicDialogModalComponent, { data: config });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        if (response) {
          this._selectedParameter = response as ITableBodyRow[];
        }
      });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result: unknown): void => {
        if (result as boolean) {
          this.saveAddParameter();
        }
      });
  }

  public getParameter$(): Observable<boolean> {
    if (!this._selectedParameter.length) {
      this._appSnackbarService.showSnackbar('QIMA-LABS.CONFIRM_PARAMETERS.NO_PARAMETER_SELECTED', EQimaSnackbarType.ERROR, 4000);

      return of(false);
    }

    return new Observable<boolean>((observer): void => {
      observer.next(this._selectedParameter.length > 0);
      observer.complete();
    });
  }

  public saveAddParameter(): void {
    let saveData: IOrderTestParameter[] = [];

    this.isLoading = true;
    this._changeDetectorRef.markForCheck();

    if (this._selectedParameter.length > 0) {
      saveData = this._selectedParameter.map((row): IOrderTestParameter => {
        return {
          assignmentDetailId: this.orderTestId,
          parameterId: (row.originData as IOrderTestParameter).id,
          casNo: (row.originData as IOrderTestParameter).casNo,
          parameterName: (row.originData as IOrderTestParameter).reportingName,
          reportingName: '',
          applicability: true,
          limitUnit: '',
          limitUnitValue: '',
          limitValue: '',
        } as IOrderTestParameter;
      });

      // First save parameters, then in switchMap first save test result data
      this._confirmParameterService
        .saveParameters$(this.orderId, saveData)
        .pipe(
          switchMap((res): Observable<unknown> => this._saveTestResultAndReturnOriginal$(res)),
          untilDestroyed(this)
        )
        .subscribe({
          next: (res: unknown): void => {
            const response = res as IHttpResponseBody<unknown>;

            this.isLoading = false;

            if (response.content) {
              this._appSnackbarService.showSnackbar('QIMA-LABS.CONFIRM_PARAMETERS.PARAMETERS_ADDED_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);

              // update dialogData
              this._updateDialogData();
            }

            this._changeDetectorRef.markForCheck();
          },
          error: (): void => {
            this.isAllTableReady.set(true);
            this.isLoading = false;
            this._changeDetectorRef.markForCheck();
          },
        });
    }
  }

  public saveTestResult(): void {
    this.isLoading = true;
    let saveData = this.testResultData;

    this.isAllTableReady.set(false);
    saveData = omit(saveData, ['testMethodIds', 'testAnalyticalMethodIds', 'subcontractReportTestPointIds', 'subContractParameter']);
    this.dialogData.testResultService
      .saveTestResult$(this.orderTestId, saveData)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this.isLoading = false;
          this.isAllTableReady.set(true);
          const body = response as unknown as IHttpResponseBody<unknown>;
          const content = body?.content as Record<string, unknown> | null | undefined;
          const latestVersion: string | undefined =
            (content && 'versionNumber' in content ? (content.versionNumber as string | undefined) : undefined) ||
            ((this.testResultData as unknown as Record<string, unknown>)?.versionNumber as string | undefined);

          this._dialogRef.close({ ...this.testResultData, versionNumber: latestVersion });
          this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.SAVE_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          this._changeDetectorRef.markForCheck();
        },
        error: (error: HttpErrorResponse): void => {
          this.isLoading = false;
          console.error('Save test result failed:', error);
          this.isAllTableReady.set(true);

          // Check for data version conflict (error code 4200)
          if (error && (error.error as IHttpResponseBody<IDataVersion>)?.code === 4200) {
            this._handleDataVersionConflict(error.error.content as IDataVersion);
          } else {
            this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.SAVE_ERROR', EQimaSnackbarType.ERROR, 3000);
          }

          this._changeDetectorRef.markForCheck();
        },
      });
  }

  public downloadLocalCopy(): void {
    if (!this.testResultData) {
      return;
    }

    try {
      const csvContent = this._convertTestResultDataToCsv(this.testResultData);

      this._downloadCsv(csvContent, `test-result-${this.orderTestId}.csv`);
    } catch (error) {
      console.error('Error exporting test result data to CSV:', error);
      this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.EXPORT_ERROR', EQimaSnackbarType.ERROR, 3000);
    }
  }

  public getLatestSetupData(): void {
    if (!this.orderTestId) {
      return;
    }

    const config: IDialogConfirm = {
      title: this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TEST_RESULT_FORM.GET_SETUP_DATA') as string,
      content: this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TEST_RESULT_FORM.GET_SETUP_DATA_BODY') as string,
      confirmButtonLabel: this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TEST_RESULT_FORM.GET_SETUP_DATA') as string,
      hasCancel: true,
    };
    const dialogRef = this._dialog.open(DialogConfirmComponent, { data: config });

    dialogRef
      .afterClosed$()
      .pipe(
        filter((confirmed): boolean => confirmed === true),
        switchMap((): Observable<unknown> => {
          this.isLoading = true;
          this._changeDetectorRef.markForCheck();

          return this.dialogData.testResultService.reportGenerationTestReportAction$(ETestPageAction.SYNC_PARAMETER, this.orderTestId);
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next: (): void => {
          this.isLoading = false;
          this._updateDialogData();
          this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TEST_RESULT_FORM.SYNC_PARAMETER_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          this._changeDetectorRef.markForCheck();
        },
        error: (error: HttpErrorResponse): void => {
          this.isLoading = false;
          console.error('Get latest setup data failed:', error);
          this._snackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.TEST_RESULT_FORM.SYNC_PARAMETER_ERROR', EQimaSnackbarType.ERROR, 3000);
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  /**
   * Get parameter checkbox state by parameter ID
   * @param {string} parameterId - The parameter ID
   * @returns {EQimaCheckboxState} The checkbox state
   */
  public getParameterCheckboxState(parameterId: string): EQimaCheckboxState {
    return this.parameterSelectionInfo.get(parameterId) || EQimaCheckboxState.UNCHECKED;
  }

  /**
   * Get delete parameter IDs
   * @returns {string[]} Array of parameter IDs to delete
   */
  public getDeleteParameterIds(): string[] {
    return Array.from(this.parameterSelectionInfo.entries())
      .filter(([_, checkbox]): boolean => checkbox === EQimaCheckboxState.CHECKED)
      .map(([parameterId, _]): string => parameterId);
  }

  public onTablesReadyChange(isAllTableReady: boolean): void {
    this.isAllTableReady.set(isAllTableReady);
  }

  /**
   * Handle parameter selection change from result table
   * @param {IParameterSelectInfo[]} selectionInfo - Parameter selection information
   */
  public onParameterSelectionChange(selectionInfo: IParameterSelectInfo[]): void {
    // Clear existing Map
    this.parameterSelectionInfo.clear();

    // Populate Map with new data
    selectionInfo.forEach((info): void => {
      this.parameterSelectionInfo.set(info.parameterId, info.checkbox);
    });

    // Check if any parameter is checked
    const hasCheckedParameter = Array.from(this.parameterSelectionInfo.values()).some((state): boolean => state === EQimaCheckboxState.CHECKED);

    this.isDisabledRemoveButton.set(!hasCheckedParameter);
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle remove parameters request from result table
   */
  public onRemoveParametersRequest(): void {
    const parameterIds: string[] = Array.from(this.parameterSelectionInfo.entries())
      .filter(([_, checkbox]): boolean => checkbox === EQimaCheckboxState.CHECKED)
      .map(([parameterId, _]): string => parameterId);
    const config: IDialogConfirm = {
      title: this._translateService.instant('QIMA-LABS.CONFIRM_PARAMETERS.REMOVE_PARAMETER') as string,
      content: this._translateService.instant('QIMA-LABS.TEST_SET_UP.DELETE_PARAMETERS_CONTENT', { count: parameterIds.length }) as string,
      confirmButtonLabel: this._translateService.instant('COMMON.CONFIRM') as string,
      hasCancel: true,
    };
    const dialogRef = this._dialog.open(DialogConfirmComponent, { data: config });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((confirmed): void => {
        if (confirmed) {
          this._removeSelectedParameters(parameterIds);
        }
      });
  }

  private _updateDialogData(): void {
    this.isAllTableReady.set(false);
    this.dialogData.testResultService
      .getTestResults$(this.orderTestId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (testResultData): void => {
          this.isLoading = false;
          this.isAllTableReady.set(true);

          if (testResultData) {
            this.testResultData = testResultData;
          }

          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this.isAllTableReady.set(true);
          this.isLoading = false;
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  private _checkIfParameterExists(): boolean {
    if (!this.testResultData?.resultTables) {
      return false;
    }

    const needSeqArray = ['TEST_PARAMETER', 'TEST_PARAMETER_CASNO'];

    for (const table of this.testResultData.resultTables) {
      if (!table.dataCellMatrix) {
        continue;
      }

      for (const row of table.dataCellMatrix) {
        for (const cell of row) {
          if (cell && !!(cell.factorField?.systemField && needSeqArray.includes(cell.factorField?.systemField || ''))) {
            return true;
          }
        }
      }
    }

    return false;
  }

  private _handleDataVersionConflict(latestVersion: IDataVersion): void {
    const config: IDialogConfirm = {
      title: 'QIMA-LABS.MODAL.DATA_CONFLICT',
      content: this._translateService.instant('QIMA-LABS.MODAL.DATA_CONFLICT_V2_CONTENT', {
        userName: latestVersion.userName,
      }),
      cancelButtonLabel: 'COMMON.DOWNLOAD_MY_COPY',
      cancelButtonIconName: this.qimaIcon.iconName.DOWNLOAD_IMPORT,
      confirmButtonLabel: 'COMMON.LOAD_LATEST_VERSION',
      confirmButtonIconName: this.qimaIcon.iconName.REPEAT,
      confirmButtonStyle: this.qimaButton.buttonStyle.PRIMARY_SUCCESS,
      hasCancel: true,
    };
    const dialogRef = this._dialog.open(DialogConfirmComponent, { data: config });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        if (response === false) {
          this.downloadLocalCopy();
        } else if (response === true) {
          this._window.location.reload();
        }
      });
  }

  /**
   * Convert test result data to CSV format
   * @param {ITestResultResponse} testResultData - The test result data to convert
   * @returns {string} CSV content string
   */
  private _convertTestResultDataToCsv(testResultData: ITestResultResponse): string {
    const csvSections: string[] = [];

    if (testResultData.resultTables && testResultData.resultTables.length > 0) {
      testResultData.resultTables.forEach((table: IResultTable, index: number): void => {
        csvSections.push(this._convertResultTableToCsv(table, index + 1));
      });
    }

    return csvSections.join('\n\n');
  }

  /**
   * Convert a result table to CSV format
   * @param {IResultTable} table - The result table data
   * @param {number} tableIndex - Index of the table
   * @returns {string} CSV content for the table
   */
  private _convertResultTableToCsv(table: IResultTable, tableIndex: number): string {
    if (!table.dataCellMatrix || table.dataCellMatrix.length === 0) {
      return `Table ${tableIndex}: ${table.tableLabel || table.tableName || 'Unknown'}\nNo data available`;
    }

    const maxColumns = table.dataCellMatrix.reduce((max: number, row: unknown[]): number => Math.max(max, row.length), 0);
    let editRowStartIndex = -1;

    table.dataCellMatrix.forEach((row: unknown[], index: number): void => {
      if (
        editRowStartIndex === -1 &&
        !!row.find((o: unknown): boolean => {
          const cell = o as Record<string, unknown>;

          return !!(cell?.resultField && (cell.resultField as Record<string, unknown>)?.editable);
        })
      ) {
        editRowStartIndex = index;
      }
    });

    const dataRows = table.dataCellMatrix.map((row: unknown[]): string[] => {
      const csvRow: string[] = [];

      for (let colIndex = 0; colIndex < maxColumns; colIndex++) {
        const cell = row[colIndex] as Record<string, unknown>;

        if (cell) {
          let cellValue = '';

          if (cell.label) {
            cellValue = cell.label as string;
          }

          if (!cellValue && cell.factorField) {
            const factorField = cell.factorField as Record<string, unknown>;

            cellValue = (factorField.fieldValue as string) || (factorField.fieldLabel as string) || '';
          }

          if (!cellValue && cell.resultField) {
            const resultField = cell.resultField as Record<string, unknown>;

            cellValue = (resultField.fieldValue as string) || '';
          }

          if (cellValue === '---') {
            cellValue = '';
          }

          csvRow.push(cellValue || '');
        } else {
          csvRow.push('');
        }
      }

      return csvRow;
    });
    const tableData: string[][] = [];

    tableData.push(...dataRows);

    return this._convertArrayToCsv(tableData);
  }

  /**
   * Convert a 2D array to CSV format
   * @param {string[][]} data - 2D array to convert
   * @returns {string} CSV string
   */
  private _convertArrayToCsv(data: string[][]): string {
    return data
      .map((row: string[]): string => {
        if (row.length === 0) {
          return '';
        }

        return row
          .map((cell: string): string => {
            const cellStr = cell || '';

            if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
              return `"${cellStr.replace(/"/g, '""')}"`;
            }

            return cellStr;
          })
          .join(',');
      })
      .join('\n');
  }

  private _downloadCsv(content: string, filename: string): void {
    const BOM = '\uFEFF';
    const csvContent = BOM + content;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }

  private _removeSelectedParameters(factorValueIds: string[]): void {
    this.isLoading = true;
    this._changeDetectorRef.markForCheck();
    // switchMap save test result data before delete parameters,
    this._confirmParameterService
      .deleteParameters$(this.orderId, factorValueIds)
      .pipe(
        switchMap((res): Observable<unknown> => this._saveTestResultAndReturnOriginal$(res)),
        untilDestroyed(this)
      )
      .subscribe({
        next: (): void => {
          this.isLoading = false;
          this._changeDetectorRef.markForCheck();
          this._appSnackbarService.showSnackbar(
            this._translateService.instant('COMMON.DELETED_SUCCESSFULLY', { count: factorValueIds.length }) as string,
            EQimaSnackbarType.SUCCESS
          );

          this._updateDialogData();

          this._resetResultTableSelection();
        },
        error: (): void => {
          this._appSnackbarService.showSnackbar(this._translateService.instant('COMMON.DELETE_FAILED') as string, EQimaSnackbarType.ERROR);
          this.isLoading = false;
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  private _saveTestResultAndReturnOriginal$(originalResult: unknown): Observable<unknown> {
    let saveTestData = this.testResultData;

    saveTestData = omit(saveTestData, ['testMethodIds', 'testAnalyticalMethodIds', 'subcontractReportTestPointIds', 'subContractParameter']);

    return this.dialogData.testResultService.saveTestResult$(this.orderTestId, saveTestData).pipe(
      switchMap((_res): Observable<unknown> => {
        this._isParameterOperated = true;

        return of(originalResult); // Return the original parameter operation result
      })
    );
  }

  private _resetResultTableSelection(): void {
    this.parameterSelectionInfo.clear();
    this._changeDetectorRef.markForCheck();
  }
}
