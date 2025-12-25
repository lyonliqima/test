import { HistoryEmailCardComponent, IHistoricalEmailItem } from './history-email-card.component';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { QimaIconModule } from '@qima/ngx-qima';

describe('HistoryEmailCardComponent', () => {
  let component: HistoryEmailCardComponent;
  let fixture: ComponentFixture<HistoryEmailCardComponent>;

  const mockEmailData: IHistoricalEmailItem = {
    createTime: '2024-01-01T10:00:00Z',
    who: 'test@example.com',
    reportEmail: {
      attachmentMandatory: false,
      attachments: [],
      bcc: null,
      body: 'Test email body',
      cc: 'cc1@example.com, cc2@example.com',
      from: 'sender@example.com',
      reportId: 'report-123',
      reportName: 'Test Report',
      subject: 'Test Subject',
      to: 'to1@example.com, to2@example.com, to3@example.com',
    },
  };

  const mockAttachment: IFileResponse = {
    id: 'attachment-1',
    fileName: 'test.pdf',
    fileSize: 1024,
    fileType: 'application/pdf',
    bucket: 'test-bucket',
    comments: '',
    content: '',
    contentType: 'application/pdf',
    fileMd5: 'test-md5',
    objectKey: 'test-object-key',
    s3Url: 'https://example.com/test.pdf',
    srcId: 'src-123',
    version: 1,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoryEmailCardComponent, TranslateModule.forRoot(), QimaIconModule],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryEmailCardComponent);
    component = fixture.componentInstance;
    component.historyEmailCardData = mockEmailData;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should parse first to email correctly', () => {
    expect(component.firstToEmail).toBe('to1@example.com');
  });

  it('should parse first cc email correctly', () => {
    expect(component.firstCcEmail).toBe('cc1@example.com');
  });

  it('should emit card click event', () => {
    jest.spyOn(component.historyEmailCardClick, 'emit');

    component.onCardClick();

    expect(component.historyEmailCardClick.emit).toHaveBeenCalledWith(mockEmailData);
  });

  it('should emit attachment click event and stop propagation', () => {
    jest.spyOn(component.historyEmailCardAttachmentClick, 'emit');
    const mockEvent = new Event('click');
    jest.spyOn(mockEvent, 'stopPropagation');

    component.onAttachmentClick(mockAttachment, mockEvent);

    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(component.historyEmailCardAttachmentClick.emit).toHaveBeenCalledWith({
      attachment: mockAttachment,
      event: mockEvent,
    });
  });

  it('should handle empty email strings', () => {
    component.historyEmailCardData = {
      ...mockEmailData,
      reportEmail: {
        ...mockEmailData.reportEmail,
        to: '',
        cc: null,
      },
    };

    expect(component.firstToEmail).toBe('');
    expect(component.remainingToCount).toBe(0);
    expect(component.firstCcEmail).toBe('');
    expect(component.remainingCcCount).toBe(0);
  });

  it('should handle single email addresses', () => {
    component.historyEmailCardData = {
      ...mockEmailData,
      reportEmail: {
        ...mockEmailData.reportEmail,
        to: 'single@example.com',
        cc: 'single-cc@example.com',
      },
    };

    expect(component.firstToEmail).toBe('single@example.com');
    expect(component.remainingToCount).toBe(0);
    expect(component.firstCcEmail).toBe('single-cc@example.com');
    expect(component.remainingCcCount).toBe(0);
  });
});
