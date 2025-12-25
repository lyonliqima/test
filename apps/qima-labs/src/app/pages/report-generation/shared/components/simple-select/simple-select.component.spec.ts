import { SimpleSelectComponent } from './simple-select.component';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('simpleSelectComponent', () => {
  let spectator: Spectator<SimpleSelectComponent>;

  const createComponent = createComponentFactory({
    component: SimpleSelectComponent,
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize component properties correctly', () => {
    expect(spectator.component.options).toStrictEqual([]);
    expect(spectator.component.isDisabled).toBe(false);
    expect(spectator.component.placeholder).toBe('');
    expect(spectator.component.dropdownWidth).toBeUndefined();
    expect(spectator.component.isOpen).toBe(false);
    expect(spectator.component.value).toBe('');
    expect(spectator.component.searchText).toBe('');
    expect(spectator.component.filteredOptions).toStrictEqual([]);
    expect(spectator.component.overlayPositions).toBeDefined();
    expect(spectator.component.overlayPositions).toHaveLength(2);
  });

  it('should call markForCheck on ngAfterViewInit', () => {
    const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
    spectator.component.ngAfterViewInit();
    expect(markForCheckSpy).toHaveBeenCalledWith();
  });

  describe('controlValueAccessor methods', () => {
    it('should write value and update searchText', () => {
      const filterOptionsSpy = jest.spyOn(spectator.component as any, '_filterOptions');
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.writeValue('test value');
      expect(spectator.component.value).toBe('test value');
      expect(spectator.component.searchText).toBe('test value');
      expect(filterOptionsSpy).toHaveBeenCalledWith();
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should write empty value when null is provided', () => {
      spectator.component.writeValue(null as unknown as string);
      expect(spectator.component.value).toBe('');
      expect(spectator.component.searchText).toBe('');
    });

    it('should register onChange callback', () => {
      const mockFn = jest.fn();
      spectator.component.registerOnChange(mockFn);
      (spectator.component as any)._onChange('test');
      expect(mockFn).toHaveBeenCalledWith('test');
    });

    it('should register onTouched callback', () => {
      const mockFn = jest.fn();
      spectator.component.registerOnTouched(mockFn);
      (spectator.component as any)._onTouched();
      expect(mockFn).toHaveBeenCalledWith();
    });

    it('should set disabled state', () => {
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.setDisabledState(true);
      expect(spectator.component.isDisabled).toBe(true);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });
  });

  describe('dropdown functionality', () => {
    it('should toggle dropdown when not disabled', () => {
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isDisabled = false;
      spectator.component.isOpen = false;
      spectator.component.toggleDropdown();
      expect(spectator.component.isOpen).toBe(true);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should close dropdown when toggling from open state', () => {
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isDisabled = false;
      spectator.component.isOpen = true;
      spectator.component.toggleDropdown();
      expect(spectator.component.isOpen).toBe(false);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should not toggle dropdown when disabled', () => {
      spectator.component.isDisabled = true;
      spectator.component.isOpen = false;
      spectator.component.toggleDropdown();
      expect(spectator.component.isOpen).toBe(false);
    });
  });

  describe('input handling', () => {
    it('should update searchText and filter options on input change', () => {
      const mockEvent: Partial<Event> = {
        target: { value: 'test' } as unknown as EventTarget,
      };
      const filterOptionsSpy = jest.spyOn(spectator.component as any, '_filterOptions');
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isOpen = false;
      spectator.component.onInputChange(mockEvent as Event);
      expect(spectator.component.searchText).toBe('test');
      expect(filterOptionsSpy).toHaveBeenCalledWith();
      expect(spectator.component.isOpen).toBe(true);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should open dropdown on input focus when not disabled', () => {
      const filterOptionsSpy = jest.spyOn(spectator.component as any, '_filterOptions');
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isDisabled = false;
      spectator.component.isOpen = false;
      spectator.component.onInputFocus();
      expect(spectator.component.isOpen).toBe(true);
      expect(filterOptionsSpy).toHaveBeenCalledWith();
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should not open dropdown on input focus when disabled', () => {
      spectator.component.isDisabled = true;
      spectator.component.isOpen = false;
      spectator.component.onInputFocus();
      expect(spectator.component.isOpen).toBe(false);
    });
  });

  describe('option selection', () => {
    it('should select option and close dropdown', () => {
      const option = { optionValue: 'test option' };
      const mockOnChange = jest.fn();
      const mockOnTouched = jest.fn();
      (spectator.component as any)._onChange = mockOnChange;
      (spectator.component as any)._onTouched = mockOnTouched;
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isDisabled = false;
      spectator.component.isOpen = true;
      spectator.component.selectOption(option);
      expect(spectator.component.value).toBe('test option');
      expect(spectator.component.searchText).toBe('test option');
      expect(mockOnChange).toHaveBeenCalledWith('test option');
      expect(mockOnTouched).toHaveBeenCalledWith();
      expect(spectator.component.isOpen).toBe(false);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should not select option when disabled', () => {
      const option = { optionValue: 'test option' };
      const mockOnChange = jest.fn();
      (spectator.component as any)._onChange = mockOnChange;
      spectator.component.isDisabled = true;
      spectator.component.value = '';
      spectator.component.selectOption(option);
      expect(spectator.component.value).toBe('');
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('click outside handling', () => {
    it('should close dropdown when clicking outside', () => {
      const mockEvent: Partial<MouseEvent> = {
        target: document.createElement('div') as EventTarget,
      };
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isOpen = true;
      spectator.component.onClickOutside(mockEvent as MouseEvent);
      expect(spectator.component.isOpen).toBe(false);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should not close dropdown when clicking inside', () => {
      const mockElement = document.createElement('div');
      spectator.component['_elementRef'].nativeElement.appendChild(mockElement);
      const mockEvent: Partial<MouseEvent> = {
        target: mockElement as EventTarget,
      };
      spectator.component.isOpen = true;
      spectator.component.onClickOutside(mockEvent as MouseEvent);
      expect(spectator.component.isOpen).toBe(true);
    });

    it('should not close dropdown when clicking on overlay', () => {
      const mockElement = document.createElement('div');
      spectator.component.overlay = {
        overlayRef: {
          overlayElement: mockElement,
        },
      } as any;
      const mockEvent: Partial<MouseEvent> = {
        target: mockElement as EventTarget,
      };
      spectator.component.isOpen = true;
      spectator.component.onClickOutside(mockEvent as MouseEvent);
      expect(spectator.component.isOpen).toBe(true);
    });
  });

  describe('scroll and resize handling', () => {
    it('should close dropdown on scroll when open', () => {
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isOpen = true;
      spectator.component.onScrollOrResize();
      expect(spectator.component.isOpen).toBe(false);
      expect(markForCheckSpy).toHaveBeenCalledWith();
    });

    it('should not call markForCheck on scroll when dropdown is closed', () => {
      const markForCheckSpy = jest.spyOn(spectator.component['_cdr'], 'markForCheck');
      spectator.component.isOpen = false;
      spectator.component.onScrollOrResize();
      expect(markForCheckSpy).not.toHaveBeenCalled();
    });
  });

  describe('filter options', () => {
    beforeEach(() => {
      spectator.component.options = [{ optionValue: 'Apple' }, { optionValue: 'Banana' }, { optionValue: 'Cherry' }, { optionValue: 'Date' }];
    });

    it('should show all options when search text is empty', () => {
      spectator.component.searchText = '';
      (spectator.component as any)._filterOptions();
      expect(spectator.component.filteredOptions).toHaveLength(4);
    });

    it('should filter options based on search text', () => {
      spectator.component.searchText = 'an';
      (spectator.component as any)._filterOptions();
      expect(spectator.component.filteredOptions).toHaveLength(1);
      expect(spectator.component.filteredOptions[0].optionValue).toBe('Banana');
    });

    it('should filter options case-insensitively', () => {
      spectator.component.searchText = 'CHERRY';
      (spectator.component as any)._filterOptions();
      expect(spectator.component.filteredOptions).toHaveLength(1);
      expect(spectator.component.filteredOptions[0].optionValue).toBe('Cherry');
    });

    it('should return empty array when no options match', () => {
      spectator.component.searchText = 'xyz';
      (spectator.component as any)._filterOptions();
      expect(spectator.component.filteredOptions).toHaveLength(0);
    });

    it('should show all options when search text is only whitespace', () => {
      spectator.component.searchText = '   ';
      (spectator.component as any)._filterOptions();
      expect(spectator.component.filteredOptions).toHaveLength(4);
    });
  });

  describe('integration tests', () => {
    it('should filter and select option in a complete flow', () => {
      spectator.component.options = [{ optionValue: 'Apple' }, { optionValue: 'Banana' }, { optionValue: 'Cherry' }];
      const mockOnChange = jest.fn();
      (spectator.component as any)._onChange = mockOnChange;
      spectator.component.writeValue('');
      const mockEvent: Partial<Event> = {
        target: { value: 'ban' } as unknown as EventTarget,
      };
      spectator.component.onInputChange(mockEvent as Event);
      expect(spectator.component.filteredOptions).toHaveLength(1);
      expect(spectator.component.filteredOptions[0].optionValue).toBe('Banana');
      spectator.component.selectOption(spectator.component.filteredOptions[0]);
      expect(spectator.component.value).toBe('Banana');
      expect(mockOnChange).toHaveBeenCalledWith('Banana');
      expect(spectator.component.isOpen).toBe(false);
    });

    it('should handle disabled state throughout the flow', () => {
      spectator.component.options = [{ optionValue: 'Apple' }, { optionValue: 'Banana' }];
      spectator.component.setDisabledState(true);
      spectator.component.toggleDropdown();
      expect(spectator.component.isOpen).toBe(false);
      spectator.component.onInputFocus();
      expect(spectator.component.isOpen).toBe(false);
      const option = { optionValue: 'Apple' };
      spectator.component.selectOption(option);
      expect(spectator.component.value).toBe('');
    });
  });
});
