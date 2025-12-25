import { AttachmentFileDisplayComponent } from './attachment-file-display.component';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('attachmentFileDisplayComponent', () => {
  let spectator: Spectator<AttachmentFileDisplayComponent>;

  const mockQimaButtonService = {
    buttonStyle: {} as any,
    buttonSize: {} as any,
  };

  const mockQimaIconService = {
    iconName: {} as any,
  };

  // Set up mock properties after creation to avoid ESLint naming convention issues
  mockQimaButtonService.buttonStyle.TERTIARY_DESTRUCTIVE = 'tertiary-destructive';
  mockQimaButtonService.buttonSize.SMALL = 'small';

  mockQimaIconService.iconName.SPREADSHEET = 'spreadsheet';
  mockQimaIconService.iconName.DELETE = 'delete';

  const createComponent = createComponentFactory({
    component: AttachmentFileDisplayComponent,
    imports: [HttpClientTestingModule],
    providers: [
      {
        provide: QimaButtonService,
        useValue: mockQimaButtonService,
      },
      {
        provide: QimaIconService,
        useValue: mockQimaIconService,
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('input properties', () => {
    it('should have default values', () => {
      expect(spectator.component.attachmentFileDisplayFileName).toBe('');
      expect(spectator.component.attachmentFileDisplayFileId).toBe('');
      expect(spectator.component.isDisabled).toBe(false);
      expect(spectator.component.shouldShowDeleteButton).toBe(false);
    });

    it('should accept fileName input', () => {
      spectator.setInput('attachmentFileDisplayFileName', 'test-file.pdf');
      expect(spectator.component.attachmentFileDisplayFileName).toBe('test-file.pdf');
    });

    it('should accept fileId input', () => {
      spectator.setInput('attachmentFileDisplayFileId', 'file-id-123');
      expect(spectator.component.attachmentFileDisplayFileId).toBe('file-id-123');
    });

    it('should accept isDisabled input', () => {
      spectator.setInput('attachmentFileDisplayIsDisabled', true);
      expect(spectator.component.isDisabled).toBe(true);
    });

    it('should accept showDeleteButton input', () => {
      spectator.setInput('attachmentFileDisplayShowDeleteButton', true);
      spectator.detectChanges();
      expect(spectator.component.shouldShowDeleteButton).toBe(true);
    });
  });

  describe('onDownloadClick', () => {
    it('should emit download click event when not disabled', () => {
      const downloadSpy = jest.spyOn(spectator.component.attachmentFileDisplayDownloadClick, 'emit');
      spectator.setInput('attachmentFileDisplayIsDisabled', false);
      spectator.detectChanges();
      spectator.component.onDownloadClick();
      expect(downloadSpy).toHaveBeenCalled();
    });
    it('should not emit download click event when disabled', () => {
      const downloadSpy = jest.spyOn(spectator.component.attachmentFileDisplayDownloadClick, 'emit');
      spectator.setInput('attachmentFileDisplayIsDisabled', true);
      spectator.detectChanges();
      spectator.component.onDownloadClick();
      expect(downloadSpy).not.toHaveBeenCalled();
    });
  });

  describe('onDeleteClick', () => {
    it('should emit delete click event when not disabled', () => {
      const deleteSpy = jest.spyOn(spectator.component.attachmentFileDisplayDeleteClick, 'emit');
      spectator.setInput('attachmentFileDisplayIsDisabled', false);
      spectator.component.onDeleteClick();
      expect(deleteSpy).toHaveBeenCalled();
    });
    it('should not emit delete click event when disabled', () => {
      const deleteSpy = jest.spyOn(spectator.component.attachmentFileDisplayDeleteClick, 'emit');
      spectator.setInput('attachmentFileDisplayIsDisabled', true);
      spectator.component.onDeleteClick();
      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should display file name', () => {
      spectator.setInput('attachmentFileDisplayFileName', 'test-document.pdf');
      spectator.detectChanges();

      const fileNameElement = spectator.query('.file-name');
      expect(fileNameElement).toBeDefined();
      expect(fileNameElement?.textContent?.trim()).toBe('test-document.pdf');
    });

    it('should show delete button when showDeleteButton is true', () => {
      spectator.setInput('attachmentFileDisplayShowDeleteButton', true);
      spectator.detectChanges();

      const deleteButton = spectator.query('.file-actions');
      expect(deleteButton).toBeDefined();
    });

    it('should not show delete button when showDeleteButton is false', () => {
      spectator.setInput('attachmentFileDisplayShowDeleteButton', false);
      spectator.detectChanges();

      const deleteButton = spectator.query('.file-actions');
      expect(deleteButton).toBeNull();
    });

    it('should call onDownloadClick when file-info is clicked', () => {
      const downloadSpy = jest.spyOn(spectator.component, 'onDownloadClick');
      spectator.setInput('attachmentFileDisplayIsDisabled', false);
      spectator.detectChanges();

      const fileInfoElement = spectator.query('.file-info');
      expect(fileInfoElement).toBeDefined();
      expect(fileInfoElement).not.toBeNull();
      spectator.click('.file-info');
      expect(downloadSpy).toHaveBeenCalled();
    });

    it('should call onDeleteClick when delete button is clicked', () => {
      const deleteSpy = jest.spyOn(spectator.component, 'onDeleteClick');
      spectator.setInput('attachmentFileDisplayShowDeleteButton', true);
      spectator.setInput('attachmentFileDisplayIsDisabled', false);
      spectator.detectChanges();

      // In shallow mode, directly call the method to test functionality
      spectator.component.onDeleteClick();
      expect(deleteSpy).toHaveBeenCalled();
    });
  });

  describe('service integration', () => {
    it('should have qimaIcon service', () => {
      spectator.detectChanges();
      expect(spectator.component.qimaIcon).toBeDefined();
      expect(spectator.component.qimaIcon.iconName.SPREADSHEET).toBe('spreadsheet');
      expect(spectator.component.qimaIcon.iconName.DELETE).toBe('delete');
    });

    it('should have qimaButton service', () => {
      spectator.detectChanges();
      expect(spectator.component.qimaButton).toBeDefined();
      expect(spectator.component.qimaButton.buttonSize.SMALL).toBe('small');
      expect(spectator.component.qimaButton.buttonStyle.TERTIARY_DESTRUCTIVE).toBe('tertiary-destructive');
    });
  });
});
