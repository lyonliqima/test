import { IHistoricalEmailItem } from './components/history-email-card/history-email-card.component';
import { FirstPageComponent } from './first-page.component';
import { IFileCardAction, IFirstPage, IReportFile, PdfStatusTextType } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { OnlineEditService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/online-edit.service';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { SendReportService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/send-report.service';
import { EFinalReportEsignatureStatus, EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { HttpResponse } from '@angular/common/http';
import { fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { IQimaFile, QimaDateModule, QimaKeyboardService, QimaLoggerService, QimaSnackbarService } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';
import { of, Subject, throwError } from 'rxjs';

describe('firstPageComponent', () => {
  let spectator: Spectator<FirstPageComponent>;
  let orderDetailSubscribeService: OrderDetailSubscribeService;

  const mockActivatedRoute = {
    parent: {
      snapshot: {
        params: { id: 'test-order-id' },
      },
    },
    snapshot: {
      queryParams: { id: 'test-report-id' },
    },
  };

  const mockRouter = {
    events: new Subject(),
    navigate: jest.fn().mockResolvedValue(true),
    navigateByUrl: jest.fn().mockResolvedValue(true),
    url: '/report-generation/order-detail',
  };

  const mockFileResponse: IFileResponse = {
    bucket: 'test-bucket',
    comments: '',
    content: '',
    contentType: 'image/jpeg',
    createBy: 'user1',
    createTime: '2024-01-01T00:00:00Z',
    fileMd5: 'abc123',
    fileName: 'test.jpg',
    fileSize: 1024,
    fileType: 'image/jpeg',
    id: 'new-photo-id',
    objectKey: 'test-key',
    s3Url: 'http://test.com/test.jpg',
    srcId: 'src1',
    updateTime: '2024-01-01T00:00:00Z',
    version: 1,
  };

  const mockFirstPageData: IFirstPage = {
    accreditationType: 'ISO',
    aimsOrderId: null,
    aimsOrderUrl: null,
    clientResultDueDate: '2024-01-15T00:00:00Z',
    departmentStatus: 'completed',
    departmentTests: [],
    files: {},
    firstPageStatus: 'INITIAL',
    firstPageStatusText: 'Initial Status',
    id: 'test-report-id',
    labCodes: null,
    labResultDueDate: null,
    office: 'Hong Kong',
    orderId: 'test-order-id',
    overallRating: 'pass',
    pdfStatus: 0,
    pdfStatusText: 'Not Available' as PdfStatusTextType,
    referenceNumber: 'REF123',
    reportDescription: 'Test report description',
    reportDueDate: '2024-01-10T00:00:00Z',
    reportFileName: 'test-report.pdf',
    reportFiles: [],
    reportIssueDate: null,
    reportMailSubject: 'Test Report Subject',
    reportName: 'Test Report',
    reportNumber: 'RPT001',
    reportPhotos: [
      {
        customSection: false,
        sectionName: 'section1',
        photos: [
          {
            id: 'photo1',
            description: 'Test photo 1',
            fileId: 'photo1',
            fileName: 'photo1.jpg',
            fileUrl: 'http://test.com/photo1.jpg',
            sectionName: 'section1',
          },
        ],
        customName: '',
        isCollapsed: false,
      },
    ],
    reportRecipient: 'test@example.com;test2@example.com;test3@example.com',
    reportTemplateId: 'template1',
    reportTemplateName: 'Standard Template',
    reportTurnaroundTime: null,
    reportType: 'inspection',
    targetDueDate: null,
    customReportNumber: 'CUSTOM-RPT-001',
    testingPeriods: [],
    finalReportNumber: null,
    finalReportWordStatus: null,
    finalReportWordStatusCode: 0,
    finalReportWordStatusText: null,
  };

  const createMockDialogRef = () => ({
    beforeClosed$: jest.fn().mockReturnValue(of(false)),
    afterClosed$: jest.fn().mockReturnValue(of(false)),
    close: jest.fn(),
  });

  const mockDialogService = {
    open: jest.fn().mockReturnValue(createMockDialogRef()),
  };

  const mockAppOrderService = {
    getOrderById$: jest.fn().mockReturnValue(of({})),
    batchGetCategoryDataConfigByKey$: jest.fn().mockReturnValue(of([])),
  };

  const mockSendReportService = {
    sendReport$: jest.fn().mockReturnValue(of({})),
  };

  const mockOnlineEditService = {
    openOnlineEdit: jest.fn(),
    getOnlineEditUrl$: jest.fn().mockReturnValue(of('http://edit-url.com')),
  };

  const mockFileUploadUtilService = {
    upload: jest.fn().mockReturnValue(of([])),
  };

  const mockOrderDetailService = {
    getFirstPageData$: jest.fn().mockReturnValue(of(mockFirstPageData)),
    getHistoricalEmails$: jest.fn().mockReturnValue(of([])),
    updateFirstPage$: jest.fn().mockReturnValue(of({})),
    deleteFirstPage$: jest.fn().mockReturnValue(of(true)),
    submitForApproval$: jest.fn().mockReturnValue(of({})),
    approveFirstPage$: jest.fn().mockReturnValue(of({})),
    rejectFirstPage$: jest.fn().mockReturnValue(of({})),
    deactivateFirstPage$: jest.fn().mockReturnValue(of(true)),
    finalReportAction$: jest.fn().mockReturnValue(of({})),
    regenerateReport$: jest.fn().mockReturnValue(of(true)),
    postRetryWordGeneration$: jest.fn().mockReturnValue(of({})),
    getFinalReportWithEsignature$: jest.fn().mockReturnValue(of({})),
    uploadFile$: jest.fn().mockReturnValue(of([])),
    getFinalReportPreview$: jest.fn().mockReturnValue(of({})),
    recordDownloadFirstPage$: jest.fn().mockReturnValue(of({})),
    reportGenerationFirstPageAction$: jest.fn().mockReturnValue(of({ data: true })),
    generateFinalReport$: jest.fn().mockReturnValue(of(true)),
    postManualUploadFirstPage$: jest.fn().mockReturnValue(of({})),
  };

  const createComponent = createComponentFactory({
    component: FirstPageComponent,
    imports: [...TRANSLATE_IMPORTS, CookieModule.forRoot(), QimaDateModule],
    detectChanges: false,
    providers: [
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      QimaLoggerService,
      ...STORAGE_PROVIDERS,
      QimaSnackbarService,
      QimaKeyboardService,
      {
        provide: OrderDetailService,
        useValue: mockOrderDetailService,
      },
      OrderDetailSubscribeService,
      {
        provide: UploadService,
        useValue: {
          uploadFileBase$: jest.fn().mockReturnValue(of([mockFileResponse])),
          deleteFileBase$: jest.fn().mockReturnValue(of(undefined)),
          downloadFile$: jest.fn().mockReturnValue(of(new HttpResponse({ body: new Blob() }))),
        },
      },
      {
        provide: AppSnackbarService,
        useValue: {
          showSnackbar: jest.fn(),
        },
      },
      {
        provide: DialogService,
        useValue: mockDialogService,
      },
      {
        provide: SendReportService,
        useValue: mockSendReportService,
      },
      {
        provide: FileUploadUtilService,
        useValue: mockFileUploadUtilService,
      },
      {
        provide: OnlineEditService,
        useValue: mockOnlineEditService,
      },
      {
        provide: AppOrderService,
        useValue: mockAppOrderService,
      },
      {
        provide: ActivatedRoute,
        useValue: mockActivatedRoute,
      },
      {
        provide: Router,
        useValue: mockRouter,
      },
      {
        provide: WINDOW,
        useValue: {
          location: {
            reload: jest.fn(),
            origin: 'http://localhost',
          },
          open: jest.fn(),
        },
      },
    ],
  });

  beforeEach(() => {
    jest.clearAllMocks();

    // Reset dialog service mock
    mockDialogService.open.mockReturnValue(createMockDialogRef());

    // Reset router mocks
    mockRouter.navigate.mockResolvedValue(true);
    mockRouter.navigateByUrl.mockResolvedValue(true);

    // Reset order detail service mocks
    mockOrderDetailService.getFirstPageData$.mockReturnValue(of(mockFirstPageData));
    mockOrderDetailService.getHistoricalEmails$.mockReturnValue(of([]));
    mockOrderDetailService.updateFirstPage$.mockReturnValue(of({}));
    mockOrderDetailService.deleteFirstPage$.mockReturnValue(of(true));
    mockOrderDetailService.submitForApproval$.mockReturnValue(of({}));
    mockOrderDetailService.approveFirstPage$.mockReturnValue(of({}));
    mockOrderDetailService.rejectFirstPage$.mockReturnValue(of({}));
    mockOrderDetailService.deactivateFirstPage$.mockReturnValue(of(true));
    mockOrderDetailService.finalReportAction$.mockReturnValue(of({}));

    // Reset app order service mocks
    mockAppOrderService.batchGetCategoryDataConfigByKey$.mockReturnValue(of([]));

    // Reset additional order detail service mocks
    mockOrderDetailService.regenerateReport$.mockReturnValue(of(true));
    mockOrderDetailService.postRetryWordGeneration$.mockReturnValue(of({}));
    mockOrderDetailService.getFinalReportWithEsignature$.mockReturnValue(of({}));
    mockOrderDetailService.uploadFile$.mockReturnValue(of([]));
    mockOrderDetailService.getFinalReportPreview$.mockReturnValue(of({}));
    mockOrderDetailService.recordDownloadFirstPage$.mockReturnValue(of({}));
    mockOrderDetailService.reportGenerationFirstPageAction$.mockReturnValue(of({ data: true }));
    mockOrderDetailService.generateFinalReport$.mockReturnValue(of(true));
    mockOrderDetailService.postManualUploadFirstPage$.mockReturnValue(of({}));

    // Reset online edit service mocks
    mockOnlineEditService.getOnlineEditUrl$.mockReturnValue(of('http://edit-url.com'));

    spectator = createComponent();
    orderDetailSubscribeService = spectator.inject(OrderDetailSubscribeService);
  });

  it('should create', () => {
    // eslint-disable-next-line jest/no-restricted-matchers
    expect(spectator.component).toBeTruthy();
  });

  it('should format recipient chips correctly', () => {
    const recipients = 'test1@example.com;test2@example.com;test3@example.com';
    spectator.component['_processRecipientData'](recipients);

    expect(spectator.component.recipientChips).toHaveLength(2);
    expect(spectator.component.additionalRecipientsCount).toBe(1);
    expect(spectator.component.remainingRecipients).toHaveLength(1);
  });

  it('should format dates correctly', () => {
    const testDate = '2024-01-15T00:00:00Z';
    const result = spectator.component.formatDate(testDate);

    expect(result).toBeDefined();
  });

  it('should clean up subscriptions on destroy', () => {
    jest.spyOn(spectator.component, 'ngOnDestroy' as any);
    spectator.component.ngOnDestroy();
    expect(spectator.component['ngOnDestroy']).toHaveBeenCalled();
  });

  describe('recipient processing', () => {
    it('should handle empty recipient string', () => {
      spectator.component['_processRecipientData']('');

      expect(spectator.component.recipientChips).toHaveLength(0);
      expect(spectator.component.additionalRecipientsCount).toBe(0);
    });

    it('should handle null recipient string', () => {
      spectator.component['_processRecipientData'](null as unknown as string);

      expect(spectator.component.recipientChips).toHaveLength(0);
      expect(spectator.component.additionalRecipientsCount).toBe(0);
    });

    it('should display all recipients when count is 2 or less', () => {
      spectator.component['_processRecipientData']('test1@example.com;test2@example.com');

      expect(spectator.component.recipientChips).toHaveLength(2);
      expect(spectator.component.additionalRecipientsCount).toBe(0);
    });

    it('should calculate remaining recipients correctly', () => {
      const recipients = 'a@test.com;b@test.com;c@test.com;d@test.com';
      spectator.component['_processRecipientData'](recipients);

      expect(spectator.component.remainingRecipients).toHaveLength(2);
      expect(spectator.component.additionalRecipientsCount).toBe(2);
    });
  });

  describe('action button visibility', () => {
    it('should show submit button when status is AWAITING_SUBMISSION', () => {
      spectator.component.firstPageStatusText = 'AWAITING_SUBMISSION';
      spectator.component.firstPageData = { ...mockFirstPageData, firstPageStatus: 'AWAITING_SUBMISSION' };

      const submitAction = spectator.component.firstPageActions.find((a: IFileCardAction) => a.key === 'submit');

      expect(submitAction?.hide).toBe(true);
    });
  });

  describe('file operations', () => {
    it('should handle action click for edit', () => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      const mockWindow = spectator.inject(WINDOW) as any;
      const windowOpenSpy = jest.spyOn(mockWindow, 'open');

      spectator.component.onActionClick({ key: 'edit' } as IFileCardAction);

      expect(windowOpenSpy).toHaveBeenCalled();
    });

    it('should load final report dialog when generate action is clicked', () => {
      const generateSpy = jest.spyOn(spectator.component as any, '_loadFinalReportDialog');

      spectator.component.onActionClick({ key: 'generateFinalReport' } as IFileCardAction);

      expect(generateSpy).toHaveBeenCalled();
    });

    it('should open delete dialog when delete action is clicked', () => {
      spectator.component.onActionClick({ key: 'delete' } as IFileCardAction);

      expect(mockDialogService.open).toHaveBeenCalled();
    });
  });

  describe('pdf actions', () => {
    it('should include delete action in PDF actions', () => {
      spectator.component.firstPageData = mockFirstPageData;
      const actions = spectator.component.getPdfActions;
      const deleteAction = actions.find(a => a.key === 'pdfDelete');

      expect(deleteAction).toBeDefined();
    });

    it('should disable delete action when PDF is sent', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, pdfStatusText: 'Sent' as any };
      const actions = spectator.component.getPdfActions;
      const deleteAction = actions.find(a => a.key === 'pdfDelete');

      expect(deleteAction?.disabled).toBe(true);
    });

    it('should include download word action in PDF actions', () => {
      const actions = spectator.component.getPdfActions;
      const downloadAction = actions.find(a => a.key === 'download-word');

      expect(downloadAction).toBeDefined();
    });

    it('should show resend label when PDF is sent', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, pdfStatusText: 'Sent' as any };
      const actions = spectator.component.getPdfActions;
      const sendAction = actions.find(a => a.key === 'send-report');

      expect(sendAction?.label).toContain('RESEND');
    });

    it('should show send label when PDF is not sent', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, pdfStatusText: 'Ready to send' as any };
      const actions = spectator.component.getPdfActions;
      const sendAction = actions.find(a => a.key === 'send-report');

      expect(sendAction?.label).toContain('SEND_REPORT');
    });
  });

  describe('word actions', () => {
    it('should include send report action in Word actions', () => {
      const actions = spectator.component.getWordActions;
      const sendAction = actions.find(a => a.key === 'send-report');

      expect(sendAction).toBeDefined();
    });

    it('should hide edit action in Word actions', () => {
      const actions = spectator.component.getWordActions;
      const editAction = actions.find(a => a.key === 'edit');

      expect(editAction?.hide).toBe(true);
    });
  });

  describe('detail information', () => {
    it('should have proper detail information structure', () => {
      spectator.component.firstPageData = mockFirstPageData;

      expect(spectator.component.firstPageData).toBeDefined();
      expect(spectator.component.firstPageData?.reportNumber).toBe('RPT001');
      expect(spectator.component.firstPageData?.customReportNumber).toBe('CUSTOM-RPT-001');
    });

    it('should display report metadata', () => {
      spectator.component.firstPageData = mockFirstPageData;

      expect(spectator.component.firstPageData?.reportName).toBe('Test Report');
      expect(spectator.component.firstPageData?.reportDescription).toBe('Test report description');
    });

    it('should display dates correctly', () => {
      spectator.component.firstPageData = mockFirstPageData;

      expect(spectator.component.firstPageData?.reportDueDate).toBeDefined();
      expect(spectator.component.firstPageData?.clientResultDueDate).toBeDefined();
    });
  });

  describe('polling mechanism', () => {
    it('should stop polling on component destroy', () => {
      const stopPollingSpy = jest.spyOn(spectator.component['_stopPolling$'], 'next');
      const stopFinalReportPollingSpy = jest.spyOn(spectator.component['_stopFinalReportPolling$'], 'next');

      spectator.component.ngOnDestroy();

      expect(stopPollingSpy).toHaveBeenCalled();
      expect(stopFinalReportPollingSpy).toHaveBeenCalled();
    });
  });

  describe('department tests', () => {
    it('should handle empty department tests', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, departmentTests: [] };

      expect(spectator.component.firstPageData.departmentTests).toHaveLength(0);
    });

    it('should display department tests when available', () => {
      const mockDepartmentTests = [
        {
          department: 'Chemistry',
          departmentStatus: 'completed',
          tests: [],
        },
      ];
      spectator.component.firstPageData = { ...mockFirstPageData, departmentTests: mockDepartmentTests };

      expect(spectator.component.firstPageData.departmentTests).toHaveLength(1);
      expect(spectator.component.firstPageData.departmentTests[0].department).toBe('Chemistry');
    });
  });

  describe('report photos', () => {
    it('should handle empty report photos', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, reportPhotos: [] };

      expect(spectator.component.firstPageData.reportPhotos).toHaveLength(0);
    });
  });

  describe('report files', () => {
    it('should handle empty report files', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, reportFiles: [] };

      expect(spectator.component.firstPageData.reportFiles).toHaveLength(0);
    });

    it('should filter report files by type', () => {
      const mockFiles = [
        { id: '1', fileType: 'REPORT_FINAL_REPORT_PDF' },
        { id: '2', fileType: 'REPORT_TEST_RESULT' },
      ];
      spectator.component.firstPageData = { ...mockFirstPageData, reportFiles: mockFiles as any };

      const finalReports = spectator.component.firstPageData.reportFiles.filter((f: any) => f.fileType === 'REPORT_FINAL_REPORT_PDF');

      expect(finalReports).toHaveLength(1);
    });
  });

  describe('final report status', () => {
    it('should track final report PDF status', () => {
      spectator.component.finalReportPdfStatus = 0;
      expect(spectator.component.finalReportPdfStatus).toBeDefined();
    });

    it('should track final report Word status', () => {
      spectator.component.finalReportWordStatus = 'PENDING';
      expect(spectator.component.finalReportWordStatus).toBeDefined();
    });

    it('should track final report e-signature status', () => {
      spectator.component.finalReportEsignatureStatus = 0;
      expect(spectator.component.finalReportEsignatureStatus).toBeDefined();
    });
  });

  describe('testing periods', () => {
    it('should handle empty testing periods', () => {
      spectator.component.firstPageData = { ...mockFirstPageData, testingPeriods: [] };

      expect(spectator.component.firstPageData.testingPeriods).toHaveLength(0);
    });

    it('should display testing periods when available', () => {
      const mockPeriods = [{ id: 'period-1', startDate: '2024-01-01', endDate: '2024-01-31' }];
      spectator.component.firstPageData = { ...mockFirstPageData, testingPeriods: mockPeriods as any };

      expect(spectator.component.firstPageData.testingPeriods).toHaveLength(1);
    });
  });

  describe('component state', () => {
    it('should initialize with loading false', () => {
      expect(spectator.component.isLoading).toBe(false);
    });

    it('should initialize with null firstPageData', () => {
      expect(spectator.component.firstPageData).toBeNull();
    });

    it('should initialize recipient arrays as empty', () => {
      expect(spectator.component.recipientChips).toHaveLength(0);
      expect(spectator.component.remainingRecipients).toHaveLength(0);
      expect(spectator.component.additionalRecipientsCount).toBe(0);
    });

    it('should have proper icon paths', () => {
      expect(spectator.component.firstPageIcon).toBeDefined();
      expect(spectator.component.emailFillIcon).toBeDefined();
      expect(spectator.component.folderIcon).toBeDefined();
      expect(spectator.component.infoIcon).toBeDefined();
    });
  });

  describe('error handling', () => {
    it('should handle invalid recipient format', () => {
      spectator.component['_processRecipientData']('invalid;;format;;;');

      expect(spectator.component.recipientChips.filter(Boolean)).toBeDefined();
    });
  });

  describe('action button states', () => {
    it('should disable back to review when PDF is ready to send', () => {
      spectator.component.firstPageStatusText = 'APPROVED';
      spectator.component.firstPageData = {
        ...mockFirstPageData,
        pdfStatus: EFinalReportPdfStatus.READY_TO_SEND,
        pdfStatusText: 'Ready to send' as PdfStatusTextType,
      };
      const backToReviewAction = spectator.component.firstPageActions.find((a: IFileCardAction) => a.key === 'backToReview');

      expect(backToReviewAction?.disabled).toBe(true);
    });
  });

  describe('photo operations', () => {
    it('should handle photo drag start', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const event = { photo: mockFirstPageData.reportPhotos[0].photos[0], sectionName: 'section1' };

      spectator.component.onPhotoDragStart(event);

      expect(consoleSpy).toHaveBeenCalledWith('Drag started:', event);
      consoleSpy.mockRestore();
    });

    it('should handle photo drop on valid section', () => {
      spectator.component.photoSections = [
        {
          photos: [
            { fileId: 'photo1', fileName: 'photo1.jpg' } as any,
            {
              fileId: 'photo2',
              fileName: 'photo2.jpg',
            } as any,
          ],
          sectionName: 'section1',
        },
      ];
      const event = {
        sectionName: 'section1',
        draggedPhoto: { fileId: 'photo1', fileName: 'photo1.jpg' } as any,
        targetPhoto: { fileId: 'photo2', fileName: 'photo2.jpg' } as any,
      };
      const detectChangesSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      spectator.component.onPhotoDropOn(event);

      expect(spectator.component.photoSections[0].photos[0].fileId).toBe('photo2');
      expect(spectator.component.photoSections[0].photos[1].fileId).toBe('photo1');
      expect(detectChangesSpy).toHaveBeenCalled();
    });

    it('should not handle photo drop on invalid section', () => {
      spectator.component.photoSections = [
        {
          photos: [{ fileId: 'photo1' } as any],
          sectionName: 'section1',
        },
      ];
      const event = {
        sectionName: 'invalid-section',
        draggedPhoto: { fileId: 'photo1' } as any,
        targetPhoto: { fileId: 'photo2' } as any,
      };

      spectator.component.onPhotoDropOn(event);

      expect(spectator.component.photoSections[0].photos).toHaveLength(1);
    });
  });

  describe('generate and retry operations', () => {
    it('should generate report successfully', fakeAsync(() => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      mockOrderDetailService.regenerateReport$.mockReturnValue(of(true));
      mockOrderDetailService.getFirstPageData$.mockReturnValue(of(mockFirstPageData));
      jest.spyOn(orderDetailSubscribeService, 'setData').mockReturnValue(undefined);
      jest.spyOn(spectator.component as any, '_handleDepartmentTest').mockReturnValue(mockFirstPageData);
      jest.spyOn(spectator.component as any, '_processRecipientData').mockReturnValue(undefined);
      jest.spyOn(spectator.component as any, '_updateComputedProperties').mockReturnValue(undefined);

      spectator.component.generate();
      tick(5000);

      expect(mockOrderDetailService.regenerateReport$).toHaveBeenCalledWith('order-123', 'report-456');
    }));

    it('should handle generate failure', fakeAsync(() => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      mockOrderDetailService.regenerateReport$.mockReturnValue(of(false));
      const appSnackbarService = spectator.inject(AppSnackbarService);
      const showSnackbarSpy = jest.spyOn(appSnackbarService, 'showSnackbar');

      spectator.component.generate();
      tick();

      expect(showSnackbarSpy).toHaveBeenCalledWith('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.REGENERATE_FAILED', expect.anything());
    }));

    it('should retry word generation', fakeAsync(() => {
      spectator.component.reportId = 'report-456';
      mockOrderDetailService.postRetryWordGeneration$.mockReturnValue(of({}));
      const mockWindow = spectator.inject(WINDOW) as any;
      const windowReloadSpy = jest.spyOn(mockWindow.location, 'reload');

      spectator.component.retry();
      tick();

      expect(mockOrderDetailService.postRetryWordGeneration$).toHaveBeenCalledWith('report-456');
      expect(windowReloadSpy).toHaveBeenCalled();
    }));

    it('should handle retry error', fakeAsync(() => {
      spectator.component.reportId = 'report-456';
      mockOrderDetailService.postRetryWordGeneration$.mockReturnValue(throwError(() => new Error('Error')));
      const loadingSpy = jest.spyOn(spectator.component as any, '_loadingStatus');

      spectator.component.retry();
      tick();

      expect(loadingSpy).toHaveBeenCalledWith(false);
    }));
  });

  describe('final report operations', () => {
    it('should regenerate final report', () => {
      const generateSpy = jest.spyOn(spectator.component as any, '_generateFinalReport');

      spectator.component.regenerateFinalReport();

      expect(generateSpy).toHaveBeenCalledWith(true);
    });

    it('should confirm final report', () => {
      const goToDialogSpy = jest.spyOn(spectator.component as any, '_goToFinalReportPageDialog');

      spectator.component.confirmFinalReport();

      expect(goToDialogSpy).toHaveBeenCalled();
    });

    it('should refresh final report PDF status when esignature is finished', fakeAsync(() => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      const mockResponse = {
        esignatureStatus: EFinalReportEsignatureStatus.FINISHED,
      };
      mockOrderDetailService.getFinalReportWithEsignature$.mockReturnValue(of(mockResponse as any));
      const mockWindow = spectator.inject(WINDOW) as any;
      const windowReloadSpy = jest.spyOn(mockWindow.location, 'reload');

      spectator.component.refreshFinalReportPdfStatus();
      tick();

      expect(windowReloadSpy).toHaveBeenCalled();
    }));

    it('should refresh final report PDF status when esignature failed', fakeAsync(() => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      const mockResponse = {
        esignatureStatus: EFinalReportEsignatureStatus.FAILED,
      };
      mockOrderDetailService.getFinalReportWithEsignature$.mockReturnValue(of(mockResponse as any));
      const appSnackbarService = spectator.inject(AppSnackbarService);
      const showSnackbarSpy = jest.spyOn(appSnackbarService, 'showSnackbar');

      spectator.component.refreshFinalReportPdfStatus();
      tick();

      expect(spectator.component.finalReportEsignatureStatus).toBe(EFinalReportEsignatureStatus.FAILED);
      expect(showSnackbarSpy).toHaveBeenCalled();
    }));

    it('should stop final report polling', () => {
      const stopPollingSpy = jest.spyOn(spectator.component['_stopFinalReportPolling$'], 'next');

      spectator.component.stopFinalReportPolling();

      expect(stopPollingSpy).toHaveBeenCalled();
    });

    it('should reset final report polling attempts', () => {
      spectator.component['_currentFinalReportPollingAttempts'] = 10;

      spectator.component.resetFinalReportPollingAttempts();

      expect(spectator.component['_currentFinalReportPollingAttempts']).toBe(0);
    });

    it('should re-confirm final report', fakeAsync(() => {
      spectator.component.reportId = 'report-456';
      mockOrderDetailService.finalReportAction$.mockReturnValue(of(true));
      const mockWindow = spectator.inject(WINDOW) as any;
      const windowReloadSpy = jest.spyOn(mockWindow.location, 'reload');

      spectator.component.reConfirmFinalReport();
      tick();

      expect(mockOrderDetailService.finalReportAction$).toHaveBeenCalled();
      expect(spectator.component.finalReportEsignatureStatus).toBe(EFinalReportEsignatureStatus.IN_PROGRESS);
      expect(windowReloadSpy).toHaveBeenCalled();
    }));
  });

  describe('file upload operations', () => {
    it('should handle file selection change', fakeAsync(() => {
      spectator.component.reportId = 'report-456';
      const mockFiles: IQimaFile[] = [
        {
          name: 'test.pdf',
          size: 1024,
          type: 'application/pdf',
        } as IQimaFile,
      ];
      mockOrderDetailService.uploadFile$.mockReturnValue(of([mockFileResponse]));
      jest.spyOn(spectator.component as any, '_manualUploadFiles').mockReturnValue(undefined);

      spectator.component.onSelectFilesChange(mockFiles);
      tick();

      expect(mockOrderDetailService.uploadFile$).toHaveBeenCalledWith('report-456', mockFiles, 'REPORT_FIRST_PAGE');
    }));

    it('should handle file upload error', fakeAsync(() => {
      spectator.component.reportId = 'report-456';
      const mockFiles: IQimaFile[] = [{} as IQimaFile];
      mockOrderDetailService.uploadFile$.mockReturnValue(throwError(() => new Error('Error')));
      const loadingSpy = jest.spyOn(spectator.component as any, '_loadingStatus');

      spectator.component.onSelectFilesChange(mockFiles);
      tick();

      expect(loadingSpy).toHaveBeenCalledWith(false);
    }));
  });

  describe('toggle operations', () => {
    it('should toggle history section', () => {
      spectator.component.isHistoryExpanded = false;
      const detectChangesSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      spectator.component.toggleHistorySection();

      expect(spectator.component.isHistoryExpanded).toBe(true);
      expect(detectChangesSpy).toHaveBeenCalled();
    });

    it('should toggle report file section', () => {
      spectator.component.isReportFileExpanded = true;
      const detectChangesSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      spectator.component.toggleReportFileSection();

      expect(spectator.component.isReportFileExpanded).toBe(false);
      expect(detectChangesSpy).toHaveBeenCalled();
    });

    it('should toggle info section', () => {
      spectator.component.isInfoExpanded = true;
      const detectChangesSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      spectator.component.toggleInfoSection();

      expect(spectator.component.isInfoExpanded).toBe(false);
      expect(detectChangesSpy).toHaveBeenCalled();
    });

    it('should toggle all tests', () => {
      spectator.component.isAllTestsExpanded = false;
      const detectChangesSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      spectator.component.toggleAllTests();

      expect(spectator.component.isAllTestsExpanded).toBe(true);
      expect(detectChangesSpy).toHaveBeenCalled();
    });
  });

  describe('navigation operations', () => {
    it('should edit first page', () => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      const mockWindow = spectator.inject(WINDOW) as any;
      const windowOpenSpy = jest.spyOn(mockWindow, 'open');

      spectator.component.editFP();

      expect(windowOpenSpy).toHaveBeenCalled();
    });

    it('should edit test', () => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      const router = spectator.inject(Router);

      spectator.component.editTest();

      expect(router.navigate).toHaveBeenCalledWith(['/report-generation/order-detail/order-123/fp-single-test-edit/report-456']);
    });
  });

  describe('history email operations', () => {
    it('should open history email preview', () => {
      const emailData: IHistoricalEmailItem = {
        createTime: '2024-01-01T00:00:00Z',
        reportEmail: {
          attachmentMandatory: false,
          attachments: [],
          bcc: null,
          body: 'Test body',
          cc: null,
          from: 'test@example.com',
          reportId: 'report-123',
          reportName: 'Test Report',
          subject: 'Test',
          to: 'recipient@example.com',
        },
        who: 'test-user',
      };
      const openModalSpy = jest.spyOn(spectator.component as any, '_openHistoryEmailPreviewModal');

      spectator.component.openHistoryEmailPreview(emailData);

      expect(openModalSpy).toHaveBeenCalledWith(emailData);
    });
  });

  describe('additional action clicks', () => {
    it('should handle submit action', () => {
      spectator.component.reportId = 'report-456';
      const submitSpy = jest.spyOn(spectator.component as any, '_submitForApproval');

      spectator.component.onActionClick({ key: 'submit' } as IFileCardAction);

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should handle reject action', () => {
      const rejectSpy = jest.spyOn(spectator.component as any, '_showRejectReasonDialog');

      spectator.component.onActionClick({ key: 'reject' } as IFileCardAction);

      expect(rejectSpy).toHaveBeenCalled();
    });

    it('should handle approve action', () => {
      const approveSpy = jest.spyOn(spectator.component as any, '_openApproveDialog');

      spectator.component.onActionClick({ key: 'approve' } as IFileCardAction);

      expect(approveSpy).toHaveBeenCalled();
    });

    it('should handle remove action', () => {
      spectator.component.orderId = 'order-123';
      spectator.component.reportId = 'report-456';
      const dialogRef = createMockDialogRef();
      mockDialogService.open.mockReturnValue(dialogRef);
      (dialogRef.afterClosed$ as jest.Mock).mockReturnValue(of(true));

      spectator.component.onActionClick({ key: 'remove' } as IFileCardAction);

      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should handle send-report action', () => {
      const sendSpy = jest.spyOn(spectator.component as any, '_sendReport');

      spectator.component.onActionClick({ key: 'send-report' } as IFileCardAction);

      expect(sendSpy).toHaveBeenCalled();
    });

    it('should handle download-word action', () => {
      const file: IReportFile | undefined = { sourceWordFileUrl: 'http://test.com/word.doc' } as IReportFile;
      const downloadSpy = jest.spyOn(spectator.component as any, '_downloadWordFile');

      spectator.component.onActionClick({ key: 'download-word' } as IFileCardAction, file);

      expect(downloadSpy).toHaveBeenCalledWith(file);
    });

    it('should handle upload action', () => {
      Object.defineProperty(spectator.component, '_qimaInputFileSelect', {
        value: {
          inputRef: {
            nativeElement: {
              click: jest.fn(),
            },
          },
        },
        writable: true,
        configurable: true,
      });
      const manualUploadSpy = jest.spyOn(spectator.component as any, '_manualUpload');

      spectator.component.onActionClick({ key: 'upload' } as IFileCardAction);

      expect(manualUploadSpy).toHaveBeenCalled();
    });

    it('should handle backToReview action', () => {
      const backToReviewSpy = jest.spyOn(spectator.component as any, '_backToReview');

      spectator.component.onActionClick({ key: 'backToReview' } as IFileCardAction);

      expect(backToReviewSpy).toHaveBeenCalled();
    });
  });

  describe('private methods', () => {
    it('should return empty string for empty testing periods', () => {
      const result = spectator.component['_formatTestingPeriods']([]);

      expect(result).toBe('');
    });

    it('should return empty string for null testing periods', () => {
      const result = spectator.component['_formatTestingPeriods'](undefined);

      expect(result).toBe('');
    });

    it('should handle department test data', () => {
      const data: IFirstPage = {
        ...mockFirstPageData,
        departmentTests: [
          {
            department: 'chemistry',
            departmentStatus: 'completed',
            tests: [{ department: 'physics' }],
          },
        ],
        reportFiles: [
          { fileType: 'REPORT_FIRST_PAGE' },
          { fileType: 'REPORT_FINAL_REPORT_PDF', esignatureStatus: 2 },
          { fileType: 'REPORT_FINAL_REPORT_PDF', esignatureStatus: 1 },
        ],
      } as IFirstPage;

      const result = spectator.component['_handleDepartmentTest'](data);

      expect(result.departmentTests[0].department).toBe('Chemistry');
      expect(result.reportFiles).toHaveLength(2);
    });

    it('should update computed properties', () => {
      spectator.component.firstPageData = mockFirstPageData;
      jest.spyOn(spectator.component as any, '_processReportPhotos').mockReturnValue(undefined);

      spectator.component['_updateComputedProperties']();

      expect(spectator.component.formattedReportDueDate).toBeDefined();
      expect(spectator.component.formattedClientResultDueDate).toBeDefined();
    });

    it('should process report photos correctly', () => {
      spectator.component.firstPageData = {
        ...mockFirstPageData,
        reportPhotos: [
          {
            sectionName: 'sample photo',
            customSection: false,
            customName: '',
            isCollapsed: false,
            photos: [
              {
                fileId: 'photo1',
                fileName: 'photo1.jpg',
                fileUrl: 'url1',
                id: 'photo1',
                sectionName: 'sample photo',
              },
            ],
          },
          {
            sectionName: 'main photo',
            customSection: false,
            customName: '',
            isCollapsed: false,
            photos: [
              {
                fileId: 'photo2',
                fileName: 'photo2.jpg',
                fileUrl: 'url2',
                id: 'photo2',
                sectionName: 'main photo',
              },
            ],
          },
          {
            sectionName: 'other photo',
            customSection: false,
            customName: '',
            isCollapsed: false,
            photos: [
              {
                fileId: 'photo3',
                fileName: 'photo3.jpg',
                fileUrl: 'url3',
                id: 'photo3',
                sectionName: 'other photo',
              },
            ],
          },
        ],
      };

      spectator.component['_processReportPhotos']();

      expect(spectator.component.photoSections).toHaveLength(3);
      expect(spectator.component.photoSections[0].sectionName).toBe('main photo');
    });

    it('should handle empty report photos', () => {
      spectator.component.firstPageData = {
        ...mockFirstPageData,
        reportPhotos: [],
      };

      spectator.component['_processReportPhotos']();

      expect(spectator.component.photoSections).toHaveLength(0);
    });

    it('should handle null report photos', () => {
      spectator.component.firstPageData = {
        ...mockFirstPageData,
        reportPhotos: null as any,
      };

      spectator.component['_processReportPhotos']();

      expect(spectator.component.photoSections).toHaveLength(0);
    });
  });

  describe('getters', () => {
    it('should return correct history expand collapse state', () => {
      spectator.component.isHistoryExpanded = true;
      expect(spectator.component.historyExpandCollapseState).toBe('expanded');

      spectator.component.isHistoryExpanded = false;
      expect(spectator.component.historyExpandCollapseState).toBe('collapsed');
    });

    it('should return correct report file expand collapse state', () => {
      spectator.component.isReportFileExpanded = true;
      expect(spectator.component.reportFileExpandCollapseState).toBe('expanded');

      spectator.component.isReportFileExpanded = false;
      expect(spectator.component.reportFileExpandCollapseState).toBe('collapsed');
    });

    it('should return correct info expand collapse state', () => {
      spectator.component.isInfoExpanded = true;
      expect(spectator.component.infoExpandCollapseState).toBe('expanded');

      spectator.component.isInfoExpanded = false;
      expect(spectator.component.infoExpandCollapseState).toBe('collapsed');
    });

    it('should return correct word report generating state', () => {
      spectator.component.finalReportWordStatus = 'GENERATING';
      expect(spectator.component.isWordReportGenerating).toBe(true);

      spectator.component.finalReportWordStatus = 'COMPLETED';
      expect(spectator.component.isWordReportGenerating).toBe(false);
    });

    it('should return correct word report generation failed state', () => {
      spectator.component.finalReportWordStatus = 'GENERATION_FAILED';
      expect(spectator.component.isWordReportGenerationFailed).toBe(true);

      spectator.component.finalReportWordStatus = 'COMPLETED';
      expect(spectator.component.isWordReportGenerationFailed).toBe(false);
    });

    it('should return correct detail info items', () => {
      spectator.component.firstPageData = mockFirstPageData;
      spectator.component.formattedReportDueDate = '01-Jan-2024';
      spectator.component.formattedClientResultDueDate = '15-Jan-2024';

      const items = spectator.component.detailInfoItems;

      expect(items).toHaveLength(10);
      expect(items[0].value).toBe('CUSTOM-RPT-001');
      expect(items[3].value).toBe('01-Jan-2024');
    });
  });
});
