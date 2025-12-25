import { TableDataManagerService } from './table-data-manager.service';
import { IDataCell, IResultTable } from '@qima-labs/app/pages/report-generation/shared/models/result-table-response.interface';
import { TestBed } from '@angular/core/testing';

describe('TableDataManagerService', () => {
  let service: TableDataManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TableDataManagerService],
    });
    service = TestBed.inject(TableDataManagerService);
  });

  it('should be created', () => {
    // eslint-disable-next-line jest/no-restricted-matchers
    expect(service).toBeTruthy();
  });

  describe('columnDefaultWidths', () => {
    it('should have correct default widths', () => {
      expect(service.columnDefaultWidths.id).toBe(220);
      expect(service.columnDefaultWidths.default).toBe(120);
      expect(service.columnDefaultWidths.operation).toBe(50);
    });
  });

  describe('processData', () => {
    it('should process empty table data', () => {
      const resultTable: IResultTable = {
        dataCellMatrix: [],
      } as unknown as IResultTable;

      const result = service.processData(resultTable, true, 18, 15);

      expect(result.allData).toStrictEqual([]);
      expect(result.allColumns).toStrictEqual([]);
      expect(result.columnWidthMap.size).toBe(0);
      expect(result.isDragTable).toBe(false);
      expect(result.editRowStartIndex).toBe(-1);
      expect(result.cellClassesArray).toStrictEqual([]);
    });

    it('should process table data with cells', () => {
      const mockCell: IDataCell = {
        rowIndex: 0,
        colIndex: 0,
        id: '0-0',
        resultField: {
          fieldValue: 'test',
          editable: true,
        },
      } as IDataCell;

      const resultTable: IResultTable = {
        dataCellMatrix: [[mockCell]],
      } as IResultTable;

      const result = service.processData(resultTable, true, 18, 15);

      expect(result.allData).toHaveLength(1);
      expect(result.allColumns).toHaveLength(1);
      expect(result.columnWidthMap.size).toBe(1);
      expect(result.editRowStartIndex).toBe(0);
    });

    it('should calculate isDragTable correctly', () => {
      const mockDragCell: IDataCell = {
        factorField: {
          systemField: 'TEST_PARAMETER',
          factorValueId: 'test-id',
        },
      } as IDataCell;

      const resultTable: IResultTable = {
        dataCellMatrix: [[mockDragCell]],
      } as IResultTable;

      const result = service.processData(resultTable, true, 18, 15);

      expect(result.isDragTable).toBe(true);
    });

    it('should not be drag table when not in edit mode', () => {
      const mockDragCell: IDataCell = {
        factorField: {
          systemField: 'TEST_PARAMETER',
          factorValueId: 'test-id',
        },
      } as IDataCell;

      const resultTable: IResultTable = {
        dataCellMatrix: [[mockDragCell]],
      } as IResultTable;

      const result = service.processData(resultTable, false, 18, 15);

      expect(result.isDragTable).toBe(false);
    });
  });

  describe('calculateCellClasses', () => {
    it('should calculate classes for header cell', () => {
      const cell: IDataCell = {
        isFactorField: true,
      } as IDataCell;

      const classes = service.calculateCellClasses(cell, 0, false, true);

      expect(classes['header-cell']).toBe(true);
      expect(classes['data-cell']).toBe(false);
    });

    it('should calculate classes for data cell', () => {
      const cell: IDataCell = {
        isFactorField: false,
        resultField: {
          fieldValue: 'test',
        },
      } as IDataCell;

      const classes = service.calculateCellClasses(cell, 0, false, true);

      expect(classes['header-cell']).toBe(false);
      expect(classes['data-cell']).toBe(true);
      expect(classes['selectable']).toBe(true);
    });

    it('should add freeze-column class for first column', () => {
      const cell: IDataCell = {
        isFactorField: false,
        resultField: {
          fieldValue: 'test',
        },
      } as IDataCell;

      const classes = service.calculateCellClasses(cell, 0, false, true);

      expect(classes['freeze-column_0']).toBe(true);
    });

    it('should add dynamic header class when factorField has systemField', () => {
      const cell: IDataCell = {
        factorField: {
          systemField: 'TEST_PARAMETER',
          factorValueId: 'test-id',
        },
      } as IDataCell;

      const classes = service.calculateCellClasses(cell, 0, false, true);

      expect(classes['header_test_parameter']).toBe(true);
    });
  });

  describe('getColumnWidth', () => {
    it('should return width from map when available', () => {
      const columnWidthMap = new Map<number, number>();
      columnWidthMap.set(0, 300);

      const width = service.getColumnWidth(0, columnWidthMap);

      expect(width).toBe(300);
    });

    it('should return default width when not in map', () => {
      const columnWidthMap = new Map<number, number>();

      const width = service.getColumnWidth(0, columnWidthMap);

      expect(width).toBe(service.columnDefaultWidths.default);
    });
  });

  describe('getRowClasses', () => {
    it('should calculate editable class when row has resultField', () => {
      const row: IDataCell[] = [
        {
          resultField: {
            fieldValue: 'test',
          },
        } as IDataCell,
      ];

      const classes = service.getRowClasses(row, false, true);

      expect(classes['editable']).toBe(true);
      expect(classes['readonly']).toBe(false);
    });

    it('should calculate readonly class when not in edit mode', () => {
      const row: IDataCell[] = [
        {
          resultField: {
            fieldValue: 'test',
          },
        } as IDataCell,
      ];

      const classes = service.getRowClasses(row, false, false);

      expect(classes['readonly']).toBe(true);
    });

    it('should calculate header-cell class when isCell is true and no resultField', () => {
      const row: IDataCell[] = [
        {
          isFactorField: true,
        } as IDataCell,
      ];

      const classes = service.getRowClasses(row, true, true);

      expect(classes['header-cell']).toBe(true);
    });
  });

  describe('getColgroupColumns', () => {
    it('should return columns with virtual scrolling', () => {
      const visibleColumns = [0, 1, 2];
      const columnWidthMap = new Map<number, number>();
      columnWidthMap.set(0, 220);
      columnWidthMap.set(1, 120);
      columnWidthMap.set(2, 120);

      const columns = service.getColgroupColumns(visibleColumns, true, false, true, columnWidthMap, 100, 200);

      expect(columns.length).toBeGreaterThan(visibleColumns.length);
      expect(columns[0].width).toBe(100); // left spacer
      expect(columns[columns.length - 1].width).toBe(200); // right spacer
    });

    it('should include operation column when isDragTable is true', () => {
      const visibleColumns = [0, 1];
      const columnWidthMap = new Map<number, number>();

      const columns = service.getColgroupColumns(visibleColumns, false, true, true, columnWidthMap, 0, 0);

      const operationColumn = columns.find((col): boolean => col.width === service.columnDefaultWidths.operation);
      expect(operationColumn).toBeDefined();
    });
  });

  describe('isDragEnabled', () => {
    it('should return true for TEST_PARAMETER row', () => {
      const row: IDataCell[] = [
        {
          factorField: {
            systemField: 'TEST_PARAMETER',
            factorValueId: 'test-id',
          },
        } as IDataCell,
      ];

      const result = service.isDragEnabled(row, true);

      expect(result).toBe(true);
    });

    it('should return true for TEST_PARAMETER_CASNO row', () => {
      const row: IDataCell[] = [
        {
          factorField: {
            systemField: 'TEST_PARAMETER_CASNO',
            factorValueId: 'test-id',
          },
        } as IDataCell,
      ];

      const result = service.isDragEnabled(row, true);

      expect(result).toBe(true);
    });

    it('should return false when not in edit mode', () => {
      const row: IDataCell[] = [
        {
          factorField: {
            systemField: 'TEST_PARAMETER',
            factorValueId: 'test-id',
          },
        } as IDataCell,
      ];

      const result = service.isDragEnabled(row, false);

      expect(result).toBe(false);
    });

    it('should return false when row is empty', () => {
      const row: IDataCell[] = [];

      const result = service.isDragEnabled(row, true);

      expect(result).toBe(false);
    });
  });

  describe('calculateFixedColumnsWidth', () => {
    it('should calculate fixed width with drag table', () => {
      const columnWidthMap = new Map<number, number>();
      columnWidthMap.set(0, 220);

      const width = service.calculateFixedColumnsWidth(columnWidthMap, true);

      expect(width).toBe(220 + service.columnDefaultWidths.operation);
    });

    it('should calculate fixed width without drag table', () => {
      const columnWidthMap = new Map<number, number>();
      columnWidthMap.set(0, 220);

      const width = service.calculateFixedColumnsWidth(columnWidthMap, false);

      expect(width).toBe(220);
    });

    it('should use default id width when column 0 not in map', () => {
      const columnWidthMap = new Map<number, number>();

      const width = service.calculateFixedColumnsWidth(columnWidthMap, false);

      expect(width).toBe(service.columnDefaultWidths.id);
    });
  });
});
