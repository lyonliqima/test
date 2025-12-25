import { FileCardComponent } from './file-card.component';
import { IFileCardAction, IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { FileUploadModule } from '@qsp-ui-library/components/file-upload/file-upload.module';
import { FormItemModule } from '@qsp-ui-library/components/form-item/form-item.module';
import { DialogHeaderModule } from '@qsp-ui-library/components/modal/shared/components/dialog-header/dialog-header.module';
import { OverlayModule } from '@qsp-ui-library/components/overlay/overlay.module';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { dateFactory } from '@qsp-ui-library/factories/date-factory/date.factory';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { DIALOG_DATA, DialogModule, DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FactoryProvider, ValueProvider } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import {
  QIMA_DATE_FACTORY_TOKEN,
  QimaAutolinkerPipeModule,
  QimaButtonIconModule,
  QimaButtonModule,
  QimaDateModule,
  QimaDividerModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputCheckboxModule,
  QimaInputDateModule,
  QimaInputFileSelectModule,
  QimaInputPasswordModule,
  QimaInputSelectModule,
  QimaInputTextModule,
  QimaKeyboardService,
  QimaLoggerService,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaModule,
  QimaSnackbarService,
} from '@qima/ngx-qima';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { CookieModule } from 'ngx-cookie';

describe('FileCardComponent', () => {
  let spectator: Spectator<FileCardComponent>;
  const createComponent = createComponentFactory({
    component: FileCardComponent,
    imports: [
      CommonModule,
      QimaButtonModule,
      QimaDividerModule,
      QimaButtonIconModule,
      DialogHeaderModule,
      QimaIconModule,
      FormItemModule,
      QimaInputPasswordModule,
      QimaInputTextModule,
      ReactiveFormsModule,
      RouterLink,
      QimaMenuItemTextModule,
      QimaInputSelectModule,
      TrackByUuidDirective,
      QimaInputFileSelectModule,
      QimaMenuModule,
      QimaInputCheckboxModule,
      QimaFileModule,
      QimaModule,
      QimaDateModule,
      FormsModule,
      AngularSvgIconModule.forRoot(),
      HttpClientTestingModule,
      FileUploadModule,
      ...TRANSLATE_IMPORTS,
      QimaInputDateModule.forRoot({
        placeholder: 'Select date',
      }),
      OverlayModule,
      DialogModule,
      CookieModule.forRoot(),
      QimaAutolinkerPipeModule,
    ],
    providers: [
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      QimaLoggerService,
      ...STORAGE_PROVIDERS,
      {
        provide: QIMA_DATE_FACTORY_TOKEN,
        useFactory: dateFactory,
      } as FactoryProvider,

      QimaKeyboardService,
      QimaSnackbarService,
      {
        provide: DialogRef,
        useValue: {},
      } as ValueProvider,
      {
        provide: DIALOG_DATA,
        useValue: {},
      } as ValueProvider,
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { params: { id: '' } } },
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

  describe('initialization', () => {
    it('should have default values', () => {
      expect(spectator.component.fileName).toBe('');
      expect(spectator.component.actions).toStrictEqual([]);
      expect(spectator.component.isDisabled).toBe(false);
      expect(spectator.component.fileStatus).toBe('');
      expect(spectator.component.fileIcon).toBe('');
      expect(spectator.component.reportType).toBe('');
      expect(spectator.component.fileType).toBe('REPORT_TEST_RESULT');
      expect(spectator.component.fileUrl).toBe('');
      expect(spectator.component.rejectReason).toBe('');
    });

    it('should inject required services', () => {
      expect(spectator.component.qimaIcon).toBeDefined();
      expect(spectator.component.qimaColor).toBeDefined();
      expect(spectator.component.qimaBadge).toBeDefined();
    });
  });

  describe('input properties', () => {
    it('should accept fileName input', () => {
      spectator.setInput('fileCardFileName', 'test-file.pdf');
      expect(spectator.component.fileName).toBe('test-file.pdf');
    });

    it('should accept actions input', () => {
      const actions: IFileCardAction[] = [
        { key: '1', label: 'Action 1', icon: 'icon1' as any, disabled: false },
        { key: '2', label: 'Action 2', icon: 'icon2' as any, disabled: false },
      ];
      spectator.setInput('fileCardActions', actions);
      expect(spectator.component.actions).toStrictEqual(actions);
    });

    it('should accept isDisabled input', () => {
      spectator.setInput('fileCardIsDisabled', true);
      expect(spectator.component.isDisabled).toBe(true);
    });

    it('should accept fileStatus input', () => {
      spectator.setInput('fileCardFileStatus', 'approved');
      expect(spectator.component.fileStatus).toBe('approved');
    });

    it('should accept fileIcon input', () => {
      spectator.setInput('fileCardFileIcon', 'pdf-icon');
      expect(spectator.component.fileIcon).toBe('pdf-icon');
    });

    it('should accept reportType input', () => {
      spectator.setInput('fileCardFileReportType', 'Test Report');
      expect(spectator.component.reportType).toBe('Test Report');
    });

    it('should accept fileType input', () => {
      spectator.setInput('fileCardFileType', 'REPORT_FINAL');
      expect(spectator.component.fileType).toBe('REPORT_FINAL');
    });

    it('should accept fileUrl as string', () => {
      const url = 'https://example.com/file.pdf';
      spectator.setInput('fileCardFileUrl', url);
      expect(spectator.component.fileUrl).toBe(url);
    });

    it('should accept fileUrl as IThumbnailImage', () => {
      const thumbnail: IThumbnailImage = {
        originalUrl: 'https://example.com/thumbnail.jpg',
        thumbnails: {
          large: 'https://example.com/thumbnail-large.jpg',
          medium: 'https://example.com/thumbnail-medium.jpg',
          small: 'https://example.com/thumbnail-small.jpg',
        },
      };
      spectator.setInput('fileCardFileUrl', thumbnail);
      expect(spectator.component.fileUrl).toStrictEqual(thumbnail);
    });

    it('should accept rejectReason input', () => {
      spectator.setInput('fileCardRejectReason', 'File rejected for quality issues');
      expect(spectator.component.rejectReason).toBe('File rejected for quality issues');
    });
  });

  describe('onActionClick', () => {
    const mockAction: IFileCardAction = {
      key: 'download',
      label: 'Download',
      icon: 'download-icon' as any,
      disabled: false,
    };

    it('should emit actionClick event when action is clicked and card is not disabled', () => {
      spectator.component.isDisabled = false;
      jest.spyOn(spectator.component.actionClick, 'emit');

      spectator.component.onActionClick(mockAction);

      expect(spectator.component.actionClick.emit).toHaveBeenCalledWith(mockAction);
    });

    it('should not emit actionClick event when card is disabled', () => {
      spectator.component.isDisabled = true;
      jest.spyOn(spectator.component.actionClick, 'emit');

      spectator.component.onActionClick(mockAction);

      expect(spectator.component.actionClick.emit).not.toHaveBeenCalled();
    });

    it('should not emit actionClick event when action is disabled', () => {
      spectator.component.isDisabled = false;
      const disabledAction: IFileCardAction = {
        ...mockAction,
        disabled: true,
      };
      jest.spyOn(spectator.component.actionClick, 'emit');

      spectator.component.onActionClick(disabledAction);

      expect(spectator.component.actionClick.emit).not.toHaveBeenCalled();
    });

    it('should not emit actionClick event when both card and action are disabled', () => {
      spectator.component.isDisabled = true;
      const disabledAction: IFileCardAction = {
        ...mockAction,
        disabled: true,
      };
      jest.spyOn(spectator.component.actionClick, 'emit');

      spectator.component.onActionClick(disabledAction);

      expect(spectator.component.actionClick.emit).not.toHaveBeenCalled();
    });

    it('should emit actionClick with different action types', () => {
      const actions: IFileCardAction[] = [
        { key: 'view', label: 'View', icon: 'view-icon' as any, disabled: false },
        { key: 'delete', label: 'Delete', icon: 'delete-icon' as any, disabled: false },
        { key: 'share', label: 'Share', icon: 'share-icon' as any, disabled: false },
      ];
      jest.spyOn(spectator.component.actionClick, 'emit');

      actions.forEach(action => {
        spectator.component.onActionClick(action);
        expect(spectator.component.actionClick.emit).toHaveBeenCalledWith(action);
      });

      expect(spectator.component.actionClick.emit).toHaveBeenCalledTimes(3);
    });
  });

  describe('downLoad', () => {
    it('should emit download event when called', () => {
      jest.spyOn(spectator.component.download, 'emit');

      spectator.component.downLoad();

      expect(spectator.component.download.emit).toHaveBeenCalledWith();
      expect(spectator.component.download.emit).toHaveBeenCalledTimes(1);
    });

    it('should emit download event multiple times when called multiple times', () => {
      jest.spyOn(spectator.component.download, 'emit');

      spectator.component.downLoad();
      spectator.component.downLoad();
      spectator.component.downLoad();

      expect(spectator.component.download.emit).toHaveBeenCalledTimes(3);
    });
  });

  describe('integration scenarios', () => {
    it('should handle complete file card configuration', () => {
      const mockActions: IFileCardAction[] = [
        { key: 'view', label: 'View', icon: 'view' as any, disabled: false },
        { key: 'download', label: 'Download', icon: 'download' as any, disabled: false },
      ];

      spectator.setInput('fileCardFileName', 'report.pdf');
      spectator.setInput('fileCardActions', mockActions);
      spectator.setInput('fileCardFileStatus', 'approved');
      spectator.setInput('fileCardFileIcon', 'pdf');
      spectator.setInput('fileCardFileReportType', 'Final Report');
      spectator.setInput('fileCardFileUrl', 'https://example.com/report.pdf');

      expect(spectator.component.fileName).toBe('report.pdf');
      expect(spectator.component.actions).toStrictEqual(mockActions);
      expect(spectator.component.fileStatus).toBe('approved');
      expect(spectator.component.fileIcon).toBe('pdf');
      expect(spectator.component.reportType).toBe('Final Report');
      expect(spectator.component.fileUrl).toBe('https://example.com/report.pdf');
    });

    it('should handle file card with reject reason', () => {
      const rejectMessage = 'File does not meet quality standards';
      spectator.setInput('fileCardFileName', 'rejected-file.pdf');
      spectator.setInput('fileCardFileStatus', 'rejected');
      spectator.setInput('fileCardRejectReason', rejectMessage);
      spectator.setInput('fileCardIsDisabled', true);

      expect(spectator.component.fileName).toBe('rejected-file.pdf');
      expect(spectator.component.fileStatus).toBe('rejected');
      expect(spectator.component.rejectReason).toBe(rejectMessage);
      expect(spectator.component.isDisabled).toBe(true);
    });

    it('should handle disabled state with actions', () => {
      const mockActions: IFileCardAction[] = [{ key: 'edit', label: 'Edit', icon: 'edit' as any, disabled: false }];

      spectator.setInput('fileCardIsDisabled', true);
      spectator.setInput('fileCardActions', mockActions);

      jest.spyOn(spectator.component.actionClick, 'emit');

      spectator.component.onActionClick(mockActions[0]);

      expect(spectator.component.actionClick.emit).not.toHaveBeenCalled();
    });
  });
});
