import { TestApprovalComponent } from './test-approval.component';
import { IDepartmentReport } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-approval.interface';
import { LastApprovalModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/last-approval-modal/last-approval-modal.component';
import { ITestApprovalModal } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-approval/component/last-approval-modal/last-approval-modal.interface';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestApprovalService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-approval.sevice';
import { IMenuItem } from '@qima-labs/app/pages/report-generation/shared/models/side-menu.interface';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaDividerService } from '@qsp-ui-library/services/exported-services/qima-divider/qima-divider.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { SHOULD_SESSION_STORAGE_ENCRYPT } from '@qsp-ui-library/tokens/should-session-storage-encrypt.token';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaSnackbarType } from '@qima/ngx-qima';
import { CookieService } from 'ngx-cookie';
import { of, throwError } from 'rxjs';

describe('testApprovalComponent', () => {
  let spectator: Spectator<TestApprovalComponent>;

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockSideMenuData: IMenuItem = {
    id: 'LAB',
    label: 'Laboratory',
    children: [],
  };

  const mockDepartmentReports: IDepartmentReport[] = [
    {
      reportId: 'report-1',
      reportName: 'Test Report 1',
      reportDepartmentId: 'dept-1',
      department: 'LAB',
      approvalStatus: 'AWAITING_FINAL_APPROVAL',
      accreditationType: 'STANDARD',
      orderId: 'order-123',
      reportPreviewFileId: null,
      reportPreviewUrl: null,
      reportType: 'FULL_REPORT',
      wordFileUrl: null,
    },
    {
      reportId: 'report-2',
      reportName: 'Test Report 2',
      reportDepartmentId: 'dept-2',
      department: 'LAB',
      approvalStatus: 'FINAL_APPROVED',
      accreditationType: 'STANDARD',
      orderId: 'order-123',
      reportPreviewFileId: null,
      reportPreviewUrl: null,
      reportType: 'FULL_REPORT',
      wordFileUrl: null,
    },
  ];

  const mockTestApprovalModal: ITestApprovalModal = {
    allowUpdateResult: false,
    isAllDepartmentApproved: true,
    hasConflictResult: false,
    overallResult: 'Pass',
    conflictResultDetail: '',
    reportDepartmentId: 'dept-1',
    testMap: {},
  };

  const createComponent = createComponentFactory({
    component: TestApprovalComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: TestApprovalService,
        useValue: {
          getDepartmentReports$: jest.fn(),
          getRejectReason$: jest.fn(),
          getOverallResult$: jest.fn(),
          postRPActionTrigger$: jest.fn(),
        },
      },
      {
        provide: OrderDetailSubscribeService,
        useValue: {
          getSideMenu$: jest.fn(),
        },
      },
      {
        provide: Router,
        useValue: {
          navigate: jest.fn(),
        },
      },
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            queryParams: { index: '0' },
            params: { id: 'test-order-id' },
          },
          parent: {
            snapshot: {
              params: { id: 'test-order-id' },
            },
          },
        },
      },
      {
        provide: DialogService,
        useValue: {
          open: jest.fn(),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: mockAppSnackbarService,
      },
      {
        provide: WINDOW,
        useValue: {
          location: { reload: jest.fn() },
        },
      },
      {
        provide: SHOULD_SESSION_STORAGE_ENCRYPT,
        useValue: false,
      },
      {
        provide: CookieService,
        useValue: {
          get: jest.fn(),
          put: jest.fn(),
          remove: jest.fn(),
        },
      },
      QimaButtonService,
      QimaIconService,
      QimaDividerService,
      ChangeDetectorRef,
    ],
    detectChanges: false,
  });

  beforeEach(() => {
    spectator = createComponent();

    // Setup default return values using jest.spyOn
    const testApprovalService = spectator.inject(TestApprovalService);
    const orderDetailSubscribeService = spectator.inject(OrderDetailSubscribeService);

    jest.spyOn(orderDetailSubscribeService, 'getSideMenu$').mockReturnValue(of(mockSideMenuData));
    jest.spyOn(testApprovalService, 'getDepartmentReports$').mockReturnValue(
      of({
        departmentStatus: 'ACTIVE',
        departmentReports: mockDepartmentReports,
      })
    );
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default properties', () => {
    expect(spectator.component.labType).toBe('');
    expect(spectator.component.state).toBe('');
    expect(spectator.component.tabsData).toHaveLength(0);
    expect(spectator.component.isLoading).toBe(false);
    expect(spectator.component.currentValue).toBeUndefined();
    expect(spectator.component.isRejectHistoryExpanded).toBe(false);
    expect(spectator.component.isRejectHistoryLoading).toBe(false);
    expect(spectator.component.rejectHistoryData).toBeUndefined();
  });

  it('should initialize component on ngOnInit', () => {
    const watchSpy = jest.spyOn(spectator.component as any, '_watch');

    spectator.component.ngOnInit();

    expect(watchSpy).toHaveBeenCalled();
    expect(spectator.component['_orderId']).toBe('test-order-id');
    expect(spectator.component['_currentIndex']).toBe(0);
  });

  it('should handle tab click correctly', () => {
    spectator.component.tabsData = [
      { label: 'Tab 1', key: 'tab1', isSelected: true, icon: null },
      { label: 'Tab 2', key: 'tab2', isSelected: false, icon: null },
    ];
    spectator.component['_detailData'] = mockDepartmentReports;
    const resetTabsDataSpy = jest.spyOn(spectator.component as any, '_resetTabsData');
    const router = spectator.inject(Router);
    const routerNavigateSpy = jest.spyOn(router, 'navigate').mockReturnValue(Promise.resolve(true));
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    spectator.component.onTabClick(1);

    expect(resetTabsDataSpy).toHaveBeenCalledWith(1);
    expect(routerNavigateSpy).toHaveBeenCalled();
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should navigate to reject page on reject click', () => {
    // eslint-disable-next-line prefer-destructuring
    spectator.component.currentValue = mockDepartmentReports[0];
    spectator.component['_orderId'] = 'test-order-id';
    spectator.component['_currentIndex'] = 0;
    const router = spectator.inject(Router);
    const routerNavigateSpy = jest.spyOn(router, 'navigate');

    spectator.component.onRejectClick();

    expect(routerNavigateSpy).toHaveBeenCalledWith([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, 'test-order-id', ERouters.TEST_REJECT, 'report-1'], {
      queryParams: { index: 0 },
    });
  });

  it('should toggle reject history expansion', () => {
    const fetchRejectHistorySpy = jest.spyOn(spectator.component as any, '_fetchRejectHistory');
    const changeDetectorSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'markForCheck');

    expect(spectator.component.isRejectHistoryExpanded).toBe(false);

    spectator.component.onToggleRejectHistory();

    expect(spectator.component.isRejectHistoryExpanded).toBe(true);
    expect(fetchRejectHistorySpy).toHaveBeenCalled();
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('should not fetch reject history if currentValue is missing required data', () => {
    spectator.component.currentValue = undefined;
    const testApprovalService = spectator.inject(TestApprovalService);
    const getRejectReasonSpy = jest.spyOn(testApprovalService, 'getRejectReason$');

    spectator.component['_fetchRejectHistory']();

    expect(getRejectReasonSpy).not.toHaveBeenCalled();
  });

  it('should reset tabs data correctly', () => {
    spectator.component.tabsData = [
      { label: 'Tab 1', key: 'tab1', isSelected: true, icon: null },
      { label: 'Tab 2', key: 'tab2', isSelected: false, icon: null },
    ];
    spectator.component['_detailData'] = mockDepartmentReports;

    spectator.component['_resetTabsData'](1);

    expect(spectator.component.tabsData[0].isSelected).toBe(false);
    expect(spectator.component.tabsData[1].isSelected).toBe(true);
    expect(spectator.component['_currentIndex']).toBe(1);
    expect(spectator.component.currentValue).toStrictEqual(mockDepartmentReports[1]);
  });

  it('should open special approval modal when all departments are approved', () => {
    const specialApprovalModalSpy = jest.spyOn(spectator.component as any, '_specialApprovalModal');

    spectator.component['_openDialog']({ ...mockTestApprovalModal, isAllDepartmentApproved: true });

    expect(specialApprovalModalSpy).toHaveBeenCalledWith({ ...mockTestApprovalModal, isAllDepartmentApproved: true });
  });

  it('should handle special approval modal correctly', () => {
    const mockDialogRef = {
      afterClosed$: jest.fn().mockReturnValue(of(true)),
    } as unknown as DialogRef<unknown>;
    const dialogService = spectator.inject(DialogService);
    jest.spyOn(dialogService, 'open').mockReturnValue(mockDialogRef);

    // Set currentValue to match what the component expects
    spectator.component.currentValue = mockDepartmentReports[0];

    spectator.component['_specialApprovalModal'](mockTestApprovalModal);

    expect(dialogService.open).toHaveBeenCalledWith(LastApprovalModalComponent, {
      data: expect.objectContaining({
        title: 'Test Report 1',
        confirmButtonLabel: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.APPROVE',
        width: '70vw',
        originData: mockTestApprovalModal,
        submitCallback: expect.any(Function),
        isLoading$: expect.any(Object),
      }),
    });
  });

  it('should handle normal approval modal correctly', () => {
    const mockDialogRef = {
      beforeClosed$: jest.fn().mockReturnValue(of(true)),
    } as unknown as DialogRef<unknown>;
    const dialogService = spectator.inject(DialogService);
    jest.spyOn(dialogService, 'open').mockReturnValue(mockDialogRef);
    const approveFunctionSpy = jest.spyOn(spectator.component as any, '_approveFunction');

    spectator.component['_normalApprovalModal']();

    expect(dialogService.open).toHaveBeenCalled();
    expect(approveFunctionSpy).toHaveBeenCalled();
  });

  it('should handle submit callback successfully', () => {
    // eslint-disable-next-line prefer-destructuring
    spectator.component.currentValue = mockDepartmentReports[0];
    const testApprovalService = spectator.inject(TestApprovalService);
    jest.spyOn(testApprovalService, 'postRPActionTrigger$').mockReturnValue(of({}));
    const showSnackbarSpy = jest.spyOn(mockAppSnackbarService, 'showSnackbar');
    const mockWindow = spectator.inject(WINDOW) as Partial<IMyWindow>;
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const windowReloadSpy = jest.spyOn(mockWindow.location!, 'reload');

    const result$ = spectator.component['_submitCallback$']();

    result$.subscribe(result => {
      expect(result).toBe(true);
      expect(showSnackbarSpy).toHaveBeenCalledWith('QIMA-LABS.TEST_SET_UP.APPROVED_SUCCESSFULLY', EQimaSnackbarType.SUCCESS, 2000);
      expect(windowReloadSpy).toHaveBeenCalled();
    });
  });

  it('should handle submit callback error', () => {
    // eslint-disable-next-line prefer-destructuring
    spectator.component.currentValue = mockDepartmentReports[0];
    const testApprovalService = spectator.inject(TestApprovalService);
    jest.spyOn(testApprovalService, 'postRPActionTrigger$').mockReturnValue(throwError(() => new Error('Test error')));

    const result$ = spectator.component['_submitCallback$']();

    result$.subscribe(result => {
      expect(result).toBe(false);
    });
  });

  it('should watch side menu changes and update component state', () => {
    const getDepartmentReportsDataSpy = jest.spyOn(spectator.component as any, '_getDepartmentReportsData');

    spectator.component['_watch']();

    expect(spectator.component.labType).toBe('Laboratory');
    expect(getDepartmentReportsDataSpy).toHaveBeenCalled();
  });
});
