import { ITransferTableColumn, ITransferTableItem } from './transfer-table.component';
import { EQimaCheckboxState } from '@qima/ngx-qima';

/**
 * Class to manage state and logic for one side of the transfer table
 */
export class TransferTableSideState {
  public searchText: string = '';
  public selectedIds: Set<string> = new Set();
  public sortColumn: string = '';
  public sortDirection: 'asc' | 'desc' = 'asc';
  public filteredData: ITransferTableItem[] = [];
  public selectedMap: Record<string, boolean> = {};
  public checkboxStateMap: Record<string, EQimaCheckboxState> = {};

  private _lastClickedIndex: number | null = null;
  private _wasLastClickSelect: boolean = true;

  public constructor(
    private _sourceData: ITransferTableItem[],
    private _columns: ITransferTableColumn[],
    private _excludeIds?: Set<string>,
    private readonly _compareKey?: string
  ) {
    this._filterData();
  }

  /**
   * Update source data
   * @param {ITransferTableItem[]} data New source data
   */
  public updateSourceData(data: ITransferTableItem[]): void {
    this._sourceData = data;
    this._filterData();
  }

  /**
   * Update columns
   * @param {ITransferTableColumn[]} columns New columns
   */
  public updateColumns(columns: ITransferTableColumn[]): void {
    this._columns = columns;
  }

  /**
   * Update exclude IDs
   * @param {Set<string>} excludeIds IDs to exclude from filtered data
   */
  public updateExcludeIds(excludeIds: Set<string>): void {
    this._excludeIds = excludeIds;
    this._filterData();
  }

  /**
   * Get source data length
   * @returns {number} Source data length
   */
  public get sourceDataLength(): number {
    return this._sourceData.length;
  }

  /**
   * Get select all checkbox state
   * @returns {EQimaCheckboxState} Checkbox state
   */
  public get selectAllState(): EQimaCheckboxState {
    if (this.filteredData.length === 0) {
      return EQimaCheckboxState.UNCHECKED;
    }

    const selectedCount = this.filteredData.filter((item): boolean => this.selectedIds.has(item.id)).length;

    if (selectedCount === 0) {
      return EQimaCheckboxState.UNCHECKED;
    } else if (selectedCount === this.filteredData.length) {
      return EQimaCheckboxState.CHECKED;
    }

    return EQimaCheckboxState.PARTIALLY_CHECKED;
  }

  /**
   * Handle select all click
   */
  public onSelectAllClick(): void {
    this._lastClickedIndex = null;
    const isAllSelected = this.selectAllState === EQimaCheckboxState.CHECKED;

    if (isAllSelected) {
      this.selectedIds.clear();
    } else {
      this.filteredData.forEach((item): void => {
        this.selectedIds.add(item.id);
      });
    }

    this._updateSelectionMap();
  }

  /**
   * Handle item checkbox click
   * @param {string} id Item ID
   * @param {boolean} isShiftKey Whether shift key is pressed
   */
  public onItemCheckboxClick(id: string, isShiftKey: boolean = false): void {
    const currentIndex = this.filteredData.findIndex((item): boolean => item.id === id);

    if (isShiftKey && this._lastClickedIndex !== null && currentIndex !== -1) {
      // Shift+click: select or deselect range based on last action
      const startIndex = Math.min(this._lastClickedIndex, currentIndex);
      const endIndex = Math.max(this._lastClickedIndex, currentIndex);

      for (let i = startIndex; i <= endIndex; i++) {
        if (this._wasLastClickSelect) {
          this.selectedIds.add(this.filteredData[i].id);
        } else {
          this.selectedIds.delete(this.filteredData[i].id);
        }
      }
    } else {
      // Normal click: toggle selection
      const wasSelected = this.selectedIds.has(id);

      if (wasSelected) {
        this.selectedIds.delete(id);
        this._wasLastClickSelect = false;
      } else {
        this.selectedIds.add(id);
        this._wasLastClickSelect = true;
      }
    }

    this._lastClickedIndex = currentIndex;
    this._updateSelectionMap();
  }

  /**
   * Handle search input
   */
  public onSearch(): void {
    this._lastClickedIndex = null;
    this._filterData();
  }

  /**
   * Handle column sort
   * @param {string} columnKey Column key
   */
  public onSort(columnKey: string): void {
    this._lastClickedIndex = null;

    if (this.sortColumn === columnKey) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = columnKey;
      this.sortDirection = 'asc';
    }

    this._sortData();
  }

  /**
   * Reset last clicked index (e.g., when data changes)
   */
  public resetLastClickedIndex(): void {
    this._lastClickedIndex = null;
  }

  /**
   * Cleanup selections for items that no longer exist
   */
  public cleanupSelections(): void {
    const dataIds = new Set(this.filteredData.map((item): string => item.id));
    const idsToRemove: string[] = [];

    this.selectedIds.forEach((id): void => {
      if (!dataIds.has(id)) {
        idsToRemove.push(id);
      }
    });

    idsToRemove.forEach((id): void => {
      this.selectedIds.delete(id);
    });
  }

  /**
   * Get compare value from item
   * @param {ITransferTableItem} item Table item
   * @returns {string} Compare value
   * @private
   */
  private _getCompareValue(item: ITransferTableItem): string {
    const key = this._compareKey || 'id';
    const value = item[key];

    if (value === null || value === undefined) {
      return '';
    }

    if (typeof value === 'string') {
      return value;
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
      return value.toString();
    }

    return '';
  }

  /**
   * Filter data based on search text and exclude IDs
   * @private
   */
  private _filterData(): void {
    const searchText = this.searchText.toLowerCase().trim();
    let data = [...this._sourceData];

    // Apply exclude filter
    if (this._excludeIds && this._excludeIds.size > 0) {
      data = data.filter((item): boolean => !this._excludeIds?.has(this._getCompareValue(item)));
    }

    // Apply search filter
    if (searchText) {
      data = data.filter((item): boolean => {
        return this._columns.some((col): boolean => {
          const value = item[col.key]?.toString().toLowerCase() || '';

          return value.includes(searchText);
        });
      });
    }

    this.filteredData = data;
    this._sortData();
    this._updateSelectionMap();
  }

  /**
   * Sort filtered data
   * @private
   */
  private _sortData(): void {
    if (!this.sortColumn) {
      return;
    }

    this.filteredData.sort((a, b): number => {
      const aValue = a[this.sortColumn]?.toString() || '';
      const bValue = b[this.sortColumn]?.toString() || '';
      const comparison = aValue.localeCompare(bValue);

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Update selection map for template binding
   * @private
   */
  private _updateSelectionMap(): void {
    this.selectedMap = {};
    this.checkboxStateMap = {};
    this.filteredData.forEach((item): void => {
      const isSelected = this.selectedIds.has(item.id);

      this.selectedMap[item.id] = isSelected;
      this.checkboxStateMap[item.id] = isSelected ? EQimaCheckboxState.CHECKED : EQimaCheckboxState.UNCHECKED;
    });
  }
}
