import { OrderDetailComponent } from './order-detail.component';
import { OrderDetailService } from './shared/services/order-detail.service';
import { OrderDetailSubscribeService } from './shared/services/order-detail.subscrible.service';
import { IMenuItem, IMenuItemExtraIcon, IResponseMenuData } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { InstructionService } from '@qima-labs/app/pages/test-assignment/shared/components/instruction/shared/services/instruction.service';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { ISelect } from '@qsp-ui-library/models/interfaces/select.interface';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW_PROVIDERS } from '@qsp-ui-library/test/helpers/window.provider';
import { OverlayModule } from '@angular/cdk/overlay';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import { QimaDateModule, QimaKeyboardService, QimaLoggerService, QimaSnackbarService, QimaTooltipDirectiveModule } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';
import { of } from 'rxjs';

describe('OrderDetailComponent', () => {
  let spectator: Spectator<OrderDetailComponent>;
  let component: OrderDetailComponent;

  const mockMenuItems: IMenuItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      level: 0,
    },
    {
      id: 'first-page',
      label: 'First Page',
      level: 0,
      children: [
        {
          id: 'report1',
          label: 'Report 1',
          level: 1,
          children: [],
        },
      ],
    },
    {
      id: 'test-page',
      label: 'Test Page',
      level: 0,
      children: [
        {
          id: 'department1',
          label: 'Department 1',
          level: 1,
          children: [
            {
              id: 'test1',
              label: 'Test 1',
              level: 2,
            },
          ],
        },
      ],
    },
  ];

  // 模拟响应数据，根据测试需要提供必要的属性
  const mockResponseMenuData = {
    reportNumber: 'TEST-123',
    aimsOrderId: '12345',
    orderId: 'order123',
    orderStatus: 'active',
    bookedBy: 'user1',
    cs: 'cs1',
    pm: 'pm1',
    reportDeliveryMethod: null,
    sic: 'sic1',
    reports: [
      {
        id: 'report1',
        reportName: 'Report 1',
      },
    ],
    departmentTests: [
      {
        department: 'department1',
        departmentStatus: 'active',
        tests: [
          {
            testId: 'test1',
            testName: 'Test 1',
            department: 'department1',
          },
        ],
      },
    ],
  } as IResponseMenuData;

  const createComponent = createComponentFactory({
    component: OrderDetailComponent,
    imports: [...TRANSLATE_IMPORTS, CookieModule.forRoot(), QimaDateModule, OverlayModule, NoopAnimationsModule, QimaTooltipDirectiveModule],
    providers: [
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      QimaLoggerService,
      ...STORAGE_PROVIDERS,
      ...WINDOW_PROVIDERS,
      QimaSnackbarService,
      QimaKeyboardService,
      {
        provide: OrderDetailService,
        useValue: {
          menuItems: mockMenuItems,
          getOrderDetailMenuById$: jest.fn().mockReturnValue(of(mockResponseMenuData)),
        },
      },
      {
        provide: OrderDetailSubscribeService,
        useValue: {
          getReportClick$: jest.fn().mockReturnValue(of(null)),
          getSideMenu$: jest.fn().mockReturnValue(of(null)),
          getData$: jest.fn().mockReturnValue(of({})),
          getTestRejectData$: jest.fn().mockReturnValue(of(null)),
          setAllMenuData: jest.fn(),
          setSideMenu: jest.fn(),
          setTestPageHeaderData: jest.fn(),
        },
      },
      {
        provide: InstructionService,
        useValue: {
          updateAIMSOrderId: jest.fn(),
        },
      },
      {
        provide: Router,
        useValue: {
          navigate: jest.fn().mockReturnValue(Promise.resolve(true)),
          url: '/report-generation/order-detail/123/overview',
          events: of({}),
        },
      },
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            params: { id: '123' },
            queryParams: {},
          },
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    const { component: comp } = spectator;

    component = comp;
    component.menuItems = [...mockMenuItems];
    component.orderId = '123';
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('_findReportMenuPathById', () => {
    it('should find report in first-page menu', () => {
      // Act
      const result = component['_findReportMenuPathById']('report1');

      // Assert
      expect(result).toStrictEqual([
        mockMenuItems[1], // first-page menu
        mockMenuItems[1].children?.[0], // report1
      ]);
    });

    it('should find test in test-page menu', () => {
      // Act
      const result = component['_findReportMenuPathById']('test1');

      // Assert
      expect(result).toStrictEqual([
        mockMenuItems[2], // test-page menu
        mockMenuItems[2].children?.[0], // department1
        mockMenuItems[2].children?.[0].children?.[0], // test1
      ]);
    });

    it('should return null when report ID is not found', () => {
      // Act
      const result = component['_findReportMenuPathById']('nonexistent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('_findMenuItemByPath', () => {
    it('should find menu item by simple path', () => {
      // Act
      const result = component['_findMenuItemByPath']('report1', mockMenuItems[1]);

      // Assert
      expect(result).toStrictEqual([mockMenuItems[1].children?.[0]]);
    });

    it('should find menu item by nested path', () => {
      // Arrange
      const nestedMenu: IMenuItem = {
        id: 'parent',
        label: 'Parent',
        level: 0,
        children: [
          {
            id: 'child1',
            label: 'Child 1',
            level: 1,
            children: [
              {
                id: 'grandchild',
                label: 'Grandchild',
                level: 2,
                children: [],
              },
            ],
          },
        ],
      };

      // Act
      const result = component['_findMenuItemByPath']('child1/grandchild', nestedMenu);

      // Assert
      expect(result).toStrictEqual([nestedMenu.children?.[0], nestedMenu.children?.[0].children?.[0]]);
    });

    it('should return null when path is not found', () => {
      // Act
      const result = component['_findMenuItemByPath']('nonexistent', mockMenuItems[1]);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('_findMenuItemById', () => {
    it('should find direct child by ID', () => {
      // Act
      const result = component['_findMenuItemById']('report1', mockMenuItems[1]);

      // Assert
      expect(result).toStrictEqual([mockMenuItems[1].children?.[0]]);
    });

    it('should find nested child by ID', () => {
      // Act
      const result = component['_findMenuItemById']('test1', mockMenuItems[2]);

      // Assert
      expect(result).toStrictEqual([mockMenuItems[2].children?.[0], mockMenuItems[2].children?.[0].children?.[0]]);
    });

    it('should return null when ID is not found', () => {
      // Act
      const result = component['_findMenuItemById']('nonexistent', mockMenuItems[1]);

      // Assert
      expect(result).toBeNull();
    });

    it('should return null when parentMenu has no children', () => {
      const menuWithoutChildren: IMenuItem = {
        id: 'no-children',
        label: 'No Children',
        level: 0,
      };

      const result = component['_findMenuItemById']('any-id', menuWithoutChildren);

      expect(result).toBeNull();
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete destroy subject', () => {
      const destroySpy = jest.spyOn(component['_destroy$'], 'next');
      const completeSpy = jest.spyOn(component['_destroy$'], 'complete');

      component.ngOnDestroy();

      expect(destroySpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });

    it('should clear search input blur timeout if exists', () => {
      component['_searchInputBlurTimeout'] = setTimeout(() => {
        // Dummy timeout
      }, 1000);

      component.ngOnDestroy();

      expect(component['_searchInputBlurTimeout']).toBeNull();
    });
  });

  describe('onBackLabelClick', () => {
    it('should navigate to report generation when not on add or edit page', () => {
      const router = spectator.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      component.onBackLabelClick();

      expect(navigateSpy).toHaveBeenCalledWith(['report-generation']);
    });
  });

  describe('onItemSelected', () => {
    it('should update selectedMenuId', () => {
      const selectedMenu: IMenuItem = {
        id: 'test-menu',
        label: 'Test Menu',
        level: 0,
      };

      component.onItemSelected([selectedMenu]);

      expect(component.selectedMenuId).toBe('test-menu');
    });

    it('should call _navigateToMenu with selected menus', () => {
      const navigateToMenuSpy = jest.spyOn(component as any, '_navigateToMenu');
      const selectedMenus: IMenuItem[] = [mockMenuItems[0]];

      component.onItemSelected(selectedMenus);

      expect(navigateToMenuSpy).toHaveBeenCalledWith(selectedMenus);
    });
  });

  describe('onExtraIconClick', () => {
    it('should navigate to add page for addCircle icon', () => {
      const router = spectator.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');
      const icon: IMenuItemExtraIcon = {
        iconKey: 'addCircle',
        iconName: 'addCircle' as any,
      };

      component.orderId = '123';
      component.onExtraIconClick(icon);

      expect(navigateSpy).toHaveBeenCalledWith([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, '123', ERouters.ADD]);
    });
  });

  describe('onReportNumberInputChange', () => {
    it('should call filterConditionChange with trimmed value', () => {
      const filterSpy = jest.spyOn(component, 'filterConditionChange');

      component.onReportNumberInputChange('  TEST-123  ');

      expect(filterSpy).toHaveBeenCalledWith('TEST-123', 'reportNumber');
    });

    it('should not call filterConditionChange for empty value', () => {
      const filterSpy = jest.spyOn(component, 'filterConditionChange');

      component.onReportNumberInputChange('   ');

      expect(filterSpy).not.toHaveBeenCalled();
    });

    it('should not call filterConditionChange when selecting from dropdown', () => {
      component['_isSelectingFromDropdown'] = true;
      const filterSpy = jest.spyOn(component, 'filterConditionChange');

      component.onReportNumberInputChange('TEST-123');

      expect(filterSpy).not.toHaveBeenCalled();
    });
  });

  describe('filterConditionChange', () => {
    it('should emit search condition', () => {
      const nextSpy = jest.spyOn(component['_searchCondition$'], 'next');

      component.filterConditionChange('test-value', 'test-type');

      expect(nextSpy).toHaveBeenCalledWith({ value: 'test-value', type: 'test-type' });
    });
  });

  describe('onSelectReportNumber', () => {
    it('should set reportNumberSearchValue and navigate', () => {
      const navigateSpy = jest.spyOn(component as any, '_navigateToReportDetail');
      const item: ISelect = {
        label: 'TEST-123',
        value: 'TEST-123',
      };

      component.onSelectReportNumber(item);

      expect(component.reportNumberSearchValue).toBe('TEST-123');
      expect(navigateSpy).toHaveBeenCalledWith('TEST-123');
    });

    it('should not navigate when item has no value', () => {
      const navigateSpy = jest.spyOn(component as any, '_navigateToReportDetail');
      const item: ISelect = {
        label: 'TEST',
        value: '',
      };

      component.onSelectReportNumber(item);

      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSearchInputFocus', () => {
    it('should activate search input', () => {
      component.isSearchInputActive = false;

      component.onSearchInputFocus();

      expect(component.isSearchInputActive).toBe(true);
    });
  });

  describe('onSearchInputMouseEnter', () => {
    it('should activate search input', () => {
      component.isSearchInputActive = false;

      component.onSearchInputMouseEnter();

      expect(component.isSearchInputActive).toBe(true);
    });
  });

  describe('onSearchInputMouseLeave', () => {
    it('should keep search input active when interacting with dropdown', () => {
      component.isSearchInputActive = true;
      component['_isInteractingWithDropdown'] = true;

      component.onSearchInputMouseLeave();

      expect(component.isSearchInputActive).toBe(true);
    });
  });

  describe('toggleSideMenu', () => {
    it('should toggle isSideMenuCollapsed', () => {
      component.isSideMenuCollapsed = false;

      component.toggleSideMenu();

      expect(component.isSideMenuCollapsed).toBe(true);

      component.toggleSideMenu();

      expect(component.isSideMenuCollapsed).toBe(false);
    });

    it('should save collapse state to storage', () => {
      const setItemSpy = jest.spyOn(component['_storageService'], 'setItem');

      component.toggleSideMenu();

      expect(setItemSpy).toHaveBeenCalled();
    });
  });

  describe('onCollapseContainerClick', () => {
    it('should call toggleSideMenu', () => {
      const toggleSpy = jest.spyOn(component, 'toggleSideMenu');

      component.onCollapseContainerClick();

      expect(toggleSpy).toHaveBeenCalled();
    });
  });

  describe('resetFilter', () => {
    it('should reset reportNumberSearchValue', () => {
      component.reportNumberSearchValue = 'TEST-123';

      component.resetFilter();

      expect(component.reportNumberSearchValue).toBe('');
    });

    it('should call filterConditionChange', () => {
      const filterSpy = jest.spyOn(component, 'filterConditionChange');

      component.resetFilter();

      expect(filterSpy).toHaveBeenCalledWith('', 'reportNumber');
    });
  });

  describe('clearFilter', () => {
    it('should clear reportNumberSearchValue and options', () => {
      component.reportNumberSearchValue = 'TEST-123';
      component.searchReportNumberOptions = [{ label: 'TEST', value: 'TEST' }];

      component.clearFilter();

      expect(component.reportNumberSearchValue).toBe('');
      expect(component.searchReportNumberOptions).toStrictEqual([]);
    });
  });

  describe('_updateMenuSelection', () => {
    it('should update menu selection states', () => {
      const menuPath = [mockMenuItems[1], mockMenuItems[1].children?.[0]];

      component['_updateMenuSelection'](menuPath as IMenuItem[]);

      expect(mockMenuItems[1].isExpanded).toBe(true);
    });
  });

  describe('_resetMenuSelection', () => {
    it('should reset all menu isSelected states', () => {
      const menus: IMenuItem[] = [
        {
          id: 'menu1',
          label: 'Menu 1',
          level: 0,
          isSelected: true,
          children: [
            {
              id: 'child1',
              label: 'Child 1',
              level: 1,
              isSelected: true,
            },
          ],
        },
      ];

      component['_resetMenuSelection'](menus);

      expect(menus[0].isSelected).toBe(false);
      expect(menus[0].children?.[0].isSelected).toBe(false);
    });
  });

  describe('_findMenuInItems', () => {
    it('should find menu item by id', () => {
      const result = component['_findMenuInItems']('report1', mockMenuItems);

      expect(result).not.toBeNull();
      expect(result?.id).toBe('report1');
    });

    it('should return null when item not found', () => {
      const result = component['_findMenuInItems']('nonexistent', mockMenuItems);

      expect(result).toBeNull();
    });

    it('should find nested menu item', () => {
      const result = component['_findMenuInItems']('test1', mockMenuItems);

      expect(result).not.toBeNull();
      expect(result?.id).toBe('test1');
    });
  });

  describe('_resolveWhitelistedMainMenuId', () => {
    it('should return null for null input', () => {
      const result = component['_resolveWhitelistedMainMenuId'](null);

      expect(result).toBeNull();
    });

    it('should return same id if it exists in menu items', () => {
      const result = component['_resolveWhitelistedMainMenuId']('overview');

      expect(result).toBe('overview');
    });

    it('should map whitelisted routes', () => {
      const result = component['_resolveWhitelistedMainMenuId']('upload-result-table-file');

      expect(result).toBe('test-page');
    });

    it('should return original id if not in whitelist', () => {
      const result = component['_resolveWhitelistedMainMenuId']('unknown-route');

      expect(result).toBe('unknown-route');
    });
  });

  describe('_normalizeMenuItems', () => {
    it('should normalize menu items with default values', () => {
      const items: IMenuItem[] = [
        {
          id: 'test',
          label: 'Test',
          level: 0,
        },
      ];

      const result = component['_normalizeMenuItems'](items);

      expect(result[0].children).toStrictEqual([]);
      expect(result[0].extraIcons).toStrictEqual([]);
      expect(result[0].isExpanded).toBe(false);
      expect(result[0].isSelected).toBe(false);
    });

    it('should return empty array for non-array input', () => {
      const result = component['_normalizeMenuItems'](null as unknown as IMenuItem[]);

      expect(result).toStrictEqual([]);
    });

    it('should recursively normalize nested children', () => {
      const items: IMenuItem[] = [
        {
          id: 'parent',
          label: 'Parent',
          level: 0,
          children: [
            {
              id: 'child',
              label: 'Child',
              level: 1,
            },
          ],
        },
      ];

      const result = component['_normalizeMenuItems'](items);

      expect(result[0].children?.length).toBe(1);
      expect(result[0].children?.[0].children).toStrictEqual([]);
    });
  });
});
