import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, forwardRef, HostListener, Input, Output, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface ISimpleSelectOption {
  optionValue: string;
}

@Component({
  selector: 'app-simple-select',
  templateUrl: './simple-select.component.html',
  styleUrls: ['./simple-select.component.scss'],
  standalone: true,
  imports: [CommonModule, OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof SimpleSelectComponent => SimpleSelectComponent),
      multi: true,
    },
  ],
})
export class SimpleSelectComponent implements ControlValueAccessor, AfterViewInit {
  /**
   * @description
   * List of options to display in the dropdown
   * @type {ISimpleSelectOption[]}
   * @default []
   */
  @Input('simpleSelectOptions')
  public options: ISimpleSelectOption[] = [];

  /**
   * Whether the select is disabled
   * @type {boolean}
   * @default false
   */

  @Input('simpleSelectDisabled')
  public isDisabled = false;

  /**
   * Placeholder text for the input field
   * @type {string}
   * @default ''
   */
  @Input('simpleSelectPlaceholderText')
  public placeholder = '';

  /**
   * Custom width for the dropdown (optional)
   * @type {string}
   * default undefined
   */
  @Input('simpleSelectCustomDropdownWidth')
  public dropdownWidth?: string;

  /**
   * Event emitted when the search text changes
   * @type {EventEmitter<string>}
   */
  @Output('simpleSelectSearchTextChange')
  public readonly searchTextChange = new EventEmitter<string>();

  @ViewChild(CdkConnectedOverlay) public overlay?: CdkConnectedOverlay;
  @ViewChild(CdkOverlayOrigin, { static: true, read: CdkOverlayOrigin }) public overlayOrigin!: CdkOverlayOrigin;

  public isOpen = false;
  public value = '';
  public searchText = '';
  public filteredOptions: ISimpleSelectOption[] = [];

  public readonly overlayPositions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 4,
    },
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'bottom',
      offsetY: -4,
    },
  ];

  public get overlayWidth(): number | string {
    if (this.dropdownWidth) {
      return this.dropdownWidth;
    }

    return this.overlayOrigin?.elementRef?.nativeElement?.offsetWidth || 'auto';
  }

  public constructor(
    private readonly _elementRef: ElementRef,
    private readonly _cdr: ChangeDetectorRef
  ) {}

  public ngAfterViewInit(): void {
    this._cdr.markForCheck();
  }

  public writeValue(value: string): void {
    this.value = value || '';
    this.searchText = value || '';
    this._filterOptions();
    this._cdr.markForCheck();
  }

  public registerOnChange(fn: (value: string) => void): void {
    this._onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this._onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    this._cdr.markForCheck();
  }

  public toggleDropdown(): void {
    if (!this.isDisabled) {
      this.isOpen = !this.isOpen;
      this._cdr.markForCheck();
    }
  }

  public onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.searchText = input.value;
    this.searchTextChange.emit(this.searchText);
    this._filterOptions();

    if (!this.isOpen) {
      this.isOpen = true;
    }

    this._cdr.markForCheck();
  }

  public onInputFocus(): void {
    if (!this.isDisabled) {
      this.isOpen = true;
      this._filterOptions();
      this._cdr.markForCheck();
    }
  }

  public onInputClick(event: MouseEvent): void {
    // Skip if right mouse button is pressed
    if (event.button === 2) {
      event.preventDefault();

      return;
    }

    this.onInputFocus();
  }

  /**
   * Select an option from the dropdown
   * @param {ISimpleSelectOption} option - The option to select
   * @param {MouseEvent} [event] - Optional mouse event
   */
  public selectOption(option: ISimpleSelectOption, event?: MouseEvent): void {
    // Block right-click on option selection
    if (event && event.button === 2) {
      event.preventDefault();

      return;
    }

    if (!this.isDisabled) {
      this.value = option.optionValue;
      this.searchText = option.optionValue;
      this._onChange(this.value);
      this._onTouched();
      this.isOpen = false;
      this._cdr.markForCheck();
    }
  }

  @HostListener('document:click', ['$event'])
  public onClickOutside(event: MouseEvent): void {
    const target = event.target as Node;
    const isClickedInside = this._elementRef.nativeElement.contains(target);
    const isClickedInOverlay = this.overlay?.overlayRef?.overlayElement?.contains(target);

    if (!isClickedInside && !isClickedInOverlay) {
      this.isOpen = false;
      this._cdr.markForCheck();
    }
  }

  @HostListener('window:scroll', ['$event'])
  @HostListener('window:resize', ['$event'])
  public onScrollOrResize(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this._cdr.markForCheck();
    }
  }

  private _filterOptions(): void {
    if (!this.searchText || this.searchText.trim() === '') {
      this.filteredOptions = [...this.options];
    } else {
      const searchLower = this.searchText.toLowerCase();

      this.filteredOptions = this.options.filter((option): boolean => option.optionValue.toLowerCase().includes(searchLower));
    }
  }

  private _onChange: (value: string) => void = (): void => {
    // Callback function to be set by registerOnChange
  };

  private _onTouched: () => void = (): void => {
    // Callback function to be set by registerOnTouched
  };
}
