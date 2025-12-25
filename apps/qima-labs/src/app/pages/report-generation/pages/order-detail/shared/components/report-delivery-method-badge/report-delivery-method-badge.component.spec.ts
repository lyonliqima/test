import { EReportDeliveryMethod, ReportDeliveryMethodBadgeComponent } from './report-delivery-method-badge.component';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('ReportDeliveryMethodBadgeComponent', () => {
  let spectator: Spectator<ReportDeliveryMethodBadgeComponent>;

  const createComponent = createComponentFactory({
    component: ReportDeliveryMethodBadgeComponent,
    imports: [...TRANSLATE_IMPORTS],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('method input', () => {
    it('should have null as default value', () => {
      expect(spectator.component.method).toBeNull();
    });

    it('should accept QIMAlabs value', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.QIMA_LABS);
      spectator.detectChanges();

      expect(spectator.component.method).toBe(EReportDeliveryMethod.QIMA_LABS);
    });

    it('should accept Offline value', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.OFFLINE);
      spectator.detectChanges();

      expect(spectator.component.method).toBe(EReportDeliveryMethod.OFFLINE);
    });

    it('should accept No report required value', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.NO_REPORT_REQUIRED);
      spectator.detectChanges();

      expect(spectator.component.method).toBe(EReportDeliveryMethod.NO_REPORT_REQUIRED);
    });
  });

  describe('methodTranslationKey getter', () => {
    it('should return Online translation key for QIMAlabs', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.QIMA_LABS);
      spectator.detectChanges();

      expect(spectator.component.methodTranslationKey).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.REPORT_DELIVERY_METHOD.ONLINE');
    });

    it('should return Offline translation key for Offline', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.OFFLINE);
      spectator.detectChanges();

      expect(spectator.component.methodTranslationKey).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.REPORT_DELIVERY_METHOD.OFFLINE');
    });

    it('should return No report required translation key for No report required', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.NO_REPORT_REQUIRED);
      spectator.detectChanges();

      expect(spectator.component.methodTranslationKey).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.REPORT_DELIVERY_METHOD.NO_REPORT_REQUIRED');
    });

    it('should return empty string for null', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', null);
      spectator.detectChanges();

      expect(spectator.component.methodTranslationKey).toBe('');
    });
  });

  describe('template rendering', () => {
    it('should not render badge when method is null', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', null);
      spectator.detectChanges();

      const badge = spectator.query('.report-delivery-method-badge');

      expect(badge).toBeNull();
    });

    it('should render badge when method is QIMAlabs', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.QIMA_LABS);
      spectator.detectChanges();

      const badge = spectator.query('.report-delivery-method-badge');

      expect(badge).toBeDefined();
    });

    it('should render badge when method is Offline', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.OFFLINE);
      spectator.detectChanges();

      const badge = spectator.query('.report-delivery-method-badge');

      expect(badge).toBeDefined();
    });

    it('should render badge when method is No report required', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.NO_REPORT_REQUIRED);
      spectator.detectChanges();

      const badge = spectator.query('.report-delivery-method-badge');

      expect(badge).toBeDefined();
    });

    it('should apply online class for QIMAlabs', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.QIMA_LABS);
      spectator.detectChanges();

      const valueElement = spectator.query('.report-delivery-method-badge__value');

      expect(valueElement).toHaveClass('report-delivery-method-badge__value--online');
    });

    it('should apply offline class for Offline', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.OFFLINE);
      spectator.detectChanges();

      const valueElement = spectator.query('.report-delivery-method-badge__value');

      expect(valueElement).toHaveClass('report-delivery-method-badge__value--offline');
    });

    it('should apply offline class for No report required', () => {
      spectator.setInput('reportDeliveryMethodBadgeMethod', EReportDeliveryMethod.NO_REPORT_REQUIRED);
      spectator.detectChanges();

      const valueElement = spectator.query('.report-delivery-method-badge__value');

      expect(valueElement).toHaveClass('report-delivery-method-badge__value--offline');
    });
  });

  describe('eReportDeliveryMethod enum', () => {
    it('should have correct value for QIMA_LABS', () => {
      expect(EReportDeliveryMethod.QIMA_LABS).toBe('QIMAlabs');
    });

    it('should have correct value for OFFLINE', () => {
      expect(EReportDeliveryMethod.OFFLINE).toBe('Offline');
    });

    it('should have correct value for NO_REPORT_REQUIRED', () => {
      expect(EReportDeliveryMethod.NO_REPORT_REQUIRED).toBe('No report required');
    });
  });
});
