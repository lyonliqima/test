import { Directive, ElementRef, Input, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

/**
 * @description
 * Directive to merge adjacent table cells with the same content in the first N rows.
 * This directive automatically merges cells horizontally when they have identical text content.
 * @example
 * <table appTableCellMerge [maxRowsToMerge]="1" [tableSelector]="'.main-table'">
 *   <!-- table content -->
 * </table>
 */
@Directive({
  selector: '[appTableCellMerge]',
  standalone: true,
})
export class TableCellMergeDirective implements OnInit, OnDestroy {
  /**
   * @description
   * Maximum number of rows to process for cell merging (starting from first row)
   * @default 1
   */
  @Input()
  public maxRowsToMerge: number = 1;

  /**
   * @description
   * CSS selector to find the table element within the host element
   * @default '.main-table'
   */
  @Input()
  public tableSelector: string = '.main-table';

  /**
   * @description
   * Debounce time in milliseconds before triggering merge operation
   * @default 150
   */
  @Input()
  public debounceTime: number = 150;

  /**
   * @description
   * CSS classes to exclude from cell selection when merging
   * @default ['spacer', 'operation-cell']
   */
  @Input()
  public excludedCellClasses: string[] = ['spacer', 'operation-cell'];

  private readonly _mergedCellsMap: Map<string, { colspan: number; hidden: boolean }> = new Map();
  private readonly _mergeRequest$ = new Subject<void>();
  private _mutationObserver?: MutationObserver;

  public constructor(
    private readonly _elementRef: ElementRef<HTMLElement>,
    private readonly _renderer: Renderer2
  ) {}

  public ngOnInit(): void {
    // Setup debounced merge operation
    this._mergeRequest$.pipe(debounceTime(this.debounceTime)).subscribe((): void => {
      this._mergeCells();
    });

    // Initial merge after a short delay to ensure DOM is ready
    setTimeout((): void => {
      this.requestMerge();
    }, 0);

    // Setup MutationObserver to watch for DOM changes
    this._setupMutationObserver();
  }

  public ngOnDestroy(): void {
    this._mergeRequest$.complete();
    this._mutationObserver?.disconnect();
  }

  /**
   * @description
   * Request a cell merge operation (debounced)
   */
  public requestMerge(): void {
    this._mergeRequest$.next();
  }

  /**
   * @description
   * Setup MutationObserver to automatically trigger merge when table content changes
   */
  private _setupMutationObserver(): void {
    const table = this._getTableElement();

    if (!table) {
      return;
    }

    this._mutationObserver = new MutationObserver((): void => {
      this.requestMerge();
    });

    // Observe changes to table content
    this._mutationObserver.observe(table, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  /**
   * @description
   * Get the table element using the specified selector
   */
  private _getTableElement(): HTMLTableElement | null {
    return this._elementRef.nativeElement.querySelector(this.tableSelector) as HTMLTableElement;
  }

  /**
   * @description
   * Merge cells in the first N rows if they have the same content
   */
  private _mergeCells(): void {
    const table = this._getTableElement();

    if (!table) {
      return;
    }

    // Clear previous merged cells map
    this._mergedCellsMap.clear();

    const rows = table.querySelectorAll('tbody tr');

    if (rows.length === 0) {
      return;
    }

    // First, reset all cells in the first rows to their original state
    this._resetCells(rows);

    // Now perform the merge operation
    this._performMerge(rows);
  }

  /**
   * @param rows
   * @description
   * Reset cells to their original state (remove colspan, restore display)
   */
  private _resetCells(rows: NodeListOf<Element>): void {
    for (let rowIndex = 0; rowIndex < this.maxRowsToMerge && rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex] as HTMLTableRowElement;
      const cells = this._getFilteredCells(row);

      cells.forEach((cell): void => {
        const tdCell = cell as HTMLTableCellElement;

        // Remove colspan attribute
        this._renderer.removeAttribute(tdCell, 'colspan');
        // Restore display
        this._renderer.removeStyle(tdCell, 'display');
        // Remove text-align center
        this._renderer.removeStyle(tdCell, 'text-align');
      });
    }
  }

  /**
   * @param rows
   * @description
   * Perform the actual cell merging operation
   */
  private _performMerge(rows: NodeListOf<Element>): void {
    for (let rowIndex = 0; rowIndex < this.maxRowsToMerge && rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex] as HTMLTableRowElement;
      const cells = this._getFilteredCells(row);

      if (cells.length === 0) {
        continue;
      }

      this._mergeRowCells(cells);
    }
  }

  /**
   * @param row
   * @description
   * Get filtered cells from a row (excluding spacer and operation cells)
   */
  private _getFilteredCells(row: HTMLTableRowElement): HTMLTableCellElement[] {
    return Array.from(row.querySelectorAll('td')).filter((cell): boolean => {
      return !this.excludedCellClasses.some((className): boolean => cell.classList.contains(className));
    }) as HTMLTableCellElement[];
  }

  /**
   * @param cells
   * @description
   * Merge cells in a single row
   */
  private _mergeRowCells(cells: HTMLTableCellElement[]): void {
    let colIndex = 0;

    while (colIndex < cells.length) {
      const currentCell = cells[colIndex];
      const currentContent = currentCell.innerText || '';

      // Skip if content is empty or is placeholder
      if (!currentContent || currentContent.trim() === '' || currentContent === '---') {
        colIndex++;
        continue;
      }

      const mergeResult = this._findCellsToMerge(cells, colIndex, currentContent);

      // Apply merge if multiple cells found
      if (mergeResult.colspan > 1) {
        this._applyCellMerge(currentCell, mergeResult.colspan, mergeResult.cellsToHide);
      }

      colIndex = mergeResult.nextIndex;
    }
  }

  /**
   * @param cells
   * @param startIndex
   * @param content
   * @description
   * Find consecutive cells with the same content
   */
  private _findCellsToMerge(cells: HTMLTableCellElement[], startIndex: number, content: string): { cellsToHide: HTMLTableCellElement[]; colspan: number; nextIndex: number } {
    let colspan = 1;
    let nextColIndex = startIndex + 1;
    const cellsToHide: HTMLTableCellElement[] = [];

    // Look ahead to find cells with the same content
    while (nextColIndex < cells.length) {
      const nextCell = cells[nextColIndex];
      const nextContent = nextCell.innerText?.trim() || '';

      if (nextContent === content && nextContent.trim() !== '') {
        colspan++;
        cellsToHide.push(nextCell);
        nextColIndex++;
      } else {
        break;
      }
    }

    return {
      colspan,
      nextIndex: nextColIndex,
      cellsToHide,
    };
  }

  /**
   * @param cell
   * @param colspan
   * @param cellsToHide
   * @description
   * Apply cell merge by setting colspan and hiding merged cells
   */
  private _applyCellMerge(cell: HTMLTableCellElement, colspan: number, cellsToHide: HTMLTableCellElement[]): void {
    // Set colspan on the first cell
    this._renderer.setAttribute(cell, 'colspan', colspan.toString());
    this._renderer.setStyle(cell, 'text-align', 'center');

    // Hide the merged cells
    cellsToHide.forEach((cellToHide): void => {
      this._renderer.setStyle(cellToHide, 'display', 'none');
    });
  }
}
