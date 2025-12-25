import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import {
  EMenuItemDropdown,
  IIconDropdown,
  IMenuItem,
  IMenuItemExtraIcon,
  IResponseMenuDataDepartmentTest,
} from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { TestNameComponent } from '@qima-labs/app/shared/components/test-name/test-name.component';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { UserService } from '@qima-labs/app/shared/services/user-services/user.service';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { ISelect } from '@qsp-ui-library/models/interfaces/select.interface';
import { QimaBadgeService } from '@qsp-ui-library/services/exported-services/qima-badge/qima-badge.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { IQimaTreeNode, QimaBadgeModule, QimaButtonIconModule, QimaButtonModule, QimaIconModule, QimaShadowDirectiveModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';

interface MenuItemWithProcessedData extends IMenuItem {
  isCurrentSelected?: boolean;
  path: IMenuItem[];
}

/**
 * Recursively update the selected state of menu items.
 * @param {MenuItemWithProcessedData[]} items The menu items to update.
 * @param {string | null} selectedId The id of the currently selected menu item.
 * @returns {boolean} Whether any child is selected.
 */
function updateItemSelected(items: MenuItemWithProcessedData[], selectedId: string | null): boolean {
  let hasSelectedChild = false;

  items.forEach((item): void => {
    const isDirectlySelected = item.id === selectedId && !item.disabled;
    const hasSelectedChildren = item.children ? updateItemSelected(item.children as MenuItemWithProcessedData[], selectedId) : false;

    item.isSelected = isDirectlySelected || hasSelectedChildren;
    item.isCurrentSelected = isDirectlySelected && !hasSelectedChildren;
    hasSelectedChild = hasSelectedChild || item.isSelected;
  });

  return hasSelectedChild;
}

@UntilDestroy()
@Component({
  selector: 'app-side-menu',
  standalone: true,
  providers: [OrderDetailSubscribeService],
  imports: [
    CommonModule,
    QimaButtonIconModule,
    QimaIconModule,
    TrackByUuidDirective,
    NgOptimizedImage,
    TranslateModule,
    QimaTooltipDirectiveModule,
    CdkOverlayOrigin,
    CdkConnectedOverlay,
    DropdownSelectComponent,
    QimaShadowDirectiveModule,
    FormsModule,
    QimaButtonModule,
    QimaBadgeModule,
    UserPermissionDirective,
    TestNameComponent,
  ],
  templateUrl: './side-menu.component.html',
  styleUrl: './side-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  animations: [
    trigger('expandCollapse', [
      state(
        'collapsed',
        style({
          height: '0',
          opacity: '0',
          overflow: 'hidden',
        })
      ),
      state(
        'expanded',
        style({
          height: '*',
          opacity: '1',
          overflow: 'hidden',
        })
      ),
      transition('collapsed <=> expanded', animate('300ms ease')),
    ]),
  ],
})
export class SideMenuComponent implements OnInit, OnChanges {
  public processedMenuItems: MenuItemWithProcessedData[] = [];
  public originalTestPages: MenuItemWithProcessedData = { id: '', label: '', path: [] };
  @Output('sideMenuItemSelected')
  public readonly itemSelected = new EventEmitter<IMenuItem[]>();

  @Output('sideMenuExtraIconClicked')
  public readonly menuIconClickEventEmitter = new EventEmitter<IMenuItemExtraIcon>();

  public testName: string = '';
  public isQueryTestNameLoading = false;
  public iconEnum = EMenuItemDropdown;

  public departmentDropdown: ISimpleSelectItem[] = [];
  public statusDropdown: ISimpleSelectItem[] = [];
  public testNameDropdown: ISimpleSelectItem[] = [];
  public preFillTestNameDropdown: ISelect[] = [];

  public selectedDepartment: string[] = [];
  public selectedStatus: string[] = [];
  public hasEditPermission = true;
  public isDropdownOpen = false;
  public dropdownOrigin!: CdkOverlayOrigin;
  public selectedDropdown: IIconDropdown = {
    department: '',
    departmentIds: new Set(),
    status: '',
    statusIds: new Set(),
    testName: '',
    testNameIds: new Set(),
  };

  public count: number = 0;

  private _originalMenuItems: IMenuItem[] = [];

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButtonIcon: QimaButtonIconService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaBadge: QimaBadgeService,
    private readonly _userService: UserService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _subscribeService: OrderDetailSubscribeService
  ) {}

  // eslint-disable-next-line @typescript-eslint/member-ordering
  private _selectedItemId: string | null = null;

  public get selectedItemId(): string | null {
    return this._selectedItemId;
  }

  @Input('sideMenuSelectedItemId')
  public set selectedItemId(value: string | null) {
    this._selectedItemId = value;
    this._updateSelectedState();
  }

  public get filterLength(): number {
    let count = 0;

    if (this.selectedDropdown.department?.length) {
      count++;
    }

    if (this.selectedDropdown.status?.length) {
      count++;
    }

    if (this.selectedDropdown.testName?.length) {
      count++;
    }

    return count;
  }

  public getTestData(item: IMenuItem): IResponseMenuDataDepartmentTest | null {
    return (item.extraData as IResponseMenuDataDepartmentTest) || null;
  }

  public get menuItems(): IMenuItem[] {
    return this._originalMenuItems;
  }

  @Input('sideMenuItems')
  public set menuItems(value: IMenuItem[]) {
    this._originalMenuItems = value;
    this._processMenuItems();
  }

  public ngOnInit(): void {
    this._processMenuItems();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['menuItems']?.currentValue) {
      this._processMenuItems();
    }

    if (changes['selectedItemId']?.currentValue !== undefined) {
      this._updateSelectedState();
    }
  }

  public toggleExpand(item: IMenuItem): void {
    item.isExpanded = !item.isExpanded;
  }

  public selectItem(item: IMenuItem, path: IMenuItem[] = []): void {
    if (item.disabled) {
      if (item.children && item.children.length > 0) {
        item.isExpanded = !item.isExpanded;
      }

      return;
    }

    this.itemSelected.emit([...path, { id: item.id, label: item.label, extraData: item.extraData }]);
  }

  public extraIconClick(icon: IMenuItemExtraIcon, origin: CdkOverlayOrigin): void {
    this.menuIconClickEventEmitter.emit(icon);

    if (icon.showDropdown === true) {
      this.openDropdown(origin);
    }
  }

  public openDropdown(origin: CdkOverlayOrigin): void {
    this.dropdownOrigin = origin;
    this.isDropdownOpen = true;

    this._changeDetectorRef.markForCheck();
  }

  public closeDropdown(): void {
    this.isDropdownOpen = false;

    if (this.filterLength === 0) {
      this._resetFilter();
    }
  }

  public onMultiselectDone($event: string | Set<IQimaTreeNode>, field: EMenuItemDropdown): void {
    const idArray = $event ? ($event as string).split(',') : [];

    if (field === EMenuItemDropdown.DEPARTMENT) {
      this.selectedDropdown.departmentIds = new Set(idArray);
    } else if (field === EMenuItemDropdown.TEST_STATUS) {
      this.selectedDropdown.statusIds = new Set(idArray);
    } else if (field === EMenuItemDropdown.TEST_NAME) {
      this.selectedDropdown.testNameIds = new Set(idArray);
    }
  }

  public onClearClick(): void {
    this.selectedDropdown = {
      department: '',
      departmentIds: new Set(),
      status: '',
      statusIds: new Set(),
      testName: '',
      testNameIds: new Set(),
    };
    this.selectedDepartment = [];
    this.selectedStatus = [];

    this._resetFilter();

    this._changeDetectorRef.markForCheck();
  }

  public onApplyClick(): void {
    this.isDropdownOpen = false;
    const filteredData = this._filterMenuData(this.originalTestPages, this.selectedDropdown);

    if (filteredData) {
      const testPageIndex = this.processedMenuItems.findIndex((item: IMenuItem): boolean => item.id === 'test-page');

      if (testPageIndex !== -1) {
        this.processedMenuItems[testPageIndex] = filteredData;
        updateItemSelected(this.processedMenuItems, filteredData?.children?.[0]?.children?.[0]?.id || '');
        this._changeDetectorRef.markForCheck();
      }
    }

    this._changeDetectorRef.markForCheck();
  }

  private _filterMenuData(originalData: MenuItemWithProcessedData, selectedDropdown: IIconDropdown): MenuItemWithProcessedData {
    if (!selectedDropdown.department?.length && !selectedDropdown.status?.length && !selectedDropdown.testName?.length) {
      return originalData;
    }

    const filteredData = JSON.parse(JSON.stringify(originalData));

    if (selectedDropdown.department?.length) {
      filteredData.children = filteredData.children?.filter((item: { id: string }): boolean =>
        selectedDropdown.departmentIds ? selectedDropdown.departmentIds.has(item.id) : false
      );
    }

    if (filteredData.children?.length) {
      filteredData.children = filteredData.children
        .map((dept: IMenuItem): IMenuItem => {
          if (dept.children && dept.children.length > 0) {
            dept.children = dept.children?.filter((test: IMenuItem): boolean => {
              let isMatchStatus = true;
              let isMatchTestName = true;

              if (selectedDropdown.status?.length) {
                const testItem = test.extraData as IResponseMenuDataDepartmentTest;

                isMatchStatus = selectedDropdown.statusIds ? selectedDropdown.statusIds.has(testItem?.testResultStatus?.toString() || '') : true;
              }

              if (selectedDropdown.testName?.length) {
                isMatchTestName = selectedDropdown.testNameIds ? selectedDropdown.testNameIds.has(test.id) : true;
              }

              return isMatchStatus && isMatchTestName;
            });
          }

          return dept;
        })
        .filter((dept: IMenuItem): boolean => {
          return dept.children !== undefined && dept.children.length > 0;
        });
    }

    return filteredData;
  }

  private _processMenuItems(): void {
    this.processedMenuItems = this._buildProcessedItems(this._originalMenuItems, []);
    this._userService
      .getUserPermissionsArray$()
      .pipe(untilDestroyed(this))
      .subscribe((permissionsResponse: string[]): void => {
        this.hasEditPermission = permissionsResponse.includes('REPORTGENERATION:FIRSTPAGE:EDIT');
      });
    this._updateSelectedState();

    this._processIconFilterDropdownData();
    this.originalTestPages = this.processedMenuItems.find((item): boolean => item.id === 'test-page') as MenuItemWithProcessedData;
  }

  private _processIconFilterDropdownData(): void {
    const allExtraIcons = this._originalMenuItems
      .filter((item): boolean => item.id === 'test-page' && Array.isArray(item.extraIcons) && item.extraIcons.length > 0)
      .flatMap((item): IMenuItemExtraIcon[] => item.extraIcons || []);
    const allTestData = this._originalMenuItems
      .filter((item): boolean => item.id === 'test-page' && Array.isArray(item.children) && item.children.length > 0)
      .flatMap((item): IMenuItem[] => item.children || []);

    this.departmentDropdown = this._extractDropdownData(allExtraIcons, EMenuItemDropdown.DEPARTMENT);
    this.statusDropdown = this._extractStatusDropdownData(allTestData);
    this.testNameDropdown = this._extractDropdownData(allExtraIcons, EMenuItemDropdown.TEST_NAME);
  }

  private _extractDropdownData(allExtraIcons: IMenuItemExtraIcon[], dropdownId: EMenuItemDropdown): ISimpleSelectItem[] {
    return (
      allExtraIcons.find((icon): boolean => icon.iconKey === 'reFilter' && icon.showDropdown === true)?.iconDropdown?.find((dropdown): boolean => dropdown.id === dropdownId)
        ?.data || []
    );
  }

  private _extractStatusDropdownData(allTestData: IMenuItem[]): ISimpleSelectItem[] {
    // Extract unique testResultStatusText values from nested children structure
    const statusMap = new Map<number, string>();

    allTestData.forEach((department): void => {
      if (department.children && Array.isArray(department.children)) {
        department.children.forEach((test): void => {
          const testItem = test.extraData as IResponseMenuDataDepartmentTest;

          if (testItem?.testResultStatus && testItem.testResultStatusText) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
            statusMap.set(testItem.testResultStatus, testItem.testResultStatusText);
          }
        });
      }
    });

    // Convert Map to ISimpleSelectItem array
    return Array.from(statusMap.entries()).map(
      ([statusId, statusText]): ISimpleSelectItem => ({
        id: statusId.toString(),
        name: statusText,
        level: 0,
      })
    );
  }

  private _resetFilter(): void {
    const testPageIndex = this.processedMenuItems.findIndex((item: IMenuItem): boolean => item.id === 'test-page');

    if (testPageIndex !== -1) {
      this.processedMenuItems[testPageIndex] = this.originalTestPages;
      updateItemSelected(this.processedMenuItems, this._selectedItemId);
    }
  }

  private _buildProcessedItems(items: IMenuItem[], parentPath: IMenuItem[]): MenuItemWithProcessedData[] {
    return items.map((item): MenuItemWithProcessedData => {
      const currentPath = parentPath.concat([{ id: item.id, label: item.label }]);
      const processedItem: MenuItemWithProcessedData = { ...item, path: currentPath };

      if (item.children && item.children.length > 0) {
        processedItem.children = this._buildProcessedItems(item.children, currentPath);
      }

      return processedItem;
    });
  }

  private _updateSelectedState(): void {
    if (this.processedMenuItems) {
      updateItemSelected(this.processedMenuItems, this._selectedItemId);

      const selectedMenu = this._searchSelectedItem(this.processedMenuItems, this._selectedItemId || '');

      if (selectedMenu) {
        this._subscribeService.setSideMenu(selectedMenu);
      }
    }
  }

  private _searchSelectedItem(items: IMenuItem[], targetId: string): IMenuItem | null {
    const queue = [...items];

    while (queue.length > 0) {
      const current = queue.shift()!;

      if (current.id === targetId) {
        return current;
      }

      if (current.children && current.children.length > 0) {
        queue.push(...current.children);
      }
    }

    return null;
  }
}
