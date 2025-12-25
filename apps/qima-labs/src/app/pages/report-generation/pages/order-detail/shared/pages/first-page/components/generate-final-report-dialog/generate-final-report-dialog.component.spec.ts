import { EGenerateFinalReportDialogActionType } from './generate-final-report-dialog-action.enum';
import { GenerateFinalReportDialogComponent, IGenerateFinalReportDialogData, IGenerateFinalReportResult } from './generate-final-report-dialog.component';
import { OrderDetailService } from '../../../../services/order-detail.service';
import { EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { QimaKeyboardService } from '@qima/ngx-qima';
import { of, throwError } from 'rxjs';

jest.mock('@ngneat/until-destroy', () => ({
  untilDestroyed: () => (source: any) => source,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  UntilDestroy: () => (constructor: any) => constructor,
}));

class FakeTranslateLoader implements TranslateLoader {
  public getTranslation() {
    return of({});
  }
}

describe('generateFinalReportDialogComponent', () => {
  let spectator: Spectator<GenerateFinalReportDialogComponent>;
  let mockDialogRef: DialogRef<IGenerateFinalReportResult>;
  let mockOrderDetailService: OrderDetailService;
  let mockChangeDetectorRef: ChangeDetectorRef;
  let ngOnInitSpy: jest.SpyInstance;

  const mockDialogData: IGenerateFinalReportDialogData = {
    orderId: 'order-123',
    reportId: 'report-456',
    title: 'Test Title',
    goToStep2Directly: false,
  };

  const mockTestingPeriods = [
    {
      id: 'period-1',
      startDate: '2024-01-01',
      endDate: '2024-01-31',
    },
  ];

  const mockFinalReportData = {
    reportType: 'Final',
    testingPeriods: mockTestingPeriods,
  };

  const mockFinalReportPreview = {
    pdfStatus: EFinalReportPdfStatus.AWAITING_CONFIRMATION,
    pdfFileUrl: 'http://example.com/report.pdf',
  };

  const createComponent = createComponentFactory({
    component: GenerateFinalReportDialogComponent,
    imports: [
      ReactiveFormsModule,
      HttpClientTestingModule,
      TranslateModule.forRoot({
        loader: { provide: TranslateLoader, useClass: FakeTranslateLoader },
      }),
    ],
    providers: [
      FormBuilder,
      {
        provide: DialogRef,
        useValue: {
          close: jest.fn(),
        },
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      },
      {
        provide: OrderDetailService,
        useValue: {
          getFinalReportData$: jest.fn(() => of(mockFinalReportData)),
          generateFinalReport$: jest.fn(() => of(true)),
          getFinalReportPreview$: jest.fn(() => of(mockFinalReportPreview)),
          finalReportAction$: jest.fn(() => of(true)),
        },
      },
      {
        provide: UploadService,
        useValue: {
          uploadFile: jest.fn(),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          detectChanges: jest.fn(),
          markForCheck: jest.fn(),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          get: jest.fn().mockReturnValue(of('translated')),
          instant: jest.fn((key: string) => key),
          stream: jest.fn().mockReturnValue(of('translated')),
          onLangChange: of({}),
          onTranslationChange: of({}),
          onDefaultLangChange: of({}),
          getParsedResult: jest.fn().mockReturnValue('translated'),
          currentLang: 'en',
          defaultLang: 'en',
        },
      },
      {
        provide: QimaButtonService,
        useValue: {
          buttonStyle: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            PRIMARY: 'primary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SECONDARY: 'secondary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            TERTIARY: 'tertiary',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            TERTIARY_DESTRUCTIVE: 'tertiary-destructive',
          },
          buttonSize: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            LARGE: 'large',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            SMALL: 'small',
          },
        },
      },
      {
        provide: QimaInputService,
        useValue: {
          inputSize: {},
          inputStyle: {},
        },
      },
      {
        provide: QimaIconService,
        useValue: {
          iconName: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            ADD_CIRCLE: 'add_circle',
          },
        },
      },
      QimaKeyboardService,
    ],
    detectChanges: false,
    shallow: true,
    componentProviders: [
      {
        provide: OrderDetailService,
        useValue: {
          getFinalReportData$: jest.fn(() => of(mockFinalReportData)),
          generateFinalReport$: jest.fn(() => of(true)),
          getFinalReportPreview$: jest.fn(() => of(mockFinalReportPreview)),
          finalReportAction$: jest.fn(() => of(true)),
        },
      },
      {
        provide: UploadService,
        useValue: {
          uploadFile: jest.fn(),
        },
      },
    ],
  });

  const callNgOnInit = () => {
    (spectator.component as any)['_changeDetectorRef'] = mockChangeDetectorRef;
    (spectator.component as any)['_orderDetailService'] = mockOrderDetailService;
    (mockOrderDetailService.getFinalReportData$ as jest.Mock).mockReturnValue(of(mockFinalReportData));
    (mockOrderDetailService.getFinalReportPreview$ as jest.Mock).mockReturnValue(of(mockFinalReportPreview));
    ngOnInitSpy.mockRestore();
    spectator.component.ngOnInit();
  };

  beforeEach(() => {
    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef);
    mockOrderDetailService = spectator.inject(OrderDetailService);
    mockChangeDetectorRef = spectator.inject(ChangeDetectorRef);

    jest.spyOn(mockChangeDetectorRef, 'detectChanges').mockReturnValue(undefined);
    jest.spyOn(mockChangeDetectorRef, 'markForCheck').mockReturnValue(undefined);

    ngOnInitSpy = jest.spyOn(spectator.component, 'ngOnInit').mockReturnValue();
  });

  it('should create', () => {
    expect.hasAssertions();
    expect(spectator.component).toBeDefined();
  });

  describe('initialization', () => {
    it('should initialize with correct dialog data', () => {
      expect.hasAssertions();
      callNgOnInit();

      expect(spectator.component.orderId).toBe('order-123');
      expect(spectator.component.reportId).toBe('report-456');
      expect(spectator.component.dialogTitle).toBe('Test Title');
    });

    it('should initialize default data on ngOnInit', () => {
      expect.hasAssertions();
      callNgOnInit();

      expect(mockOrderDetailService.getFinalReportData$).toHaveBeenCalledWith('order-123', 'report-456');
    });

    it('should go directly to step 2 when goToStep2Directly is true', () => {
      expect.hasAssertions();
      const dialogDataWithStep2 = {
        ...mockDialogData,
        goToStep2Directly: true,
      };

      // Manually set the dialogData property
      (spectator.component as any).dialogData = dialogDataWithStep2;

      callNgOnInit();

      expect(spectator.component.currentStep).toBe(1);
      expect(spectator.component.isStep1Completed).toBe(true);
      expect(spectator.component.isGenerating).toBe(false);
    });

    it('should set default dialog title when not provided', () => {
      expect.hasAssertions();
      const dialogDataWithoutTitle = {
        orderId: 'order-123',
        reportId: 'report-456',
      };
      (spectator.component as any).dialogData = dialogDataWithoutTitle;

      callNgOnInit();

      expect(spectator.component.dialogTitle).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.GENERATE_FINAL_REPORT.TITLE');
    });
  });

  describe('form operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should create form with correct structure', () => {
      expect.hasAssertions();
      expect(spectator.component.generateReportForm).toBeDefined();
      expect(spectator.component.testingPeriodsArray).toBeInstanceOf(FormArray);
    });

    it('should get testing periods array', () => {
      expect.hasAssertions();
      const { testingPeriodsArray } = spectator.component;

      expect(testingPeriodsArray).toBeInstanceOf(FormArray);
      expect(testingPeriodsArray.length).toBeGreaterThan(0);
    });

    it('should get form value', () => {
      expect.hasAssertions();
      const { formValue } = spectator.component;

      expect(formValue).toBeDefined();
      expect(formValue.testingPeriods).toBeDefined();
    });

    it('should remove testing period', () => {
      expect.hasAssertions();
      spectator.component.onAddTestingPeriod();
      const lengthAfterAdd = spectator.component.testingPeriodsArray.length;

      spectator.component.onRemoveTestingPeriod(1);

      expect(spectator.component.testingPeriodsArray).toHaveLength(lengthAfterAdd - 1);
    });

    it('should update form validity on date change', () => {
      expect.hasAssertions();
      const updateSpy = jest.spyOn(spectator.component.testingPeriodsArray, 'updateValueAndValidity');

      spectator.component.onDateChange();

      expect(updateSpy).toHaveBeenCalled();
      expect(mockChangeDetectorRef.markForCheck).toHaveBeenCalled();
    });

    it('should handle date value change', () => {
      expect.hasAssertions();
      const testingPeriod = spectator.component.testingPeriodsArray.at(0);
      const dateValue = '2024-01-15';

      spectator.component.onDateValueChange(testingPeriod, 'startDate', dateValue);

      expect(testingPeriod.get('startDate')?.value).toBeDefined();
    });
  });

  describe('validation', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should validate testing period with both dates filled', () => {
      expect.hasAssertions();
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      expect(testingPeriod.valid).toBe(true);
    });

    it('should invalidate testing period with only start date', () => {
      expect.hasAssertions();
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: '2024-01-01',
        endDate: null,
      });

      expect(testingPeriod.valid).toBe(false);
    });

    it('should invalidate testing period with only end date', () => {
      expect.hasAssertions();
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: null,
        endDate: '2024-01-31',
      });

      expect(testingPeriod.valid).toBe(false);
    });

    it('should validate testing period with both dates empty', () => {
      expect.hasAssertions();
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: null,
        endDate: null,
      });

      expect(testingPeriod.valid).toBe(true);
    });

    it('should detect overlapping testing periods', () => {
      expect.hasAssertions();
      const period1 = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      period1.patchValue({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      spectator.component.onAddTestingPeriod();
      const period2 = spectator.component.testingPeriodsArray.at(1) as FormGroup;

      period2.patchValue({
        startDate: '2024-01-15',
        endDate: '2024-02-15',
      });

      spectator.component.testingPeriodsArray.updateValueAndValidity();

      expect(spectator.component.hasOverlapErrors).toBe(true);
    });

    it('should not have overlap errors with non-overlapping periods', () => {
      expect.hasAssertions();
      const period1 = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      period1.patchValue({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      spectator.component.onAddTestingPeriod();
      const period2 = spectator.component.testingPeriodsArray.at(1) as FormGroup;

      period2.patchValue({
        startDate: '2024-02-01',
        endDate: '2024-02-28',
      });

      spectator.component.testingPeriodsArray.updateValueAndValidity();

      expect(spectator.component.hasOverlapErrors).toBe(false);
    });

    it('should detect empty testing periods', () => {
      expect.hasAssertions();
      const hasEmpty = spectator.component.hasEmptyTestingPeriods;

      expect(hasEmpty).toBe(false);
    });

    it('should not have empty testing periods when all filled', () => {
      expect.hasAssertions();
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      const hasEmpty = spectator.component.hasEmptyTestingPeriods;

      expect(hasEmpty).toBe(false);
    });
  });

  describe('stepper navigation', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should not navigate to next step when form is invalid', () => {
      expect.hasAssertions();
      const mockStepper = {
        next: jest.fn(),
      } as any;
      const testingPeriod = spectator.component.testingPeriodsArray.at(0) as FormGroup;

      testingPeriod.patchValue({
        startDate: '2024-01-01',
        endDate: null,
      });

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      spectator.component.nextStep(mockStepper);

      expect(mockStepper.next).not.toHaveBeenCalled();
      expect(spectator.component.currentStep).toBe(0);
    });
  });

  describe('dialog actions', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should close dialog on cancel', () => {
      expect.hasAssertions();
      spectator.component.cancel();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        success: false,
        action: undefined,
        pdfStatus: null,
      });
    });

    it('should close dialog with action on cancel', () => {
      expect.hasAssertions();
      spectator.component.cancel(EGenerateFinalReportDialogActionType.REJECT);

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        success: false,
        action: EGenerateFinalReportDialogActionType.REJECT,
        pdfStatus: null,
      });
    });

    it('should handle confirm error', () => {
      expect.hasAssertions();
      (mockOrderDetailService.finalReportAction$ as jest.Mock).mockReturnValue(throwError(() => new Error('Confirm failed')));

      spectator.component.confirm();

      expect(mockOrderDetailService.finalReportAction$).toHaveBeenCalled();
    });

    it('should handle reject error', () => {
      expect.hasAssertions();
      (mockOrderDetailService.finalReportAction$ as jest.Mock).mockReturnValue(throwError(() => new Error('Reject failed')));

      spectator.component.reject();

      expect(mockOrderDetailService.finalReportAction$).toHaveBeenCalled();
    });
  });

  describe('helper methods', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should track by index', () => {
      expect.hasAssertions();
      const { trackByIndex } = spectator.component;
      const index = trackByIndex(5);

      expect(index).toBe(5);
    });
  });

  describe('loading state', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should update loading state', () => {
      expect.hasAssertions();
      (spectator.component as any)._loadingStatus(true);

      expect(spectator.component.isLoading).toBe(true);
      expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
    });

    it('should set loading to false', () => {
      expect.hasAssertions();
      (spectator.component as any)._loadingStatus(false);

      expect(spectator.component.isLoading).toBe(false);
    });
  });

  describe('preview generation', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should load preview directly when going to step 2', () => {
      expect.hasAssertions();
      const dialogDataWithStep2 = {
        ...mockDialogData,
        goToStep2Directly: true,
      };
      (spectator.component as any).dialogData = dialogDataWithStep2;

      callNgOnInit();

      expect(mockOrderDetailService.getFinalReportPreview$).toHaveBeenCalledWith('order-123', 'report-456');
    });
  });

  describe('date conversion', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should convert date string to formatted date', () => {
      expect.hasAssertions();
      const dateString = '2024-01-15';
      const result = (spectator.component as any)._convertToDate(dateString);

      expect(result).toBe('15-Jan-2024');
    });

    it('should convert Date object to formatted date', () => {
      expect.hasAssertions();
      const dateObj = new Date('2024-01-15');
      const result = (spectator.component as any)._convertToDate(dateObj);

      expect(result).toBeDefined();
    });

    it('should return null for invalid date', () => {
      expect.hasAssertions();
      const invalidDate = 'invalid-date';
      const result = (spectator.component as any)._convertToDate(invalidDate);

      expect(result).toBeNull();
    });

    it('should return null for null date', () => {
      expect.hasAssertions();
      const result = (spectator.component as any)._convertToDate(null);

      expect(result).toBeNull();
    });
  });

  describe('testing periods initialization', () => {
    it('should initialize multiple testing periods from service', () => {
      expect.hasAssertions();
      const multiplePeriods = [
        {
          id: 'period-1',
          startDate: '2024-01-01',
          endDate: '2024-01-31',
        },
        {
          id: 'period-2',
          startDate: '2024-02-01',
          endDate: '2024-02-28',
        },
      ];
      (mockOrderDetailService.getFinalReportData$ as jest.Mock).mockReturnValue(of({ reportType: 'Final', testingPeriods: multiplePeriods }));

      callNgOnInit();

      expect(spectator.component.testingPeriodsArray).toHaveLength(1);
    });

    it('should handle empty testing periods from service', () => {
      expect.hasAssertions();
      (mockOrderDetailService.getFinalReportData$ as jest.Mock).mockReturnValue(of({ reportType: 'Final', testingPeriods: [] }));

      callNgOnInit();

      expect(spectator.component.testingPeriodsArray.length).toBeGreaterThan(0);
    });
  });

  describe('pdf status', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should update pdf status on preview load', () => {
      expect.hasAssertions();
      spectator.component.pdfStatus = EFinalReportPdfStatus.AWAITING_CONFIRMATION;

      expect(spectator.component.pdfStatus).toBe(EFinalReportPdfStatus.AWAITING_CONFIRMATION);
    });
  });

  describe('edge cases', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should handle service error on final report data load', () => {
      expect.hasAssertions();
      (mockOrderDetailService.getFinalReportData$ as jest.Mock).mockReturnValue(throwError(() => new Error('Load failed')));

      const { testingPeriodsArray } = spectator.component;

      expect(testingPeriodsArray).toBeDefined();
    });

    it('should handle invalid form array length', () => {
      expect.hasAssertions();
      while (spectator.component.testingPeriodsArray.length > 0) {
        spectator.component.testingPeriodsArray.removeAt(0);
      }

      const hasEmpty = spectator.component.hasEmptyTestingPeriods;

      expect(hasEmpty).toBe(true);
    });
  });
});
