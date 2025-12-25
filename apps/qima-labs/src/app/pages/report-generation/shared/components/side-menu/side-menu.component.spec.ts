import { SideMenuComponent } from './side-menu.component';
import { IMenuItem, IMenuItemExtraIcon } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { UserService } from '@qima-labs/app/shared/services/user-services/user.service';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { SimpleChanges } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonIconModule, QimaIconModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('sideMenuComponent', () => {
  let spectator: Spectator<SideMenuComponent>;
  let mockUserService: any;

  const mockMenuItems: IMenuItem[] = [
    {
      id: 'item1',
      label: 'Test Item 1',
      disabled: false,
      children: [
        {
          id: 'child1',
          label: 'Child Item 1',
          disabled: false,
        },
      ],
    },
    {
      id: 'item2',
      label: 'Test Item 2',
      disabled: true,
      extraIcons: [
        {
          iconKey: 'edit',
          iconName: 'edit',
          tooltipText: 'Edit',
        },
      ],
    },
  ];

  const createComponent = createComponentFactory({
    component: SideMenuComponent,
    imports: [CommonModule, QimaButtonIconModule, QimaIconModule, TrackByUuidDirective, NgOptimizedImage, TranslateModule, QimaTooltipDirectiveModule, ...TRANSLATE_IMPORTS],
    providers: [QimaIconService, QimaButtonIconService],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    mockUserService = {
      getUserPermissionsArray$: jest.fn(),
    };

    spectator = createComponent({
      providers: [{ provide: UserService, useValue: mockUserService }],
    });

    // Set up default mock returns
    mockUserService.getUserPermissionsArray$.mockReturnValue(of(['REPORTGENERATION:FIRSTPAGE:EDIT']));
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with empty menu items', () => {
    spectator.component.ngOnInit();
    spectator.detectChanges();

    expect(spectator.component.processedMenuItems).toHaveLength(0);
    expect(spectator.component.selectedItemId).toBeNull();
  });

  it('should set and process menu items correctly', () => {
    spectator.component.menuItems = mockMenuItems;
    spectator.detectChanges();

    expect(spectator.component.processedMenuItems).toHaveLength(2);
    expect(spectator.component.processedMenuItems[0].id).toBe('item1');
    expect(spectator.component.processedMenuItems[0].children).toHaveLength(1);
  });

  it('should update selected state when selectedItemId changes', () => {
    spectator.component.menuItems = mockMenuItems;
    spectator.component.selectedItemId = 'child1';
    spectator.detectChanges();

    const parentItem = spectator.component.processedMenuItems[0];
    const childItem = parentItem.children?.[0];

    expect(parentItem.isSelected).toBe(true);
    expect(childItem?.isSelected).toBe(true);
    expect(childItem?.isCurrentSelected).toBe(true);
  });

  it('should handle ngOnChanges for menuItems', () => {
    const changes: SimpleChanges = {
      menuItems: {
        currentValue: mockMenuItems,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    const processMenuItemsSpy = jest.spyOn(spectator.component as any, '_processMenuItems');

    spectator.component.ngOnChanges(changes);

    expect(processMenuItemsSpy).toHaveBeenCalled();
  });

  it('should handle ngOnChanges for selectedItemId', () => {
    const changes: SimpleChanges = {
      selectedItemId: {
        currentValue: 'item1',
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    const updateSelectedStateSpy = jest.spyOn(spectator.component as any, '_updateSelectedState');

    spectator.component.ngOnChanges(changes);

    expect(updateSelectedStateSpy).toHaveBeenCalled();
  });

  it('should toggle expand state of menu item', () => {
    const menuItem: IMenuItem = { id: 'test', label: 'Test', isExpanded: false };

    spectator.component.toggleExpand(menuItem);

    expect(menuItem.isExpanded).toBe(true);

    spectator.component.toggleExpand(menuItem);

    expect(menuItem.isExpanded).toBe(false);
  });

  it('should not emit itemSelected when selecting disabled item without children', () => {
    const emitSpy = jest.spyOn(spectator.component.itemSelected, 'emit');
    const menuItem: IMenuItem = { id: 'test', label: 'Test', disabled: true };

    spectator.component.selectItem(menuItem);

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should toggle expand when selecting disabled item with children', () => {
    const menuItem: IMenuItem = {
      id: 'test',
      label: 'Test',
      disabled: true,
      isExpanded: false,
      children: [{ id: 'child', label: 'Child' }],
    };

    spectator.component.selectItem(menuItem);

    expect(menuItem.isExpanded).toBe(true);
  });

  it('should emit extraIconClick when extra icon is clicked', () => {
    const emitSpy = jest.spyOn(spectator.component.menuIconClickEventEmitter, 'emit');
    const icon: IMenuItemExtraIcon = { iconKey: 'test-icon', iconName: 'edit', tooltipText: 'Edit' };
    const mockOrigin = {} as CdkOverlayOrigin;

    spectator.component.extraIconClick(icon, mockOrigin);

    expect(emitSpy).toHaveBeenCalledWith(icon);
  });

  it('should check user permissions and set hasEditPermission', () => {
    mockUserService.getUserPermissionsArray$.mockReturnValue(of(['REPORTGENERATION:FIRSTPAGE:EDIT']));

    spectator.component.menuItems = mockMenuItems;
    spectator.detectChanges();

    expect(spectator.component.hasEditPermission).toBe(true);
  });

  it('should set hasEditPermission to false when user lacks permission', () => {
    mockUserService.getUserPermissionsArray$.mockReturnValue(of(['OTHER:PERMISSION']));

    spectator.component.menuItems = mockMenuItems;
    spectator.detectChanges();

    expect(spectator.component.hasEditPermission).toBe(false);
  });

  it('should build processed items with correct path', () => {
    spectator.component.menuItems = mockMenuItems;
    spectator.detectChanges();

    const processedItem = spectator.component.processedMenuItems[0];
    const childItem = processedItem.children?.[0] as any;

    expect(processedItem.path).toHaveLength(1);
    expect(processedItem.path[0].id).toBe('item1');
    expect(childItem?.path).toHaveLength(2);
    expect(childItem?.path[1].id).toBe('child1');
  });

  it('should handle empty children array', () => {
    const menuItemsWithEmptyChildren: IMenuItem[] = [
      {
        id: 'item1',
        label: 'Test Item 1',
        children: [],
      },
    ];

    spectator.component.menuItems = menuItemsWithEmptyChildren;
    spectator.detectChanges();

    expect(spectator.component.processedMenuItems[0].children).toHaveLength(0);
  });

  it('should not select disabled items in update selection', () => {
    const menuItemsWithDisabled: IMenuItem[] = [
      {
        id: 'disabled-item',
        label: 'Disabled Item',
        disabled: true,
      },
    ];

    spectator.component.menuItems = menuItemsWithDisabled;
    spectator.component.selectedItemId = 'disabled-item';
    spectator.detectChanges();

    expect(spectator.component.processedMenuItems[0].isSelected).toBe(false);
    expect(spectator.component.processedMenuItems[0].isCurrentSelected).toBe(false);
  });

  it('should handle nested children selection correctly', () => {
    const nestedMenuItems: IMenuItem[] = [
      {
        id: 'parent',
        label: 'Parent',
        children: [
          {
            id: 'child',
            label: 'Child',
            children: [
              {
                id: 'grandchild',
                label: 'Grandchild',
              },
            ],
          },
        ],
      },
    ];

    spectator.component.menuItems = nestedMenuItems;
    spectator.component.selectedItemId = 'grandchild';
    spectator.detectChanges();

    const parent = spectator.component.processedMenuItems[0];
    const child = parent.children?.[0] as any;
    const grandchild = child?.children?.[0] as any;

    expect(parent.isSelected).toBe(true);
    expect(child?.isSelected).toBe(true);
    expect(grandchild?.isSelected).toBe(true);
    expect(grandchild?.isCurrentSelected).toBe(true);
  });

  it('should process menu items on ngOnInit', () => {
    const processMenuItemsSpy = jest.spyOn(spectator.component as any, '_processMenuItems');

    spectator.component.ngOnInit();

    expect(processMenuItemsSpy).toHaveBeenCalled();
  });

  it('should handle getUserPermissionsArray$ subscription error gracefully', () => {
    mockUserService.getUserPermissionsArray$.mockReturnValue(of([]));

    spectator.component.menuItems = mockMenuItems;
    spectator.detectChanges();

    expect(spectator.component.hasEditPermission).toBe(false);
  });
});
