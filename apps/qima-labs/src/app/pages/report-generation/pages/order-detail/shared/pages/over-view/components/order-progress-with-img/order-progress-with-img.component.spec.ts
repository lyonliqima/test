import { OrderProgressWithImgComponent, OrderStatusType } from './order-progress-with-img.component';
import { IImagePreviewItem } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { LOGROCKET_ENVIRONMENT_ID_PROVIDER } from '@qsp-ui-library/providers/logrocket-environment-id.provider';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ActivatedRoute } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaDateModule, QimaKeyboardService, QimaLoggerService, QimaSnackbarService } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';

describe('orderProgressWithImgComponent', () => {
  let spectator: Spectator<OrderProgressWithImgComponent>;
  const createComponent = createComponentFactory({
    component: OrderProgressWithImgComponent,
    imports: [...TRANSLATE_IMPORTS, CookieModule.forRoot(), QimaDateModule],
    providers: [
      LOGROCKET_ENVIRONMENT_ID_PROVIDER,
      QimaLoggerService,
      ...STORAGE_PROVIDERS,
      QimaSnackbarService,
      QimaKeyboardService,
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

  describe('input properties', () => {
    it('should set and get status correctly', () => {
      const status: OrderStatusType = 'testing';
      spectator.component.status = status;
      expect(spectator.component.status).toBe(status);
    });

    it('should set and get holdReason correctly', () => {
      const holdReason = 'Equipment maintenance required';
      spectator.component.holdReason = holdReason;
      expect(spectator.component.holdReason).toBe(holdReason);
    });

    it('should set and get images correctly', () => {
      const images: IImagePreviewItem[] = [
        { url: 'test-url-1.jpg', alt: 'Test Image 1', title: 'Test Title 1' },
        { url: 'test-url-2.jpg', alt: 'Test Image 2', title: 'Test Title 2' },
      ];
      spectator.component.images = images;
      expect(spectator.component.images).toStrictEqual(images);
      expect(spectator.component.images).toHaveLength(2);
    });
  });

  describe('statusText getter', () => {
    it('should return correct translation key for hold status', () => {
      spectator.component.status = 'hold';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.ON_HOLD');
    });

    it('should return correct translation key for validation status', () => {
      spectator.component.status = 'validation';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.VALIDATION');
    });

    it('should return correct translation key for quotation status', () => {
      spectator.component.status = 'quotation';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.QUOTATION');
    });

    it('should return correct translation key for testing status', () => {
      spectator.component.status = 'testing';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.TESTING');
    });

    it('should return correct translation key for reporting status', () => {
      spectator.component.status = 'reporting';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.REPORTING');
    });

    it('should return correct translation key for completed status', () => {
      spectator.component.status = 'completed';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.COMPLETED');
    });

    it('should return correct translation key for finished status', () => {
      spectator.component.status = 'finished';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.FINISHED');
    });

    it('should return correct translation key for cancelled status', () => {
      spectator.component.status = 'cancelled';
      expect(spectator.component.statusText).toBe('QIMA-LABS.REPORT_GENERATION.IMAGE_PROGRESS.CANCELLED');
    });

    it('should return empty string for undefined status', () => {
      spectator.component.status = undefined as any;
      expect(spectator.component.statusText).toBe('');
    });
  });

  describe('isOnHold getter', () => {
    it('should return true when status is hold', () => {
      spectator.component.status = 'hold';
      expect(spectator.component.isOnHold).toBe(true);
    });

    it('should return false when status is not hold', () => {
      spectator.component.status = 'testing';
      expect(spectator.component.isOnHold).toBe(false);
    });
  });

  describe('progressStage getter', () => {
    it('should return 5 for hold status', () => {
      spectator.component.status = 'hold';
      expect(spectator.component.progressStage).toBe(5);
    });

    it('should return 5 for validation status', () => {
      spectator.component.status = 'validation';
      expect(spectator.component.progressStage).toBe(5);
    });

    it('should return 1 for quotation status', () => {
      spectator.component.status = 'quotation';
      expect(spectator.component.progressStage).toBe(1);
    });

    it('should return 2 for testing status', () => {
      spectator.component.status = 'testing';
      expect(spectator.component.progressStage).toBe(2);
    });

    it('should return 3 for reporting status', () => {
      spectator.component.status = 'reporting';
      expect(spectator.component.progressStage).toBe(3);
    });

    it('should return 4 for completed status', () => {
      spectator.component.status = 'completed';
      expect(spectator.component.progressStage).toBe(4);
    });

    it('should return 5 for finished status', () => {
      spectator.component.status = 'finished';
      expect(spectator.component.progressStage).toBe(5);
    });

    it('should return 5 for cancelled status', () => {
      spectator.component.status = 'cancelled';
      expect(spectator.component.progressStage).toBe(5);
    });

    it('should return 0 for unknown status', () => {
      spectator.component.status = 'unknown' as any;
      expect(spectator.component.progressStage).toBe(0);
    });
  });

  describe('shouldApplyBreathingEffect getter', () => {
    it('should return true for quotation status', () => {
      spectator.component.status = 'quotation';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(true);
    });

    it('should return true for testing status', () => {
      spectator.component.status = 'testing';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(true);
    });

    it('should return true for reporting status', () => {
      spectator.component.status = 'reporting';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(true);
    });

    it('should return true for completed status', () => {
      spectator.component.status = 'completed';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(true);
    });

    it('should return false for hold status', () => {
      spectator.component.status = 'hold';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(false);
    });

    it('should return false for validation status', () => {
      spectator.component.status = 'validation';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(false);
    });

    it('should return false for finished status', () => {
      spectator.component.status = 'finished';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(false);
    });

    it('should return false for cancelled status', () => {
      spectator.component.status = 'cancelled';
      expect(spectator.component.shouldApplyBreathingEffect).toBe(false);
    });
  });

  describe('template rendering', () => {
    it('should display image preview when images are provided', () => {
      const images: IImagePreviewItem[] = [{ url: 'test-url-1.jpg', alt: 'Test Image 1' }];
      spectator.component.images = images;
      spectator.detectChanges();
      expect(spectator.query('.image-preview-container')).toBeDefined();
      expect(spectator.query('app-image-preview')).toBeDefined();
    });

    it('should not display image preview when no images are provided', () => {
      spectator.component.images = [];
      spectator.detectChanges();
      expect(spectator.query('.image-preview-container')).toBeNull();
    });

    it('should display hold reason when status is hold and holdReason is provided', () => {
      spectator.component.status = 'hold';
      spectator.component.holdReason = 'Equipment maintenance';
      spectator.detectChanges();
      const holdReasonElements = spectator.queryAll('.status-row');
      expect(holdReasonElements).toHaveLength(2);
    });

    it('should not display hold reason when status is not hold', () => {
      spectator.component.status = 'testing';
      spectator.component.holdReason = 'Equipment maintenance';
      spectator.detectChanges();
      const holdReasonElements = spectator.queryAll('.status-row');
      expect(holdReasonElements).toHaveLength(1);
    });

    it('should apply correct CSS classes based on status', () => {
      spectator.component.status = 'testing';
      spectator.detectChanges();
      const progressBar = spectator.query('.progress-bar');
      expect(progressBar).toHaveClass('testing');
      expect(progressBar).toHaveClass('breathing');
    });

    it('should apply correct CSS classes for hold status', () => {
      spectator.component.status = 'hold';
      spectator.detectChanges();
      const progressBar = spectator.query('.progress-bar');
      expect(progressBar).toHaveClass('on-hold');
      expect(progressBar).not.toHaveClass('breathing');
    });

    it('should display correct number of active progress segments', () => {
      spectator.component.status = 'testing';
      spectator.detectChanges();
      const activeSegments = spectator.queryAll('.progress-segment.active');
      expect(activeSegments).toHaveLength(2);
    });

    it('should display all active progress segments for finished status', () => {
      spectator.component.status = 'finished';
      spectator.detectChanges();
      const activeSegments = spectator.queryAll('.progress-segment.active');
      expect(activeSegments).toHaveLength(5);
    });
  });
});
