import { ResultTableComponent } from '../result-table/result-table.component';
import { IParameterSelectInfo } from '../result-table/shared/interfaces/parameter-select-info.interface';
import { ITestResultResponse } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-response.interface';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'app-result-tables',
  templateUrl: './result-tables.component.html',
  styleUrls: ['./result-tables.component.scss'],
  standalone: true,
  imports: [CommonModule, ResultTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultTablesComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  /**
   * @description
   * resultTables array containing table data
   * @type { ITestResultResponse }
   * @default null
   */
  @Input('resultTablesTablesData')
  public resultData: ITestResultResponse | null = null;

  /**
   * @description
   * Whether the tables are in edit mode
   * @type { boolean }
   * @default true
   */
  @Input('resultTablesIsEditMode')
  public isEditMode: boolean = false;

  /**
   * @description
   * Event emitted when parameter selection changes
   */
  @Output()
  public readonly parameterSelectionChange = new EventEmitter<IParameterSelectInfo[]>();

  /**
   * @description
   * Event emitted when tables loaded
   */
  @Output()
  public readonly tablesReadyChange = new EventEmitter<boolean>();

  public dynamicTableHeight: string | null = null;
  private readonly _tableReadyMap: Map<number, boolean> = new Map();
  private _resizeListener?: () => void;

  public constructor(
    private readonly _elementRef: ElementRef,
    private readonly _renderer: Renderer2,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    @Inject(WINDOW) private readonly _window: Window
  ) {}

  public ngOnInit(): void {
    this._initData();
  }

  public ngAfterViewInit(): void {
    this._setDynamicHeight();
    this._setupResizeListener();
  }

  public ngOnDestroy(): void {
    this._removeResizeListener();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    // When resultData changes, update the height if necessary
    if (changes['resultData']) {
      if (this.resultData) {
        // Remove existing resize listener and setup new one if needed
        this._removeResizeListener();

        // Use setTimeout to ensure the DOM has been updated
        setTimeout((): void => {
          this._setDynamicHeight();
          this._setupResizeListener();
        }, 0);
      }

      // Force change detection when result data changes
      this._changeDetectorRef.detectChanges();
    }
  }

  /**
   * Handle parameter selection change from result table
   * @param {IParameterSelectInfo[]} selectionInfo - Parameter selection information
   */
  public onParameterSelectionChange(selectionInfo: IParameterSelectInfo[]): void {
    this.parameterSelectionChange.emit(selectionInfo);
  }

  public onTableReady(isReady: boolean, tableIndex: number): void {
    this._tableReadyMap.set(tableIndex, isReady);

    let isAllTableReady = false;

    if (this._tableReadyMap.size === this.resultData?.resultTables.length) {
      isAllTableReady = Array.from(this._tableReadyMap.values()).every((isReady): boolean => isReady);
    }

    this.tablesReadyChange.emit(isAllTableReady);
  }

  private _initData(): void {
    // initial  data
  }

  private _setDynamicHeight(): void {
    // Check if there's only one result table
    if (this.resultData?.resultTables?.length === 1) {
      // Find the dialog-body element in the parent hierarchy
      const dialogBody = this._findDialogBodyElement();

      if (dialogBody) {
        const dialogBodyHeight = dialogBody.offsetHeight;

        // Only set height if dialog body has a meaningful height
        if (dialogBodyHeight > 0) {
          const dynamicMaxHeight = `${dialogBodyHeight - 12}px`;

          // Store the calculated height for passing to result-table component
          this.dynamicTableHeight = dynamicMaxHeight;

          // Apply the max-height to the result table wrapper with single-table class
          const resultTableWrapper = this._elementRef.nativeElement.querySelector('.result-tables-wrapper.single-table');

          if (resultTableWrapper) {
            this._renderer.setStyle(resultTableWrapper, 'max-height', dynamicMaxHeight);
          }
        }
      }
    } else {
      // Reset dynamic height if not a single table
      this.dynamicTableHeight = null;

      // Remove dynamic height if not a single table
      const resultTableWrapper = this._elementRef.nativeElement.querySelector('.result-tables-wrapper');

      if (resultTableWrapper) {
        this._renderer.removeStyle(resultTableWrapper, 'max-height');
      }
    }
  }

  private _findDialogBodyElement(): HTMLElement | null {
    let currentElement = this._elementRef.nativeElement.parentElement;

    // Traverse up the DOM tree to find the dialog__body element
    while (currentElement) {
      if (currentElement.classList?.contains('dialog__body')) {
        return currentElement;
      }

      currentElement = currentElement.parentElement;
    }

    return null;
  }

  private _setupResizeListener(): void {
    // Only setup resize listener if there's a single table
    if (this.resultData?.resultTables?.length === 1) {
      this._resizeListener = (): void => {
        this._setDynamicHeight();
      };

      this._window.addEventListener('resize', this._resizeListener);
    }
  }

  private _removeResizeListener(): void {
    if (this._resizeListener) {
      this._window.removeEventListener('resize', this._resizeListener);
      this._resizeListener = undefined;
    }
  }
}
