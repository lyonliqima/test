import { EFirstPageStatus } from '../../shared/enum/first-page-status.enum';
import {
  ReportDeliveryMethodBadgeComponent,
  ReportDeliveryMethodType,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/report-delivery-method-badge/report-delivery-method-badge.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { SideMenuComponent } from '@qima-labs/app/pages/report-generation/shared/components/side-menu/side-menu.component';
import { ETestResultStatus } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-status.enum';
import { ETestResultType } from '@qima-labs/app/pages/report-generation/shared/enum/test-result-type.enum';
import {
  EMenuItemDropdown,
  IDepartmentTest,
  IMenuItem,
  IMenuItemDropdown,
  IMenuItemExtraIcon,
  IResponseMenuData,
  IResponseMenuDataDepartmentTest,
} from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { InstructionService } from '@qima-labs/app/pages/test-assignment/shared/components/instruction/shared/services/instruction.service';
import { IMultiLinkItem } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-page-container/shared/interfaces/multi-link-item.interface';
import { TestAssignmentPageContainerComponent } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-page-container/test-assignment-page-container.component';
import { IToolbarIconItem } from '@qima-labs/app/pages/test-assignment/shared/components/test-assignment-toolbar/interfaces/toolbar-icon-item.interface';
import { AbstractFilterContainerComponent } from '@qima-labs/app/shared/components/filter-container/abstract-filter-container.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { TypeToSearchComponent } from '@qima-labs/app/shared/components/type-to-search/type-to-search.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { EDepartmentStatus } from '@qima-labs/app/shared/models/enums/department-status.enum';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { LogService } from '@qima-labs/app/shared/services/log-services/log.service';
import { AppOfficeService } from '@qima-labs/app/shared/services/office-services/app-office.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { EStorageKeys } from '@qsp-ui-library/models/enums/storage-keys.enum';
import { ISelect } from '@qsp-ui-library/models/interfaces/select.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { StorageService } from '@qsp-ui-library/services/storage-services/storage.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { NgClass, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EQimaIconName, EQimaSnackbarType, QimaButtonIconModule, QimaIconModule, QimaInputTextModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';
import { capitalize, cloneDeep } from 'lodash/index';
import { Subject, takeUntil, timer } from 'rxjs';
import { debounceTime, filter } from 'rxjs/operators';

// TODO: save for reminder
// import * as console from 'node:console';

@UntilDestroy()
@Component({
  selector: 'app-order-detail',
  standalone: true,
  providers: [LogService, OrderDetailService, TestResultService, InstructionService, UploadService],
  imports: [
    NgIf,
    NgClass,
    TestAssignmentPageContainerComponent,
    RouterOutlet,
    TranslateModule,
    QimaButtonIconModule,
    QimaTooltipDirectiveModule,
    SideMenuComponent,
    LoadingDirective,
    FormsModule,
    TypeToSearchComponent,
    QimaInputTextModule,
    QimaIconModule,
    UserPermissionDirective,
    ReportDeliveryMethodBadgeComponent,
  ],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class OrderDetailComponent extends AbstractFilterContainerComponent implements OnInit, OnDestroy {
  public testName: string = '';
  public aimsOrderUrl: string = '';
  public reportDeliveryMethod: ReportDeliveryMethodType = null;

  public orderId: string = '';
  public isFromAims: boolean = false;

  public showToolBars: IToolbarIconItem['key'][] = ['info', 'instructions', 'log'];

  public selectedMenuId: string | null = ERouters.OVERVIEW;

  public menuItems: IMenuItem[] = [];

  public isMenuDataLoading: boolean = false;

  public isOnlyShowContent: boolean = false;

  public isShowSideMenu: boolean = true;
  public isSideMenuCollapsed: boolean = false;

  public isSearchInputActive: boolean = false;
  public reportNumberSearchValue: string = '';

  public multiLink: IMultiLinkItem[] = [];

  protected readonly _destroy$ = new Subject<void>();
  private _searchInputBlurTimeout: ReturnType<typeof setTimeout> | null = null;
  private _isInteractingWithDropdown: boolean = false;
  private _isSelectingFromDropdown: boolean = false;
  private _menuData: IResponseMenuData | null = null;
  // in this list will not show side menu
  private readonly _specialPages: string[] = [
    ERouters.ADD,
    ERouters.EDIT,
    ERouters.TEST_REJECT,
    ERouters.BATCH_GENERATE_FIRST_PAGE,
    ERouters.BATCH_GENERATE_FIRST_PAGE_ADD,
    ERouters.FP_SINGLE_TEST_EDIT,
  ];

  // not in this list page, will redirect to overview page
  private readonly _routeWhitelistMap: Map<string, string> = new Map([
    [ERouters.UPLOAD_RESULT_TABLE_FILE, ERouters.TEST_PAGE],
    [ERouters.NO_RESULT_TABLE, ERouters.TEST_PAGE],
    [ERouters.TEST_RESULT_SETUP, ERouters.TEST_PAGE],
    [ERouters.TEST_APPROVAL, ERouters.TEST_PAGE],
    [ERouters.TEST_RESULT_APPROVAL_PREVIEW, ERouters.TEST_PAGE],
  ]);

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaColor: QimaColorService,
    private readonly _router: Router,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _service: OrderDetailService,
    protected readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _instructionService: InstructionService,
    public readonly appOrderService: AppOrderService,
    protected readonly _appOfficeService: AppOfficeService,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _logService: LogService,
    private readonly _translateService: TranslateService,
    protected readonly _storageService: StorageService
  ) {
    super(qimaButton, appOrderService, _appOfficeService, _changeDetectorRef);
    this.menuItems = cloneDeep(this._service.menuItems);
  }

  // Implement abstract methods from AbstractFilterContainerComponent
  public resetFilter(): void {
    this.reportNumberSearchValue = '';
    this.filterConditionChange('', 'reportNumber');
  }

  public search(): void {
    // Not needed for this component
  }

  public clearFilter(): void {
    this.reportNumberSearchValue = '';
    this.searchReportNumberOptions = [];
  }

  public setDefault(): void {
    // Not needed for this component
  }

  public override initData(): void {
    this.isSideMenuCollapsed = this._storageService.getItem(EStorageKeys.MENU_COLLAPSE) === 'true';
    this._searchCondition$
      .pipe(debounceTime(500))
      .pipe(filter((obj): boolean => obj.value.length >= 3))
      .pipe(takeUntil(this._destroy$))
      .subscribe((obj): void => {
        this.searchType(obj.value, obj.type);
      });
  }

  public ngOnInit(): void {
    // Check if current route is a special page that doesn't need menu data
    const currentRoute = this._activeRouter.snapshot;
    const fullUrl = this._router.url;
    const urlParts = fullUrl.split('?')[0].split('/');
    const mainMenuId = urlParts.length > 4 ? urlParts[4] : null;
    const isSpecialPage = mainMenuId && this._specialPages.includes(mainMenuId);

    // Initialize search functionality from AbstractFilterContainerComponent
    this.initData();

    // Always setup route ID and watch for navigation changes
    this.orderId = currentRoute.params['id'];
    this.isFromAims = coerceBooleanProperty(currentRoute.queryParams['fromAims']);
    this._watch();

    // Only initialize menu data if not on special pages
    if (!isSpecialPage) {
      this._init();
    } else {
      // For special pages, just update display mode without loading menu data
      this._updatePageDisplayMode(mainMenuId);
      this._changeDetectorRef.detectChanges();
    }
  }

  // Click back to list
  public onBackLabelClick(): void {
    const activeRoute = this._activeRouter.snapshot;

    if (
      this._router.url.includes(`/${ERouters.ADD}`) ||
      this._router.url.includes(`/${ERouters.BATCH_GENERATE_FIRST_PAGE}`) ||
      this._router.url.includes(`/${ERouters.BATCH_GENERATE_FIRST_PAGE_ADD}`)
    ) {
      void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.OVERVIEW]).then((): void => {
        location.reload();
      });
    } else if (this._router.url.includes(`/${ERouters.EDIT}`)) {
      void this._router
        .navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.FIRST_PAGE], { queryParams: { id: activeRoute.queryParams.id } })
        .then((): void => {
          location.reload();
        });
    } else if (this._router.url.includes(`/${ERouters.FP_SINGLE_TEST_EDIT}`)) {
      void this._router
        .navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.FIRST_PAGE], { queryParams: { id: activeRoute.children[0].params.reportId } })
        .then((): void => {
          location.reload();
        });
    } else if (this._router.url.includes(`/${ERouters.TEST_REJECT}`)) {
      void this._router
        .navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.TEST_APPROVAL], { queryParams: { id: activeRoute.queryParams.id } })
        .then((): void => {
          location.reload();
        });
    } else {
      void this._router.navigate([ERouters.REPORT_GENERATION]);
    }
  }

  public onItemSelected(menus: IMenuItem[]): void {
    this.selectedMenuId = menus[menus.length - 1].id;
    // Don't call setSideMenu here as _navigateToMenu will trigger it after navigation
    this._navigateToMenu(menus);
  }

  public onExtraIconClick(icon: IMenuItemExtraIcon): void {
    // Handle extra icon click
    if (icon.iconKey === 'addCircle') {
      void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.ADD]);
    } else if (icon.iconKey === 'batchAdd') {
      void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.BATCH_GENERATE_FIRST_PAGE]);
    }
  }

  public onReportNumberInputChange(value: string): void {
    const trimmedValue = value.trim();

    if (!trimmedValue || this._isSelectingFromDropdown) {
      return;
    }

    this.filterConditionChange(trimmedValue, 'reportNumber');
  }

  public filterConditionChange(value: string, type: string): void {
    this._searchCondition$.next({ value, type });
  }

  public onSelectReportNumber(item: ISelect): void {
    if (item?.value) {
      this._isSelectingFromDropdown = true;
      this.reportNumberSearchValue = item.value;
      this._navigateToReportDetail(item.value);
    }

    this._isInteractingWithDropdown = false;

    if (this._searchInputBlurTimeout) {
      clearTimeout(this._searchInputBlurTimeout);
      this._searchInputBlurTimeout = null;
    }

    const inputElement = document.querySelector('.order-detail__search-input input') as HTMLInputElement;

    if (inputElement) {
      inputElement.focus();
    }

    timer(0)
      .pipe(takeUntil(this._destroy$))
      .subscribe((): void => {
        this._isSelectingFromDropdown = false;
      });
  }

  public onSearchInputFocus(): void {
    this._activateSearchInput();
  }

  public onSearchInputBlur(): void {
    timer(250)
      .pipe(takeUntil(this._destroy$))
      .subscribe((): void => {
        const dropdownMenu = document.querySelector('.order-detail__search-input .type-to-search__menu');
        const isDropdownVisible =
          dropdownMenu && this._window.getComputedStyle(dropdownMenu).display !== 'none' && this._window.getComputedStyle(dropdownMenu).visibility !== 'hidden';
        const inputElement = document.querySelector('.order-detail__search-input input');
        const isInputFocused = inputElement === document.activeElement;

        if (!isDropdownVisible && !this._isInteractingWithDropdown && !isInputFocused) {
          this.isSearchInputActive = false;
          this._changeDetectorRef.detectChanges();
        }
      });
  }

  public onSearchInputMouseEnter(): void {
    this._activateSearchInput();
  }

  public onSearchInputMouseLeave(): void {
    if (this._isInteractingWithDropdown) {
      return;
    }

    const inputElement = document.querySelector('.order-detail__search-input input');

    if (inputElement && inputElement !== document.activeElement) {
      this.isSearchInputActive = false;
      this._changeDetectorRef.detectChanges();
    }
  }

  /**
   * handles the click event for toggling the side menu collapse/expand
   * @private
   */
  public onCollapseContainerClick(): void {
    this.toggleSideMenu();
  }

  /**
   * switch side menu collapse/expand status
   * @private
   */
  public toggleSideMenu(): void {
    this.isSideMenuCollapsed = !this.isSideMenuCollapsed;
    this._storageService.setItem(EStorageKeys.MENU_COLLAPSE, this.isSideMenuCollapsed.toString());
    this._changeDetectorRef.detectChanges();
  }

  public override ngOnDestroy(): void {
    if (this._searchInputBlurTimeout) {
      clearTimeout(this._searchInputBlurTimeout);
      this._searchInputBlurTimeout = null;
    }

    this._destroy$.next();
    this._destroy$.complete();
  }

  public override searchReportNumber(value: string): void {
    this.searchReportNumberOptions = [];
    this.isQueryReportNumberLoading = true;
    this.appOrderService
      .getReportNumbers$(value)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (data): void => {
          this.isQueryReportNumberLoading = false;

          if (data.content?.length) {
            this.searchReportNumberOptions = data.content.map((item): ISelect => this.getISelect(item as string, item as string));

            if (this.searchReportNumberOptions.length === 1 && this.searchReportNumberOptions[0].value.toLowerCase() === value.toLowerCase()) {
              const [item] = this.searchReportNumberOptions;

              this.reportNumberSearchValue = item.value;

              this.searchReportNumberOptions = [];
              this._changeDetectorRef.detectChanges();

              this._navigateToReportDetail(item.value);
            }
          }

          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this.isQueryReportNumberLoading = false;
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  /**
   * @description Handle multi-link item click
   * @param {number} event.index index
   * @param {IMultiLinkItem} event.item click item
   * @param { { index: number; item: IMultiLinkItem } } event - Event containing item and index
   */
  public onMultiLinkClick(event: { index: number; item: IMultiLinkItem }): void {
    const { item } = event;

    if (item.key === 'aims-order' && this.aimsOrderUrl) {
      this._window.open(this.aimsOrderUrl, '_blank');
    } else if (item.key === 'report-preparation') {
      const url = `${this._window.location.origin}/${ERouters.REPORT_PREPARATION}?keyword=${this.testName}`;

      this._window.open(url, '_blank');
    }
  }

  /**
   * Activates the search input by clearing blur timeout and setting active state
   * Used by both focus and mouse enter events
   * @private
   */
  private _activateSearchInput(): void {
    if (this._searchInputBlurTimeout) {
      clearTimeout(this._searchInputBlurTimeout);
      this._searchInputBlurTimeout = null;
    }

    this.isSearchInputActive = true;
    this._changeDetectorRef.detectChanges();
  }

  private _navigateToReportDetail(reportNumber: string): void {
    this.appOrderService
      .getReportDataByReportNumber$(reportNumber)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          if (response.content?.pageItems && response.content.pageItems.length > 0) {
            const [reportData] = response.content.pageItems;
            const { id } = reportData;

            if (id) {
              if (id === this.orderId) {
                this._appSnackbarService.showSnackbar('COMMON.ALREADY_ON_THIS_PAGE', EQimaSnackbarType.WARNING, 2000);
                this.isSearchInputActive = false;
                this._changeDetectorRef.detectChanges();

                return;
              }

              this._window.location.href = `/${ERouters.REPORT_GENERATION}/${ERouters.ORDER_DETAIL}/${id}/${ERouters.OVERVIEW}`;
            }
          } else {
            this._appSnackbarService.showSnackbar('COMMON.NO_DATA', EQimaSnackbarType.ERROR, 2000);
          }
        },
        error: (): void => {
          this._appSnackbarService.showSnackbar('COMMON.SERVICE_ERROR', EQimaSnackbarType.ERROR, 2000);
        },
      });
  }

  private _init(): void {
    if (this.orderId) {
      this._getMenuData(this.orderId, this.isFromAims);
    }
  }

  private _watch(): void {
    this._subscribeService
      .getReportClick$()
      .pipe(untilDestroyed(this))
      .subscribe((reportId): void => {
        if (reportId) {
          this._handleReportClick(reportId);
        }
      });

    // Listen to side menu selection changes and update log source id accordingly
    this._subscribeService
      .getSideMenu$()
      .pipe(untilDestroyed(this))
      .subscribe((menu): void => {
        if (menu?.id) {
          // When selecting a First page report (reportId) or a Test item (orderTestId),
          // use the selected leaf id as the sourceId for Process log queries
          // For overview, use the order ID instead of "overview" string
          if (menu.id === ERouters.OVERVIEW && this._menuData?.orderId) {
            this._logService.labsSourceId = this._menuData.orderId;
          } else {
            this._logService.labsSourceId = menu.id;
          }
        }
      });

    // Listen to refreshMenu parameter and handle menu refresh
    this._subscribeService
      .getData$<{ refreshMenu?: boolean }>()
      .pipe(untilDestroyed(this))
      .subscribe((data): void => {
        if (data?.refreshMenu && this.orderId) {
          this._getMenuData(this.orderId);
        }
      });

    // Listen to router events for browser back/forward navigation
    this._router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        untilDestroyed(this)
      )
      .subscribe((): void => {
        // Only update menu selection if menuItems are already loaded
        if (this.menuItems.length > 0) {
          this._navigateBasedOnCurrentRoute();
          this._changeDetectorRef.detectChanges();
        }
      });

    this._subscribeService
      .getTestRejectData$()
      .pipe(untilDestroyed(this))
      .subscribe((data): void => {
        const fullUrl = this._router.url;
        const urlParts = fullUrl.split('?')[0].split('/');
        const mainMenuId = urlParts.length > 4 ? urlParts[4] : null;

        if (data) {
          if (mainMenuId === ERouters.TEST_REJECT) {
            const title = this._translateService.instant('QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECT_REASON_TITLE');

            this.testName = `${title} - ${data?.reportName}`;
            this.aimsOrderUrl = '';
            this.multiLink = [];
          }
        } else {
          this.testName = this._menuData?.reportNumber || '';
          this.aimsOrderUrl = this._menuData?.aimsOrderUrl || '';
          this._initMultiLink();
        }

        this._changeDetectorRef.detectChanges();
      });
  }

  private _handleReportClick(reportId: string): void {
    // Find menu path with matching report ID
    const menuPath = this._findReportMenuPathById(reportId);

    if (menuPath && menuPath.length > 0) {
      this.onItemSelected(menuPath);
    }
  }

  private _findReportMenuPathById(reportId: string): IMenuItem[] | null {
    // Look for the report ID in the first-page menu's children
    const firstPageMenu = this.menuItems.find((item): boolean => item.id === ERouters.FIRST_PAGE);

    if (firstPageMenu && Array.isArray(firstPageMenu.children)) {
      const targetReport = firstPageMenu.children.find((item): boolean => item.id === reportId);

      if (targetReport) {
        // Return the complete path - parent menu and the target report
        return [firstPageMenu, targetReport];
      }
    }

    // Also check in test-page menu's nested structure
    const testPageMenu = this.menuItems.find((item): boolean => item.id === ERouters.TEST_PAGE);

    if (testPageMenu && Array.isArray(testPageMenu.children)) {
      // Loop through department categories
      for (const department of testPageMenu.children) {
        if (department && Array.isArray(department.children)) {
          // Look for the test with matching ID
          const targetTest = department.children.find((test): boolean => test.id === reportId);

          if (targetTest) {
            // Return the complete path - parent menus and the target test
            return [testPageMenu, department, targetTest];
          }
        }
      }
    }

    return null;
  }

  private _getMenuData(id: string, isFromAims?: boolean): void {
    this.isMenuDataLoading = true;
    this._service
      .getOrderDetailMenuById$(id, isFromAims)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (res): void => {
          this._subscribeService.setAllMenuData(res);
          this.testName = res.reportNumber ?? '';
          this.aimsOrderUrl = res.aimsOrderUrl ?? '';
          this.reportDeliveryMethod = res.reportDeliveryMethod ?? null;
          this.isMenuDataLoading = false;
          this._menuData = res;
          this.menuItems = cloneDeep(this._service.menuItems);
          this._handleMenuData(res);

          this._initMultiLink();

          if (res.aimsOrderId) {
            this._instructionService.updateAIMSOrderId(res.aimsOrderId);
            this._logService.aimsSourceId = res.aimsOrderId;

            // Only default to orderId when no concrete item is selected (e.g., overview)
            if (!this.selectedMenuId || this.selectedMenuId === ERouters.OVERVIEW) {
              this._logService.labsSourceId = res.orderId;
            }
          }

          if (isFromAims) {
            this.orderId = res.orderId;
            this.isFromAims = false;
            this._changeDetectorRef.markForCheck();
            void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, res.orderId, ERouters.OVERVIEW], {
              replaceUrl: true,
            });

            return;
          }

          this._navigateBasedOnCurrentRoute();
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this.isMenuDataLoading = false;
          this._changeDetectorRef.detectChanges();
        },
      });
  }

  private _navigateBasedOnCurrentRoute(): void {
    const currentRoute = this._activeRouter.snapshot;
    const { queryParams } = currentRoute;
    // use Router.url to get the full path and parse it
    const fullUrl = this._router.url;
    const urlParts = fullUrl.split('?')[0].split('/'); // remove query params and split  the path
    // URL: /report-generation/order-detail/{orderId}/{mainMenuId}
    // urlParts: ['', 'report-generation', 'order-detail', orderId, mainMenuId]
    const mainMenuId = urlParts.length > 4 ? urlParts[4] : null;

    // Update page display mode based on route
    this._updatePageDisplayMode(mainMenuId);

    if (mainMenuId) {
      // Check if it's a special page (not a menu item)
      if (this._specialPages.includes(mainMenuId)) {
        // For special pages, don't redirect - just clear menu selection
        this.selectedMenuId = null;
        this._resetMenuSelection(this.menuItems);

        return;
      }

      const effectiveMainMenuId = this._resolveWhitelistedMainMenuId(mainMenuId);
      const mainMenu = this.menuItems.find((item): boolean => item.id === effectiveMainMenuId);

      if (mainMenu) {
        let menuPath = [mainMenu];

        this.selectedMenuId = mainMenu.id;

        // check if queryParams has 'id'
        if (queryParams['id']) {
          // decodeURIComponent is used to decode the URL-encoded string
          const decodedId = decodeURIComponent(queryParams['id'] as string);
          const childMenuPath = this._findMenuItemByPath(decodedId, mainMenu);

          if (childMenuPath) {
            menuPath = [mainMenu, ...childMenuPath];
            this.selectedMenuId = childMenuPath[childMenuPath.length - 1].id;
          }
        }

        // no need to navigate again, just update the selection
        this._updateMenuSelection(menuPath);

        // Trigger setSideMenu here to notify subscribers of the currently selected menu
        const selectedLeaf = menuPath[menuPath.length - 1];

        this._subscribeService.setSideMenu(selectedLeaf);
        this._subscribeService.setTestPageHeaderData({
          orderTestId: selectedLeaf.id,
          testId: (selectedLeaf.extraData as IResponseMenuDataDepartmentTest)?.testId || '',
          testName: (selectedLeaf.extraData as IResponseMenuDataDepartmentTest)?.testName || '',
          testResultStatusText: (selectedLeaf.extraData as IResponseMenuDataDepartmentTest)?.testResultStatusText || '',
          testResultStatus: (selectedLeaf.extraData as IResponseMenuDataDepartmentTest)?.testResultStatus,
        });

        return;
      }
    }

    // if no matching route is found, navigate to the first menu item
    this._navigateToMenu([this.menuItems[0]]);
  }

  /**
   * Maps a route segment to a known menu id when it is included in the whitelist mapping.
   * If the segment already exists in `menuItems`, it will be returned unchanged.
   * @param {string | null} mainMenuId - The main menu ID to resolve
   * @returns {string | null} - The resolved menu ID or null if not found
   * @private
   */
  private _resolveWhitelistedMainMenuId(mainMenuId: string | null): string | null {
    if (!mainMenuId) {
      return null;
    }

    // If the id exists in current menu items, no conversion is needed
    const isMainMenuIdInMenu = this.menuItems.some((item): boolean => item.id === mainMenuId);

    if (isMainMenuIdInMenu) {
      return mainMenuId;
    }

    return this._routeWhitelistMap.get(mainMenuId) || mainMenuId;
  }

  private _updatePageDisplayMode(mainMenuId: string | null): void {
    // Check if current route is a special page that should hide side menu
    const isSpecialPage = mainMenuId && this._specialPages.includes(mainMenuId);

    if (mainMenuId === ERouters.ADD) {
      this.testName = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.GENERATE_FIRST_PAGE';
    } else if (mainMenuId === ERouters.EDIT) {
      this.testName = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.EDIT_FIRST_PAGE';
    } else if (mainMenuId === ERouters.BATCH_GENERATE_FIRST_PAGE || mainMenuId === ERouters.BATCH_GENERATE_FIRST_PAGE_ADD) {
      this.testName = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.TITLE';
    } else if (mainMenuId === ERouters.FP_SINGLE_TEST_EDIT) {
      this.testName = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.EDIT_TEST';
    }

    this.isOnlyShowContent = isSpecialPage || false;
    this.isShowSideMenu = !isSpecialPage;
  }

  private _findMenuItemByPath(path: string, parentMenu: IMenuItem): IMenuItem[] | null {
    // if the path contains '/', it indicates a nested path that needs to be resolved step by step
    if (path.includes('/')) {
      const pathParts = path.split('/');
      let currentMenu = parentMenu;
      const menuPath: IMenuItem[] = [];

      for (const part of pathParts) {
        if (currentMenu.children) {
          const foundChild = currentMenu.children.find((child): boolean => child.id === part);

          if (foundChild) {
            menuPath.push(foundChild);
            currentMenu = foundChild;
          } else {
            return null;
          }
        } else {
          return null;
        }
      }

      return menuPath.length > 0 ? menuPath : null;
    }

    return this._findMenuItemById(path, parentMenu);
  }

  private _findMenuItemById(id: string, parentMenu?: IMenuItem): IMenuItem[] | null {
    if (parentMenu?.children) {
      const directChild = parentMenu.children.find((child): boolean => child.id === id);

      if (directChild) {
        return [directChild];
      }

      for (const child of parentMenu.children) {
        const deepChild = this._findMenuItemById(id, child);

        if (deepChild) {
          return [child, ...deepChild];
        }
      }
    }

    return null;
  }

  private _updateMenuSelection(menuPath: IMenuItem[]): void {
    this._resetMenuSelection(this.menuItems);

    menuPath.forEach((menu, index): void => {
      const foundMenu = this._findMenuInItems(menu.id, this.menuItems);

      if (foundMenu) {
        foundMenu.isSelected = index === menuPath.length - 1;
        foundMenu.isExpanded = true;
      }
    });
  }

  private _resetMenuSelection(items: IMenuItem[]): void {
    items.forEach((item): void => {
      item.isSelected = false;

      if (item.children) {
        this._resetMenuSelection(item.children);
      }
    });
  }

  private _findMenuInItems(id: string, items: IMenuItem[]): IMenuItem | null {
    for (const item of items) {
      if (item.id === id) {
        return item;
      }

      if (item.children) {
        const found = this._findMenuInItems(id, item.children);

        if (found) {
          return found;
        }
      }
    }

    return null;
  }

  private _navigateToMenu(menus?: IMenuItem[]): void {
    if (menus && menus.length > 0) {
      const mainId = menus[0].id;

      if (menus.length === 1) {
        void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, mainId]);
      } else {
        const extraIds = menus
          .slice(1)
          .map((menu): string => menu.id)
          .join('/');
        const findObj = this._menuData?.departmentTests
          .flatMap((dept): IResponseMenuDataDepartmentTest[] => dept.tests)
          .find((test): boolean => test.orderTestId === menus[menus.length - 1].id);

        if (findObj) {
          this._routeDepartmentTest(findObj, extraIds);
        } else {
          if (mainId !== ERouters.FIRST_PAGE) {
            void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.TEST_APPROVAL], {
              queryParams: { id: extraIds },
            });
          } else {
            void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, mainId], {
              queryParams: { id: extraIds, testId: '' },
            });
          }
        }
      }

      // Note: Don't call setSideMenu here as _navigateBasedOnCurrentRoute will handle it with complete menu data
    }
  }

  //
  private _routeDepartmentTest(selectObj: IResponseMenuDataDepartmentTest | undefined, extraId: string): void {
    if (selectObj) {
      const testResultType = selectObj.testResultType as ETestResultType;

      switch (testResultType) {
        case ETestResultType.INITIAL:
          void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.TEST_RESULT_SETUP], {
            queryParams: { id: extraId, testId: selectObj.testId || '' },
          });
          break;
        case ETestResultType.GENERATE:
          void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.TEST_PAGE], {
            queryParams: { id: extraId, testId: selectObj.testId || '' },
          });
          break;
        case ETestResultType.MANUAL_UPLOAD:
          void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.UPLOAD_RESULT_TABLE_FILE], {
            queryParams: { id: extraId, testId: selectObj.testId || '' },
          });
          break;
        case ETestResultType.NO_NEED:
          void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this.orderId, ERouters.NO_RESULT_TABLE], {
            queryParams: { id: extraId, testId: selectObj.testId || '' },
          });
          break;
      }
    }
  }

  private _handleMenuData(menuData: IResponseMenuData): void {
    this.menuItems = this.menuItems.map(
      (item): IMenuItem => ({
        ...item,
        children: item.children || [],
        extraIcons: item.extraIcons || [],
      })
    );

    this.menuItems.forEach((menu): void => {
      if (menu.id === ERouters.FIRST_PAGE) {
        const deactivatedText = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.DEACTIVATED');

        menu.isExpanded = true;
        menu.children = menuData.reports.map(
          (report): IMenuItem => ({
            id: report.id,
            label: report.reportName + (report.firstPageStatusText === EFirstPageStatus.DEACTIVATED ? ` ${deactivatedText}` : ''),
            level: 1,
            children: [],
            extraIcons: [],
            icons: this._getStatusIcons(report.firstPageStatusText),
            isDeactivated: report.firstPageStatusText === EFirstPageStatus.DEACTIVATED || false,
          })
        );
      }

      if (menu.id === ERouters.TEST_PAGE) {
        menu.isExpanded = true;

        if (!Array.isArray(menu.children)) {
          menu.children = [];
        }

        const dropdownData = this._getDropdownData(menuData.departmentTests);

        menuData.departmentTests?.forEach((departmentTest): void => {
          const result = departmentTest?.tests?.map(
            (test): IMenuItem => ({
              id: test.orderTestId,
              label: test.testName,
              level: 2,
              icons: this._getTestStatusIcons(test.testResultStatus as unknown as ETestResultStatus),
              extraData: test,
              status: test.testResultStatusText,
            })
          );

          menu.children?.push({
            id: capitalize(departmentTest.department),
            label: capitalize(departmentTest.department),
            level: 1,
            children: result,
            icons: this._getDepartmentStatusIcons(departmentTest.departmentStatus),
            isExpanded: true,
            disabled: false,
            status: departmentTest.departmentStatus,
          });

          menu.extraIcons = menu.extraIcons
            ?.filter((icon): boolean => icon.iconKey === 'reFilter' && icon.showDropdown === true)
            .map(
              (icon): IMenuItemExtraIcon => ({
                ...icon,
                iconDropdown: dropdownData,
              })
            );
        });
      }
    });

    this.menuItems = [...this._normalizeMenuItems(this.menuItems)];
  }

  private _normalizeMenuItems(items: IMenuItem[]): IMenuItem[] {
    if (!Array.isArray(items)) {
      return [];
    }

    return items.map((item): IMenuItem => {
      return {
        ...item,
        id: item.id || '',
        label: item.label || '',
        level: item.level || 0,
        children: Array.isArray(item.children) ? this._normalizeMenuItems(item.children) : [],
        extraIcons: Array.isArray(item.extraIcons) ? item.extraIcons : [],
        isExpanded: item.isExpanded || false,
        isSelected: item.isSelected || false,
      };
    });
  }

  private _getStatusIcons(statusText: string | null): IMenuItemExtraIcon[] {
    if (!statusText) {
      return [];
    }

    const status = statusText as EFirstPageStatus;

    // firstPageStatus icons
    if (status === EFirstPageStatus.UNDER_REVIEW) {
      return [
        {
          iconName: EQimaIconName.AWAITING_APPROVAL,
          iconKey: 'status-icon',
          iconColor: this.qimaColor.orange.ORANGE_500,
          isShowTooltip: true,
          tooltipText: this._getFirstPageStatusI18nKey(status),
        },
      ];
    } else if (status === EFirstPageStatus.REQUIRES_RESUBMISSION) {
      return [
        {
          iconName: EQimaIconName.ERROR_FILLED,
          iconKey: 'status-icon',
          iconColor: this.qimaColor.cherry.CHERRY_500,
          isShowTooltip: true,
          tooltipText: this._getFirstPageStatusI18nKey(status),
        },
      ];
    } else if (status === EFirstPageStatus.APPROVED) {
      return [
        {
          iconName: EQimaIconName.COMPLETED_SUCCESS,
          iconKey: 'status-icon',
          iconColor: this.qimaColor.kiwi.KIWI_500,
          isShowTooltip: true,
          tooltipText: this._getFirstPageStatusI18nKey(status),
        },
      ];
    }

    return [];
  }

  private _getDepartmentStatusIcons(departmentStatus: string | null): IMenuItemExtraIcon[] {
    if (!departmentStatus) {
      return [];
    }

    // departmentStatus icons
    const status = departmentStatus as EDepartmentStatus;

    if (status === EDepartmentStatus.AWAITING_RESULT_OR_TECHNICAL_REVIEW) {
      return [
        {
          iconName: LOCAL_IMAGES.hourglass,
          iconKey: 'department-status-icon',
          iconColor: this.qimaColor.orange.ORANGE_500,
          isCustom: true,
          isShowTooltip: true,
          tooltipText: this._getDepartmentStatusI18nKey(status),
        },
      ];
    } else if (
      status === EDepartmentStatus.AWAITING_FINAL_APPROVAL ||
      status === EDepartmentStatus.GENERATING_REVIEW_FILE ||
      status === EDepartmentStatus.REVIEW_FILE_GENERATE_FAILED
    ) {
      return [
        {
          iconName: EQimaIconName.AWAITING_APPROVAL,
          iconKey: 'department-status-icon',
          iconColor: this.qimaColor.orange.ORANGE_500,
          isShowTooltip: true,
          tooltipText: this._getDepartmentStatusI18nKey(status),
        },
      ];
    } else if (status === EDepartmentStatus.FINAL_APPROVED) {
      return [
        {
          iconName: EQimaIconName.COMPLETED_SUCCESS,
          iconKey: 'department-status-icon',
          iconColor: this.qimaColor.kiwi.KIWI_500,
          isShowTooltip: true,
          tooltipText: this._getDepartmentStatusI18nKey(status),
        },
      ];
    }

    return [];
  }

  private _getTestStatusIcons(testResultStatus: ETestResultStatus | null): IMenuItemExtraIcon[] {
    if (testResultStatus === null || testResultStatus === undefined) {
      return [];
    }

    // testResultStatus icons
    if (testResultStatus === ETestResultStatus.UNDER_TECHNICAL_REVIEW) {
      return [
        {
          iconName: EQimaIconName.AWAITING_APPROVAL,
          iconKey: 'test-status-icon',
          iconColor: this.qimaColor.orange.ORANGE_500,
          isShowTooltip: true,
          tooltipText: this._getTestStatusI18nKey(testResultStatus),
        },
      ];
    } else if (testResultStatus === ETestResultStatus.REQUIRES_RESUBMISSION) {
      return [
        {
          iconName: EQimaIconName.ERROR_FILLED,
          iconKey: 'test-status-icon',
          iconColor: this.qimaColor.cherry.CHERRY_500,
          isShowTooltip: true,
          tooltipText: this._getTestStatusI18nKey(testResultStatus),
        },
      ];
    } else if (testResultStatus === ETestResultStatus.RESULT_SUBMITTED) {
      return [
        {
          iconName: EQimaIconName.COMPLETED_SUCCESS,
          iconKey: 'test-status-icon',
          iconColor: this.qimaColor.kiwi.KIWI_500,
          isShowTooltip: true,
          tooltipText: this._getTestStatusI18nKey(testResultStatus),
        },
      ];
    }

    return [];
  }

  private _getFirstPageStatusI18nKey(status: EFirstPageStatus): string {
    const map: Partial<Record<EFirstPageStatus, string>> = {
      [EFirstPageStatus.UNDER_REVIEW]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.STATUS.UNDER_REVIEW',
      [EFirstPageStatus.REQUIRES_RESUBMISSION]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.STATUS.REQUIRES_RESUBMISSION',
      [EFirstPageStatus.APPROVED]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.STATUS.APPROVED',
    };

    return map[status] ?? status;
  }

  private _getDepartmentStatusI18nKey(status: EDepartmentStatus): string {
    const map: Partial<Record<EDepartmentStatus, string>> = {
      [EDepartmentStatus.AWAITING_RESULT_OR_TECHNICAL_REVIEW]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DEPARTMENT.STATUS.AWAITING_TECH_REVIEW',
      [EDepartmentStatus.AWAITING_FINAL_APPROVAL]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DEPARTMENT.STATUS.AWAITING_FINAL_APPROVAL',
      [EDepartmentStatus.FINAL_APPROVED]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DEPARTMENT.STATUS.FINAL_APPROVED',
      [EDepartmentStatus.GENERATING_REVIEW_FILE]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DEPARTMENT.STATUS.GENERATING_REVIEW_FILE',
      [EDepartmentStatus.REVIEW_FILE_GENERATE_FAILED]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.DEPARTMENT.STATUS.REVIEW_FILE_GENERATE_FAILED',
    };

    return map[status] ?? status;
  }

  private _getTestStatusI18nKey(status: ETestResultStatus): string {
    const map: Partial<Record<ETestResultStatus, string>> = {
      [ETestResultStatus.UNDER_TECHNICAL_REVIEW]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.STATUS.UNDER_TECHNICAL_REVIEW',
      [ETestResultStatus.REQUIRES_RESUBMISSION]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.STATUS.REQUIRES_TEST_RESUBMISSION',
      [ETestResultStatus.RESULT_SUBMITTED]: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.STATUS.RESULT_SUBMITTED',
    };

    return map[status] ?? `${status}`;
  }

  private _getDropdownData(departmentTests: IDepartmentTest[]): IMenuItemDropdown[] {
    const departmentDropdown: IMenuItemDropdown = {
      id: EMenuItemDropdown.DEPARTMENT,
      data: departmentTests?.map(
        (departmentTest): ISimpleSelectItem => ({
          id: capitalize(departmentTest.department),
          name: capitalize(departmentTest.department),
          level: 0,
        })
      ),
    };
    const tests = departmentTests?.flatMap((dept): IResponseMenuDataDepartmentTest[] => dept.tests || []);
    const statusDropdown: IMenuItemDropdown = {
      id: EMenuItemDropdown.TEST_STATUS,
      data:
        [...new Set(tests?.filter((test): boolean => !!test.resultStatus).map((test): string => test.resultStatus || ''))].map(
          (status): ISimpleSelectItem => ({
            id: status || '',
            name: status || '',
            level: 0,
          })
        ) || [],
    };
    const nameDropdown: IMenuItemDropdown = {
      id: EMenuItemDropdown.TEST_NAME,
      data:
        [...new Set(tests?.filter((test): boolean => !!test.testName).map((test): IResponseMenuDataDepartmentTest => test))].map(
          (test): ISimpleSelectItem => ({
            id: test.orderTestId || '',
            name: test.testName || '',
            level: 0,
          })
        ) || [],
    };

    return [departmentDropdown, statusDropdown, nameDropdown];
  }

  /**
   * @description Initialize multi-link items array
   * @private
   */
  private _initMultiLink(): void {
    this.multiLink = [];

    if (this.aimsOrderUrl) {
      this.multiLink.push({
        key: 'aims-order',
        label: 'QIMA-LABS.LINK_TO_AIMS',
        iconName: EQimaIconName.EXTERNAL_LINK,
        type: 'link',
      });
    }

    if (this.orderId) {
      this.multiLink.push({
        key: 'report-preparation',
        label: 'QIMA-LABS.LINK_TO_REPORT_PREPARATION',
        iconName: EQimaIconName.LINK,
        type: 'link',
      });
    }
  }
}
