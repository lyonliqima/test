import { IDataCell, IMultilingualContent, IResultField, IResultTable } from '../../../shared/models/result-table-response.interface';
import { TableCellMergeDirective } from '../../directives/table-cell-merge.directive';
import { SimpleSelectComponent } from '../simple-select/simple-select.component';
import { EFactorFieldStatus } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/enums/factor-field-status.enums';
import { EFieldType } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/enums/field-type.enums';
import { IParameterSelectInfo } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/interfaces/parameter-select-info.interface';
import { TableDataManagerService } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/services/table-data-manager/table-data-manager.service';
import { LongTextEditDirective } from '@qima-labs/app/shared/directives/long-text-edit.directive';
import { CellSelectionManagerService } from '@qima-labs/app/shared/services/cell-selection-manager/cell-selection-manager.service';
import { CellsClipboardOperationService } from '@qima-labs/app/shared/services/cells-clipboard-operation/cells-clipboard-operation.service';
import { ExcelClipboardService } from '@qima-labs/app/shared/services/excel-clipboard-services/excel-clipboard.service';
import { VirtualScrollManagerService } from '@qima-labs/app/shared/services/virtual-scroll-manager/virtual-scroll-manager.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { Clipboard } from '@angular/cdk/clipboard';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  ElementRef,
  EventEmitter,
  Host,
  HostListener,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  signal,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  EQimaCheckboxState,
  EQimaSnackbarType,
  QimaButtonModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputSearchSelectModule,
  QimaInputSelectModule,
  QimaKeyboardService,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaTooltipDirectiveModule,
} from '@qima/ngx-qima';
import { timer } from 'rxjs';
import { tap } from 'rxjs/operators';

@UntilDestroy()
@Component({
  selector: 'app-result-table',
  templateUrl: './result-table.component.html',
  styleUrls: ['./result-table.component.scss'],
  standalone: true,
  providers: [ExcelClipboardService, CellSelectionManagerService, CellsClipboardOperationService, VirtualScrollManagerService, TableDataManagerService],
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    QimaIconModule,
    QimaButtonModule,
    TranslateModule,
    QimaInputSelectModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    QimaTooltipDirectiveModule,
    QimaInputSearchSelectModule,
    QimaInputCheckboxModule,
    LoadingDirective,
    SimpleSelectComponent,
    LongTextEditDirective,
    TableCellMergeDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ResultTableComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  /**
   * @description
   * Single result table data
   * @type { IResultTable }
   */
  @Input('resultTableTableData')
  public resultTable: IResultTable = {} as IResultTable;

  /**
   * @description
   * Whether the table is in edit mode
   * @type { boolean }
   * @default true
   */
  @Input('resultTableIsEditMode')
  public isEditMode: boolean = true;

  /**
   * @description
   * Index of the table in the tables array
   * @type { number }
   * @default 0
   */
  @Input('resultTableTableIndex')
  public tableIndex: number = 0;

  /**
   * @description
   * Dynamic max height for the table container (optional)
   * @type { string | null }
   * @default null
   */
  @Input('resultTableMaxHeight')
  public maxHeight: string | null = null;

  /**
   * @description
   * Event emitted when parameter selection changes
   */
  @Output()
  public readonly parameterSelectionChange = new EventEmitter<IParameterSelectInfo[]>();

  /**
   * @description
   * Event emitted when remove parameters is requested
   */
  @Output()
  public readonly removeParametersRequest = new EventEmitter<string[]>();

  /**
   * @description
   * Event emitted when table is ready
   */
  @Output()
  public readonly readyChange = new EventEmitter<boolean>();

  @ViewChild('tableContainer')
  public readonly tableContainer!: ElementRef<HTMLElement>;

  @ViewChild(TableCellMergeDirective)
  public readonly tableCellMergeDirective?: TableCellMergeDirective;

  public currentLanguageMap: Record<string, keyof IMultilingualContent> = { en: 'english', zh: 'chinese' };
  public eFieldType = EFieldType;
  public visibleData = signal<IDataCell[][]>([]);
  public visibleColumns = signal<number[]>([]);
  public factorFieldStatus = EFactorFieldStatus;
  public hoveredRow: number | null = null;
  public instanceUUID = ''; // TODO:remove after system is stable
  public parameterSelectInfo: Map<string, EQimaCheckboxState> = new Map();
  public startColumnIndex = computed((): number => this._virtualScrollManager.calculateStartColumnIndex());

  public isDragging: boolean = false;
  public isVirtualColumnEnabled = signal<boolean>(false);
  public isVirtualRowEnabled = signal<boolean>(false);
  public isDragTable: boolean = false;
  public readonly rowHeight = 68; /* this value need bigger than the td/td content fact height,else have bug */
  public isLoading = false;

  public readonly allData = signal<IDataCell[][]>([]);
  public totalRows = computed((): number => this.allData().length);
  public editRowStartIndex = 0;

  // Cached computed properties for template optimization
  // Directly compute translateY based on component signals to ensure proper change detection
  public readonly tableTranslateY = computed((): string => {
    if (this.isVirtualRowEnabled()) {
      const startRowIndex = this._virtualScrollManager.calculateStartRowIndex();

      return `translateY(${startRowIndex * this.rowHeight}px)`;
    }

    return '';
  });

  public readonly tableWidth = computed((): string => this._virtualScrollManager.calculateTableWidth());

  public readonly tableRowHeight = computed((): string => {
    return `${this.isEditMode ? `${this.rowHeight}px` : 'auto'}`;
  });

  public readonly totalTableHeightWithHeader = computed((): number => {
    // the 20 is spacer height  , bottom of table
    return this.getTotalTableHeight() + 20;
  });

  public allColumns = signal<number[]>([]);
  public dynamicViewportWidth = computed((): number => this._virtualScrollManager.calculateDynamicViewportWidth());

  public columnWidthMap = new Map<number, number>();
  public readonly columnDefaultWidths = this._tableDataManager.columnDefaultWidths;

  public fixedColumnsWidth = computed((): number => {
    return this._tableDataManager.calculateFixedColumnsWidth(this.columnWidthMap, this.isDragTable);
  });

  public readonly visibleRowsCount = computed((): number => this._virtualScrollManager.calculateVisibleRowsCount());

  public startRowIndex = computed((): number => this._virtualScrollManager.calculateStartRowIndex());

  public endRowIndex = computed((): number => this._virtualScrollManager.calculateEndRowIndex());

  public visibleDynamicCount = computed((): number => this._virtualScrollManager.calculateVisibleDynamicCount());

  public endColumnIndex = computed((): number => this._virtualScrollManager.calculateEndColumnIndex());

  public leftSpacerWidth = computed((): number => this._virtualScrollManager.calculateLeftSpacerWidth());

  public rightSpacerWidth = computed((): number => this._virtualScrollManager.calculateRightSpacerWidth());

  public totalWidth = computed((): number => this._virtualScrollManager.calculateTotalWidth());

  public draggingItem: IDataCell[] | null = null;

  public cellClassesArray: { [key: string]: boolean }[] = [];

  // Context menu properties
  public isContextMenuOpen = false;
  public contextMenuRowIndex: number | null = null;
  public contextMenuColIndex: number | null = null;
  public contextMenuElement: HTMLElement | null = null;

  public readonly contextMenuPositions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 40,
    },
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'bottom',
      offsetY: -40,
    },
    {
      originX: 'end',
      originY: 'center',
      overlayX: 'start',
      overlayY: 'center',
      offsetX: 40,
    },
  ];

  private readonly _dynamicColumns = computed((): number[] => {
    const cols = this.allColumns();

    return cols.filter((_c, index): boolean => index !== 0);
  });

  private readonly _maxColumnsThreshold: number = 18;
  private readonly _maxRowsThreshold: number = 15;
  // Properties related to debounce and throttle
  private readonly _throttleInterval = 16; // ms (60fps)
  private _isDraggingInitiated = false;
  private _lastScrollTime = 0;
  private _resizeObserver?: ResizeObserver;
  private _scrollCleanup?: () => void;
  private _isTriggerEffect = false;

  public constructor(
    @Inject(WINDOW) private readonly _window: Window,
    public readonly translate: TranslateService,
    public readonly elementRef: ElementRef,
    public readonly changeDetectorRef: ChangeDetectorRef,
    public readonly clipboard: Clipboard,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    private readonly _translateService: TranslateService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _qimaKeyboardService: QimaKeyboardService,
    private readonly _renderer: Renderer2,
    private readonly _cellsClipboardOperation: CellsClipboardOperationService,
    @Host() private readonly _cellSelectionManager: CellSelectionManagerService,
    @Host() private readonly _virtualScrollManager: VirtualScrollManagerService,
    @Host() private readonly _tableDataManager: TableDataManagerService
  ) {
    this.instanceUUID = crypto.randomUUID();

    // Initialize virtual scroll manager config
    this._virtualScrollManager.config = {
      rowHeight: this.rowHeight,
      columnDefaultWidths: this.columnDefaultWidths,
      rowBufferSize: 5,
      columnBufferSize: 3,
      maxColumnsThreshold: this._maxColumnsThreshold,
      maxRowsThreshold: this._maxRowsThreshold,
      defaultVisibleRowsCount: 15,
      throttleInterval: this._throttleInterval,
    };

    effect((): void => {
      const s = this.startRowIndex();
      const e = this.endRowIndex();
      const allData = this.allData();

      if (this.isVirtualRowEnabled() && this.isEditMode && allData.length > 0) {
        const startIndex = Math.max(0, Math.min(s, allData.length - 1));
        const endIndex = Math.min(e, allData.length);

        if (startIndex < endIndex) {
          const newVisibleData = allData.slice(startIndex, endIndex);
          const currentData = this.visibleData();

          if (this._isTriggerEffect || currentData.length !== newVisibleData.length || currentData.some((row, i): boolean => row !== newVisibleData[i])) {
            this.visibleData.set(newVisibleData);
            this._isTriggerEffect = false;
          }
        } else {
          this.visibleData.set([]);
        }
      } else {
        this.visibleData.set(this.allData());
      }
    });

    // Optimize column visibility effect
    effect((): void => {
      if (!this.isVirtualColumnEnabled()) {
        const allCols = this.allColumns();
        const currentCols = this.visibleColumns();

        // Only update if columns actually changed
        if (currentCols.length !== allCols.length || currentCols.some((col, i): boolean => col !== allCols[i])) {
          this.visibleColumns.set(allCols);
        }

        return;
      }

      const startColIndex = this.startColumnIndex();
      const endColIndex = this.endColumnIndex();
      const dyn = this._dynamicColumns();
      const startArrayIndex = startColIndex === 0 ? 0 : dyn.findIndex((col): boolean => col === startColIndex);
      const endArrayIndex = endColIndex === 0 ? 0 : dyn.findIndex((col): boolean => col >= endColIndex);

      if (startArrayIndex >= 0 && (endArrayIndex > startArrayIndex || endArrayIndex === -1)) {
        const actualEndIndex = endArrayIndex === -1 ? dyn.length : endArrayIndex;
        const newColumns = [0, ...dyn.slice(startArrayIndex, actualEndIndex)];
        const currentColumns = this.visibleColumns();

        // Only update if columns actually changed
        if (currentColumns.length !== newColumns.length || currentColumns.some((col, i): boolean => col !== newColumns[i])) {
          this.visibleColumns.set(newColumns);
        }
      }
    });
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['resultTable']) {
      this.allData.set([...this.resultTable.dataCellMatrix]);
      this._processData();
      this._updateVirtualScrollState();
    }

    if (changes['maxHeight']) {
      this._applyDynamicHeight();
    }
  }

  public ngOnInit(): void {
    this._initData();
  }

  public ngAfterViewInit(): void {
    const el = this.tableContainer?.nativeElement;

    if (el) {
      this._virtualScrollManager.setContainerWidth(el.clientWidth);
      this._virtualScrollManager.cachedContainerHeight = el.clientHeight;

      // Update virtual scroll state
      this._updateVirtualScrollState();

      this._resizeObserver = new ResizeObserver((entries): void => {
        for (const entry of entries) {
          const cr = entry.contentRect;

          this._virtualScrollManager.setContainerWidth(cr.width);
          this._virtualScrollManager.cachedContainerHeight = cr.height;
        }
      });
      this._resizeObserver.observe(el);

      // Setup scroll listener using service
      this._scrollCleanup = this._virtualScrollManager.setupScrollListener(el, (): void => {
        this._lastScrollTime = performance.now();

        // Mark for check to ensure computed signals (tableTranslateY, etc.) trigger view updates
        // This is necessary because the component uses OnPush change detection strategy
        this.changeDetectorRef.markForCheck();

        // Trigger cell merge on scroll end (handled by directive)
        this.tableCellMergeDirective?.requestMerge();
      });
    }

    // Apply dynamic height after view initialization
    this._applyDynamicHeight();
  }

  public ngOnDestroy(): void {
    this._resizeObserver?.disconnect();
    this._scrollCleanup?.();
    this._virtualScrollManager.cleanup();
  }

  // TODO:after API change ,the currentLanguageMap will be removed
  public get currentlanguage(): keyof IMultilingualContent {
    return this.currentLanguageMap[this.translate.currentLang || 'en'] || 'english';
  }

  public get selectedCells(): Set<string> {
    return this._cellSelectionManager.selectedCells;
  }

  public get selectedCellsMap(): Map<string, boolean> {
    return this._cellSelectionManager.selectedCellsMap;
  }

  public get copiedData(): string[][] {
    return this._cellsClipboardOperation.copiedData;
  }

  public get scrollTop(): number {
    return this._virtualScrollManager.scrollTop;
  }

  public copyToClipboard(): void {
    this._cellsClipboardOperation.copyToClipboard(this.elementRef);
  }

  public getColumnWidth(columnIdx: number): number {
    return this._tableDataManager.getColumnWidth(columnIdx, this.columnWidthMap);
  }

  public getTotalTableHeight(): number {
    return this._virtualScrollManager.calculateTotalTableHeight();
  }

  public onMouseMove(event: MouseEvent): void {
    if (!this._cellSelectionManager.selectionStart) {
      return;
    }

    // Use throttling to reduce frequency of mouse move processing
    const now = performance.now();

    if (now - this._lastScrollTime < this._throttleInterval) {
      return;
    }

    const target = event.target as HTMLElement;
    const cell = target.closest('td');

    if (this._isFormElement(target)) {
      return;
    }

    if (cell?.classList.contains('selectable') && this.isEditMode) {
      const rowIndex = parseInt(cell.parentElement?.getAttribute('data-row-index') ?? '0', 10);
      const colIndex = parseInt(cell?.getAttribute('data-col-index') ?? '0', 10);

      this._cellSelectionManager.updateSelection(this._cellSelectionManager.selectionStart, {
        col: colIndex,
        row: rowIndex,
      });
      event.preventDefault();

      // Use requestAnimationFrame for change detection to avoid blocking
      requestAnimationFrame((): void => {
        this.changeDetectorRef.markForCheck();
      });
    }
  }

  public getColgroupColumns(): Array<{ columnName?: number; width: number | '' }> {
    return this._tableDataManager.getColgroupColumns(
      this.visibleColumns(),
      this.isVirtualColumnEnabled(),
      this.isDragTable,
      this.isEditMode,
      this.columnWidthMap,
      this.leftSpacerWidth(),
      this.rightSpacerWidth()
    );
  }

  public getRowClasses(row: IDataCell[], isCell: boolean = false): { [key: string]: boolean } {
    return this._tableDataManager.getRowClasses(row, isCell, this.isEditMode);
  }

  public onDragStarted(item: IDataCell[]): void {
    // Prevent duplicate drag initialization
    if (this._isDraggingInitiated) {
      return;
    }

    this._isDraggingInitiated = true;
    this.draggingItem = item;

    // Use requestAnimationFrame to optimize visual updates
    requestAnimationFrame((): void => {
      this.changeDetectorRef.markForCheck();
    });
  }

  public onDragEnded(): void {
    this.isDragging = false;
    this._isDraggingInitiated = false;
  }

  public onMouseDown(event: MouseEvent): void {
    if (this.isEditMode) {
      const target = event.target as HTMLElement;
      let cell: HTMLElement | null = null;
      const isFormElement = this._isFormElement(target);

      cell = target.closest('td');

      if (cell?.classList.contains('selectable')) {
        const rowIndex = parseInt(cell?.getAttribute('data-row-index') ?? '0', 10);
        const colIndex = parseInt(cell?.getAttribute('data-col-index') ?? '0', 10);

        this._cellSelectionManager.initializeSelection(rowIndex, colIndex);

        this._focusOnFormElement(cell);

        if (!isFormElement) {
          event.preventDefault();
        }

        this.changeDetectorRef.markForCheck();
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public onRowDrop(event: CdkDragDrop<any, any>): void {
    if (event.previousIndex === event.currentIndex) {
      return;
    }

    const table = this.resultTable;

    if (!table?.dataCellMatrix) {
      return;
    }

    // Convert visible indices to actual data indices
    const actualPreviousIndex = this.isVirtualRowEnabled() ? this.startRowIndex() + event.previousIndex : event.previousIndex;
    const actualCurrentIndex = this.isVirtualRowEnabled() ? this.startRowIndex() + event.currentIndex : event.currentIndex;
    const targetRow = table.dataCellMatrix[actualCurrentIndex];

    if (!this.isDragEnabled(targetRow)) {
      // If the target position is not draggable, disable drop
      return;
    }

    // Create a copy of the array to ensure change detection works
    const newDataCellMatrix = [...table.dataCellMatrix];

    moveItemInArray(newDataCellMatrix, actualPreviousIndex, actualCurrentIndex);

    // Reset selection after drag and drop
    this._cellSelectionManager.clearAll();

    table.dataCellMatrix = newDataCellMatrix;
    this._dataTableCalculate();
    this.allData.set(newDataCellMatrix);

    // Use requestAnimationFrame to optimize visual updates
    requestAnimationFrame((): void => {
      this.changeDetectorRef.markForCheck();
    });
  }

  public onMouseUp(event: MouseEvent): void {
    if (!this._cellSelectionManager.selectionStart) {
      return;
    }

    const target = event.target as HTMLElement;
    let endCell: HTMLElement | null = null;

    endCell = target.closest('td');

    if (endCell?.classList.contains('selectable')) {
      const rowIndex = parseInt(endCell.getAttribute('data-row-index') ?? '0', 10);
      const colIndex = parseInt(endCell.getAttribute('data-col-index') ?? '0', 10);

      this._cellSelectionManager.updateSelection(this._cellSelectionManager.selectionStart, {
        col: colIndex,
        row: rowIndex,
      });
      this.changeDetectorRef.markForCheck();
    }

    if (this._cellSelectionManager.startCell) {
      this._focusOnTargetCell(this._cellSelectionManager.startCell.row, this._cellSelectionManager.startCell.col);
    }

    this._cellSelectionManager.clearSelectionStart();
  }

  @HostListener('document:keydown', ['$event'])
  public async onKeyDown(event: KeyboardEvent): Promise<void> {
    if (!this._isActiveElementInComponent()) {
      return;
    }

    const isCtrlOrCmd = event.ctrlKey || event.metaKey;

    if (this._qimaKeyboardService.isC(event) && isCtrlOrCmd) {
      // selection not empty or selectedCells size > 1 => user select range operation，else,user partial select operation ==> default copy
      if ((this._window.getSelection()?.toString() || '') === '' || this.selectedCells.size > 1) {
        event.preventDefault();
        this.copyToClipboard();
      } else {
        this._cellsClipboardOperation.clearCopiedData();
      }
    } else if (isCtrlOrCmd && this._qimaKeyboardService.isV(event) && this.isEditMode) {
      /* this.selectedCells.size > 1 ：select some cells and getSection()!='' =>        */
      if (!this._isInputMode() || this.selectedCells.size > 1 || this.copiedData.length === 1) {
        event.preventDefault(); // ban the default paste action

        try {
          const text = await navigator.clipboard.readText();

          /* press arrow key -> copy paste */
          this._cellsClipboardOperation.copiedData = this._cellsClipboardOperation.parseClipboardData(text);
        } catch (_err) {
          this._appSnackbarService.showSnackbar(this._translateService.instant('EDIT_SPECIMEN.COPY_DATA_FAILED') as string, EQimaSnackbarType.ERROR);
        }

        this.pasteOrDelete('paste');
      }
    } else if (this.isEditMode && (this._qimaKeyboardService.isDelete(event) || (this._qimaKeyboardService.isBackspace(event) && this.selectedCells.size > 1))) {
      this.pasteOrDelete('delete');
    }

    if (
      this._qimaKeyboardService.isLeftArrow(event) ||
      this._qimaKeyboardService.isUpArrow(event) ||
      this._qimaKeyboardService.isRightArrow(event) ||
      this._qimaKeyboardService.isDownArrow(event)
    ) {
      this._updateSelectedPosition(event);
    }
  }

  public onHandleMouseDown(): void {
    this.isDragging = true;
  }

  public pasteOrDelete(action: 'paste' | 'delete'): void {
    const result = this._cellsClipboardOperation.pasteOrDelete({
      action,
      allData: this.allData(),
      visibleColumns: this.visibleColumns(),
      copiedData: this.copiedData,
    });

    if (!result.success) {
      console.error(result.error);

      return;
    }

    if (result.updatedData) {
      this.allData.set(result.updatedData);
      this.resultTable.dataCellMatrix = result.updatedData;
      this._isTriggerEffect = true;
      this._updateVirtualScrollState();

      this.changeDetectorRef.detectChanges();

      requestAnimationFrame((): void => {
        this.changeDetectorRef.markForCheck();
      });
    }
  }

  public isDragEnabled(row: IDataCell[]): boolean {
    return this._tableDataManager.isDragEnabled(row, this.isEditMode);
  }

  // requirement : user's input( select search value) as the dropdown selected value
  public selectChange($event: string, field: IResultField): void {
    field.fieldValue = $event; // input text as field value
  }

  public onParameterCheckboxClick(parameterId?: string): void {
    if (!this.isDragTable) {
      return;
    }

    // If no parameterId is provided, toggle all parameters
    if (!parameterId) {
      const isAllChecked = this._isAllParametersChecked();
      const newState = isAllChecked ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED;

      // Set all parameters to the new state
      this.parameterSelectInfo.forEach((_, key): void => {
        this.parameterSelectInfo.set(key, newState);
      });
    } else {
      // Toggle individual parameter state
      const currentState = this.parameterSelectInfo.get(parameterId) || EQimaCheckboxState.UNCHECKED;
      const newState = currentState === EQimaCheckboxState.CHECKED ? EQimaCheckboxState.UNCHECKED : EQimaCheckboxState.CHECKED;

      this.parameterSelectInfo.set(parameterId, newState);
    }

    this.changeDetectorRef.markForCheck();
    this._emitParameterSelectionChange();
  }

  public getParameterCheckboxState(parameterId: string): EQimaCheckboxState {
    return this.parameterSelectInfo.get(parameterId) || EQimaCheckboxState.UNCHECKED;
  }

  public getSelectAllState(): EQimaCheckboxState {
    if (!this.isDragTable || this.parameterSelectInfo.size === 0) {
      return EQimaCheckboxState.UNCHECKED;
    }

    const checkedCount = Array.from(this.parameterSelectInfo.values()).filter((state): boolean => state === EQimaCheckboxState.CHECKED).length;

    if (checkedCount === 0) {
      return EQimaCheckboxState.UNCHECKED;
    }

    if (checkedCount === this.parameterSelectInfo.size) {
      return EQimaCheckboxState.CHECKED;
    }

    return EQimaCheckboxState.PARTIALLY_CHECKED;
  }

  /**
   * Handle right-click context menu on table cells
   * @param {MouseEvent} event - Mouse event
   */
  public onCellContextMenu(event: MouseEvent): void {
    if (!this.isEditMode) {
      return;
    }

    const cell = (event.srcElement as HTMLTableCellElement).closest('td') as HTMLElement;

    if (!cell?.classList.contains('selectable')) {
      return;
    }

    const rowIndex = parseInt(cell.getAttribute('data-row-index') ?? '0', 10);
    const colIndex = parseInt(cell.getAttribute('data-col-index') ?? '0', 10);
    // Check if the cell has a resultField (editable cell)
    const allData = this.allData();
    const cellData = allData[rowIndex]?.[colIndex];

    if (!cellData?.resultField || cellData.resultField.readonly) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    this.contextMenuRowIndex = rowIndex;
    this.contextMenuColIndex = colIndex;
    this.contextMenuElement = cell;
    this.isContextMenuOpen = true;
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Close the context menu
   */
  public closeContextMenu(): void {
    this.isContextMenuOpen = false;
    this.contextMenuRowIndex = null;
    this.contextMenuColIndex = null;
    this.contextMenuElement = null;
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Fill down: Copy current cell value to all cells below in the same column
   */
  public fillDown(): void {
    if (this.contextMenuRowIndex === null || this.contextMenuColIndex === null) {
      return;
    }

    const allData = this.allData();
    const sourceRow = allData[this.contextMenuRowIndex];
    const sourceCell = sourceRow?.[this.contextMenuColIndex];

    if (!sourceCell?.resultField) {
      this.closeContextMenu();

      return;
    }

    const sourceValue = sourceCell.resultField.fieldValue || '';
    const newData = allData.map((row): IDataCell[] => [...row]);

    for (let rowIdx = this.contextMenuRowIndex + 1; rowIdx < newData.length; rowIdx++) {
      const targetRow = newData[rowIdx];
      const targetCell = targetRow[this.contextMenuColIndex];

      if (targetCell?.resultField && !targetCell.resultField.readonly && sourceCell?.resultField.fieldName === targetCell?.resultField.fieldName) {
        newData[rowIdx][this.contextMenuColIndex] = {
          ...targetCell,
          resultField: {
            ...targetCell.resultField,
            fieldValue: sourceValue,
          },
        };
      }
    }

    this.allData.set(newData);
    this.resultTable.dataCellMatrix = newData;
    this._isTriggerEffect = true;
    this._updateVirtualScrollState();
    this.closeContextMenu();
    this.changeDetectorRef.detectChanges();

    requestAnimationFrame((): void => {
      this.changeDetectorRef.markForCheck();
    });
  }

  /**
   * Fill across: Copy current cell value to all cells to the right in the same row
   */
  public fillAcross(): void {
    if (this.contextMenuRowIndex === null || this.contextMenuColIndex === null) {
      return;
    }

    const allData = this.allData();
    const sourceRow = allData[this.contextMenuRowIndex];
    const sourceCell = sourceRow?.[this.contextMenuColIndex];

    if (!sourceCell?.resultField) {
      this.closeContextMenu();

      return;
    }

    const sourceValue = sourceCell.resultField.fieldValue || '';
    const newData = allData.map((row): IDataCell[] => [...row]);
    const targetRow = newData[this.contextMenuRowIndex];

    for (let colIdx = this.contextMenuColIndex + 1; colIdx < targetRow.length; colIdx++) {
      const targetCell = targetRow[colIdx];

      if (targetCell?.resultField && !targetCell.resultField.readonly && sourceCell?.resultField.fieldName === targetCell?.resultField.fieldName) {
        newData[this.contextMenuRowIndex][colIdx] = {
          ...targetCell,
          resultField: {
            ...targetCell.resultField,
            fieldValue: sourceValue,
          },
        };
      }
    }

    this.allData.set(newData);
    this.resultTable.dataCellMatrix = newData;
    this._isTriggerEffect = true;
    this._updateVirtualScrollState();
    this.closeContextMenu();
    this.changeDetectorRef.detectChanges();

    requestAnimationFrame((): void => {
      this.changeDetectorRef.markForCheck();
    });
  }

  private _isAllParametersChecked(): boolean {
    for (const state of this.parameterSelectInfo.values()) {
      if (state !== EQimaCheckboxState.CHECKED) {
        return false;
      }
    }

    return this.parameterSelectInfo.size > 0;
  }

  /* judge active Element is in current Component*/
  private _isActiveElementInComponent(): boolean {
    const { activeElement } = document;
    const componentElement = this.elementRef.nativeElement;

    return componentElement.contains(activeElement);
  }

  private _updateSelectedPosition(event: KeyboardEvent): void {
    if (!this._isActiveElementInComponent()) {
      return;
    }

    // Determine direction
    let direction: 'up' | 'down' | 'left' | 'right' | null = null;

    switch (event.key) {
      case 'ArrowUp':
        direction = 'up';
        break;
      case 'ArrowDown':
        direction = 'down';
        break;
      case 'ArrowLeft':
        direction = 'left';
        break;
      case 'ArrowRight':
        direction = 'right';
        break;
    }

    if (!direction) {
      return;
    }

    const result = this._cellSelectionManager.updateSelectedPosition(direction, this.allData(), this.allColumns());

    if (result?.changed) {
      // Handle scrolling to ensure the selected cell is visible
      this._ensureCellVisible(result.newRow, result.newCol);

      // Focus on the target cell in the DOM
      this._focusOnTargetCell(result.newRow, result.newCol);

      this.changeDetectorRef.markForCheck();
    }
  }

  /**
   * Ensure the specified cell is visible by adjusting scroll position if necessary
   * @param {number} actualRowIndex - The actual row index in the data
   * @param {number} actualColIndex - The actual column index in the data
   */
  private _ensureCellVisible(actualRowIndex: number, actualColIndex: number): void {
    const container = this.tableContainer?.nativeElement;

    if (!container) {
      return;
    }

    this._virtualScrollManager.ensureCellVisible(container, actualRowIndex, actualColIndex, this.columnWidthMap, this.fixedColumnsWidth());
  }

  /**
   * Focus on the target cell in the DOM
   * @param {number} actualRowIndex - The actual row index in the data
   * @param {number} actualColIndex - The actual column index in the data
   */
  private _focusOnTargetCell(actualRowIndex: number, actualColIndex: number): void {
    // Wait for potential scroll and DOM updates
    requestAnimationFrame((): void => {
      const table = this.elementRef.nativeElement.querySelector('.main-table') as HTMLTableElement;

      if (!table) {
        return;
      }

      // Find the target cell in the visible DOM
      const targetRowElement = table.querySelector(`tr[data-row-index="${actualRowIndex}"]`) as HTMLTableRowElement;

      if (!targetRowElement) {
        return;
      }

      const targetCellElement = targetRowElement.querySelector(`td[data-col-index="${actualColIndex}"]`) as HTMLTableCellElement;

      if (!targetCellElement) {
        return;
      }

      // Focus on form elements within the cell
      this._focusOnFormElement(targetCellElement);
    });
  }

  private _isInputMode(): boolean {
    const { activeElement } = document;

    if (!activeElement) {
      return false;
    }

    const { tagName } = activeElement;

    return tagName === 'INPUT' || tagName === 'TEXTAREA';
  }

  private _focusOnFormElement(cell: HTMLElement): void {
    if (!cell) {
      return;
    }

    // Query form elements in priority order: input > select > textarea
    const formElement =
      (cell.querySelector('input') as HTMLInputElement) || (cell.querySelector('select') as HTMLSelectElement) || (cell.querySelector('textarea') as HTMLTextAreaElement);

    if (formElement) {
      try {
        formElement.focus();
      } catch (error) {
        // Silently handle focus errors (e.g., element not focusable)
        console.debug('Failed to focus form element:', error);
      }
    }
  }

  private _isFormElement(target: HTMLElement): boolean {
    return (
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'TEXTAREA' ||
      !!target.closest('input') ||
      !!target.closest('select') ||
      !!target.closest('textarea')
    );
  }

  private _initData(): void {
    this.allData.set([...this.resultTable.dataCellMatrix]);

    this._processData();
  }

  private _processData(): void {
    this.isLoading = true;
    this.changeDetectorRef.markForCheck();
    timer(0)
      .pipe(
        tap((): void => {
          this._dataTableCalculate();
          this._initParameterSelectInfo();
          this.isLoading = false;
          // Force change detection to ensure UI updates
          this.changeDetectorRef.markForCheck();
          this.readyChange.emit(true);
        }),
        untilDestroyed(this)
      )
      .subscribe();
  }

  private _dataTableCalculate(): void {
    const processedData = this._tableDataManager.processData(this.resultTable, this.isEditMode, this._maxColumnsThreshold, this._maxRowsThreshold);

    // Update component state from processed data
    this.isDragTable = processedData.isDragTable;
    this.allColumns.set(processedData.allColumns);
    this.columnWidthMap = processedData.columnWidthMap;
    this.cellClassesArray = processedData.cellClassesArray;
    this.editRowStartIndex = processedData.editRowStartIndex;
    this.allData.set(processedData.allData as IDataCell[][]);

    // Update virtual scroll state
    this.isVirtualColumnEnabled.set(processedData.allColumns.length > this._maxColumnsThreshold);
    this.isVirtualRowEnabled.set(processedData.allData.length > this._maxRowsThreshold && this.isEditMode);

    // Update virtual scroll state
    this._updateVirtualScrollState();
  }

  private _updateVirtualScrollState(): void {
    this._virtualScrollManager.updateState({
      isVirtualColumnEnabled: this.isVirtualColumnEnabled(),
      isVirtualRowEnabled: this.isVirtualRowEnabled(),
      allColumns: this.allColumns(),
      allDataLength: this.allData().length,
      columnWidthMap: this.columnWidthMap,
      fixedColumnsWidth: this.fixedColumnsWidth(),
      isDragTable: this.isDragTable,
    });
  }

  private _initParameterSelectInfo(): void {
    this.parameterSelectInfo.clear();

    if (this.isDragTable) {
      this.allData().forEach((row): void => {
        const [firstCell] = row;
        const parameterId = firstCell?.factorField?.factorValueId || '';

        if (parameterId) {
          this.parameterSelectInfo.set(parameterId, EQimaCheckboxState.UNCHECKED);
        }
      });
      this._emitParameterSelectionChange();
    }
  }

  /**
   * Emit parameter selection change event to parent component
   */
  private _emitParameterSelectionChange(): void {
    const selectionInfo: IParameterSelectInfo[] = Array.from(this.parameterSelectInfo.entries()).map(
      ([parameterId, checkbox]): IParameterSelectInfo => ({
        parameterId,
        checkbox,
      })
    );

    this.parameterSelectionChange.emit(selectionInfo);
  }

  private _applyDynamicHeight(): void {
    if (this.maxHeight && this.tableContainer?.nativeElement) {
      // Apply the dynamic max-height to the table container
      this._renderer.setStyle(this.tableContainer.nativeElement, 'max-height', this.maxHeight);
    } else if (this.tableContainer?.nativeElement) {
      // Remove dynamic height and fall back to CSS default
      this._renderer.removeStyle(this.tableContainer.nativeElement, 'max-height');
    }
  }
}
