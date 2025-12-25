import { TransferTableSideState } from './transfer-table-side-state.class';
import { ColorfulLabelComponent } from '@qima-labs/app/shared/components/colorful-label/colorful-label.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaIconName, QimaAutoTooltipDirectiveModule, QimaIconModule, QimaInputCheckboxModule, QimaInputTextModule } from '@qima/ngx-qima';

/**
 * Base interface for table item data
 * @description Components can pass any type that extends this interface
 */
export interface ITransferTableItem {
  [key: string]: unknown;

  id: string;
}

/**
 * Interface for table column definition
 */
export interface ITransferTableColumn {
  key: string;
  label: string;
  minWidth?: string;
  sortable?: boolean;
  width?: string;
}

@Component({
  selector: 'app-transfer-table',
  imports: [
    CommonModule,
    FormsModule,
    QimaInputTextModule,
    QimaInputCheckboxModule,
    QimaIconModule,
    EmptyContentModule,
    TranslateModule,
    ColorfulLabelComponent,
    QimaAutoTooltipDirectiveModule,
  ],
  templateUrl: './transfer-table.component.html',
  styleUrl: './transfer-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('slideOutRight', [
      transition(':leave', [
        style({
          transform: 'translateX(0)',
          opacity: 1,
        }),
        animate('300ms ease-out', style({ transform: 'translateX(100%)', opacity: 0 })),
      ]),
    ]),
    trigger('slideOutLeft', [
      transition(':leave', [
        style({
          transform: 'translateX(0)',
          opacity: 1,
        }),
        animate('300ms ease-out', style({ transform: 'translateX(-100%)', opacity: 0 })),
      ]),
    ]),
    trigger('slideInRight', [
      transition(':enter', [
        style({
          transform: 'translateX(-100%)',
          opacity: 0,
        }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
    ]),
    trigger('slideInLeft', [
      transition(':enter', [
        style({
          transform: 'translateX(100%)',
          opacity: 0,
        }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
      ]),
    ]),
  ],
})
export class TransferTableComponent implements OnInit, OnChanges {
  /**
   * @description
   * Source data list for left table
   * @type { ITransferTableItem[] }
   * @default []
   */
  @Input('transferTableLeftSourceData')
  public leftSourceData: ITransferTableItem[] = [];

  /**
   * @description
   * Target data list for right table
   * @type { ITransferTableItem[] }
   * @default []
   */
  @Input('transferTableRightSourceData')
  public rightSourceData: ITransferTableItem[] = [];

  /**
   * @description
   * Column definitions for left table
   * @type { ITransferTableColumn[] }
   * @default []
   */
  @Input('transferTableLeftColumns')
  public leftColumns: ITransferTableColumn[] = [];

  /**
   * @description
   * Column definitions for right table
   * @type { ITransferTableColumn[] }
   * @default []
   */
  @Input('transferTableRightColumns')
  public rightColumns: ITransferTableColumn[] = [];

  /**
   * @description
   * Title for the target list
   * @type { string }
   * @default 'Selected test list'
   */
  @Input('transferTableTargetTitle')
  public targetTitle: string = 'Selected test list';

  /**
   * @description
   * Field name used for comparing left table data. If empty, uses 'id' field
   * @type { string }
   * @default ''
   */
  @Input('transferTableLeftCompareKey')
  public leftCompareKey: string = '';

  /**
   * @description
   * Field name used for comparing right table data. If empty, uses 'id' field
   * @type { string }
   * @default ''
   */
  @Input('transferTableRightCompareKey')
  public rightCompareKey: string = '';

  /**
   * @description
   * Event emitted when right source data changes
   * @type { EventEmitter<ITransferTableItem[]> }
   */
  @Output('transferTableRightDataChange')
  public readonly rightDataChange = new EventEmitter<ITransferTableItem[]>();

  public leftState!: TransferTableSideState;
  public rightState!: TransferTableSideState;

  public readonly iconName = EQimaIconName;
  public backgroundImage: string = LOCAL_IMAGES.transferBackground;

  private _rightDataStore: ITransferTableItem[] = [];

  public constructor(
    public readonly qimaInputText: QimaInputService,
    public readonly qimaIcon: QimaIconService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    @Inject(DOCUMENT) private readonly _document: Document
  ) {}

  // Pre-bound methods for template context
  public readonly boundOnLeftSearch = (): void => {
    this.leftState.onSearch();
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnRightSearch = (): void => {
    this.rightState.onSearch();
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnLeftSelectAllClick = (): void => {
    this.leftState.onSelectAllClick();
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnRightSelectAllClick = (): void => {
    this.rightState.onSelectAllClick();
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnLeftSort = (columnKey: string): void => {
    this.leftState.onSort(columnKey);
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnRightSort = (columnKey: string): void => {
    this.rightState.onSort(columnKey);
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnLeftRowClick = (item: ITransferTableItem, event?: MouseEvent): void => {
    this.onLeftRowClick(item, event);
  };

  public readonly boundOnRightRowClick = (item: ITransferTableItem, event?: MouseEvent): void => {
    this.onRightRowClick(item, event);
  };

  public readonly boundOnLeftItemCheckboxClick = (id: string, isShiftKey: boolean = false): void => {
    this._clearTextSelection();
    this.leftState.onItemCheckboxClick(id, isShiftKey);
    this._changeDetectorRef.markForCheck();
  };

  public readonly boundOnRightItemCheckboxClick = (id: string, isShiftKey: boolean = false): void => {
    this._clearTextSelection();
    this.rightState.onItemCheckboxClick(id, isShiftKey);
    this._changeDetectorRef.markForCheck();
  };

  public ngOnInit(): void {
    this._initializeStates();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes.leftSourceData) {
      const rightDataIds = new Set(this._rightDataStore.map((item): string => this._getRightCompareValue(item)));

      this.leftState = new TransferTableSideState(this.leftSourceData, this.leftColumns, rightDataIds, this.leftCompareKey);
      this._changeDetectorRef.markForCheck();
    }

    if (changes.rightSourceData) {
      this._rightDataStore = [...this.rightSourceData];
      this.rightState = new TransferTableSideState(this._rightDataStore, this.rightColumns, undefined, this.rightCompareKey);
      const rightDataIds = new Set(this._rightDataStore.map((item): string => this._getRightCompareValue(item)));

      this.leftState?.updateExcludeIds(rightDataIds);
      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Get selected count for right table
   * @returns {number} Selected count
   */
  public get selectedCount(): number {
    return this._rightDataStore.length;
  }

  /**
   * Handle left table row click
   * @param {ITransferTableItem} item Table item
   * @param {MouseEvent} event Mouse event
   */
  public onLeftRowClick(item: ITransferTableItem, event?: MouseEvent): void {
    if (event?.shiftKey) {
      event.preventDefault();
      this._clearTextSelection();
    }

    this.leftState.onItemCheckboxClick(item.id, event?.shiftKey || false);
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Handle right table row click
   * @param {ITransferTableItem} item Table item
   * @param {MouseEvent} event Mouse event
   */
  public onRightRowClick(item: ITransferTableItem, event?: MouseEvent): void {
    if (event?.shiftKey) {
      event.preventDefault();
      this._clearTextSelection();
    }

    this.rightState.onItemCheckboxClick(item.id, event?.shiftKey || false);
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Move selected items from left to right
   */
  public moveToRight(): void {
    if (this.leftState.selectedIds.size === 0) {
      return;
    }

    const itemsToMove = this.leftSourceData.filter((item): boolean => this.leftState.selectedIds.has(item.id));

    this._rightDataStore = [...this._rightDataStore, ...itemsToMove];
    this.leftState.selectedIds.clear();
    this.leftState.resetLastClickedIndex();

    const rightDataIds = new Set(this._rightDataStore.map((item): string => this._getRightCompareValue(item)));

    this.leftState.updateExcludeIds(rightDataIds);
    this.rightState = new TransferTableSideState(this._rightDataStore, this.rightColumns, undefined, this.rightCompareKey);
    this.rightDataChange.emit([...this._rightDataStore]);
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Move selected items from right to left
   */
  public moveToLeft(): void {
    if (this.rightState.selectedIds.size === 0) {
      return;
    }

    this._rightDataStore = this._rightDataStore.filter((item): boolean => !this.rightState.selectedIds.has(item.id));
    this.rightState.selectedIds.clear();
    this.rightState.resetLastClickedIndex();

    const rightDataIds = new Set(this._rightDataStore.map((item): string => this._getRightCompareValue(item)));

    this.leftState.updateExcludeIds(rightDataIds);
    this.rightState = new TransferTableSideState(this._rightDataStore, this.rightColumns, undefined, this.rightCompareKey);
    this.rightDataChange.emit([...this._rightDataStore]);
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Get compare value from right table item
   * @param {ITransferTableItem} item Table item
   * @returns {string} Compare value
   * @private
   */
  private _getRightCompareValue(item: ITransferTableItem): string {
    const key = this.rightCompareKey || 'id';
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
   * Initialize left and right states
   * @private
   */
  private _initializeStates(): void {
    this._rightDataStore = [...this.rightSourceData];
    const rightDataIds = new Set(this._rightDataStore.map((item): string => this._getRightCompareValue(item)));

    this.leftState = new TransferTableSideState(this.leftSourceData, this.leftColumns, rightDataIds, this.leftCompareKey);
    this.rightState = new TransferTableSideState(this._rightDataStore, this.rightColumns, undefined, this.rightCompareKey);
  }

  /**
   * Clear text selection
   * @private
   */
  private _clearTextSelection(): void {
    const window = this._document.defaultView;

    if (window?.getSelection) {
      const selection = window.getSelection();

      if (selection) {
        selection.removeAllRanges();
      }
    }
  }
}
