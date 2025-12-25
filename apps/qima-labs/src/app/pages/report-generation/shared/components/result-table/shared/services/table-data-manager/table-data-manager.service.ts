import { IDataCell, IResultTable } from '@qima-labs/app/pages/report-generation/shared/models/result-table-response.interface';
import { Injectable } from '@angular/core';

export interface IProcessedTableData {
  allColumns: number[];
  allData: IDataCell[][];
  cellClassesArray: { [key: string]: boolean }[];
  columnWidthMap: Map<number, number>;
  editRowStartIndex: number;
  isDragTable: boolean;
}

export interface IColumnDefaultWidths {
  default: number;
  id: number;
  operation: number;
}

@Injectable()
export class TableDataManagerService {
  public readonly columnDefaultWidths: IColumnDefaultWidths = {
    id: 220,
    default: 120,
    operation: 50,
  } as const;

  /**
   * Process table data and calculate all necessary properties
   * @param resultTable - The result table data
   * @param isEditMode - Whether the table is in edit mode
   * @param maxColumnsThreshold - Maximum columns threshold for virtual scrolling
   * @param maxRowsThreshold - Maximum rows threshold for virtual scrolling
   * @param _maxColumnsThreshold
   * @param _maxRowsThreshold
   * @returns Processed table data with all calculated properties
   */
  public processData(resultTable: IResultTable, isEditMode: boolean, _maxColumnsThreshold: number, _maxRowsThreshold: number): IProcessedTableData {
    const dataCellMatrix = resultTable.dataCellMatrix || [];
    const isDragTable = dataCellMatrix.some((row): boolean => this.isDragEnabled(row, isEditMode));
    // Calculate maximum column count
    const maxColumnCount = dataCellMatrix.reduce((maxLength, row): number => {
      const currentLength = row.length;

      return currentLength > maxLength ? currentLength : maxLength;
    }, 0);
    const allColumns = Array.from({ length: maxColumnCount }, (_, i): number => i);
    const columnWidthMap = new Map<number, number>();
    const cellClassesArray: { [key: string]: boolean }[] = new Array(dataCellMatrix.length * maxColumnCount);
    let editRowStartIndex = -1;

    // Process each row and cell
    dataCellMatrix.forEach((row, index): void => {
      if (editRowStartIndex === -1 && !!row.find((o): boolean => !!o?.resultField && o?.resultField.editable)) {
        editRowStartIndex = index;
      }

      const needSeqArray = ['TEST_PARAMETER', 'TEST_PARAMETER_CASNO'];

      row.forEach((cell, colIndex): void => {
        // Calculate column widths from first row
        if (index === 0) {
          const defaultWidth = colIndex === 0 ? this.columnDefaultWidths.id : this.columnDefaultWidths.default;

          columnWidthMap.set(colIndex, +(cell.resultField?.style?.width || cell.factorField?.style?.width || defaultWidth));
        }

        // Set cell metadata
        if (cell) {
          cell.rowIndex = index;
          cell.colIndex = colIndex;
          cell.id = `${index}-${colIndex}`;
        }

        // Calculate cell classes
        if (cell) {
          const arrayIndex = index * maxColumnCount + colIndex;
          const classes = this.calculateCellClasses(cell, colIndex, isDragTable, isEditMode);

          cellClassesArray[arrayIndex] = classes;
          cell.classes = classes;
        }
      });

      // Set edit row number for parameter rows
      const [firstCell] = row;

      if (
        firstCell &&
        editRowStartIndex !== -1 &&
        !!(firstCell.factorField?.systemField && needSeqArray.includes(firstCell.factorField?.systemField || '') && firstCell.factorField?.factorValueId)
      ) {
        firstCell.editRowNo = `${index - editRowStartIndex + 1}.`;
      }
    });

    return {
      allData: dataCellMatrix,
      allColumns,
      columnWidthMap,
      isDragTable,
      editRowStartIndex,
      cellClassesArray,
    };
  }

  /**
   * Calculate cell classes based on cell properties
   * @param cell - The data cell
   * @param colIndex - Column index
   * @param isDragTable - Whether the table supports drag
   * @param isEditMode - Whether the table is in edit mode
   * @returns Object with class names as keys and boolean values
   */
  public calculateCellClasses(
    cell: IDataCell,
    colIndex: number,
    isDragTable: boolean,
    isEditMode: boolean
  ): {
    [key: string]: boolean;
  } {
    const isFirstColumn = colIndex === 0;
    const classes: { [key: string]: boolean } = {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      'header-cell': cell.isFactorField || (!cell.resultField && !cell.factorField),
      // eslint-disable-next-line @typescript-eslint/naming-convention
      'data-cell': !cell.isFactorField,
      'selectable': !!cell.resultField,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      'freeze-column_0': isFirstColumn,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      'freeze_column_left_0': (isFirstColumn && !isDragTable) || !isEditMode,
      'disabled': !!cell.resultField?.readonly,
    };

    // Add dynamic header class if needed
    if (cell.factorField?.factorValueId && cell.factorField.systemField) {
      const headerClass = `header_${cell.factorField.systemField}`.toLowerCase();

      classes[headerClass] = true;
    }

    return classes;
  }

  /**
   * Get column width for a specific column
   * @param columnIdx - Column index
   * @param columnWidthMap - Map of column widths
   * @returns Column width in pixels
   */
  public getColumnWidth(columnIdx: number, columnWidthMap: Map<number, number>): number {
    return columnWidthMap.get(columnIdx) || this.columnDefaultWidths.default;
  }

  /**
   * Get row classes based on row data
   * @param row - Array of data cells in the row
   * @param isCell - Whether this is a cell context
   * @param isEditMode - Whether the table is in edit mode
   * @returns Object with class names as keys and boolean values
   */
  public getRowClasses(
    row: IDataCell[],
    isCell: boolean = false,
    isEditMode: boolean = true
  ): {
    [key: string]: boolean;
  } {
    const classes: { [key: string]: boolean } = {};

    classes['editable'] = !!row.find((o): boolean => !!o?.resultField);
    classes['readonly'] = !isEditMode;
    classes['header-cell'] = isCell && !row.find((o): boolean => !!o?.resultField);

    return classes;
  }

  /**
   * Get colgroup columns configuration
   * @param visibleColumns - Array of visible column indices
   * @param isVirtualCol - Whether virtual columns are enabled
   * @param isDragTable - Whether the table supports drag
   * @param isEditMode - Whether the table is in edit mode
   * @param columnWidthMap - Map of column widths
   * @param leftSpacerWidth - Left spacer width for virtual scrolling
   * @param rightSpacerWidth - Right spacer width for virtual scrolling
   * @returns Array of column configuration objects
   */
  public getColgroupColumns(
    visibleColumns: number[],
    isVirtualCol: boolean,
    isDragTable: boolean,
    isEditMode: boolean,
    columnWidthMap: Map<number, number>,
    leftSpacerWidth: number,
    rightSpacerWidth: number
  ): Array<{ columnName?: number; width: number | '' }> {
    const columns: Array<{ columnName?: number; width: number | '' }> = [];

    if (isVirtualCol) {
      columns.push({ width: leftSpacerWidth });
    }

    if (isDragTable && isEditMode) {
      columns.push({ width: this.columnDefaultWidths.operation });
    }

    for (const col of visibleColumns) {
      columns.push({
        columnName: col,
        width: isVirtualCol || col === 0 ? this.getColumnWidth(col, columnWidthMap) : '',
      });
    }

    if (isVirtualCol) {
      columns.push({ width: rightSpacerWidth });
    }

    return columns;
  }

  /**
   * Check if a row is drag enabled
   * @param row - Array of data cells in the row
   * @param isEditMode - Whether the table is in edit mode
   * @returns True if the row can be dragged
   */
  public isDragEnabled(row: IDataCell[], isEditMode: boolean): boolean {
    if (!isEditMode || !row?.[0]) {
      return false;
    }

    const [firstCell] = row;

    return (firstCell.factorField?.systemField === 'TEST_PARAMETER' || firstCell.factorField?.systemField === 'TEST_PARAMETER_CASNO') && !!firstCell.factorField?.factorValueId;
  }

  /**
   * Calculate fixed columns width
   * @param columnWidthMap - Map of column widths
   * @param isDragTable - Whether the table supports drag
   * @returns Total width of fixed columns
   */
  public calculateFixedColumnsWidth(columnWidthMap: Map<number, number>, isDragTable: boolean): number {
    const baseWidth = columnWidthMap.get(0) || this.columnDefaultWidths.id;
    const operationWidth = isDragTable ? this.columnDefaultWidths.operation : 0;

    return baseWidth + operationWidth;
  }
}
