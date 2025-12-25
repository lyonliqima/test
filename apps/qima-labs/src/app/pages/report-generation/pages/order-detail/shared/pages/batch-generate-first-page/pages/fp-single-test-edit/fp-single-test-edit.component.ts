import { ITransferTableColumn, ITransferTableItem, TransferTableComponent } from '../../shared/components/transfer-table/transfer-table.component';
import { ITestItem } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/batch-generate-first-page/shared/interfaces/batch-generate-first-page.interface';
import { BatchAddFirstPageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/batch-add-first-page.service';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonModule, QimaInputTextModule } from '@qima/ngx-qima';
import { forkJoin } from 'rxjs';

@UntilDestroy()
@Component({
  standalone: true,
  selector: 'app-fp-single-test-edit',
  imports: [TranslateModule, QimaInputTextModule, ReactiveFormsModule, QimaButtonModule, TransferTableComponent],
  providers: [BatchAddFirstPageService],
  templateUrl: './fp-single-test-edit.component.html',
  styleUrl: './fp-single-test-edit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FpSingleTestEditComponent implements OnInit {
  /**
   * Form group for single first page description
   * @description Manages form control for first page description
   * @type {FormGroup}
   * @default new FormGroup({})
   */
  public formGroup: FormGroup = new FormGroup({
    // description: new FormControl<string | null>(null, [Validators.required]),
    testList: new FormControl<ITestItem[]>([]),
  });

  /**
   * Left source data for transfer table
   * @description All available tests from list data
   * @type {ITransferTableItem[]}
   * @default []
   */
  public transferTableLeftSourceData: ITransferTableItem[] = [];

  /**
   * Right source data for transfer table
   * @description Selected tests from detail API
   * @type {ITransferTableItem[]}
   * @default []
   */
  public transferTableRightSourceData: ITransferTableItem[] = [];

  /**
   * Column definitions for left transfer table
   * @description Defines the columns to display in the left transfer table
   * @type {ITransferTableColumn[]}
   * @default []
   */
  public transferTableLeftColumns: ITransferTableColumn[] = [
    {
      key: 'testName',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.TEST_NAME',
      sortable: true,
      minWidth: '400px',
    },
    {
      key: 'department',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.DEPARTMENT',
      sortable: true,
      width: '150px',
    },
    {
      key: 'region',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.REGION',
      sortable: true,
      width: '100px',
    },
    {
      key: 'country',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.COUNTRY',
      sortable: true,
      width: '150px',
    },
  ];

  /**
   * Column definitions for right transfer table
   * @description Defines the columns to display in the right transfer table
   * @type {ITransferTableColumn[]}
   * @default []
   */
  public transferTableRightColumns: ITransferTableColumn[] = [
    {
      key: 'testName',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.TEST_NAME',
      sortable: true,
      minWidth: '400px',
    },
    {
      key: 'department',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.DEPARTMENT',
      sortable: true,
      width: '150px',
    },
    {
      key: 'region',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.REGION',
      sortable: true,
      width: '100px',
    },
    {
      key: 'country',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TABLE_COLUMNS.COUNTRY',
      sortable: true,
      width: '150px',
    },
  ];

  /**
   * All available tests from the service
   * @description Complete list of all available tests to choose from
   * @type {ITransferTableItem[]}
   * @default []
   */
  private _allAvailableTests: ITransferTableItem[] = [];

  /**
   * Flag indicating whether data loading failed
   * @description When true, form submission is disabled
   * @type {boolean}
   * @default false
   */
  private _hasLoadingError: boolean = false;

  private _orderId: string = '';
  private _reportId: string = '';

  public constructor(
    public qimaIcon: QimaIconService,
    public qimaInput: QimaInputService,
    public qimaButton: QimaButtonService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _router: Router,
    private readonly _batchAddFirstPageService: BatchAddFirstPageService,
    private readonly _appOverlayService: AppOverlayService,
    private readonly _changeDetectorRef: ChangeDetectorRef
  ) {}

  public ngOnInit(): void {
    this._init();
  }

  /**
   * Gets description form control from form group
   * @description Public getter to access the description control
   * @returns {FormControl<string | null> | null} Description control or null if not found
   */
  public get descriptionControl(): FormControl<string | null> | null {
    return (this.formGroup.get('description') as FormControl<string | null>) || null;
  }

  /**
   * Checks if submit button should be disabled
   * @description Button is disabled when form is invalid or data loading failed
   * @returns {boolean} True if button should be disabled
   */
  public get isSubmitDisabled(): boolean {
    return this.formGroup.invalid || this._hasLoadingError;
  }

  /**
   * Handles cancel button click event
   * @description Navigates back to previous page
   * @returns {void}
   */
  public onCancel(): void {
    void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this._orderId, ERouters.FIRST_PAGE], { queryParams: { id: this._reportId } }).then((): void => {
      location.reload();
    });
  }

  /**
   * Handles submit button click event
   * @description Validates form and submits data
   * @returns {void}
   */
  public onSubmit(): void {
    // Mark form as touched to show validation errors
    this.formGroup.markAllAsTouched();

    // Check if form is valid
    if (this.formGroup.invalid) {
      this._changeDetectorRef.markForCheck();

      return;
    }

    const postData = this.formGroup.value.testList as ITestItem[];

    this._appOverlayService.updateIsLoading(true);
    this._batchAddFirstPageService
      .saveSingleFirstPage$(this._orderId, this._reportId, postData)
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this._appOverlayService.updateIsLoading(false);
        this.onCancel();
      });
  }

  /**
   * Handles right data change event from transfer table
   * @description Updates testList with new data
   * @param {ITransferTableItem[]} newData - New right table data
   * @returns {void}
   */
  public onRightDataChange(newData: ITransferTableItem[]): void {
    const testList: ITestItem[] = newData as ITestItem[];

    // Update testList in form
    this.formGroup.patchValue({
      testList,
    });

    // Update right source data to match the new data
    this.transferTableRightSourceData = newData;

    // Update left source data to exclude items that are now in the right table
    this._updateTransferTableLeftSourceData();

    this._changeDetectorRef.markForCheck();
  }

  private _init(): void {
    // Get url params first to get orderId and reportId
    this._getUrlParams();
    this._loadData();
  }

  /**
   * Gets URL parameters from route
   * @description Extracts orderId from parent params and reportId from current params
   * @returns {void}
   */
  private _getUrlParams(): void {
    this._activeRouter.parent?.params.pipe(untilDestroyed(this)).subscribe((params): void => {
      this._orderId = params.id;
    });

    this._activeRouter.params.pipe(untilDestroyed(this)).subscribe((params): void => {
      this._reportId = params.reportId;
    });
  }

  /**
   * Load data from API
   * @description Fetches list data and detail data in parallel
   * @returns {void}
   */
  private _loadData(): void {
    this._appOverlayService.updateIsLoading(true);
    this._hasLoadingError = false;

    // For now, we'll use getBatchListData$ for left side only
    // and initialize right side with empty array
    forkJoin({
      listData$: this._batchAddFirstPageService.getBatchListData$(this._orderId),
      detailData$: this._batchAddFirstPageService.getSingleFirstPageListData$(this._reportId),
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ listData$: listData, detailData$: detailData }): void => {
          this._appOverlayService.updateIsLoading(false);

          // Initialize left source data from list data
          this._initTransferTableLeftSourceData(listData as ITestItem[]);

          // For now, initialize with empty array
          this.transferTableRightSourceData = (detailData || []) as ITransferTableItem[];

          // Update form with detail data
          this.formGroup.patchValue({
            testList: (detailData || []) as ITestItem[],
          });

          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this._appOverlayService.updateIsLoading(false);
          this._hasLoadingError = true;
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  /**
   * Initialize all available tests from list data
   * @param {ITestItem[]} listData - List data from service
   * @returns {void}
   */
  private _initTransferTableLeftSourceData(listData: ITestItem[]): void {
    // Store all available tests without conversion
    this._allAvailableTests = listData as ITransferTableItem[];

    // Update left source data by filtering out items already in the right table
    this._updateTransferTableLeftSourceData();
  }

  /**
   * Update left source data by filtering out items already in the right table
   * @returns {void}
   */
  private _updateTransferTableLeftSourceData(): void {
    // Get IDs of items currently in the right table
    const rightTableIds = new Set(this.transferTableRightSourceData.map((item): string => item.id));

    // Filter out items that are already in the right table
    this.transferTableLeftSourceData = this._allAvailableTests.filter((item): boolean => !rightTableIds.has(item.id));
  }
}
