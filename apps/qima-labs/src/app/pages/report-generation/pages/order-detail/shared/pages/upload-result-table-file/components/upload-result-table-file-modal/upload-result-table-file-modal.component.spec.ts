import { UploadResultTableFileModalComponent } from './upload-result-table-file-modal.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { SHOULD_SESSION_STORAGE_ENCRYPT } from '@qsp-ui-library/tokens/should-session-storage-encrypt.token';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef, ValueProvider } from '@angular/core';
import { FormArray, FormBuilder } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { TranslateService } from '@ngx-translate/core';
import { EQimaCheckboxState, EQimaMimeType, IQimaFile, QimaKeyboardService } from '@qima/ngx-qima';
import { CookieService } from 'ngx-cookie';
import { of } from 'rxjs';

jest.mock('@ngneat/until-destroy', () => ({
  untilDestroyed: () => (source: any) => source,
  // eslint-disable-next-line @typescript-eslint/naming-convention
  UntilDestroy: () => (constructor: any) => constructor,
}));

describe('uploadResultTableFileModalComponent', () => {
  let spectator: Spectator<UploadResultTableFileModalComponent>;
  let mockDialogRef: DialogRef<unknown>;
  let mockOrderDetailService: OrderDetailService;
  let mockChangeDetectorRef: ChangeDetectorRef;
  let ngOnInitSpy: jest.SpyInstance;

  const mockDialogData = {
    data: {},
    title: 'Test Modal',
    originData: {
      detailData: {
        invoiceNumberOfFoc: 0,
        invoiceNumberOfTest: 0,
        testReportingName: 'Test Report',
        reportAllocationList: [
          {
            id: 'report-1',
            reportName: 'Report 1',
            transferResult: false,
            subContract: false,
            testResultId: '',
            testResultText: '',
            reportTestPointList: [],
            attachments: [],
            appendixStatementId: '',
            appendixStatementText: '',
            nameOfSubContractLab: '',
            subContractReportNumber: '',
            disclaimerChecked: false,
            transferResultTestName: '',
            transferResultTestReportNumber: '',
            transferResultDate: '',
            resultStatusCode: 10,
          },
        ],
      },
      routeValue: {
        extraData: {
          testId: 'test-123',
        },
      },
      currentIndex: 0,
    },
    extraIds: ['order-123'],
  };

  const mockTestPointList = [
    {
      id: 'test-point-1',
      testPoint: 'Test Point 1',
      breakdownId: 'breakdown-1',
    },
  ];

  const createComponent = createComponentFactory({
    component: UploadResultTableFileModalComponent,
    imports: [HttpClientTestingModule],
    providers: [
      FormBuilder,
      QimaKeyboardService,
      {
        provide: DialogRef,
        useValue: {
          close: jest.fn(),
        },
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      } as ValueProvider,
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
        provide: QimaIconService,
        useValue: {
          iconName: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            REPORTS: 'reports',
            // eslint-disable-next-line @typescript-eslint/naming-convention
            DELETE: 'delete',
          },
        },
      },
      {
        provide: QimaInputService,
        useValue: {
          inputStyle: {},
          inputSize: {
            // eslint-disable-next-line @typescript-eslint/naming-convention
            LARGE: 'large',
          },
        },
      },
      {
        provide: FileUploadUtilService,
        useValue: {
          getAcceptType: jest.fn().mockReturnValue([EQimaMimeType.IMAGE]),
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
        provide: OrderDetailService,
        useValue: {
          uploadResultFile$: jest.fn().mockReturnValue(of([])),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          getTestPointList$: jest.fn().mockReturnValue(of(mockTestPointList as any)),
          getSubContractReportList$: jest.fn().mockReturnValue(of([])),
          removeFiles$: jest.fn().mockReturnValue(of(undefined)),
          uploadFile$: jest.fn().mockReturnValue(of([])),
          isReportLocked: jest.fn().mockReturnValue(false),
        },
      },
      {
        provide: UploadService,
        useValue: {},
      },
      {
        provide: TranslateService,
        useValue: {
          instant: jest.fn((key: string) => key),
          get: jest.fn((key: string) => of(key)),
          stream: jest.fn((key: string) => of(key)),
          getParsedResult: jest.fn((_translations: any, key: string) => key),
          onLangChange: of({ lang: 'en', translations: {} }),
          onTranslationChange: of({ lang: 'en', translations: {} }),
          onDefaultLangChange: of({ lang: 'en', translations: {} }),
        },
      },
      {
        provide: WINDOW,
        useValue: {
          location: {
            href: '',
            origin: 'http://localhost',
          },
          open: jest.fn(),
          scrollTo: jest.fn(),
        },
      },
      {
        provide: CookieService,
        useValue: {
          get: jest.fn(),
          put: jest.fn(),
          remove: jest.fn(),
        },
      },
      {
        provide: SHOULD_SESSION_STORAGE_ENCRYPT,
        useValue: false,
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  const callNgOnInit = () => {
    // Replace the private _changeDetectorRef to prevent template rendering
    (spectator.component as any)['_changeDetectorRef'] = mockChangeDetectorRef;
    // Replace the private _orderDetailService to use our mock and ensure all methods return observables
    (mockOrderDetailService.getTestPointList$ as jest.Mock).mockReturnValue(of(mockTestPointList));
    (mockOrderDetailService.getSubContractReportList$ as jest.Mock).mockReturnValue(of([]));
    (mockOrderDetailService.removeFiles$ as jest.Mock).mockReturnValue(of(undefined));
    (mockOrderDetailService.uploadFile$ as jest.Mock).mockReturnValue(of([]));
    (mockOrderDetailService.uploadResultFile$ as jest.Mock).mockReturnValue(of([]));
    (spectator.component as any)['_orderDetailService'] = mockOrderDetailService;
    ngOnInitSpy.mockRestore();
    spectator.component.ngOnInit();
  };

  beforeEach(() => {
    spectator = createComponent();
    mockDialogRef = spectator.inject(DialogRef);
    mockOrderDetailService = spectator.inject(OrderDetailService);
    mockChangeDetectorRef = spectator.inject(ChangeDetectorRef);

    const mockTranslateService = spectator.inject(TranslateService);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'get').mockImplementation((key: string | string[]) => of(Array.isArray(key) ? key[0] : key) as any);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'stream').mockImplementation((key: string | string[]) => of(Array.isArray(key) ? key[0] : key) as any);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'instant').mockImplementation((...args: any[]) => {
      const [key] = args;

      return Array.isArray(key) ? key[0] : key;
    });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    jest.spyOn(mockTranslateService, 'getParsedResult').mockImplementation((...args: any[]) => {
      const [, key] = args;

      return Array.isArray(key) ? key[0] : key;
    });

    // Mock detectChanges to prevent template rendering during ngOnInit
    jest.spyOn(mockChangeDetectorRef, 'detectChanges').mockReturnValue(undefined);
    jest.spyOn(mockChangeDetectorRef, 'markForCheck').mockReturnValue(undefined);

    ngOnInitSpy = jest.spyOn(spectator.component, 'ngOnInit').mockReturnValue();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('initialization', () => {
    it('should initialize component data on ngOnInit', () => {
      callNgOnInit();

      expect(spectator.component.detailData).toBeDefined();
      expect(spectator.component.isDataInit).toBe(true);
    });

    it('should set form values from dialog data', () => {
      callNgOnInit();

      expect(spectator.component.formGroup.get('invoiceNumberOfFoc')?.value).toBe(0);
      expect(spectator.component.formGroup.get('invoiceNumberOfTest')?.value).toBe(0);
      expect(spectator.component.formGroup.get('testReportingName')?.value).toBe('Test Report');
    });

    it('should initialize tabs data', () => {
      callNgOnInit();

      expect(spectator.component.tabsData).toHaveLength(1);
      expect(spectator.component.tabsData[0].label).toBe('Report 1');
    });

    it('should call getTestPointList on initialization', () => {
      const getTestPointListSpy = jest.spyOn(spectator.component, 'getTestPointList');

      callNgOnInit();

      expect(getTestPointListSpy).toHaveBeenCalled();
    });
  });

  describe('form operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should handle input number change', () => {
      const mockEvent = {
        target: { value: '123' },
      } as unknown as Event;

      spectator.component.onInputNumberChange(mockEvent, 'invoiceNumberOfFoc');

      expect(spectator.component.formGroup.get('invoiceNumberOfFoc')?.value).toBe(123);
    });

    it('should set value to 0 when input is empty', () => {
      const mockEvent = {
        target: { value: '' },
      } as unknown as Event;

      spectator.component.onInputNumberChange(mockEvent, 'invoiceNumberOfFoc');

      expect(spectator.component.formGroup.get('invoiceNumberOfFoc')?.value).toBe(0);
    });

    it('should handle focusout number change', () => {
      const mockEvent = {
        target: { value: '456' },
      } as unknown as Event;

      spectator.component.onFocusoutNumberChange(mockEvent, 'invoiceNumberOfTest');

      expect(spectator.component.formGroup.get('invoiceNumberOfTest')?.value).toBe(456);
    });

    it('should get report allocation form array', () => {
      const reportAllocationArray = spectator.component.formGroup.get('reportAllocationList') as FormArray;

      expect(reportAllocationArray).toBeDefined();
      expect(reportAllocationArray.length).toBeGreaterThan(0);
    });

    it('should get current report allocation form group', () => {
      const currentFormGroup = spectator.component.getCurrentReportAllocationFormGroup();

      expect(currentFormGroup).toBeDefined();
    });

    it('should get current subcontract control', () => {
      const subcontractControl = spectator.component.getCurrentSubcontractControl();

      expect(subcontractControl).toBeDefined();
    });

    it('should get current test reporting name control', () => {
      const testReportingNameControl = spectator.component.getCurrentTestReportingNameControl();

      expect(testReportingNameControl).toBeDefined();
    });
  });

  describe('file upload operations', () => {
    beforeEach(() => {
      callNgOnInit();
      spectator.component.currentReportAllocationFormGroup = spectator.component.getCurrentReportAllocationFormGroup();
    });

    it('should handle file selection and upload', () => {
      const mockFiles: IQimaFile[] = [
        {
          name: 'test-file.doc',
          size: 1024,
          type: 'application/msword',
          url: 'http://example.com/test.doc',
        } as IQimaFile,
      ];

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const uploadSpy = jest.spyOn(mockOrderDetailService, 'uploadResultFile$').mockReturnValue(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        of([
          {
            id: 'file-id-1',
            fileName: 'test-file.doc',
            fileSize: 1024,
            s3Url: '',
            bucket: '',
            comments: '',
            content: '',
            contentType: '',
            extension: '',
          },
        ] as any)
      );

      spectator.component.onSelectFilesChange(mockFiles);

      expect(uploadSpy).toHaveBeenCalled();
      expect(spectator.component.isLoading).toBe(false);
    });

    it('should not upload files when currentReportAllocationFormGroup is null', () => {
      spectator.component.currentReportAllocationFormGroup = null;
      const mockFiles: IQimaFile[] = [
        {
          name: 'test-file.doc',
          size: 1024,
          type: 'application/msword',
          url: 'http://example.com/test.doc',
        } as IQimaFile,
      ];

      const uploadSpy = jest.spyOn(mockOrderDetailService, 'uploadResultFile$');

      spectator.component.onSelectFilesChange(mockFiles);

      expect(uploadSpy).not.toHaveBeenCalled();
    });
  });

  describe('attachment operations', () => {
    beforeEach(() => {
      callNgOnInit();
      spectator.component.currentAttachments = [
        {
          fileId: 'file-1',
          fileName: 'test1.doc',
          fileUrl: 'http://example.com/test1.doc',
          id: '',
        },
        {
          fileId: 'file-2',
          fileName: 'test2.doc',
          fileUrl: 'http://example.com/test2.doc',
          id: '',
        },
      ];
      spectator.component.hasAttachments = true;
    });

    it('should not remove attachment with invalid index', () => {
      const initialLength = spectator.component.currentAttachments.length;

      spectator.component.removeAttachment(-1);

      expect(spectator.component.currentAttachments).toHaveLength(initialLength);
    });

    it('should not download attachment with invalid index', () => {
      const createElementSpy = jest.spyOn(document, 'createElement');

      spectator.component.downloadAttachment(-1);

      expect(createElementSpy).not.toHaveBeenCalled();
    });

    it('should not download attachment without fileUrl', () => {
      spectator.component.currentAttachments = [
        {
          fileId: 'file-1',
          fileName: 'test1.doc',
          fileUrl: '',
          id: '',
        },
      ];
      const createElementSpy = jest.spyOn(document, 'createElement');

      spectator.component.downloadAttachment(0);

      expect(createElementSpy).not.toHaveBeenCalled();
    });
  });

  describe('tab operations', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should switch tabs', () => {
      const [tab] = spectator.component.tabsData;

      spectator.component.onTabClick(tab, 0);

      expect(spectator.component.currentIndex).toBe(0);
      expect(tab.isSelected).toBe(true);
    });

    it('should update current form group when switching tabs', () => {
      const [tab] = spectator.component.tabsData;

      spectator.component.onTabClick(tab, 0);

      expect(spectator.component.currentReportAllocationFormGroup).toBeDefined();
    });
  });

  describe('form submission', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should close dialog on close', () => {
      spectator.component.close();

      expect(mockDialogRef.close).toHaveBeenCalledWith(false);
    });

    it('should submit form when valid', () => {
      spectator.component.isValidationEnabled = false;
      spectator.component.submit();

      expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should not submit form when validation enabled and form invalid', () => {
      spectator.component.isValidationEnabled = true;
      spectator.component.formGroup.get('testReportingName')?.setValue('');
      spectator.component.formGroup.get('testReportingName')?.markAsTouched();

      spectator.component.submit();

      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });
  });

  describe('test point operations', () => {
    beforeEach(() => {
      callNgOnInit();
      spectator.component.currentReportAllocationFormGroup = spectator.component.getCurrentReportAllocationFormGroup();
    });

    it('should get test point list', () => {
      spectator.component.getTestPointList();

      expect(mockOrderDetailService.getTestPointList$).toHaveBeenCalled();
    });

    it('should handle test point selection change', () => {
      const mockSelectedItems = [
        {
          id: 'test-point-1',
          name: 'Test Point 1',
          label: 'Test Point 1',
          value: 'test-point-1',
          level: 0,
        },
      ];

      spectator.component.onTestPointSelectionChange(mockSelectedItems);

      expect(spectator.component.currentReportAllocationFormGroup?.get('reportTestPointIdList')?.value).toBe('test-point-1');
    });

    it('should not handle test point selection when currentReportAllocationFormGroup is null', () => {
      spectator.component.currentReportAllocationFormGroup = null;
      const mockSelectedItems = [
        {
          id: 'test-point-1',
          name: 'Test Point 1',
          label: 'Test Point 1',
          value: 'test-point-1',
          level: 0,
        },
      ];

      spectator.component.onTestPointSelectionChange(mockSelectedItems);

      expect(spectator.component.currentReportAllocationFormGroup).toBeNull();
    });

    it('should not handle test point selection with invalid items', () => {
      const initialValue = spectator.component.currentReportAllocationFormGroup?.get('reportTestPointIdList')?.value;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      spectator.component.onTestPointSelectionChange(null as any);

      expect(spectator.component.currentReportAllocationFormGroup?.get('reportTestPointIdList')?.value).toBe(initialValue);
    });
  });

  describe('checkbox operations', () => {
    beforeEach(() => {
      callNgOnInit();
      spectator.component.currentReportAllocationFormGroup = spectator.component.getCurrentReportAllocationFormGroup();
    });

    it('should get data information checkbox control', () => {
      const control = spectator.component.getCurrentDataInformationCheckboxControl();

      expect(control).toBeDefined();
    });

    it('should get data information control', () => {
      const control = spectator.component.getCurrentDataInformationControl();

      expect(control).toBeDefined();
    });

    it('should toggle data information checkbox', () => {
      const checkboxControl = spectator.component.getCurrentDataInformationCheckboxControl();

      checkboxControl?.setValue(EQimaCheckboxState.UNCHECKED);

      spectator.component.onDescTextClick(spectator.component.eCheckboxType.DATA_INFORMATION);

      expect(checkboxControl?.value).toBe(EQimaCheckboxState.CHECKED);
    });

    it('should toggle defect description checkbox', () => {
      const checkboxControl = spectator.component.getCurrentDefectDescriptionCheckboxControl();

      checkboxControl?.setValue(EQimaCheckboxState.UNCHECKED);

      spectator.component.onDescTextClick(spectator.component.eCheckboxType.DEFECT_DESCRIPTION);

      expect(checkboxControl?.value).toBe(EQimaCheckboxState.CHECKED);
    });

    it('should toggle disclaimer report number checkbox', () => {
      const checkboxControl = spectator.component.getCurrentDisclaimerReportNumberCheckboxControl();

      checkboxControl?.setValue(EQimaCheckboxState.UNCHECKED);

      spectator.component.onDescTextClick(spectator.component.eCheckboxType.DISCLAIMER_REPORT_NUMBER);

      expect(checkboxControl?.value).toBe(EQimaCheckboxState.CHECKED);
    });
  });

  describe('form control getters', () => {
    beforeEach(() => {
      callNgOnInit();
    });

    it('should get disclaimer transfer control', () => {
      const control = spectator.component.getCurrentDisclaimerTransferControl();

      expect(control).toBeDefined();
    });

    it('should get transfer result control', () => {
      const control = spectator.component.getCurrentTransferResultControl();

      expect(control).toBeDefined();
    });

    it('should get transfer result test name control', () => {
      const control = spectator.component.getCurrentTransferResultTestNameControl();

      expect(control).toBeDefined();
    });

    it('should get transfer result test report number control', () => {
      const control = spectator.component.getCurrentTransferResultTestReportNumberControl();

      expect(control).toBeDefined();
    });

    it('should get transfer result date control', () => {
      const control = spectator.component.getCurrentTransferResultDateControl();

      expect(control).toBeDefined();
    });

    it('should get appendix statement control', () => {
      const control = spectator.component.getCurrentAppendixStatementControl();

      expect(control).toBeDefined();
    });

    it('should get name of subcontract lab control', () => {
      const control = spectator.component.getNameOfSubContractLabControl();

      expect(control).toBeDefined();
    });

    it('should get subcontract report number control', () => {
      const control = spectator.component.getSubcontractReportNumberControl();

      expect(control).toBeDefined();
    });

    it('should get existing report control', () => {
      const control = spectator.component.getCurrentExistingReportControl();

      expect(control).toBeDefined();
    });

    it('should get report test point id list control', () => {
      const control = spectator.component.getCurrentReportTestPointIdListControl();

      expect(control).toBeDefined();
    });

    it('should get report test point list control', () => {
      const control = spectator.component.getCurrentReportTestPointListControl();

      expect(control).toBeDefined();
    });
  });

  describe('selection change handlers', () => {
    beforeEach(() => {
      callNgOnInit();
      spectator.component.currentReportAllocationFormGroup = spectator.component.getCurrentReportAllocationFormGroup();
    });

    it('should handle appendix statement selection change', () => {
      const mockEvent = {
        key: 'appendixStatementId',
        selectedItem: {
          id: 'appendix-1',
          name: 'Appendix Statement 1',
          label: 'Appendix Statement 1',
          value: 'appendix-1',
          level: 0,
        },
      };

      spectator.component.onAppendixStatementSelectionChange(mockEvent);

      expect(spectator.component.currentReportAllocationFormGroup?.get('appendixStatementText')?.value).toBe('Appendix Statement 1');
    });

    it('should not handle appendix statement selection when currentReportAllocationFormGroup is null', () => {
      spectator.component.currentReportAllocationFormGroup = null;
      const mockEvent = {
        key: 'appendixStatementId',
        selectedItem: {
          id: 'appendix-1',
          name: 'Appendix Statement 1',
          label: 'Appendix Statement 1',
          value: 'appendix-1',
          level: 0,
        },
      };

      spectator.component.onAppendixStatementSelectionChange(mockEvent);

      expect(spectator.component.currentReportAllocationFormGroup).toBeNull();
    });

    it('should handle test result selection change', () => {
      const mockEvent = {
        key: 'testResultId',
        selectedItem: {
          id: 'result-1',
          name: 'Test Result 1',
          label: 'Test Result 1',
          value: 'result-1',
          level: 0,
        },
      };

      spectator.component.onTestResultSelectionChange(mockEvent);

      expect(spectator.component.currentReportAllocationFormGroup?.get('testResultText')?.value).toBe('Test Result 1');
    });

    it('should not handle test result selection when currentReportAllocationFormGroup is null', () => {
      spectator.component.currentReportAllocationFormGroup = null;
      const mockEvent = {
        key: 'testResultId',
        selectedItem: {
          id: 'result-1',
          name: 'Test Result 1',
          label: 'Test Result 1',
          value: 'result-1',
          level: 0,
        },
      };

      spectator.component.onTestResultSelectionChange(mockEvent);

      expect(spectator.component.currentReportAllocationFormGroup).toBeNull();
    });
  });

  describe('subcontract report operations', () => {
    beforeEach(() => {
      callNgOnInit();
      spectator.component.currentReportAllocationFormGroup = spectator.component.getCurrentReportAllocationFormGroup();
      spectator.component.subcontractReportList = [
        {
          id: 'report-1',
          name: 'Subcontract Report 1',
          value: 'report-1',
          level: 0,
          fileId: 'file-1',
          fileUrl: 'http://example.com/report1.pdf',
        } as any,
      ];
    });

    it('should handle use existing subcontract report change', () => {
      spectator.component.onUseExistingSubcontractReportChange('report-1');

      expect(spectator.component.currentAttachments.length).toBeGreaterThan(0);
    });

    it('should not add duplicate attachments', () => {
      spectator.component.currentAttachments = [
        {
          fileId: 'file-1',
          fileName: 'Subcontract Report 1',
          fileUrl: 'http://example.com/report1.pdf',
          id: '',
        },
      ];

      const initialLength = spectator.component.currentAttachments.length;

      spectator.component.onUseExistingSubcontractReportChange('report-1');

      expect(spectator.component.currentAttachments).toHaveLength(initialLength);
    });

    it('should not handle subcontract report selection when currentReportAllocationFormGroup is null', () => {
      spectator.component.currentReportAllocationFormGroup = null;

      spectator.component.onUseExistingSubcontractReportChange('report-1');

      expect(spectator.component.currentReportAllocationFormGroup).toBeNull();
    });

    it('should not handle subcontract report selection with invalid value', () => {
      const initialLength = spectator.component.currentAttachments.length;

      spectator.component.onUseExistingSubcontractReportChange('invalid-id');

      expect(spectator.component.currentAttachments).toHaveLength(initialLength);
    });
  });
});
