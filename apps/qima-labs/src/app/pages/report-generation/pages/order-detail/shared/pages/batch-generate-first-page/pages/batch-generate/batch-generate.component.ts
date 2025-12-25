import { ITransferTableColumn, ITransferTableItem, TransferTableComponent } from '../../shared/components/transfer-table/transfer-table.component';
import {
  IBatchGenerateFirstPage,
  ITestItem,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/batch-generate-first-page/shared/interfaces/batch-generate-first-page.interface';
import { BatchAddFirstPageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/batch-add-first-page.service';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { InstructionService } from '@qima-labs/app/pages/test-assignment/shared/components/instruction/shared/services/instruction.service';
import { ITabsData } from '@qima-labs/app/pages/test-set-up/shared/interfaces/tabs.interface';
import { LogService } from '@qima-labs/app/shared/services/log-services/log.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogConfirmComponent } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/dialog-confirm.component';
import { IDialogConfirm } from '@qsp-ui-library/components/modal/shared/components/dialog-confirm/shared/interfaces/dialog-confirm.interface';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { QimaButtonModule, QimaInputTextModule, QimaOptionalType, QimaTabActionModule, QimaTabModule, QimaTabsModule } from '@qima/ngx-qima';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@UntilDestroy()
@Component({
  standalone: true,
  selector: 'app-batch-generate',
  imports: [QimaTabModule, QimaTabsModule, TranslateModule, QimaTabActionModule, QimaInputTextModule, ReactiveFormsModule, QimaButtonModule, TransferTableComponent],
  providers: [BatchAddFirstPageService],
  templateUrl: './batch-generate.component.html',
  styleUrl: './batch-generate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BatchGenerateComponent implements OnInit {
  /**
   * Tabs data array for tab navigation
   * @description Array of tab configurations with labels and selected states
   * @type {ITabsData[]}
   * @default []
   */
  public tabsData: ITabsData[] = [];

  /**
   * Form array containing form groups for each tab
   * @description Manages form controls for all first page descriptions
   * @type {FormArray<FormGroup>}
   * @default new FormArray([])
   */
  public formsArray: FormArray<FormGroup> = new FormArray<FormGroup>([]);

  /**
   * Index of currently selected tab
   * @description Tracks which tab form is currently displayed
   * @type {number}
   * @default 0
   */
  public selectedTabIndex: number = 0;

  /**
   * Left source data for transfer table
   * @description All available tests from list data
   * @type {ITransferTableItem[]}
   * @default []
   */
  public transferTableLeftSourceData: ITransferTableItem[] = [];

  /**
   * Right source data for transfer table
   * @description Selected tests from current tab testList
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
  private _manualGenerateSize: number = 0;
  private readonly _descriptionSubscription$ = new Subject<void>();

  public constructor(
    public qimaIcon: QimaIconService,
    public qimaInput: QimaInputService,
    public qimaButton: QimaButtonService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _router: Router,
    private readonly _batchAddFirstPageService: BatchAddFirstPageService,
    private readonly _appOverlayService: AppOverlayService,
    private readonly _translateService: TranslateService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _dialog: DialogService,
    private readonly _instructionService: InstructionService,
    private readonly _logService: LogService,
    private readonly _orderDetailService: OrderDetailService
  ) {}

  public ngOnInit(): void {
    this._init();
  }

  /**
   * Gets current form group based on selected tab index
   * @description Public getter to access the currently displayed form
   * @returns {FormGroup | null} Current form group or null if none selected
   */
  public get currentFormGroup(): FormGroup | null {
    return this.formsArray.at(this.selectedTabIndex) || null;
  }

  /**
   * Gets description form control from current form group
   * @description Public getter to access the description control
   * @returns {FormControl<string | null> | null} Description control or null if none selected
   */
  public get descriptionControl(): FormControl<string | null> | null {
    return (this.currentFormGroup?.get('description') as FormControl<string | null>) || null;
  }

  /**
   * Checks if submit button should be disabled
   * @description Button is disabled when any form is invalid or data loading failed
   * @returns {boolean} True if button should be disabled
   */
  public get isSubmitDisabled(): boolean {
    return this.formsArray.invalid || this._hasLoadingError;
  }

  /**
   * Handles tab click event
   * @description Switches to the clicked tab and validates current form before switching
   * @param {ITabsData} _tab - The clicked tab data
   * @param {number} index - The index of clicked tab
   * @returns {void}
   */
  public onTabClick(_tab: ITabsData, index: number): void {
    // Mark all fields in current form as touched to show validation errors
    this._getCurrentFormGroup()?.markAllAsTouched();

    // Update selected state
    this.tabsData = this.tabsData.map(
      (t: ITabsData, i: number): ITabsData => ({
        ...t,
        isSelected: i === index,
      })
    );

    this.selectedTabIndex = index;

    // Update right source data based on selected tab
    this._updateTransferTableRightSourceData();

    // Setup description change listener for the new selected tab
    this._setupDescriptionChangeListener();

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handles tab close click event
   * @description Opens a confirmation dialog before removing the tab
   * @param {ITabsData} _tab - The tab to close
   * @param {number} index - The index of tab to close
   * @returns {void}
   */
  public onTabCloseClick(_tab: ITabsData, index: number): void {
    const config: IDialogConfirm = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.DELETE_TITLE',
      content: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.DELETE_CONFIRM',
      confirmButtonLabel: 'COMMON.DELETE',
      confirmButtonStyle: this.qimaButton.buttonStyle.PRIMARY_DESTRUCTIVE,
      hasCancel: true,
    };
    const dialogRef: DialogRef<boolean> = this._dialog.open(DialogConfirmComponent, { data: config });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((isConfirmed: QimaOptionalType<boolean>): void => {
        if (isConfirmed) {
          this._removeTab(index);
        }
      });
  }

  /**
   * Handles add tab click event
   * @description Creates a new tab and form group with validation
   * @returns {void}
   */
  public qimaTabAddClick(): void {
    const title = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.FIRST_PAGE');
    const newIndex = this.tabsData.length;

    // Mark all existing tabs as not selected
    this.tabsData = this.tabsData.map((tab: ITabsData): ITabsData => ({ ...tab, isSelected: false }));

    // Create new tab data and set it as selected
    const newTab: ITabsData = {
      extraData: {
        description: null,
        firstPageName: null,
        testList: [],
      } as IBatchGenerateFirstPage,
      isSelected: true,
      key: `tab-${newIndex}`,
      label: `${title} ${newIndex + 1}`,
    };
    // Create new form group
    const newFormGroup = new FormGroup({
      description: new FormControl<string | null>(null, [Validators.required]),
      testList: new FormControl<ITestItem[]>([]),
    });

    // Add to arrays
    this.tabsData.push(newTab);
    this.formsArray.push(newFormGroup);

    // Update selected index to the new tab
    this.selectedTabIndex = newIndex;

    // Update right source data based on new tab
    this._updateTransferTableRightSourceData();

    // Auto-fill empty right data for current tab if empty
    this._autoFillEmptyRightDataForTab(this.selectedTabIndex);

    // Setup description change listener for the new tab
    this._setupDescriptionChangeListener();

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handles cancel button click event
   * @description Navigates back to previous page
   * @returns {void}
   */
  public onCancel(): void {
    void this._router.navigate(['..'], { relativeTo: this._activeRouter }).then((): void => {
      location.reload();
    });
  }

  /**
   * Handles submit button click event
   * @description Validates all forms and submits data
   * @returns {void}
   */
  public onSubmit(): void {
    // Mark all forms as touched to show validation errors
    this.formsArray.controls.forEach((formGroup: FormGroup): void => {
      formGroup.markAllAsTouched();
    });

    // Check if all forms are valid
    if (this.formsArray.invalid) {
      this._changeDetectorRef.markForCheck();

      return;
    }

    this._appOverlayService.updateIsLoading(true);
    this._batchAddFirstPageService
      .saveBatchGenerateFirstPage$(this._orderId, this.formsArray.value as IBatchGenerateFirstPage[])
      .pipe(untilDestroyed(this))
      .subscribe((): void => {
        this._appOverlayService.updateIsLoading(false);
        this.onCancel();
      });
  }

  /**
   * Handles right data change event from transfer table
   * @description Updates current tab's testList with new data and form data
   * @param {ITransferTableItem[]} newData - New right table data
   * @returns {void}
   */
  public onRightDataChange(newData: ITransferTableItem[]): void {
    const currentTab = this.tabsData[this.selectedTabIndex];

    if (!currentTab?.extraData) {
      return;
    }

    const extraData = currentTab.extraData as IBatchGenerateFirstPage;
    // Use original data without conversion
    const testList: ITestItem[] = newData as ITestItem[];

    // Update testList in extraData
    extraData.testList = testList;

    // Update testList in current form
    const currentFormGroup = this._getCurrentFormGroup();

    if (currentFormGroup) {
      currentFormGroup.patchValue({
        testList,
      });
    }

    // Update right source data to match the new data
    this.transferTableRightSourceData = newData;

    // Update left source data to exclude items that are now in the right table
    this._updateTransferTableLeftSourceData();

    this._changeDetectorRef.markForCheck();
  }

  private _init(): void {
    // get url params first to get orderId
    this._getUrlParams();
    this._loadData();
  }

  private _getUrlParams(): void {
    this._activeRouter.parent?.params.pipe(untilDestroyed(this)).subscribe((params): void => {
      this._orderId = params.id;
      this._getOrderInfo();
    });

    this._activeRouter.queryParams.pipe(untilDestroyed(this)).subscribe((params): void => {
      this._manualGenerateSize = params.count;
    });
  }

  /**
   * Gets order information and updates instruction and log services
   * @description Fetches order basic info and updates AIMS order ID in instruction service and log service
   * @returns {void}
   */
  private _getOrderInfo(): void {
    this._orderDetailService
      .getOrderInfoBasicInfo$(this._orderId)
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        const { aimsOrderId } = response;

        this._instructionService.updateAIMSOrderId(aimsOrderId);
        this._logService.labsSourceId = this._orderId;
        this._logService.aimsSourceId = aimsOrderId;
      });
  }

  /**
   * Gets current form group based on selected tab index
   * @description Helper method to access the currently displayed form
   * @returns {FormGroup | null} Current form group or null if none selected
   */
  private _getCurrentFormGroup(): FormGroup | null {
    return this.formsArray.at(this.selectedTabIndex) || null;
  }

  /**
   * Load batch init data and list data using forkJoin
   * @description Fetches both data sources in parallel and initializes the component
   * @returns {void}
   */
  private _loadData(): void {
    const title = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.FIRST_PAGE');

    this._appOverlayService.updateIsLoading(true);
    this._hasLoadingError = false;

    forkJoin({
      batchInitData$: this._batchAddFirstPageService.getBatchInitData$(
        this._orderId,
        this._manualGenerateSize > 0 ? 'MANUAL_GENERATE' : 'AUTO_GENERATE_BY_REGION_COUNTRY',
        this._manualGenerateSize
      ),
      listData$: this._batchAddFirstPageService.getBatchListData$(this._orderId),
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ batchInitData$: batchInitData, listData$: listData }): void => {
          this._appOverlayService.updateIsLoading(false);

          // Initialize tabs data
          this.tabsData = batchInitData.map(
            (item: IBatchGenerateFirstPage, index: number): ITabsData => ({
              extraData: item,
              isSelected: index === 0,
              key: `tab-${index}`,
              label: item.description ? `${title} ${index + 1}__${item.description}` : `${title} ${index + 1}`,
            })
          );

          // Initialize forms array
          const formGroups: FormGroup[] = batchInitData.map(
            (item: IBatchGenerateFirstPage): FormGroup =>
              new FormGroup({
                description: new FormControl<string | null>(item.description || null, [Validators.required]),
                testList: new FormControl<ITestItem[]>(item.testList || []),
              })
          );

          this.formsArray = new FormArray<FormGroup>(formGroups);

          // Initialize left source data from list data
          this._initTransferTableLeftSourceData(listData as ITestItem[]);

          // Initialize right source data from current tab testList
          this._updateTransferTableRightSourceData();

          this.selectedTabIndex = 0;

          // Auto-fill empty right data for all tabs
          this._autoFillEmptyRightDataForAllTabs();

          // Setup description change listener after forms are initialized
          this._setupDescriptionChangeListener();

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
   * Setup listener for description control changes in current form
   * @description Updates tab label when description value changes
   * @returns {void}
   */
  private _setupDescriptionChangeListener(): void {
    // Unsubscribe from previous subscription
    this._descriptionSubscription$.next();

    const { descriptionControl } = this;

    if (!descriptionControl) {
      return;
    }

    // Subscribe to current description control value changes
    descriptionControl.valueChanges.pipe(takeUntil(this._descriptionSubscription$), untilDestroyed(this)).subscribe((): void => {
      this._updateCurrentTabLabel();
    });
  }

  /**
   * Update current tab label based on description value
   * @description Updates the label of the currently selected tab
   * @returns {void}
   */
  private _updateCurrentTabLabel(): void {
    const { descriptionControl } = this;

    if (!descriptionControl) {
      return;
    }

    const description = descriptionControl.value?.trim();
    const title = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.FIRST_PAGE');
    const currentTab = this.tabsData[this.selectedTabIndex];

    if (currentTab) {
      const newLabel = description ? `${title} ${this.selectedTabIndex + 1}__${description}` : `${title} ${this.selectedTabIndex + 1}`;

      // Update tab label if it has changed
      if (currentTab.label !== newLabel) {
        this.tabsData[this.selectedTabIndex] = {
          ...currentTab,
          label: newLabel,
        };

        // Update extraData description as well
        if (currentTab.extraData) {
          (currentTab.extraData as IBatchGenerateFirstPage).description = description || null;
        }

        this._changeDetectorRef.markForCheck();
      }
    }
  }

  /**
   * Initialize all available tests from list data
   * @param {ITestItem[]} listData List data from service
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

  /**
   * Update right source data based on current tab testList
   * @returns {void}
   */
  private _updateTransferTableRightSourceData(): void {
    const currentTab = this.tabsData[this.selectedTabIndex];

    if (!currentTab?.extraData) {
      this.transferTableRightSourceData = [];
      this._updateTransferTableLeftSourceData();

      return;
    }

    const extraData = currentTab.extraData as IBatchGenerateFirstPage;

    // Use original data without conversion
    this.transferTableRightSourceData = (extraData.testList || []) as ITransferTableItem[];

    // Update left source data to exclude items that are already in the right table
    this._updateTransferTableLeftSourceData();
  }

  /**
   * Auto-fill empty right data for a specific tab
   * @description If the tab's right data is empty, automatically select all available tests
   * @param {number} tabIndex - The index of tab to auto-fill
   * @returns {void}
   */
  private _autoFillEmptyRightDataForTab(tabIndex: number): void {
    const tab = this.tabsData[tabIndex];

    if (!tab?.extraData) {
      return;
    }

    const extraData = tab.extraData as IBatchGenerateFirstPage;

    // Check if right data is empty
    if (!extraData.testList || extraData.testList.length === 0) {
      // Fill with all available tests
      const allTests = [...this._allAvailableTests] as ITestItem[];

      // Update extraData
      extraData.testList = allTests;

      // Update form
      const formGroup = this.formsArray.at(tabIndex);

      if (formGroup) {
        formGroup.patchValue({
          testList: allTests,
        });
      }

      // If this is the currently selected tab, update the right source data and left source data
      if (tabIndex === this.selectedTabIndex) {
        this.transferTableRightSourceData = allTests as ITransferTableItem[];
        this._updateTransferTableLeftSourceData();
      }
    }
  }

  /**
   * Auto-fill empty right data for all tabs
   * @description Automatically select all available tests for tabs with empty right data
   * @returns {void}
   */
  private _autoFillEmptyRightDataForAllTabs(): void {
    // Store the original selected tab index
    const originalSelectedIndex = this.selectedTabIndex;

    // Process all tabs
    this.tabsData.forEach((_tab: ITabsData, index: number): void => {
      this._autoFillEmptyRightDataForTab(index);
    });

    // Restore the original selected tab and update transfer table data
    this.selectedTabIndex = originalSelectedIndex;
    this._updateTransferTableRightSourceData();
  }

  /**
   * Removes the tab and its corresponding form from arrays
   * @description Private method that performs the actual tab removal
   * @param {number} index - The index of tab to remove
   * @returns {void}
   * @private
   */
  private _removeTab(index: number): void {
    // Remove from tabs array
    this.tabsData.splice(index, 1);

    // Remove from forms array
    this.formsArray.removeAt(index);

    // Adjust selected index if necessary
    if (this.selectedTabIndex >= this.tabsData.length && this.tabsData.length > 0) {
      this.selectedTabIndex = this.tabsData.length - 1;
    }

    // Update tab labels and selected state
    if (this.tabsData.length > 0) {
      const title = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.FIRST_PAGE');

      this.tabsData = this.tabsData.map((t: ITabsData, i: number): ITabsData => {
        const extraData = t.extraData as IBatchGenerateFirstPage;
        const description = extraData?.description;

        return {
          ...t,
          isSelected: i === this.selectedTabIndex,
          key: `tab-${i}`,
          label: description ? `${title} ${i + 1}__${description}` : `${title} ${i + 1}`,
        };
      });
    }

    // Update right source data based on current tab
    this._updateTransferTableRightSourceData();

    this._changeDetectorRef.markForCheck();
  }
}
