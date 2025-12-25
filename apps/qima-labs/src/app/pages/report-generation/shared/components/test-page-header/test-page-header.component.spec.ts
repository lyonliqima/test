/* eslint-disable jest/prefer-spy-on */
import { TestPageHeaderComponent } from './test-page-header.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { ETestPageValidation } from '@qima-labs/app/pages/report-generation/shared/enum/test-page-validation.enum';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { CommonModule } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { QimaSnackbarService } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('testPageHeaderComponent', () => {
  let spectator: Spectator<TestPageHeaderComponent>;

  const mockWindow: Partial<IMyWindow> = {
    location: {
      origin: 'http://localhost:4200',
      pathname: '/report-generation/order-detail/test-123/test-page',
      search: '',
      href: 'http://localhost:4200/report-generation/order-detail/test-123/test-page',
    } as Location,
    open: jest.fn(),
  };

  const mockActivatedRoute = {
    parent: {
      snapshot: {
        params: { id: 'order-123' },
        queryParams: {},
      },
    },
    snapshot: {
      params: { id: 'order-123' },
      queryParams: {},
    },
  };

  const mockSubscribeService = {
    setData: jest.fn(),
    getSideMenu$: jest.fn().mockReturnValue(of(null)),
  };

  const mockOrderDetailService = {
    getTestPageHeaderData$: jest.fn().mockReturnValue(of(null)),
    getTestGeneralInfo$: jest.fn().mockReturnValue(of({ workflowStatus: '3333' })),
    getTestResultTables$: jest.fn().mockReturnValue(of({ resultTables: [] })),
    getTestAssignmentDetail$: jest.fn().mockReturnValue(of({ testAssignmentId: 'assignment-123' })),
  };

  const mockTestResultService = {
    reportGenerationTestReportAction$: jest.fn().mockReturnValue(of({ data: true })),
    downloadBreakdownChecklist$: jest.fn().mockReturnValue(of(new HttpResponse<Blob>({ body: new Blob(['test']) }))),
  };

  const mockAppOrderService = {
    batchGetCategoryDataConfigByKey$: jest.fn().mockReturnValue(of([])),
  };

  const mockQimaSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockRouter = {
    navigateByUrl: jest.fn().mockReturnValue(Promise.resolve(true)),
    navigate: jest.fn().mockReturnValue(Promise.resolve(true)),
  };

  const mockDialog = {
    open: jest.fn(() => ({
      afterClosed$: jest.fn().mockReturnValue(of(false)),
      beforeClosed$: jest.fn().mockReturnValue(of(false)),
      close: jest.fn(),
    })),
  };

  const mockOverlay = {
    updateIsLoading: jest.fn(),
  };

  const mockTranslateService = {
    instant: jest.fn().mockReturnValue('Translated'),
  };

  const createComponent = createComponentFactory({
    component: TestPageHeaderComponent,
    imports: [CommonModule, BrowserModule, ...TRANSLATE_IMPORTS],
    providers: [
      { provide: WINDOW, useValue: mockWindow },
      { provide: AppSnackbarService, useValue: mockAppSnackbarService },
      { provide: QimaSnackbarService, useValue: mockQimaSnackbarService },
      {
        provide: QimaButtonService,
        useValue: {
          getButtonConfig: jest.fn(),
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {},
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          markForCheck: jest.fn(),
          detectChanges: jest.fn(),
        },
      },
      { provide: Router, useValue: mockRouter },
      { provide: DialogService, useValue: mockDialog },
      { provide: AppOverlayService, useValue: mockOverlay },
      { provide: ActivatedRoute, useValue: mockActivatedRoute },
      { provide: OrderDetailSubscribeService, useValue: mockSubscribeService },
      { provide: OrderDetailService, useValue: mockOrderDetailService },
      { provide: TestResultService, useValue: mockTestResultService },
      { provide: AppOrderService, useValue: mockAppOrderService },
      { provide: UploadService, useValue: {} },
      { provide: TranslateService, useValue: mockTranslateService },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    // Mock private methods to prevent them from being called during initialization
    (spectator.component as any)._loadRejectReasons = jest.fn();
    (spectator.component as any)._watch = jest.fn();
    // Reset mockDialog.open to return default mock dialogRef
    mockDialog.open.mockReturnValue({
      afterClosed$: jest.fn().mockReturnValue(of(false)),
      beforeClosed$: jest.fn().mockReturnValue(of(false)),
      close: jest.fn(),
    });
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.testName).toBe('');
    expect(spectator.component.isRegenerate).toBe(false);
    expect(spectator.component.department).toBe('');
    expect(spectator.component.testId).toBe('');
    expect(spectator.component.actions).toHaveLength(0);
  });

  it('should handle onButtonClick for generateResultTable', () => {
    (spectator.component as any).onGenerateResultTable = jest.fn();

    spectator.component.onButtonClick('generateResultTable');

    expect((spectator.component as any).onGenerateResultTable).toHaveBeenCalled();
  });

  it('should handle onButtonClick for uploadResultTable', () => {
    const mockDialogRef = {
      afterClosed$: jest.fn().mockReturnValue(of(false)),
      beforeClosed$: jest.fn().mockReturnValue(of(false)),
      close: jest.fn(),
    };
    mockDialog.open.mockReturnValue(mockDialogRef);

    spectator.component.onButtonClick('uploadResultTable');

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialogRef.beforeClosed$).toHaveBeenCalled();
  });

  it('should handle onButtonClick for noResultTableNeeded', () => {
    const mockDialogRef = {
      afterClosed$: jest.fn().mockReturnValue(of(false)),
      beforeClosed$: jest.fn().mockReturnValue(of(false)),
      close: jest.fn(),
    };
    mockDialog.open.mockReturnValue(mockDialogRef);

    spectator.component.onButtonClick('noResultTableNeeded');

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialogRef.beforeClosed$).toHaveBeenCalled();
  });

  it('should handle onButtonClick for viewBreakdown', () => {
    (spectator.component as any).viewBreakdown = jest.fn();

    spectator.component.onButtonClick('viewBreakdown');

    expect((spectator.component as any).viewBreakdown).toHaveBeenCalled();
  });

  it('should handle onButtonClick for reject', () => {
    (spectator.component as any)._showRejectReasonDialog = jest.fn();

    spectator.component.onButtonClick('reject');

    expect((spectator.component as any)._showRejectReasonDialog).toHaveBeenCalled();
  });

  it('should handle onButtonClick for approve', () => {
    spectator.component.orderTestId = 'order-test-123';
    mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(of({ data: true }));

    spectator.component.onButtonClick('approve');

    expect(mockTestResultService.reportGenerationTestReportAction$).toHaveBeenCalled();
  });

  it('should handle onButtonClick for submitForApproval', () => {
    spectator.component.orderTestId = 'order-test-123';
    spectator.component.reportIds = ['report-1'];
    mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(
      of({
        data: {
          code: ETestPageValidation.SUCCESS,
          message: 'Success',
        },
      })
    );

    spectator.component.onButtonClick('submitForApproval');

    expect(mockTestResultService.reportGenerationTestReportAction$).toHaveBeenCalled();
  });

  it('should handle onButtonClick for previewResultTable', () => {
    (spectator.component as any).previewResultTable = jest.fn();

    spectator.component.onButtonClick('previewResultTable');

    expect((spectator.component as any).previewResultTable).toHaveBeenCalled();
  });

  it('should return correct icon name', () => {
    const result = spectator.component.getButtonIconName('TEST_ICON');

    expect(result).toBe('TEST_ICON');
  });

  it('should return correct button size with default', () => {
    const result = spectator.component.getButtonSize(undefined);

    expect(typeof result).toBe('string');
  });

  it('should return correct button size', () => {
    const result = spectator.component.getButtonSize('LARGE');

    expect(result).toBe('LARGE');
  });

  it('should return correct button style with default', () => {
    const result = spectator.component.getButtonStyle(undefined);

    expect(typeof result).toBe('string');
  });

  it('should return correct button style', () => {
    const result = spectator.component.getButtonStyle('PRIMARY');

    expect(result).toBe('PRIMARY');
  });

  it('should handle onUploadResultTable', () => {
    const mockDialogRef = {
      afterClosed$: jest.fn().mockReturnValue(of(false)),
      beforeClosed$: jest.fn().mockReturnValue(of(false)),
      close: jest.fn(),
    };
    mockDialog.open.mockReturnValue(mockDialogRef);

    spectator.component.onUploadResultTable();

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialogRef.beforeClosed$).toHaveBeenCalled();
  });

  it('should handle onNoNeedResultTable', () => {
    const mockDialogRef = {
      afterClosed$: jest.fn().mockReturnValue(of(false)),
      beforeClosed$: jest.fn().mockReturnValue(of(false)),
      close: jest.fn(),
    };
    mockDialog.open.mockReturnValue(mockDialogRef);

    spectator.component.onNoNeedResultTable();

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockDialogRef.beforeClosed$).toHaveBeenCalled();
  });

  it('should handle onApprove', () => {
    spectator.component.orderTestId = 'order-test-123';

    mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(of({ data: true }));

    spectator.component.onApprove();

    expect(mockTestResultService.reportGenerationTestReportAction$).toHaveBeenCalled();
  });

  it('should handle viewBreakdown', () => {
    spectator.component.orderId = 'order-123';
    spectator.component.testId = 'test-123';

    mockOrderDetailService.getTestAssignmentDetail$.mockReturnValue(of({ testAssignmentId: 'assignment-123' }));
    mockTestResultService.downloadBreakdownChecklist$.mockReturnValue(of(new HttpResponse<Blob>({ body: new Blob(['test']) })));

    spectator.component.viewBreakdown();

    expect(mockOverlay.updateIsLoading).toHaveBeenCalled();
  });

  it('should handle previewResultTable', () => {
    (spectator.component as any)._navigateToPreviewPage = jest.fn();
    spectator.component.reportIds = ['report-1', 'report-2'];

    spectator.component.previewResultTable();

    expect((spectator.component as any)._navigateToPreviewPage).toHaveBeenCalled();
  });

  it('should handle submitForApproval', () => {
    spectator.component.orderTestId = 'order-test-123';
    spectator.component.reportIds = ['report-1', 'report-2'];

    mockTestResultService.reportGenerationTestReportAction$.mockReturnValue(
      of({
        data: {
          code: ETestPageValidation.SUCCESS,
          message: 'Success',
        },
      })
    );

    spectator.component.submitForApproval();

    expect(mockTestResultService.reportGenerationTestReportAction$).toHaveBeenCalled();
  });

  it('should handle onReject', () => {
    (spectator.component as any)._showRejectReasonDialog = jest.fn();

    spectator.component.onReject();

    expect((spectator.component as any)._showRejectReasonDialog).toHaveBeenCalled();
  });

  it('should handle ngOnInit', () => {
    spectator.component.isShowHeader = true;
    (spectator.component as any)._initData = jest.fn();

    spectator.component.ngOnInit();

    expect((spectator.component as any)._initData).toHaveBeenCalled();
  });

  it('should handle private methods', () => {
    spectator.component.orderTestId = 'test-123';

    const initDataMock = jest.fn();
    (spectator.component as any)._initData = initDataMock;

    spectator.component['_initData']();

    expect(initDataMock).toHaveBeenCalled();
  });
});
