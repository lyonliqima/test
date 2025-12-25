import { BatchExportDialogComponent } from './batch-export-dialog.component';
import { FileExportService } from '@qima-labs/app/shared/services/export-services/file-export.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { DataTableService } from '@qsp-ui-library/components/data-table/shared/service/data-table.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { QimaTooltipService } from '@qsp-ui-library/services/exported-services/qima-tooltip/qima-tooltip.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { AppUserSettingService } from '@qsp-ui-library/services/user-services/app-user-setting/app-user-setting.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef, ElementRef, Injector, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { QimaInputDropdownSelectService, QimaKeyboardService, QimaSnackbarService } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';
import { of, Subject, throwError } from 'rxjs';

jest.mock('@ngneat/until-destroy', () => ({
  untilDestroyed: () => (source: any) => source,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  UntilDestroy: () => (constructor: any) => constructor,
}));

describe('BatchExportDialogComponent', () => {
  let component: BatchExportDialogComponent;
  let fixture: ComponentFixture<BatchExportDialogComponent>;
  let mockDialogRef: jest.Mocked<DialogRef<boolean>>;
  let mockAppOrderService: jest.Mocked<AppOrderService>;
  let mockFileExportService: jest.Mocked<FileExportService>;
  let mockAppOverlayService: jest.Mocked<AppOverlayService>;
  let mockAppSnackbarService: jest.Mocked<AppSnackbarService>;
  let mockChangeDetectorRef: jest.Mocked<ChangeDetectorRef>;

  const mockOfficeOptions = [
    {
      id: 'office-1',
      label: 'Hangzhou',
      value: 'Hangzhou',
      key: 'Hangzhou',
      name: 'Hangzhou',
      level: 0,
    },
    {
      id: 'office-2',
      label: 'QIMA USA Lab',
      value: 'QIMA USA Lab',
      key: 'QIMA USA Lab',
      name: 'QIMA USA Lab',
      level: 0,
    },
  ];

  beforeEach(async () => {
    mockDialogRef = {
      close: jest.fn(),
      afterClosed$: jest.fn(() => of(false)),
    } as unknown as jest.Mocked<DialogRef<boolean>>;

    mockAppOrderService = {
      batchGetCategoryDataConfigByKey$: jest.fn(() =>
        of([
          {
            key: 'OFFICE',
            dataConfigValueList: [
              {
                id: 'office-1',
                key: 'OFFICE',
                value: 'Hangzhou',
              },
              {
                id: 'office-2',
                key: 'OFFICE',
                value: 'QIMA USA Lab',
              },
            ],
          },
        ])
      ),
    } as unknown as jest.Mocked<AppOrderService>;

    mockFileExportService = {
      export$: jest.fn(() =>
        of(
          new HttpResponse({
            body: new Blob(['test'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
            headers: {
              get: jest.fn((key: string) => {
                if (key === 'x-file-name') {
                  return 'test-export.xlsx';
                }

                return null;
              }),
            } as any,
          })
        )
      ),
      downloadFile: jest.fn(),
    } as unknown as jest.Mocked<FileExportService>;

    mockAppOverlayService = {
      updateIsLoading: jest.fn(),
    } as unknown as jest.Mocked<AppOverlayService>;

    mockAppSnackbarService = {
      showSnackbar: jest.fn(),
    } as unknown as jest.Mocked<AppSnackbarService>;

    mockChangeDetectorRef = {
      markForCheck: jest.fn(),
      detectChanges: jest.fn(),
    } as unknown as jest.Mocked<ChangeDetectorRef>;

    await TestBed.configureTestingModule({
      imports: [BatchExportDialogComponent, HttpClientTestingModule, TranslateModule.forRoot(), CookieModule.forRoot(), ...TRANSLATE_IMPORTS],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: DialogRef,
          useValue: mockDialogRef,
        },
        {
          provide: DIALOG_DATA,
          useValue: {},
        },
        {
          provide: AppOrderService,
          useValue: mockAppOrderService,
        },
        {
          provide: FileExportService,
          useValue: mockFileExportService,
        },
        {
          provide: AppOverlayService,
          useValue: mockAppOverlayService,
        },
        {
          provide: AppSnackbarService,
          useValue: mockAppSnackbarService,
        },
        {
          provide: ChangeDetectorRef,
          useValue: mockChangeDetectorRef,
        },
        {
          provide: QimaButtonService,
          useValue: {
            buttonStyle: {
              // eslint-disable-next-line @typescript-eslint/naming-convention
              PRIMARY: 'primary',
              // eslint-disable-next-line @typescript-eslint/naming-convention
              SECONDARY: 'secondary',
            },
          },
        },
        {
          provide: QimaIconService,
          useValue: {
            iconName: {
              // eslint-disable-next-line @typescript-eslint/naming-convention
              CLOSE: 'close',
              // eslint-disable-next-line @typescript-eslint/naming-convention
              EXPORT_DATA: 'export_data',
            },
          },
        },
        {
          provide: QimaInputService,
          useValue: {
            inputSize: {
              // eslint-disable-next-line @typescript-eslint/naming-convention
              MEDIUM: 'medium',
            },
            inputBorder: {
              // eslint-disable-next-line @typescript-eslint/naming-convention
              NONE: 'none',
            },
          },
        },
        {
          provide: QimaKeyboardService,
          useValue: {
            isC: jest.fn().mockReturnValue(false),
            isV: jest.fn().mockReturnValue(false),
            isDelete: jest.fn().mockReturnValue(false),
            isBackspace: jest.fn().mockReturnValue(false),
            isLeftArrow: jest.fn().mockReturnValue(false),
            isUpArrow: jest.fn().mockReturnValue(false),
            isRightArrow: jest.fn().mockReturnValue(false),
            isDownArrow: jest.fn().mockReturnValue(false),
          },
        },
        {
          provide: QimaTooltipService,
          useValue: {
            showTooltip: jest.fn(),
            hideTooltip: jest.fn(),
          },
        },
        QimaSnackbarService,
        {
          provide: QimaInputDropdownSelectService,
          useValue: {
            dropdownSearchValue$: new Subject<string>(),
            setDropdownState: jest.fn(),
            dropdownState$: new Subject(),
          },
        },
        DataTableService,
        AppUserSettingService,
        {
          provide: WINDOW,
          useValue: {
            innerHeight: 800,
            innerWidth: 1024,
            scrollX: 0,
            scrollY: 0,
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
          },
        },
        {
          provide: ElementRef,
          useValue: {
            nativeElement: {
              contains: jest.fn().mockReturnValue(false),
            },
          },
        },
        {
          provide: Injector,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: TranslateService,
          useValue: {
            instant: jest.fn((key: string) => key),
            get: jest.fn(() => of('translated')),
            stream: jest.fn(() => of('translated')),
            onLangChange: of({}),
            onTranslationChange: of({}),
            onDefaultLangChange: of({}),
            currentLang: 'en',
            defaultLang: 'en',
          },
        },
        ...STORAGE_PROVIDERS,
      ],
    })
      .overrideComponent(BatchExportDialogComponent, {
        set: { template: '<div>Test Template</div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BatchExportDialogComponent);
    component = fixture.componentInstance;
    // Don't call detectChanges here to avoid rendering child components that need dependencies
    // Call it explicitly in tests that need it
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should load office options', () => {
      component.ngOnInit();
      expect(mockAppOrderService.batchGetCategoryDataConfigByKey$).toHaveBeenCalledWith(['OFFICE']);
      expect(component.officeOptions).toHaveLength(2);
    });
  });

  describe('onClose', () => {
    it('should close dialog with false', () => {
      component.onClose();

      expect(mockDialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.formData = {
        reportDueFrom: new Date('2024-01-01'),
        reportDueTo: new Date('2024-03-31'),
        office: 'office-1,office-2',
      };
      component.officeOptions = mockOfficeOptions;
    });

    it('should export data with correct criteria', () => {
      component.onSubmit();

      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(true);
      expect(mockFileExportService.export$).toHaveBeenCalled();
      expect(mockFileExportService.downloadFile).toHaveBeenCalled();
      expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalled();
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should convert office IDs to names', () => {
      component.onSubmit();

      const exportCall = mockFileExportService.export$ as jest.Mock;
      const [firstCall] = exportCall.mock.calls;
      const [, criteria] = firstCall;

      expect(criteria.officeList).toStrictEqual(['Hangzhou', 'QIMA USA Lab']);
    });

    it('should handle export error when response body is null', () => {
      (mockFileExportService.export$ as jest.Mock).mockReturnValue(
        of(
          new HttpResponse({
            body: null,
          })
        )
      );

      component.onSubmit();

      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(true);
      expect(mockFileExportService.export$).toHaveBeenCalled();
      expect(mockFileExportService.downloadFile).not.toHaveBeenCalled();
      expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalledWith('QIMA-LABS.GENERATE_BREAKDOWN_LIST.DOWNLOAD_FAILED', expect.anything(), 2000);
      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should handle export error when request fails', () => {
      (mockFileExportService.export$ as jest.Mock).mockReturnValue(throwError(() => new Error('Export failed')));

      component.onSubmit();

      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(true);
      expect(mockFileExportService.export$).toHaveBeenCalled();
      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(false);
      expect(mockAppSnackbarService.showSnackbar).toHaveBeenCalledWith('QIMA-LABS.GENERATE_BREAKDOWN_LIST.DOWNLOAD_FAILED', expect.anything(), 2000);
      expect(component.isSubmitting).toBe(false);
    });

    it('should not submit if already submitting', () => {
      component.isSubmitting = true;

      component.onSubmit();

      expect(mockFileExportService.export$).not.toHaveBeenCalled();
    });
  });

  describe('onMultiselectDone', () => {
    it('should update formData.office with comma-separated IDs', () => {
      component.onMultiselectDone('office-1,office-2');

      expect(component.formData.office).toBe('office-1,office-2');
    });

    it('should handle empty string', () => {
      component.onMultiselectDone('');

      expect(component.formData.office).toBe('');
    });
  });

  describe('onReportDueFromChange', () => {
    it('should set maxReportDueTo to 3 months after from date', () => {
      const fromDate = new Date('2024-01-01');

      component.onReportDueFromChange(fromDate);

      expect(component.maxReportDueTo).toBeDefined();
      const maxReportDueTo = component.maxReportDueTo as Date;
      const expectedDate = new Date('2024-04-01');
      expect(maxReportDueTo.getTime()).toBeCloseTo(expectedDate.getTime(), -3);
    });

    it('should clear reportDueTo if it exceeds 3 months', () => {
      component.formData.reportDueTo = new Date('2024-06-01');
      const fromDate = new Date('2024-01-01');

      component.onReportDueFromChange(fromDate);

      expect(component.formData.reportDueTo).toBeUndefined();
    });

    it('should clear maxReportDueTo when from date is null', () => {
      component.maxReportDueTo = new Date('2024-04-01');

      component.onReportDueFromChange(null);

      expect(component.maxReportDueTo).toBeUndefined();
    });
  });

  describe('onReportDueToChange', () => {
    it('should limit to date to 3 months after from date', () => {
      component.formData.reportDueFrom = new Date('2024-01-01');
      const toDate = new Date('2024-06-01');

      component.onReportDueToChange(toDate);

      expect(component.formData.reportDueTo).toBeDefined();
      const reportDueTo = component.formData.reportDueTo as Date;
      const expectedMaxDate = new Date('2024-04-01');
      expect(reportDueTo.getTime()).toBeCloseTo(expectedMaxDate.getTime(), -3);
    });

    it('should not change to date if within 3 months', () => {
      component.formData.reportDueFrom = new Date('2024-01-01');
      component.formData.reportDueTo = new Date('2024-03-31');
      const toDate = new Date('2024-03-31');

      component.onReportDueToChange(toDate);

      // The method only changes reportDueTo if it exceeds maxDate, so it should remain unchanged
      expect(component.formData.reportDueTo).toStrictEqual(toDate);
    });
  });
});
