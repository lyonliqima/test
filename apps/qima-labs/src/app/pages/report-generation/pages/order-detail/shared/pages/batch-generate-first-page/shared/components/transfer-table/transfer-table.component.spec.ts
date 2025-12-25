import { ITransferTableColumn, ITransferTableItem, TransferTableComponent } from './transfer-table.component';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { DOCUMENT } from '@angular/common';
import { SimpleChange } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('transferTableComponent', () => {
  let spectator: Spectator<TransferTableComponent>;
  let mockSelection: Selection;
  let mockDocument: Document;

  const mockLeftData: ITransferTableItem[] = [
    { id: '1', name: 'Item 1', code: 'A001' },
    { id: '2', name: 'Item 2', code: 'A002' },
    { id: '3', name: 'Item 3', code: 'A003' },
  ];

  const mockRightData: ITransferTableItem[] = [{ id: '4', name: 'Item 4', code: 'A004' }];

  const mockColumns: ITransferTableColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'code', label: 'Code', sortable: true },
  ];

  const createComponent = createComponentFactory({
    component: TransferTableComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: QimaInputService,
        useValue: {},
      },
      {
        provide: QimaIconService,
        useValue: {},
      },
      {
        provide: DOCUMENT,
        useFactory: () => mockDocument,
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    mockSelection = {
      removeAllRanges: jest.fn(),
    } as unknown as Selection;

    const mockWindow = {
      getSelection: jest.fn(() => mockSelection),
    } as unknown as Window;

    mockDocument = document.implementation.createHTMLDocument('test');
    Object.defineProperty(mockDocument, 'defaultView', {
      value: mockWindow,
      writable: true,
      configurable: true,
    });

    spectator = createComponent({
      props: {
        leftSourceData: mockLeftData,
        rightSourceData: mockRightData,
        leftColumns: mockColumns,
        rightColumns: mockColumns,
      },
    });
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize states on ngOnInit', () => {
    spectator.component.ngOnInit();
    expect(spectator.component.leftState).toBeDefined();
    expect(spectator.component.rightState).toBeDefined();
    expect(spectator.component.selectedCount).toBe(0);
  });

  it('should update leftState when leftSourceData changes', () => {
    const newData: ITransferTableItem[] = [{ id: '5', name: 'Item 5', code: 'A005' }];
    const changes = {
      leftSourceData: new SimpleChange(mockLeftData, newData, false),
    };

    spectator.component.ngOnChanges(changes);

    expect(spectator.component.leftState).toBeDefined();
    expect(spectator.component.leftState.filteredData).toHaveLength(0);
  });

  it('should update rightState when rightSourceData changes', () => {
    const newData: ITransferTableItem[] = [{ id: '6', name: 'Item 6', code: 'A006' }];
    const changes = {
      rightSourceData: new SimpleChange(mockRightData, newData, false),
    };

    spectator.component.ngOnChanges(changes);

    expect(spectator.component.rightState).toBeDefined();
    expect(spectator.component.selectedCount).toBe(0);
  });

  it('should return correct selectedCount', () => {
    spectator.component.ngOnInit();
    expect(spectator.component.selectedCount).toBe(0);
  });

  it('should handle onLeftRowClick without shift key', () => {
    spectator.component.ngOnInit();
    const [item] = mockLeftData;
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.onLeftRowClick(item);

    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should handle onLeftRowClick with shift key', () => {
    spectator.component.ngOnInit();
    const [item] = mockLeftData;
    const event = {
      shiftKey: true,
      preventDefault: jest.fn(),
    } as unknown as MouseEvent;
    const clearSelectionSpy = jest.spyOn(spectator.component as any, '_clearTextSelection');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.onLeftRowClick(item, event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(clearSelectionSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should handle onRightRowClick without shift key', () => {
    spectator.component.ngOnInit();
    const [item] = mockRightData;
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.onRightRowClick(item);

    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should handle onRightRowClick with shift key', () => {
    spectator.component.ngOnInit();
    const [item] = mockRightData;
    const event = {
      shiftKey: true,
      preventDefault: jest.fn(),
    } as unknown as MouseEvent;
    const clearSelectionSpy = jest.spyOn(spectator.component as any, '_clearTextSelection');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.onRightRowClick(item, event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(clearSelectionSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should move items to right when items are selected', () => {
    spectator.component.ngOnInit();
    spectator.component.leftState.selectedIds.add('1');
    spectator.component.leftState.selectedIds.add('2');
    const emitSpy = jest.spyOn(spectator.component.rightDataChange, 'emit');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.moveToRight();

    expect(spectator.component.selectedCount).toBe(0);
    expect(spectator.component.leftState.selectedIds.size).toBe(0);
    expect(emitSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should not move items to right when no items are selected', () => {
    spectator.component.ngOnInit();
    spectator.component.leftState.selectedIds.clear();
    const initialCount = spectator.component.selectedCount;

    spectator.component.moveToRight();

    expect(spectator.component.selectedCount).toBe(initialCount);
  });

  it('should move items to left when items are selected', () => {
    spectator.component.ngOnInit();
    spectator.component.rightState.selectedIds.add('4');
    const emitSpy = jest.spyOn(spectator.component.rightDataChange, 'emit');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.moveToLeft();

    expect(spectator.component.selectedCount).toBe(0);
    expect(spectator.component.rightState.selectedIds.size).toBe(0);
    expect(emitSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should not move items to left when no items are selected', () => {
    spectator.component.ngOnInit();
    spectator.component.rightState.selectedIds.clear();
    const initialCount = spectator.component.selectedCount;

    spectator.component.moveToLeft();

    expect(spectator.component.selectedCount).toBe(initialCount);
  });

  it('should call boundOnLeftSearch', () => {
    spectator.component.ngOnInit();
    const onSearchSpy = jest.spyOn(spectator.component.leftState, 'onSearch');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnLeftSearch();

    expect(onSearchSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnRightSearch', () => {
    spectator.component.ngOnInit();
    const onSearchSpy = jest.spyOn(spectator.component.rightState, 'onSearch');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnRightSearch();

    expect(onSearchSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnLeftSelectAllClick', () => {
    spectator.component.ngOnInit();
    const onSelectAllClickSpy = jest.spyOn(spectator.component.leftState, 'onSelectAllClick');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnLeftSelectAllClick();

    expect(onSelectAllClickSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnRightSelectAllClick', () => {
    spectator.component.ngOnInit();
    const onSelectAllClickSpy = jest.spyOn(spectator.component.rightState, 'onSelectAllClick');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnRightSelectAllClick();

    expect(onSelectAllClickSpy).toHaveBeenCalled();
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnLeftSort', () => {
    spectator.component.ngOnInit();
    const onSortSpy = jest.spyOn(spectator.component.leftState, 'onSort');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnLeftSort('name');

    expect(onSortSpy).toHaveBeenCalledWith('name');
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnRightSort', () => {
    spectator.component.ngOnInit();
    const onSortSpy = jest.spyOn(spectator.component.rightState, 'onSort');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnRightSort('name');

    expect(onSortSpy).toHaveBeenCalledWith('name');
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnLeftRowClick', () => {
    spectator.component.ngOnInit();
    const [item] = mockLeftData;
    const onLeftRowClickSpy = jest.spyOn(spectator.component, 'onLeftRowClick');

    spectator.component.boundOnLeftRowClick(item);

    expect(onLeftRowClickSpy).toHaveBeenCalledWith(item, undefined);
  });

  it('should call boundOnRightRowClick', () => {
    spectator.component.ngOnInit();
    const [item] = mockRightData;
    const onRightRowClickSpy = jest.spyOn(spectator.component, 'onRightRowClick');

    spectator.component.boundOnRightRowClick(item);

    expect(onRightRowClickSpy).toHaveBeenCalledWith(item, undefined);
  });

  it('should call boundOnLeftItemCheckboxClick', () => {
    spectator.component.ngOnInit();
    const clearSelectionSpy = jest.spyOn(spectator.component as any, '_clearTextSelection');
    const onItemCheckboxClickSpy = jest.spyOn(spectator.component.leftState, 'onItemCheckboxClick');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnLeftItemCheckboxClick('1');

    expect(clearSelectionSpy).toHaveBeenCalled();
    expect(onItemCheckboxClickSpy).toHaveBeenCalledWith('1', false);
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnLeftItemCheckboxClick with shift key', () => {
    spectator.component.ngOnInit();
    const clearSelectionSpy = jest.spyOn(spectator.component as any, '_clearTextSelection');
    const onItemCheckboxClickSpy = jest.spyOn(spectator.component.leftState, 'onItemCheckboxClick');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnLeftItemCheckboxClick('1', true);

    expect(clearSelectionSpy).toHaveBeenCalled();
    expect(onItemCheckboxClickSpy).toHaveBeenCalledWith('1', true);
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnRightItemCheckboxClick', () => {
    spectator.component.ngOnInit();
    const clearSelectionSpy = jest.spyOn(spectator.component as any, '_clearTextSelection');
    const onItemCheckboxClickSpy = jest.spyOn(spectator.component.rightState, 'onItemCheckboxClick');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnRightItemCheckboxClick('4');

    expect(clearSelectionSpy).toHaveBeenCalled();
    expect(onItemCheckboxClickSpy).toHaveBeenCalledWith('4', false);
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should call boundOnRightItemCheckboxClick with shift key', () => {
    spectator.component.ngOnInit();
    const clearSelectionSpy = jest.spyOn(spectator.component as any, '_clearTextSelection');
    const onItemCheckboxClickSpy = jest.spyOn(spectator.component.rightState, 'onItemCheckboxClick');
    const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.boundOnRightItemCheckboxClick('4', true);

    expect(clearSelectionSpy).toHaveBeenCalled();
    expect(onItemCheckboxClickSpy).toHaveBeenCalledWith('4', true);
    expect(markForCheckSpy).toHaveBeenCalled();
  });

  it('should clear text selection when window.getSelection exists', () => {
    spectator.component.ngOnInit();
    (spectator.component as any)._clearTextSelection();

    expect(mockSelection.removeAllRanges).toHaveBeenCalled();
  });

  it('should handle _clearTextSelection when window is null', () => {
    Object.defineProperty(spectator.component['_document'], 'defaultView', {
      value: null,
      writable: true,
      configurable: true,
    });
    (spectator.component as any)._clearTextSelection();

    expect(mockSelection.removeAllRanges).not.toHaveBeenCalled();
  });

  it('should handle _clearTextSelection when getSelection is not available', () => {
    Object.defineProperty(spectator.component['_document'], 'defaultView', {
      value: {} as Window,
      writable: true,
      configurable: true,
    });
    (spectator.component as any)._clearTextSelection();

    expect(mockSelection.removeAllRanges).not.toHaveBeenCalled();
  });

  it('should handle _clearTextSelection when selection is null', () => {
    Object.defineProperty(spectator.component['_document'], 'defaultView', {
      value: {
        getSelection: jest.fn(() => null),
      } as unknown as Window,
      writable: true,
      configurable: true,
    });
    (spectator.component as any)._clearTextSelection();

    expect(mockSelection.removeAllRanges).not.toHaveBeenCalled();
  });

  it('should get right compare value using id when rightCompareKey is empty', () => {
    spectator.component.rightCompareKey = '';
    const item: ITransferTableItem = { id: 'test-id', name: 'Test' };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('test-id');
  });

  it('should get right compare value using rightCompareKey', () => {
    spectator.component.rightCompareKey = 'code';
    const item: ITransferTableItem = { id: 'test-id', code: 'TEST001' };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('TEST001');
  });

  it('should return empty string when value is null', () => {
    spectator.component.rightCompareKey = 'code';
    const item: ITransferTableItem = { id: 'test-id', code: null };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('');
  });

  it('should return empty string when value is undefined', () => {
    spectator.component.rightCompareKey = 'code';
    const item: ITransferTableItem = { id: 'test-id' };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('');
  });

  it('should convert number to string for compare value', () => {
    spectator.component.rightCompareKey = 'number';
    const item: ITransferTableItem = { id: 'test-id', number: 123 };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('123');
  });

  it('should convert boolean to string for compare value', () => {
    spectator.component.rightCompareKey = 'active';
    const item: ITransferTableItem = { id: 'test-id', active: true };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('true');
  });

  it('should return empty string for unsupported value types', () => {
    spectator.component.rightCompareKey = 'object';
    const item: ITransferTableItem = { id: 'test-id', object: { key: 'value' } };
    const result = (spectator.component as any)._getRightCompareValue(item);

    expect(result).toBe('');
  });

  it('should initialize with default targetTitle', () => {
    expect(spectator.component.targetTitle).toBe('Selected test list');
  });

  it('should have correct iconName and backgroundImage', () => {
    expect(spectator.component.iconName).toBeDefined();
    expect(spectator.component.backgroundImage).toBeDefined();
  });

  it('should handle ngOnChanges with both leftSourceData and rightSourceData', () => {
    const newLeftData: ITransferTableItem[] = [{ id: '7', name: 'Item 7', code: 'A007' }];
    const newRightData: ITransferTableItem[] = [{ id: '8', name: 'Item 8', code: 'A008' }];
    const changes = {
      leftSourceData: new SimpleChange(mockLeftData, newLeftData, false),
      rightSourceData: new SimpleChange(mockRightData, newRightData, false),
    };

    spectator.component.ngOnChanges(changes);

    expect(spectator.component.leftState).toBeDefined();
    expect(spectator.component.rightState).toBeDefined();
    expect(spectator.component.selectedCount).toBe(0);
  });

  it('should update leftState excludeIds when rightSourceData changes', () => {
    spectator.component.ngOnInit();
    const updateExcludeIdsSpy = jest.spyOn(spectator.component.leftState, 'updateExcludeIds');
    const newRightData: ITransferTableItem[] = [{ id: '9', name: 'Item 9', code: 'A009' }];
    const changes = {
      rightSourceData: new SimpleChange(mockRightData, newRightData, false),
    };

    spectator.component.ngOnChanges(changes);

    expect(updateExcludeIdsSpy).toHaveBeenCalled();
  });
});
