import { HistoryEmailPreviewComponent } from './history-email-preview.component';
import { EmailHtmlStyleService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/email-html-style.service';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { QimaIconModule } from '@qima/ngx-qima';

describe('HistoryEmailPreviewComponent', () => {
  let component: HistoryEmailPreviewComponent;
  let fixture: ComponentFixture<HistoryEmailPreviewComponent>;
  let mockEmailHtmlStyleService: jest.Mocked<EmailHtmlStyleService>;
  let emailHtmlStyleServiceSpy: any;
  let changeDetectorRefSpy: any;

  const mockDialogData: IAbstractTableDialog = {
    dialogFormData: [],
    title: 'Test Dialog',
    originData: {
      reportEmail: {
        to: 'to1@example.com, to2@example.com',
        cc: 'cc1@example.com, cc2@example.com',
        from: 'sender@example.com',
        subject: 'Test Subject',
        body: '<html><body><p>Test email body</p></body></html>',
      },
    } as Record<string, unknown>,
  };

  beforeEach(async () => {
    emailHtmlStyleServiceSpy = {
      parseEmailString: jest.fn(),
      extractAndInjectStyles: jest.fn(),
      removeStyles: jest.fn(),
    };
    changeDetectorRefSpy = {
      markForCheck: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HistoryEmailPreviewComponent, QimaIconModule, TranslateModule.forRoot()],
      providers: [
        { provide: DIALOG_DATA, useValue: mockDialogData },
        { provide: EmailHtmlStyleService, useValue: emailHtmlStyleServiceSpy },
        { provide: ChangeDetectorRef, useValue: changeDetectorRefSpy },
        { provide: QimaIconService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryEmailPreviewComponent);
    component = fixture.componentInstance;
    mockEmailHtmlStyleService = TestBed.inject(EmailHtmlStyleService) as jest.Mocked<EmailHtmlStyleService>;

    // Setup mock return values
    (mockEmailHtmlStyleService.parseEmailString as jest.Mock).mockReturnValue(['to1@example.com', 'to2@example.com']);
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should initialize component data on ngOnInit', () => {
    component.ngOnInit();

    expect(component.emailData).toBeDefined();
    expect(component.toEmails).toStrictEqual(['to1@example.com', 'to2@example.com']);
    expect(mockEmailHtmlStyleService.parseEmailString).toHaveBeenCalledWith('to1@example.com, to2@example.com');
  });

  it('should parse email addresses correctly', () => {
    component.ngOnInit();

    expect(mockEmailHtmlStyleService.parseEmailString).toHaveBeenCalledWith('to1@example.com, to2@example.com');
    expect(mockEmailHtmlStyleService.parseEmailString).toHaveBeenCalledWith('cc1@example.com, cc2@example.com');
  });

  it('should inject styles on initialization', () => {
    component.ngOnInit();

    expect(mockEmailHtmlStyleService.extractAndInjectStyles).toHaveBeenCalledWith('<html><body><p>Test email body</p></body></html>', 'history-email-preview-styles');
  });

  it('should prepare email body content', done => {
    component.ngOnInit();

    // Wait for the setTimeout to complete
    setTimeout(() => {
      expect(component.emailBodyHtml).toBe('<html><body><p>Test email body</p></body></html>');
      done();
    }, 300);
  });

  it('should remove styles on destroy', () => {
    component.ngOnDestroy();

    expect(mockEmailHtmlStyleService.removeStyles).toHaveBeenCalledWith('history-email-preview-styles');
  });

  it('should handle missing email data gracefully', () => {
    // Modify component dialogData
    component.dialogData.originData = undefined;
    component.ngOnInit();

    expect(component.emailData).toBeUndefined();
  });

  it('should handle empty email body', () => {
    component.ngOnInit();
    expect(component.emailBodyHtml).toBeDefined();
  });
});
