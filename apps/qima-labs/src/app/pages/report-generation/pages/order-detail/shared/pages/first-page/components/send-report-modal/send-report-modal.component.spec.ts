import { SendReportModalComponent } from './send-report-modal.component';
import { ISendReportModal } from './send-report-modal.interface';
import { IFirstPage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ElementRef, Renderer2 } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import { TranslateModule } from '@ngx-translate/core';
import { IQimaFile, QimaSnackbarService } from '@qima/ngx-qima';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { of } from 'rxjs';

const TEST_HTML_DATA: ISendReportModal = {
  attachments: [],
  cc: 'Yulong.Li@qima.com',
  subject: '[Test Report] LT of CORDURA BACKPACK/LUNCH BAG is Pass (ref: T-25001102-10-R / sss222, Individual style No. / )',
  from: 'LabTesting@qima.com',
  to: 'stephen.song@qima.com',
  body: '<!DOCTYPE html PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">\n<html lang="en">\n<head>\n    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />\n    <style type="text/css">\n        body{\n            font-family: "Inter";\n        }\n        .reminder {\n            top: 0px;\n            /*left: 22px;*/\n            /*height: 84.4px;*/\n            overflow: hidden;\n            font-family: Inter;\n            font-size: 14px;\n            text-align: left;\n            line-height: 20px;\n            color:#0C64C0;\n            display: flex;\n            flex-direction: row;\n        }\n        .reminder div:first-child {\n            margin-right: 8px;\n        }\n        .item-val{\n            padding-top: 4px !important;\n            padding-bottom: 4px !important;\n        }\n        .reminder-item{\n            display: inline;\n        }\n    </style>\n</head>\n<body>\n    \n\n<!DOCTYPE html>\n<html lang="en">\n<head>\n\t<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />\n\t<title>Order TSN</title>\n\t<style type="text/css">\n\t\ta {color:#385090;}\n\t\t#DashboardWarning{font-size:11px;}\n\t\t@media (max-width: 864px) {* {-webkit-text-size-adjust:none;}\n\t\t\t#ProductTitle {font-size:75%;font-weight:bold;}\n\t\t\t#WrapperTable {max-width:94% !important;}#PaddingWrap>tbody>\n\t\t\t\t\t\t\t\t\t\t\t\t\t tr>\n\t\t\t\t\t\t\t\t\t\t\t\t\t td {padding:8}#DashboardWarning{font-size:9px;}}\n\t</style>\n</head>\n<body style="background-color:#919191; background:#919191!important; margin:0px; padding:0px;">\n<table bgcolor="#FFFFFF" cellspacing="30" cellpadding="0" align="center" style="max-width:864px; border-radius: 20px; box-shadow: 0px 2px 8px 0px rgba(15, 50, 86, 0.10);border-radius: 20px;"\n\t   class="table">\n\t<tbody>\n\t<tr bgcolor="#FFFFFF">\n\t\t<td style="font-family:Arial,sans-serif;font-size:14px;">\n\t\t\t\t\t\t<table width="100%">\n\t\t\t\t<tbody>\n\t\t\t\t\t\t\t\t\t<tr>\n\t\t\t\t\t<td height="65" valign="top" style="background-color: #fff;">\n\t\t\t\t\t\t<table width="300" border="0" cellspacing="0" cellpadding="0">\n\t\t\t\t\t\t\t<tr>\n\t\t\t\t\t\t\t\t<td><a style="text-decoration: none" href=https://www.qima.com target=_blank>\n\t\t\t\t\t\t\t\t\t<img border=0 width="280" height="50" style="object-fit: contain; object-position: left" src="\t\t\tdata:image/jpg;base64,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\n\t"/>\n\t\t\t\t\t\t\t\t</a>\n\t\t\t\t\t\t\t\t</td>\n\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t</tr>\n\t\t\t\t\t\t</table>\n\t\t\t\t\t</td>\n\t\t\t\t</tr>\n\t\t\t\t<table>\n\t\t\t\t\t<tbody>\n\t\t\t\t\t<tr>\n\t\t\t\t\t\t<td></td>\n\t\t\t\t\t</tr>\n\t\t\t\t\t</tbody>\n\t\t\t\t</table>\n        Hi Customer , <br />\n<br />\t\tYou will find below the summary of your Lab Test report. <strong>Your report is attached to this email.</strong>\n\t<br/>\n<br/>\n\n        <div class="reminder" >\n        <div>\n            💡\n        </div>\n        <div>\n            <b>Important</b>:<br/>\n            <li><div class="reminder-item">Starting Q3 2023, our Test Reports now display a QR code and digital signature for authentication. The QR code lets you compare your version with the original issued by QIMA.</div></li>\n            <li>If you get a QIMA Test Report with no QR code or digital signature, it is likely that the report was tampered with. </li>\n            <li>Contact us at <a href="mailto:support@qima.com" target="_blank">support@qima.com</a> or <a href="https://www.qima.com/report-verification">online</a>  if you have a doubt on a report\'s authenticity.</li>\n        </div>\n    </div>\n            \n<table bgcolor="#FFFFFF" width="100%" cellspacing="0" cellpadding="1" style="margin-top:10px;">\n    <tbody>\n    <tr>\n        <td>\n            <table width="100%" cellspacing="0" cellpadding="10" border="0">\n                <tbody>\n                <tr>\n                    <td>\n                        <table bgcolor="#FFFFFF" width="100%" cellspacing="0" cellpadding="10" border="0" class="table" style="font-family:Inter;font-size:14px;color:#000000;\n\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tborder-top: 1px solid #DEDEDE;border-bottom: 1px solid #DEDEDE;border-left: 1px solid #DEDEDE;border-right: 1px solid #DEDEDE;">\n                            <tbody>\n                            <tr>\n                                <td width="100%" height="32" bgcolor="#f3f5f7"\n                                    style="font-size:18px;font-family:sans-serif;color:#000000;background-image:-o-linear-gradient(bottom,#f3f5f7 0%,#e4e4e4 100%);\n\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tbackground-image:-moz-linear-gradient(bottom,#f3f5f7 0%,#e4e4e4 100%);background-image:-webkit-linear-gradient(bottom,#f3f5f7 0%,#e4e4e4 100%);\n\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tbackground-image:-ms-linear-gradient(bottom,#f3f5f7 0%,#e4e4e4 100%);background-image:linear-gradient(to bottom,#f3f5f7 0%,#e4e4e4 100%);\n\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tborder-bottom:1px solid white">\n                                    <table style="width: 100%">\n                                        <tbody>\n                                        <tr>\n                                            <td height="32"\n                                                style="font-size: 18px; font-family:sans-serif; color: #000000;">\n                                                                                            <span style="color:black;font-weight:bold;">\n                                                                                                Order Summary\n                                                                                            </span>\n                                            </td>\n                                        </tr>\n                                        </tbody>\n                                    </table>\n                                </td>\n                            </tr>\n                            <tr>\n                                <td style="border-top:1px solid #DEDEDE">\n                                    <table cellpadding="5" cellspacing="0" border="0" style="font-family:Inter;font-size:14px;color:#000000;">\n                                        <tbody>\n                                        <tr>\n                                            <td >\n                                                <strong>Report No:</strong><br>\n                                                <div class="item-val">\n                                                    \t\t\tT-25001102-10-R\n\t                                                </div>\n                                            </td>\n                                        </tr>\n                                        <tr>\n                                            <td>\n                                                <strong>Main Description:</strong><br>\n                                                <div class="item-val">\n                                                    \t\t\tCORDURA BACKPACK/LUNCH BAG\n\t                                                </div>\n                                            </td>\n                                        </tr>\n\n                                        <tr>\n                                            <td>\n                                                <strong>SKU:</strong><br>\n                                                <div class="item-val">\n                                                    \t\t\tN/A\n\t                                                </div>\n                                            </td>\n                                        </tr>\n\n                                        <tr>\n                                            <td>\n                                                <strong>Submitter:</strong><br>\n                                                <div class="item-val">\n                                                    \t\t\tPP-Testing-61416\n\t                                                </div>\n                                            </td>\n                                        </tr>\n                                        <tr>\n                                            <td>\n                                                <strong>Submitting For:</strong><br>\n                                                <div class="item-val">\n                                                    \t\t\tPP-Testing-61416\n\t                                                </div>\n                                            </td>\n                                        </tr>\n                                        <tr>\n                                            <td>\n                                                <strong>Remark:</strong><br>\n                                                <div class="item-val">\n                                                    \t\t\tN/A\n\t                                                </div>\n                                            </td>\n                                        </tr>\n                                        </tbody>\n                                    </table>\n                                </td>\n                            </tr>\n                            </tbody>\n                        </table>\n                    </td>\n                </tr>\n                <tr>\n                </tr>\n                </tbody>\n            </table>\n        </td>\n    </tr>\n    </tbody>\n</table>\n    <table style="width: 100%;">\n    <tbody>\n    <tr>\n        <td bgcolor="#FFFFFF" style="font-family:Arial,sans-serif;font-size:14px;color:#000000;;padding: 2px 0px 0px 0px;">\n            <p>Thanks for using our services.</p><br/>\n            <p>Best regards,</p><br/>\n            <p><strong> The \t\t\t\n\t QIMA Lab Testing Team</strong></p>\n        </td>\n    </tr>\n            <tr >\n        <td bgcolor="white" align="center">\n            <div style="margin-top: 25px;font-size: 15px;color:#4169E1;font-family:Inter;font-weight: normal;margin-bottom: 10px">\n                <a href="https://www.qima.com/contact-us" target="_blank" >Contact Us</a> - <a href="https://www.qima.com/conditions-of-service" target="_blank" >\n                Terms &amp; Conditions</a><br>\n                <div style="color:  #191919; opacity: 0.4; text-align: center; font-feature-settings: \'clig\' off, \'liga\' off; font-family: Noto Sans; font-size: 12px; font-style: normal; font-weight: 400; line-height: 16px; /* 133.333% */">\n                    <a target="_blank" href="https://www.qima.com" style="text-decoration: none;">\n                        &#169; QIMA\n                    </a>\n                    \t\t\t2025\n\t                </div>\n            </div>\n        </td>\n\n    </tr>\n    </tbody>\n</table>\n<style>\n    @media print {\n        #_t {\n            background-image:\n                    url("https://e5qh9jya.emltrk.com/e5qh9jya?p&d=\t\t\t\n\t");\n        }\n    }\n\n    div.OutlookMessageHeader {\n        background-image:\n                url("https://e5qh9jya.emltrk.com/e5qh9jya?f&d=\t\t\t\n\t")\n    }\n\n    table.moz-email-headers-table {\n        background-image:\n                url("https://e5qh9jya.emltrk.com/e5qh9jya?f&d=\t\t\t\n\t")\n    }\n\n    blockquote #_t {\n        background-image:\n                url("https://e5qh9jya.emltrk.com/e5qh9jya?f&d=\t\t\t\n\t")\n    }\n\n    #MailContainerBody #_t {\n        background-image:\n                url("https://e5qh9jya.emltrk.com/e5qh9jya?f&d=\t\t\t\n\t")\n    }\n</style>\n<div id="_t"></div>\n<img\n        src="https://e5qh9jya.emltrk.com/e5qh9jya?d=\t\t\t\n\t"\n        width="1" height="1" border="0" />\n</body>\n</html>\n</body>\n</html>\n',
  bcc: '',
  reports: [
    {
      id: '25052764f3f31258486b93ed7ce9f6446085',
      reportName: 'T-25000193-15-09_17_05_description 4',
    } as IFirstPage,
  ],
};

describe('SendReportModalComponent', () => {
  let spectator: Spectator<SendReportModalComponent>;
  let component: SendReportModalComponent;

  const mockUploadService = {
    uploadFileBase$: jest.fn(),
  };

  const mockQimaButtonService = {
    getButtonConfig: jest.fn(),
    buttonStyle: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      TERTIARY: 'tertiary',
      // eslint-disable-next-line @typescript-eslint/naming-convention
      PRIMARY: 'primary',
      // eslint-disable-next-line @typescript-eslint/naming-convention
      SECONDARY: 'secondary',
    },
  };

  const mockQimaIconService = {
    getIconConfig: jest.fn(),
    iconName: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      ARROW_RIGHT: 'arrow-right',
    },
  };

  const mockQimaSnackbarService = {
    showSnackbar: jest.fn(),
    open: jest.fn(),
  };

  const mockAppSnackbarService = {
    showSnackbar: jest.fn(),
  };

  const mockFileUploadUtilService = {
    getAcceptType: jest.fn().mockReturnValue([]),
  };

  const mockDialogData = {
    originData: {
      ...TEST_HTML_DATA,
      to: 'test1@qima.com, test2@qima.com',
      cc: 'cc1@qima.com',
      subject: 'Test Subject',
      attachments: [
        {
          fileName: 'test.pdf',
          fileSize: 1024,
          s3Url: 'https://example.com/test.pdf',
        } as IFileResponse,
      ],
    },
  };

  const createComponent = createComponentFactory({
    component: SendReportModalComponent,
    imports: [HttpClientTestingModule, TranslateModule.forRoot(), AngularSvgIconModule.forRoot()],
    providers: [
      FormBuilder,
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      },
      {
        provide: UploadService,
        useValue: mockUploadService,
      },
      {
        provide: QimaButtonService,
        useValue: mockQimaButtonService,
      },
      {
        provide: QimaIconService,
        useValue: mockQimaIconService,
      },
      {
        provide: QimaSnackbarService,
        useValue: mockQimaSnackbarService,
      },
      {
        provide: AppSnackbarService,
        useValue: mockAppSnackbarService,
      },
      {
        provide: FileUploadUtilService,
        useValue: mockFileUploadUtilService,
      },
      {
        provide: Renderer2,
        useValue: {
          createElement: jest.fn(),
          setAttribute: jest.fn(),
          setProperty: jest.fn(),
          appendChild: jest.fn(),
          removeChild: jest.fn(),
        },
      },
    ],
    detectChanges: false,
    shallow: false,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    // eslint-disable-next-line jest/prefer-spy-on
    mockUploadService.uploadFileBase$ = jest.fn();
    spectator = createComponent();
    ({ component } = spectator);
  });

  describe('component initialization', () => {
    it('should create the component', () => {
      expect(component).toBeDefined();
    });

    it('should initialize form controls correctly', () => {
      spectator.detectChanges();
      expect(component.sendReportForm).toBeDefined();
      expect(component.getFormControl('to')).toBeDefined();
      expect(component.getFormControl('cc')).toBeDefined();
      expect(component.getFormControl('subject')).toBeDefined();
      expect(component.getFormControl('attachments')).toBeDefined();
    });

    it('should load data from dialog data', () => {
      spectator.detectChanges();
      expect(component.testData).toBeDefined();
      expect(component.testData?.to).toBe('test1@qima.com, test2@qima.com');
      expect(component.testData?.cc).toBe('cc1@qima.com');
      expect(component.testData?.subject).toBe('Test Subject');
    });

    it('should initialize file upload settings', () => {
      spectator.detectChanges();
      expect(component.fileAccept).toBeDefined();
    });

    it('should initialize error states for form controls', () => {
      spectator.detectChanges();
      expect(component.errorStates['to']).toBeDefined();
      expect(component.errorStates['cc']).toBeDefined();
      expect(component.errorStates['subject']).toBeDefined();
    });

    it('should convert email strings to arrays', () => {
      spectator.detectChanges();
      expect(component.toEmails).toStrictEqual(['test1@qima.com', 'test2@qima.com']);
      expect(component.ccEmails).toStrictEqual(['cc1@qima.com']);
    });

    it('should set submit button as enabled after valid data is loaded', done => {
      spectator.detectChanges();
      component.submitDisabled$.subscribe(disabled => {
        // After loading valid data with attachments, submit should be enabled
        expect(disabled).toBe(false);
        done();
      });
    });
  });

  describe('form validation', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should validate required fields', () => {
      const toControl = component.getFormControl('to');
      const subjectControl = component.getFormControl('subject');

      toControl?.setValue([]);
      subjectControl?.setValue('');

      expect(toControl?.hasError('required')).toBe(true);
      expect(subjectControl?.hasError('required')).toBe(true);
    });

    it('should validate email format', () => {
      const isValid = component.emailValidationFn('test@qima.com');
      const isInvalid = component.emailValidationFn('invalid-email');

      expect(isValid).toBe(true);
      expect(isInvalid).toBe(false);
    });

    it('should validate multiple emails', () => {
      const toControl = component.getFormControl('to');
      toControl?.setValue(['valid@qima.com', 'invalid']);
      toControl?.markAsTouched();

      expect(toControl?.hasError('email')).toBe(true);
    });

    it('should accept valid email in qimaInputMultipleEmailAcceptEmail', () => {
      const result = component.qimaInputMultipleEmailAcceptEmail('valid@qima.com', 'to');
      expect(result).toBe(true);
      expect(component.errorStates['to'].email).toBe(false);
    });

    it('should reject invalid email in qimaInputMultipleEmailAcceptEmail', () => {
      const result = component.qimaInputMultipleEmailAcceptEmail('invalid-email', 'to');
      expect(result).toBe(false);
      expect(component.errorStates['to'].email).toBe(true);
    });

    it('should enable submit when form is valid and touched', done => {
      component.sendReportForm.patchValue({
        to: ['test@qima.com'],
        cc: [],
        subject: 'Test',
        attachments: [{ fileName: 'test.pdf' } as IFileResponse],
      });
      component.sendReportForm.markAllAsTouched();

      setTimeout(() => {
        component.submitDisabled$.subscribe(disabled => {
          expect(disabled).toBe(false);
          done();
        });
      }, 100);
    });
  });

  describe('content editing', () => {
    beforeEach(() => {
      spectator.detectChanges();
      component.editableDiv = {
        nativeElement: document.createElement('div'),
      } as ElementRef<HTMLDivElement>;
    });

    it('should toggle edit mode', () => {
      const initialMode = component.isEditMode;
      component.toggleEditMode();
      expect(component.isEditMode).toBe(!initialMode);
    });

    it('should save content when saving', () => {
      const newContent = '<p>New content</p>';
      component.editableContent = newContent;
      component.saveContent();

      expect(component.testData?.body).toBe(newContent);
    });

    it('should restore original content when canceling', () => {
      component.originalContent = '<p>Original</p>';
      component.editableContent = '<p>Modified</p>';
      component.cancelEdit();

      expect(component.editableContent).toBe('<p>Original</p>');
    });

    it('should reset content to original', () => {
      component.originalContent = '<p>Original</p>';
      component.testData = { ...TEST_HTML_DATA, body: '<p>Modified</p>' };
      component.resetContent();

      expect(component.testData.body).toBe('<p>Original</p>');
      expect(component.editableContent).toBe('<p>Original</p>');
    });

    it('should handle content change event', () => {
      const event = {
        target: { innerHTML: '<p>Changed</p>' },
      } as unknown as Event;

      component.onContentChange(event);
      expect(component.editableContent).toBe('<p>Changed</p>');
    });

    it('should update testData when in edit mode', () => {
      component.isEditMode = true;
      component.testData = { ...TEST_HTML_DATA };
      const event = {
        target: { innerHTML: '<p>New</p>' },
      } as unknown as Event;

      component.onContentChange(event);
      expect(component.testData.body).toBe('<p>New</p>');
    });

    it('should return correct current content', () => {
      component.isEditMode = true;
      component.editableContent = '<p>Edit mode content</p>';
      expect(component.getCurrentContent()).toBe('<p>Edit mode content</p>');

      component.isEditMode = false;
      component.testData = { ...TEST_HTML_DATA, body: '<p>View mode</p>' };
      expect(component.getCurrentContent()).toBe('<p>View mode</p>');
    });
  });

  describe('file operations', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should handle file selection and upload success', done => {
      const mockFiles: IQimaFile[] = [
        {
          name: 'test.pdf',
          size: 1024,
          url: 'blob:test',
          type: 'application/pdf',
        } as IQimaFile,
      ];

      const mockResponse: IFileResponse[] = [
        {
          fileName: 'test.pdf',
          fileSize: 1024,
          s3Url: 'https://s3.example.com/test.pdf',
        } as IFileResponse,
      ];

      // eslint-disable-next-line jest/prefer-spy-on
      mockUploadService.uploadFileBase$ = jest.fn().mockReturnValue(of(mockResponse));

      component.onSelectFileChange(mockFiles);

      setTimeout(() => {
        expect(component.uploadedFiles.length).toBeGreaterThan(0);
        expect(component.getFormControl('attachments')?.value.length).toBeGreaterThan(0);
        done();
      }, 100);
    });

    it('should not process empty file array', () => {
      // eslint-disable-next-line jest/prefer-spy-on
      mockUploadService.uploadFileBase$ = jest.fn();
      component.onSelectFileChange([]);
      expect(mockUploadService.uploadFileBase$).not.toHaveBeenCalled();
    });

    it('should handle file removal', () => {
      const mockFile: IFileResponse = {
        fileName: 'test.pdf',
        fileSize: 1024,
        s3Url: 'https://example.com/test.pdf',
      } as IFileResponse;

      component.uploadedFiles = [mockFile];
      component.sendReportForm.patchValue({ attachments: [mockFile] });

      component.onRemoveClick(mockFile, 0);

      expect(component.uploadedFiles).toHaveLength(0);
      expect(component.getFormControl('attachments')?.value).toHaveLength(0);
    });

    it('should create download link on file click', () => {
      const mockFile: IFileResponse = {
        fileName: 'test.pdf',
        s3Url: 'https://example.com/test.pdf',
      } as IFileResponse;

      const createElementSpy = jest.spyOn(document, 'createElement') as jest.Mock;
      const mockLink = document.createElement('a');
      createElementSpy.mockReturnValue(mockLink);

      const appendChildSpy = jest.spyOn(document.body, 'appendChild');
      const removeChildSpy = jest.spyOn(document.body, 'removeChild');
      const clickSpy = jest.spyOn(mockLink, 'click');

      component.onFileClick(mockFile);

      expect(appendChildSpy).toHaveBeenCalledWith(mockLink);
      expect(clickSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalledWith(mockLink);

      createElementSpy.mockRestore();
      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
    });

    it('should handle download click', () => {
      const mockFile: IFileResponse = {
        fileName: 'test.pdf',
        s3Url: 'https://example.com/test.pdf',
      } as IFileResponse;

      const downloadSpy = jest.spyOn(component as never, '_downloadFileWithCustomName');
      component.onDownloadClick(mockFile);

      expect(downloadSpy).toHaveBeenCalledWith(mockFile.s3Url, mockFile.fileName);
      downloadSpy.mockRestore();
    });
  });

  describe('email conversion', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should convert email string to array', () => {
      const emailString = 'test1@qima.com, test2@qima.com; test3@qima.com';
      const result = component['_stringToEmailArray'](emailString);

      expect(result).toStrictEqual(['test1@qima.com', 'test2@qima.com', 'test3@qima.com']);
    });

    it('should filter invalid emails when converting string to array', () => {
      const emailString = 'valid@qima.com, invalid, another@qima.com';
      const result = component['_stringToEmailArray'](emailString);

      expect(result).toStrictEqual(['valid@qima.com', 'another@qima.com']);
    });

    it('should return empty array for empty string', () => {
      const result = component['_stringToEmailArray']('');
      expect(result).toStrictEqual([]);
    });

    it('should convert email array to string', () => {
      const emails = ['test1@qima.com', 'test2@qima.com'];
      const result = component['_emailArrayToString'](emails);

      expect(result).toBe('test1@qima.com, test2@qima.com');
    });

    it('should filter empty emails when converting array to string', () => {
      const emails = ['test1@qima.com', '', 'test2@qima.com', '  '];
      const result = component['_emailArrayToString'](emails);

      expect(result).toBe('test1@qima.com, test2@qima.com');
    });
  });

  describe('form updates', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should update testData when form values change', done => {
      const newEmails = ['new@qima.com'];
      component.sendReportForm.patchValue({ to: newEmails });

      setTimeout(() => {
        expect(component.toEmails).toStrictEqual(newEmails);
        expect(component.testData?.to).toBe('new@qima.com');
        done();
      }, 100);
    });

    it('should update error states when form changes', done => {
      const toControl = component.getFormControl('to');
      toControl?.setValue(['invalid']);
      toControl?.markAsTouched();

      setTimeout(() => {
        expect(component.errorStates['to'].email).toBe(true);
        done();
      }, 100);
    });

    it('should update submit button state on form changes', done => {
      component.sendReportForm.patchValue({
        to: ['test@qima.com'],
        subject: 'Test',
        attachments: [{ fileName: 'test.pdf' } as IFileResponse],
      });
      component.sendReportForm.markAllAsTouched();

      setTimeout(() => {
        component.submitDisabled$.subscribe(disabled => {
          expect(disabled).toBe(false);
          done();
        });
      }, 100);
    });
  });

  describe('dialog submit', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should save content on dialog submit', () => {
      const saveContentSpy = jest.spyOn(component, 'saveContent');
      component.onDialogSubmit();

      expect(saveContentSpy).toHaveBeenCalled();
    });
  });

  describe('helper methods', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should get form control by key', () => {
      const toControl = component.getFormControl('to');
      expect(toControl).toBe(component.sendReportForm.get('to'));
    });

    it('should check has required fields correctly', () => {
      component.sendReportForm.patchValue({
        to: ['test@qima.com'],
        subject: 'Test',
        attachments: [{ fileName: 'test.pdf' } as IFileResponse],
      });

      const hasRequired = component['_hasRequiredFields']();
      expect(hasRequired).toBe(true);
    });

    it('should return false when required fields are missing', () => {
      component.sendReportForm.patchValue({
        to: [],
        subject: '',
        attachments: [],
      });

      const hasRequired = component['_hasRequiredFields']();
      expect(hasRequired).toBe(false);
    });
  });

  describe('paste handling', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should handle image paste event', () => {
      const mockFile = new File([''], 'test.png', { type: 'image/png' });
      const mockClipboardData = {
        items: [
          {
            type: 'image/png',
            getAsFile: () => mockFile,
          },
        ],
      };

      const event = {
        clipboardData: mockClipboardData,
        preventDefault: jest.fn(),
      } as unknown as ClipboardEvent;

      component.onPaste(event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not handle non-image paste', () => {
      const mockClipboardData = {
        items: [
          {
            type: 'text/plain',
            getAsFile: () => null,
          },
        ],
      };

      const event = {
        clipboardData: mockClipboardData,
        preventDefault: jest.fn(),
      } as unknown as ClipboardEvent;

      component.onPaste(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });
});
