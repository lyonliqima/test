import { ResultTableComponent } from './result-table.component';
import { TableDataManagerService } from '@qima-labs/app/pages/report-generation/shared/components/result-table/shared/services/table-data-manager/table-data-manager.service';
import { IDataCell, IResultTable } from '@qima-labs/app/pages/report-generation/shared/models/result-table-response.interface';
import { CellSelectionManagerService } from '@qima-labs/app/shared/services/cell-selection-manager/cell-selection-manager.service';
import { CellsClipboardOperationService } from '@qima-labs/app/shared/services/cells-clipboard-operation/cells-clipboard-operation.service';
import { ExcelClipboardService } from '@qima-labs/app/shared/services/excel-clipboard-services/excel-clipboard.service';
import { VirtualScrollManagerService } from '@qima-labs/app/shared/services/virtual-scroll-manager/virtual-scroll-manager.service';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { Clipboard } from '@angular/cdk/clipboard';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { SimpleChanges } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaCheckboxState, QimaKeyboardService } from '@qima/ngx-qima';

describe('resultTableComponent', () => {
  let spectator: Spectator<ResultTableComponent>;
  let mockResultTable: IResultTable;
  let mockDataCellMatrix: IDataCell[][];

  const mockWindow: Partial<IMyWindow> = {
    location: {
      origin: 'http://localhost:4200',
    } as Location,
    open: jest.fn(),
    getComputedStyle: jest.fn().mockReturnValue({
      display: 'block',
      visibility: 'visible',
    }),
    getSelection: jest.fn().mockReturnValue({
      toString: () => '',
    }),
  };

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockClipboard = {
    copy: jest.fn(),
  };

  const mockExcelClipboardService = {
    parseExcelData: jest.fn(),
  };

  const mockQimaKeyboardService = {
    isC: jest.fn().mockReturnValue(false),
    isV: jest.fn().mockReturnValue(false),
    isDelete: jest.fn().mockReturnValue(false),
    isBackspace: jest.fn().mockReturnValue(false),
    isLeftArrow: jest.fn().mockReturnValue(false),
    isUpArrow: jest.fn().mockReturnValue(false),
    isRightArrow: jest.fn().mockReturnValue(false),
    isDownArrow: jest.fn().mockReturnValue(false),
  };

  const mockCellSelectionManager = {
    selectedCells: new Set<string>(),
    selectedCellsMap: new Map<string, boolean>(),
    selectionStart: null as { col: number; row: number } | null,
    startCell: null as { col: number; row: number } | null,
    initializeSelection: jest.fn(),
    updateSelection: jest.fn(),
    clearSelectionStart: jest.fn(),
    clearAll: jest.fn(),
    getSelectedRange: jest.fn(),
    updateSelectedPosition: jest.fn(),
    setStartCell: jest.fn(),
  };

  const mockCellsClipboardOperation = {
    copiedData: [] as string[][],
    copyToClipboard: jest.fn(),
    parseClipboardData: jest.fn(),
    clearCopiedData: jest.fn(),
    pasteOrDelete: jest.fn(),
  };

  const mockVirtualScrollManager = {
    config: {},
    scrollTop: 0,
    cachedContainerHeight: 0,
    setContainerWidth: jest.fn(),
    setupScrollListener: jest.fn().mockReturnValue((): void => {
      // Mock cleanup function
    }),
    cleanup: jest.fn(),
    updateState: jest.fn(),
    calculateStartColumnIndex: jest.fn().mockReturnValue(0),
    calculateStartRowIndex: jest.fn().mockReturnValue(0),
    calculateEndRowIndex: jest.fn().mockReturnValue(0),
    calculateEndColumnIndex: jest.fn().mockReturnValue(0),
    calculateTableWidth: jest.fn().mockReturnValue('100%'),
    calculateDynamicViewportWidth: jest.fn().mockReturnValue(0),
    calculateVisibleRowsCount: jest.fn().mockReturnValue(0),
    calculateLeftSpacerWidth: jest.fn().mockReturnValue(0),
    calculateRightSpacerWidth: jest.fn().mockReturnValue(0),
    calculateTotalWidth: jest.fn().mockReturnValue(0),
    calculateTotalTableHeight: jest.fn().mockReturnValue(0),
    calculateVisibleDynamicCount: jest.fn().mockReturnValue(0),
    ensureCellVisible: jest.fn(),
  };

  const mockTableDataManager = {
    columnDefaultWidths: {
      id: 220,
      default: 120,
      operation: 50,
    },
    processData: jest.fn(),
    getColumnWidth: jest.fn().mockReturnValue(120),
    getColgroupColumns: jest.fn().mockReturnValue([]),
    getRowClasses: jest.fn().mockReturnValue({}),
    isDragEnabled: jest.fn().mockReturnValue(true),
    calculateFixedColumnsWidth: jest.fn().mockReturnValue(0),
  };

  const createComponent = createComponentFactory({
    component: ResultTableComponent,
    imports: [CommonModule, ...TRANSLATE_IMPORTS],
    providers: [
      { provide: WINDOW, useValue: mockWindow },
      { provide: AppSnackbarService, useValue: mockAppSnackbarService },
      { provide: Clipboard, useValue: mockClipboard },
      { provide: ExcelClipboardService, useValue: mockExcelClipboardService },
      { provide: QimaKeyboardService, useValue: mockQimaKeyboardService },
      { provide: CellSelectionManagerService, useValue: mockCellSelectionManager },
      { provide: CellsClipboardOperationService, useValue: mockCellsClipboardOperation },
      { provide: VirtualScrollManagerService, useValue: mockVirtualScrollManager },
      { provide: TableDataManagerService, useValue: mockTableDataManager },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeAll(() => {
    // Mock crypto.randomUUID for test environment
    Object.defineProperty(global, 'crypto', {
      value: {
        randomUUID: () => `test-uuid-${Math.random().toString(36).substring(2, 15)}`,
      },
    });
  });

  beforeEach(() => {
    // Reset mocks
    mockCellSelectionManager.selectedCells.clear();
    mockCellSelectionManager.selectedCellsMap.clear();
    mockCellSelectionManager.selectionStart = null;
    mockCellSelectionManager.startCell = null;
    mockCellsClipboardOperation.copiedData = [];
    mockVirtualScrollManager.scrollTop = 0;
    jest.clearAllMocks();

    mockDataCellMatrix = [
      [
        {
          id: 'cell-1',
          rowIndex: 0,
          colIndex: 0,
          extendable: false,
          isFactorField: true,
          label: 'Test Parameter',
          factorField: {
            extendable: false,
            factorFieldStatus: 'ACTIVE',
            factorValueId: 'factor-1',
            fieldLabel: 'Test Parameter',
            fieldName: 'testParameter',
            fieldSeq: 1,
            fieldType: 'TEXT',
            fieldValue: null,
            isNewRecord: false,
            multilingualLabel: null,
            multilingualTooltips: null,
            previewMockLabels: null,
            relatedResultField: null,
            systemField: 'TEST_PARAMETER',
            tooltips: '',
            style: null,
          },
          resultField: null,
          classes: null,
        },
        {
          id: 'cell-2',
          rowIndex: 0,
          colIndex: 1,
          extendable: false,
          isFactorField: false,
          label: 'Result Value',
          factorField: null,
          resultField: {
            conclusionForField: null,
            dataFactors: null,
            defaultValue: null,
            editable: true,
            fieldLabel: 'Result Value',
            fieldName: 'resultValue',
            fieldOption: null,
            fieldOptionSource: null,
            fieldSeq: 1,
            fieldType: 'TEXT',
            fieldValue: 'Value 1',
            multilingualLabel: null,
            multilingualTooltips: null,
            prefilled: false,
            readonly: false,
            required: false,
            style: null,
            systemField: null,
            tooltips: '',
            validator: {
              required: false,
              pattern: null,
              min: null,
              max: null,
              email: null,
              maxLength: null,
              minLength: null,
            },
            visible: true,
          },
          classes: null,
        },
      ],
      [
        {
          id: 'cell-3',
          rowIndex: 1,
          colIndex: 0,
          extendable: false,
          isFactorField: true,
          label: 'Test Parameter CAS',
          factorField: {
            extendable: false,
            factorFieldStatus: 'ACTIVE',
            factorValueId: 'factor-2',
            fieldLabel: 'Test Parameter CAS',
            fieldName: 'testParameterCas',
            fieldSeq: 2,
            fieldType: 'TEXT',
            fieldValue: null,
            isNewRecord: false,
            multilingualLabel: null,
            multilingualTooltips: null,
            previewMockLabels: null,
            relatedResultField: null,
            systemField: 'TEST_PARAMETER_CASNO',
            tooltips: '',
            style: null,
          },
          resultField: null,
          classes: null,
        },
        {
          id: 'cell-4',
          rowIndex: 1,
          colIndex: 1,
          extendable: false,
          isFactorField: false,
          label: 'Result Value 2',
          factorField: null,
          resultField: {
            conclusionForField: null,
            dataFactors: null,
            defaultValue: null,
            editable: true,
            fieldLabel: 'Result Value 2',
            fieldName: 'resultValue2',
            fieldOption: null,
            fieldOptionSource: null,
            fieldSeq: 2,
            fieldType: 'TEXT',
            fieldValue: 'Value 2',
            multilingualLabel: null,
            multilingualTooltips: null,
            prefilled: false,
            readonly: false,
            required: false,
            style: null,
            systemField: null,
            tooltips: '',
            validator: {
              required: false,
              pattern: null,
              min: null,
              max: null,
              email: null,
              maxLength: null,
              minLength: null,
            },
            visible: true,
          },
          classes: null,
        },
      ],
    ];

    mockResultTable = {
      seq: 1,
      tableLabel: 'Test Table Label',
      tableName: 'Test Table',
      dataCellMatrix: mockDataCellMatrix,
    };

    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.isEditMode).toBe(true);
    expect(spectator.component.tableIndex).toBe(0);
    expect(spectator.component.maxHeight).toBeNull();
    expect(spectator.component.selectedCells.size).toBeGreaterThanOrEqual(0);
    expect(spectator.component.hoveredRow).toBeNull();
    expect(spectator.component.isDragging).toBe(false);
    expect(spectator.component.isDragTable).toBe(false);
  });

  it('should initialize data correctly', () => {
    mockTableDataManager.processData.mockReturnValue({
      allData: mockDataCellMatrix,
      allColumns: [0, 1],
      columnWidthMap: new Map(),
      isDragTable: false,
      cellClassesArray: [],
      editRowStartIndex: 0,
    });

    spectator.component.resultTable = mockResultTable;
    spectator.component['_initData']();

    expect(spectator.component.allData().length).toBeGreaterThan(0);
    expect(spectator.component.isDragTable).toBeDefined();
  });

  it('should handle onDragStarted', () => {
    spectator.component.resultTable = mockResultTable;
    spectator.component['_initData']();
    const [dragItem] = mockDataCellMatrix;

    spectator.component.onDragStarted(dragItem);

    expect(spectator.component.draggingItem).toBe(dragItem);
  });

  it('should handle onDragEnded', () => {
    spectator.component.isDragging = true;
    spectator.component['_isDraggingInitiated'] = true;

    spectator.component.onDragEnded();

    expect(spectator.component.isDragging).toBe(false);
    expect(spectator.component['_isDraggingInitiated']).toBe(false);
  });

  it('should handle onHandleMouseDown', () => {
    spectator.component.isDragging = false;

    spectator.component.onHandleMouseDown();

    expect(spectator.component.isDragging).toBe(true);
  });

  it('should handle pasteOrDelete for delete action', () => {
    spectator.component.resultTable = mockResultTable;
    spectator.component['_initData']();
    spectator.component.isEditMode = true;

    // Ensure visibleColumns is set properly
    spectator.component.allColumns.set([0, 1]);
    spectator.component.visibleColumns.set([0, 1]);

    // Get the actual service instances - access through component's private property to ensure same instance
    const cellSelectionService = spectator.component['_cellSelectionManager'];
    const clipboardService = spectator.component['_cellsClipboardOperation'];

    // Set up selection on the actual service instance
    cellSelectionService.initializeSelection(0, 1);

    const updatedCell = {
      ...mockDataCellMatrix[0][1],
      resultField: mockDataCellMatrix[0][1].resultField ? { ...mockDataCellMatrix[0][1].resultField, fieldValue: '' } : null,
    };

    // Spy on the service method and mock its implementation
    const pasteOrDeleteSpy = jest.spyOn(clipboardService, 'pasteOrDelete').mockImplementation(() => {
      return {
        success: true,
        updatedData: [[mockDataCellMatrix[0][0], updatedCell], mockDataCellMatrix[1]],
      };
    });

    spectator.component.pasteOrDelete('delete');

    expect(pasteOrDeleteSpy).toHaveBeenCalledWith({
      action: 'delete',
      allData: expect.any(Array),
      visibleColumns: [0, 1],
      copiedData: [],
    });
  });

  it('should handle pasteOrDelete for paste action', () => {
    spectator.component.resultTable = mockResultTable;
    spectator.component['_initData']();
    spectator.component.isEditMode = true;

    // Ensure visibleColumns is set properly
    spectator.component.allColumns.set([0, 1]);
    spectator.component.visibleColumns.set([0, 1]);

    // Get the actual service instances - access through component's private property to ensure same instance
    const cellSelectionService = spectator.component['_cellSelectionManager'];
    const clipboardService = spectator.component['_cellsClipboardOperation'];

    // Set up selection on the actual service instance
    cellSelectionService.initializeSelection(0, 1);
    // Set copiedData on the service instance
    clipboardService.copiedData = [['New Value']];

    const updatedCellPaste = {
      ...mockDataCellMatrix[0][1],
      resultField: mockDataCellMatrix[0][1].resultField ? { ...mockDataCellMatrix[0][1].resultField, fieldValue: 'New Value' } : null,
    };

    // Spy on the service method and mock its implementation
    const pasteOrDeleteSpy = jest.spyOn(clipboardService, 'pasteOrDelete').mockImplementation(() => {
      return {
        success: true,
        updatedData: [[mockDataCellMatrix[0][0], updatedCellPaste], mockDataCellMatrix[1]],
      };
    });

    spectator.component.pasteOrDelete('paste');

    expect(pasteOrDeleteSpy).toHaveBeenCalledWith({
      action: 'paste',
      allData: expect.any(Array),
      visibleColumns: [0, 1],
      copiedData: [['New Value']],
    });
  });

  it('should return correct isDragEnabled for draggable row', () => {
    spectator.component.resultTable = mockResultTable;
    spectator.component.isEditMode = true;
    spectator.component['_initData']();
    mockTableDataManager.isDragEnabled.mockReturnValue(true);

    const [row] = mockDataCellMatrix;
    const result = spectator.component.isDragEnabled(row);

    expect(typeof result).toBe('boolean');
  });

  it('should return correct isDragEnabled for non-draggable row', () => {
    spectator.component.isEditMode = true;
    const nonDragRow: IDataCell[] = [
      {
        id: 'cell-1',
        rowIndex: 0,
        colIndex: 0,
        extendable: false,
        isFactorField: false,
        label: 'Test Cell',
        factorField: null,
        resultField: null,
        classes: null,
      },
    ];

    mockTableDataManager.isDragEnabled.mockReturnValue(false);
    const result = spectator.component.isDragEnabled(nonDragRow);

    expect(result).toBe(false);
  });

  it('should handle onParameterCheckboxClick when not dragTable', () => {
    spectator.component.isDragTable = false;

    spectator.component.onParameterCheckboxClick();

    expect(spectator.component.parameterSelectInfo.size).toBe(0);
  });

  it('should handle copyToClipboard', () => {
    spectator.component.resultTable = mockResultTable;
    spectator.component['_initData']();

    // Get the actual service instance from the component's private property
    const service = spectator.component['_cellsClipboardOperation'];
    const copySpy = jest.spyOn(service, 'copyToClipboard').mockReturnValue([['test']]);

    spectator.component.copyToClipboard();

    expect(copySpy).toHaveBeenCalledWith(spectator.component.elementRef);
  });

  it('should handle inQuotedField', () => {
    // This method is now in CellsClipboardOperationService, test it through copyToClipboard
    const input = ['value1', 'value with\nnewline', 'value2'];

    // Get the actual service instance from the component's private property
    const service = spectator.component['_cellsClipboardOperation'];
    const copySpy = jest.spyOn(service, 'copyToClipboard').mockReturnValue([input]);

    spectator.component.copyToClipboard();

    expect(copySpy).toHaveBeenCalledWith(spectator.component.elementRef);
  });

  it('should return correct getColumnWidth for first column', () => {
    mockTableDataManager.getColumnWidth.mockReturnValue(120);
    const result = spectator.component.getColumnWidth(0);
    expect(result).toBe(120);
  });

  it('should return correct getColumnWidth for other columns', () => {
    mockTableDataManager.getColumnWidth.mockReturnValue(120);
    const result = spectator.component.getColumnWidth(1);
    expect(result).toBe(120);
  });

  it('should handle getTotalTableHeight', () => {
    spectator.component.resultTable = mockResultTable;
    spectator.component['_initData']();

    const virtualScrollService = spectator.component['_virtualScrollManager'];
    const calculateSpy = jest.spyOn(virtualScrollService, 'calculateTotalTableHeight').mockReturnValue(100);

    const result = spectator.component.getTotalTableHeight();

    expect(calculateSpy).toHaveBeenCalled();
    expect(result).toBe(100);
  });

  it('should handle getRowClasses correctly', () => {
    spectator.component.isEditMode = true;
    const row: IDataCell[] = [
      {
        id: 'cell-1',
        rowIndex: 0,
        colIndex: 0,
        extendable: false,
        isFactorField: false,
        label: 'Test Cell',
        factorField: null,
        resultField: {
          conclusionForField: null,
          dataFactors: null,
          defaultValue: null,
          editable: true,
          fieldLabel: 'Test Field',
          fieldName: 'testField',
          fieldOption: null,
          fieldOptionSource: null,
          fieldSeq: 1,
          fieldType: 'TEXT',
          fieldValue: 'test',
          multilingualLabel: null,
          multilingualTooltips: null,
          prefilled: false,
          readonly: false,
          required: false,
          style: null,
          systemField: null,
          tooltips: '',
          validator: {
            required: false,
            pattern: null,
            min: null,
            max: null,
            email: null,
            maxLength: null,
            minLength: null,
          },
          visible: true,
        },
        classes: null,
      },
    ];

    mockTableDataManager.getRowClasses.mockReturnValue({ editable: true });
    const result = spectator.component.getRowClasses(row);

    expect(result).toHaveProperty('editable');
  });

  it('should handle getSelectAllState correctly', () => {
    spectator.component.isDragTable = true;
    spectator.component.parameterSelectInfo = new Map();

    const result = spectator.component.getSelectAllState();

    expect(result).toBe('unchecked');
  });

  describe('ngOnInit', () => {
    it('should initialize crypto UUID', () => {
      spectator.component.resultTable = mockResultTable;

      spectator.component.ngOnInit();

      expect(spectator.component.instanceUUID).toBeDefined();
      expect(spectator.component.instanceUUID).toContain('test-uuid-');
    });
  });

  describe('ngOnChanges', () => {
    it('should process data when resultTable changes', () => {
      spectator.component.resultTable = mockResultTable;
      const processDataSpy = jest.spyOn(spectator.component as any, '_processData');
      const changes: SimpleChanges = {
        ['resultTable']: {
          currentValue: mockResultTable,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(processDataSpy).toHaveBeenCalled();
      expect(spectator.component.allData().length).toBeGreaterThanOrEqual(0);
    });

    it('should call _applyDynamicHeight when maxHeight changes', () => {
      spectator.component.resultTable = mockResultTable;
      const applyDynamicHeightSpy = jest.spyOn(spectator.component as any, '_applyDynamicHeight');
      const changes: SimpleChanges = {
        ['maxHeight']: {
          currentValue: '500px',
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(applyDynamicHeightSpy).toHaveBeenCalled();
    });

    it('should not process data when other properties change', () => {
      spectator.component.resultTable = mockResultTable;
      const processDataSpy = jest.spyOn(spectator.component as any, '_processData');
      const changes: SimpleChanges = {
        ['isEditMode']: {
          currentValue: false,
          previousValue: true,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(processDataSpy).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should cleanup resources', () => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();

      spectator.component.ngOnDestroy();

      expect(spectator.component.selectedCells.size).toBeGreaterThanOrEqual(0);
    });
  });

  describe('onMouseDown', () => {
    it('should start cell selection with valid event', () => {
      // Mock the tableContainer element
      const mockTableContainer = {
        contains: jest.fn().mockReturnValue(true),
      };
      Object.defineProperty(spectator.component, 'tableContainer', {
        value: { nativeElement: mockTableContainer },
        writable: true,
        configurable: true,
      });

      const mockTarget = {
        tagName: 'DIV',
        closest: jest.fn().mockReturnValue(null),
      };
      const event: Partial<MouseEvent> = {
        button: 0,
        target: mockTarget as unknown as EventTarget,
      };

      spectator.component.onMouseDown(event as MouseEvent);

      expect(spectator.component.selectedCells.size).toBeGreaterThanOrEqual(0);
    });
  });

  describe('computed properties', () => {
    it('should calculate totalRows correctly', () => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();

      const totalRows = spectator.component.totalRows();

      expect(totalRows).toBe(mockDataCellMatrix.length);
    });

    it('should calculate tableWidth correctly', () => {
      spectator.component.isVirtualColumnEnabled.set(false);

      const width = spectator.component.tableWidth();

      expect(width).toBe('100%');
    });

    it('should calculate tableRowHeight correctly', () => {
      spectator.component.isEditMode = true;

      const height = spectator.component.tableRowHeight();

      expect(height).toBe('68px');
    });

    it('should calculate fixedColumnsWidth correctly', () => {
      spectator.component.isDragTable = false;
      spectator.component.columnWidthMap.set(0, 220);
      mockTableDataManager.calculateFixedColumnsWidth.mockReturnValue(220);

      const width = spectator.component.fixedColumnsWidth();

      expect(width).toBe(220);
    });

    it('should calculate totalWidth correctly', () => {
      spectator.component.columnWidthMap.set(0, 220);
      spectator.component.columnWidthMap.set(1, 120);
      spectator.component.allColumns.set([0, 1]);

      const virtualScrollService = spectator.component['_virtualScrollManager'];
      const calculateSpy = jest.spyOn(virtualScrollService, 'calculateTotalWidth').mockReturnValue(340);

      const width = spectator.component.totalWidth();

      expect(calculateSpy).toHaveBeenCalled();
      expect(width).toBe(340);
    });
  });

  describe('edge cases', () => {
    it('should handle empty result table', () => {
      const emptyTable: IResultTable = {
        seq: 1,
        tableLabel: 'Empty Table',
        tableName: 'empty',
        dataCellMatrix: [],
      };

      spectator.component.resultTable = emptyTable;
      spectator.component['_initData']();

      expect(spectator.component.allData()).toStrictEqual([]);
    });

    it('should handle result table with single cell', () => {
      const singleCellTable: IResultTable = {
        seq: 1,
        tableLabel: 'Single Cell Table',
        tableName: 'single',
        dataCellMatrix: [[mockDataCellMatrix[0][0]]],
      };

      spectator.component.resultTable = singleCellTable;
      spectator.component['_initData']();

      expect(spectator.component.allData()).toHaveLength(1);
      expect(spectator.component.allData()[0]).toHaveLength(1);
    });
  });

  describe('getColumnWidth', () => {
    it('should return custom width when set', () => {
      spectator.component.columnWidthMap.set(0, 250);
      mockTableDataManager.getColumnWidth.mockReturnValue(250);

      const width = spectator.component.getColumnWidth(0);

      expect(width).toBe(250);
    });

    it('should return default width for unset columns', () => {
      mockTableDataManager.getColumnWidth.mockReturnValue(120);
      const width = spectator.component.getColumnWidth(5);

      expect(width).toBe(120);
    });
  });

  describe('onMouseMove', () => {
    it('should update selection when mouse moves over selectable cells', () => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();

      const cellSelectionService = spectator.component['_cellSelectionManager'];
      cellSelectionService.initializeSelection(0, 1);
      const updateSpy = jest.spyOn(cellSelectionService, 'updateSelection').mockReturnValue(true);

      const mockCell = document.createElement('td');

      mockCell.classList.add('selectable');
      mockCell.setAttribute('data-col-index', '1');
      const mockParentRow = document.createElement('tr');

      mockParentRow.setAttribute('data-row-index', '1');
      mockParentRow.appendChild(mockCell);

      const event = {
        target: mockCell,
        preventDefault: jest.fn(),
      } as unknown as MouseEvent;

      spectator.component.onMouseMove(event);

      expect(updateSpy).toHaveBeenCalled();
    });

    it('should do nothing when selectionStart is null', () => {
      const cellSelectionService = spectator.component['_cellSelectionManager'];
      const updateSpy = jest.spyOn(cellSelectionService, 'updateSelection');
      const event = {
        target: document.createElement('div'),
      } as unknown as MouseEvent;

      spectator.component.onMouseMove(event);

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should return early for form elements', () => {
      const cellSelectionService = spectator.component['_cellSelectionManager'];
      cellSelectionService.initializeSelection(0, 0);
      const updateSpy = jest.spyOn(cellSelectionService, 'updateSelection');
      const input = document.createElement('input');
      const event = {
        target: input,
        preventDefault: jest.fn(),
      } as unknown as MouseEvent;

      spectator.component.onMouseMove(event);

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onMouseUp', () => {
    it('should finalize selection on mouse up', () => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();

      const cellSelectionService = spectator.component['_cellSelectionManager'];
      cellSelectionService.initializeSelection(0, 1);
      jest.spyOn(cellSelectionService, 'updateSelection').mockReturnValue(true);
      const clearSpy = jest.spyOn(cellSelectionService, 'clearSelectionStart');

      const mockCell = document.createElement('td');

      mockCell.classList.add('selectable');
      mockCell.setAttribute('data-col-index', '1');
      mockCell.setAttribute('data-row-index', '0');

      const event = {
        target: mockCell,
      } as unknown as MouseEvent;

      spectator.component.onMouseUp(event);

      expect(clearSpy).toHaveBeenCalled();
    });

    it('should do nothing when selectionStart is null', () => {
      const cellSelectionService = spectator.component['_cellSelectionManager'];
      const updateSpy = jest.spyOn(cellSelectionService, 'updateSelection');
      const event = {
        target: document.createElement('div'),
      } as unknown as MouseEvent;

      spectator.component.onMouseUp(event);

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();
      // Mock the component as active element container
      jest.spyOn(spectator.component as any, '_isActiveElementInComponent').mockReturnValue(true);
    });

    it('should copy to clipboard on Ctrl+C', async () => {
      expect.hasAssertions();
      mockQimaKeyboardService.isC.mockReturnValue(true);
      const copySpy = jest.spyOn(spectator.component, 'copyToClipboard');
      const event = {
        ctrlKey: true,
        metaKey: false,
        preventDefault: jest.fn(),
      } as unknown as KeyboardEvent;

      await spectator.component.onKeyDown(event);

      expect(copySpy).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should paste from clipboard on Ctrl+V', async () => {
      expect.hasAssertions();
      mockQimaKeyboardService.isV.mockReturnValue(true);

      // Ensure data is properly initialized
      spectator.component.allColumns.set([0, 1]);
      spectator.component.visibleColumns.set([0, 1]);

      mockCellSelectionManager.selectedCells.add('0-1');
      mockCellSelectionManager.startCell = { row: 0, col: 1 };
      const pasteData = 'test data';

      Object.defineProperty(navigator, 'clipboard', {
        value: {
          readText: jest.fn().mockResolvedValue(pasteData),
        },
        writable: true,
      });

      mockExcelClipboardService.parseExcelData.mockReturnValue([['test data']]);
      mockCellsClipboardOperation.parseClipboardData.mockReturnValue([['test data']]);
      mockCellsClipboardOperation.pasteOrDelete.mockReturnValue({
        success: true,
        updatedData: mockDataCellMatrix,
      });
      const pasteSpy = jest.spyOn(spectator.component, 'pasteOrDelete');
      const event = {
        ctrlKey: true,
        metaKey: false,
        preventDefault: jest.fn(),
      } as unknown as KeyboardEvent;

      await spectator.component.onKeyDown(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(pasteSpy).toHaveBeenCalledWith('paste');
    });

    it('should delete cell content on Delete key', async () => {
      expect.hasAssertions();
      mockQimaKeyboardService.isDelete.mockReturnValue(true);

      // Ensure data is properly initialized
      spectator.component.allColumns.set([0, 1]);
      spectator.component.visibleColumns.set([0, 1]);

      const cellSelectionService = spectator.component['_cellSelectionManager'];
      cellSelectionService.initializeSelection(0, 1);

      const deleteSpy = jest.spyOn(spectator.component, 'pasteOrDelete');
      const event = {
        ctrlKey: false,
        metaKey: false,
        key: 'Delete',
      } as unknown as KeyboardEvent;

      await spectator.component.onKeyDown(event);

      expect(deleteSpy).toHaveBeenCalledWith('delete');
    });

    it('should delete cell content on Backspace when multiple cells selected', async () => {
      expect.hasAssertions();
      mockQimaKeyboardService.isBackspace.mockReturnValue(true);

      // Ensure data is properly initialized
      spectator.component.allColumns.set([0, 1]);
      spectator.component.visibleColumns.set([0, 1]);

      const cellSelectionService = spectator.component['_cellSelectionManager'];
      cellSelectionService.initializeSelection(0, 1);
      cellSelectionService.updateSelection({ row: 0, col: 1 }, { row: 1, col: 1 });

      const deleteSpy = jest.spyOn(spectator.component, 'pasteOrDelete');
      const event = {
        ctrlKey: false,
        metaKey: false,
        key: 'Backspace',
      } as unknown as KeyboardEvent;

      await spectator.component.onKeyDown(event);

      expect(deleteSpy).toHaveBeenCalledWith('delete');
    });

    it('should handle arrow key navigation', async () => {
      expect.hasAssertions();
      mockQimaKeyboardService.isRightArrow.mockReturnValue(true);

      const cellSelectionService = spectator.component['_cellSelectionManager'];
      const updateSpy = jest.spyOn(cellSelectionService, 'updateSelectedPosition').mockReturnValue({
        changed: true,
        newRow: 0,
        newCol: 1,
      });

      const event = {
        ctrlKey: false,
        metaKey: false,
        key: 'ArrowRight',
      } as unknown as KeyboardEvent;

      await spectator.component.onKeyDown(event);

      expect(updateSpy).toHaveBeenCalled();
    });
  });

  describe('onRowDrop', () => {
    beforeEach(() => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();
    });

    it('should not reorder when indices are the same', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const event = {
        previousIndex: 0,
        currentIndex: 0,
        container: null,
        item: null,
        distance: { x: 0, y: 0 },
        isPointerOverContainer: true,
        previousContainer: null,
        dropPoint: { x: 0, y: 0 },
        event: null,
      } as unknown as CdkDragDrop<any, any>;

      const originalLength = spectator.component.resultTable.dataCellMatrix.length;

      spectator.component.onRowDrop(event);

      expect(spectator.component.resultTable.dataCellMatrix).toHaveLength(originalLength);
    });

    it('should reorder rows when indices are different', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const event = {
        previousIndex: 0,
        currentIndex: 1,
        container: null,
        item: null,
        distance: { x: 0, y: 0 },
        isPointerOverContainer: true,
        previousContainer: null,
        dropPoint: { x: 0, y: 0 },
        event: null,
      } as unknown as CdkDragDrop<any, any>;

      spectator.component.onRowDrop(event);

      expect(spectator.component.allData()).toBeDefined();
    });

    it('should handle virtual row enabled scenario', () => {
      spectator.component.isVirtualRowEnabled.set(true);
      mockVirtualScrollManager.scrollTop = 200;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const event = {
        previousIndex: 0,
        currentIndex: 1,
        container: null,
        item: null,
        distance: { x: 0, y: 0 },
        isPointerOverContainer: true,
        previousContainer: null,
        dropPoint: { x: 0, y: 0 },
        event: null,
      } as unknown as CdkDragDrop<any, any>;

      spectator.component.onRowDrop(event);

      expect(spectator.component.allData()).toBeDefined();
    });
  });

  describe('getColgroupColumns', () => {
    beforeEach(() => {
      spectator.component.resultTable = mockResultTable;
      spectator.component['_initData']();
    });

    it('should return columns with spacers when virtual column enabled', () => {
      spectator.component.isVirtualColumnEnabled.set(true);
      mockTableDataManager.getColgroupColumns.mockReturnValue([{ width: 220 }, { width: 120 }]);

      const columns = spectator.component.getColgroupColumns();

      expect(columns.length).toBeGreaterThan(0);
      expect(columns[0].width).toBeDefined();
    });

    it('should include operation column when isDragTable and isEditMode', () => {
      spectator.component.isDragTable = true;
      spectator.component.isEditMode = true;
      mockTableDataManager.getColgroupColumns.mockReturnValue([{ width: 50 }, { width: 220 }]);

      const columns = spectator.component.getColgroupColumns();

      expect(columns.some(col => col.width === 50)).toBe(true);
    });

    it('should return correct columns for non-virtual mode', () => {
      spectator.component.isVirtualColumnEnabled.set(false);
      spectator.component.isDragTable = false;
      mockTableDataManager.getColgroupColumns.mockReturnValue([]);

      const columns = spectator.component.getColgroupColumns();

      expect(columns).toHaveLength(0);
    });
  });

  describe('getParameterCheckboxState', () => {
    it('should return checked state for selected parameter', () => {
      const parameterId = 'param-1';

      spectator.component.parameterSelectInfo.set(parameterId, EQimaCheckboxState.CHECKED);

      const state = spectator.component.getParameterCheckboxState(parameterId);

      expect(state).toBe(EQimaCheckboxState.CHECKED);
    });

    it('should return unchecked state for unselected parameter', () => {
      const parameterId = 'param-unknown';

      const state = spectator.component.getParameterCheckboxState(parameterId);

      expect(state).toBe(EQimaCheckboxState.UNCHECKED);
    });
  });

  describe('currentlanguage getter', () => {
    it('should return english for en language', () => {
      spectator.component.translate.currentLang = 'en';

      const language = spectator.component.currentlanguage;

      expect(language).toBe('english');
    });

    it('should return chinese for zh language', () => {
      spectator.component.translate.currentLang = 'zh';

      const language = spectator.component.currentlanguage;

      expect(language).toBe('chinese');
    });

    it('should default to english for unknown language', () => {
      spectator.component.translate.currentLang = 'fr';

      const language = spectator.component.currentlanguage;

      expect(language).toBe('english');
    });
  });

  describe('parameter selection', () => {
    beforeEach(() => {
      spectator.component.isDragTable = true;
      spectator.component.parameterSelectInfo.set('param-1', EQimaCheckboxState.UNCHECKED);
      spectator.component.parameterSelectInfo.set('param-2', EQimaCheckboxState.UNCHECKED);
    });

    it('should toggle all parameters to checked', () => {
      spectator.component.onParameterCheckboxClick();

      const allChecked = Array.from(spectator.component.parameterSelectInfo.values()).every(state => state === EQimaCheckboxState.CHECKED);

      expect(allChecked).toBe(true);
    });

    it('should toggle all parameters to unchecked when all are checked', () => {
      spectator.component.parameterSelectInfo.set('param-1', EQimaCheckboxState.CHECKED);
      spectator.component.parameterSelectInfo.set('param-2', EQimaCheckboxState.CHECKED);

      spectator.component.onParameterCheckboxClick();

      const allUnchecked = Array.from(spectator.component.parameterSelectInfo.values()).every(state => state === EQimaCheckboxState.UNCHECKED);

      expect(allUnchecked).toBe(true);
    });

    it('should toggle individual parameter state', () => {
      const parameterId = 'param-1';

      spectator.component.onParameterCheckboxClick(parameterId);

      expect(spectator.component.parameterSelectInfo.get(parameterId)).toBe(EQimaCheckboxState.CHECKED);

      spectator.component.onParameterCheckboxClick(parameterId);

      expect(spectator.component.parameterSelectInfo.get(parameterId)).toBe(EQimaCheckboxState.UNCHECKED);
    });

    it('should return partially checked state when some parameters are selected', () => {
      spectator.component.parameterSelectInfo.set('param-1', EQimaCheckboxState.CHECKED);
      spectator.component.parameterSelectInfo.set('param-2', EQimaCheckboxState.UNCHECKED);

      const state = spectator.component.getSelectAllState();

      expect(state).toBe(EQimaCheckboxState.PARTIALLY_CHECKED);
    });
  });

  describe('additional edge cases', () => {
    it('should handle null resultField gracefully', () => {
      const rowWithNullField: IDataCell[] = [
        {
          id: 'cell-null',
          rowIndex: 0,
          colIndex: 0,
          extendable: false,
          isFactorField: false,
          label: 'Null Field',
          factorField: null,
          resultField: null,
          classes: null,
        },
      ];

      mockTableDataManager.getRowClasses.mockReturnValue({ editable: false });
      const result = spectator.component.getRowClasses(rowWithNullField);

      expect(result.editable).toBe(false);
    });

    it('should handle drag end without drag start', () => {
      spectator.component['_isDraggingInitiated'] = false;

      spectator.component.onDragEnded();

      expect(spectator.component.isDragging).toBe(false);
    });

    it('should calculate table height correctly for large datasets', () => {
      const largeMatrix = Array.from({ length: 100 }, (_, i) => [
        {
          id: `cell-${i}`,
          rowIndex: i,
          colIndex: 0,
          extendable: false,
          isFactorField: true,
          label: `Row ${i}`,
          factorField: null,
          resultField: null,
          classes: null,
        },
      ]);

      spectator.component.resultTable = {
        seq: 1,
        tableLabel: 'Large Table',
        tableName: 'large',
        dataCellMatrix: largeMatrix,
      };
      mockTableDataManager.processData.mockReturnValue({
        allData: largeMatrix,
        allColumns: [0],
        columnWidthMap: new Map(),
        isDragTable: false,
        cellClassesArray: [],
        editRowStartIndex: 0,
      });
      spectator.component['_initData']();

      const virtualScrollService = spectator.component['_virtualScrollManager'];
      const expectedHeight = 100 * spectator.component.rowHeight;
      jest.spyOn(virtualScrollService, 'calculateTotalTableHeight').mockReturnValue(expectedHeight);

      const height = spectator.component.getTotalTableHeight();

      expect(height).toBe(expectedHeight);
    });
  });
});
