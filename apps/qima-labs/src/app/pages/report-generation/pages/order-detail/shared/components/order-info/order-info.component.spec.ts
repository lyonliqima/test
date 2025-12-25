import { OrderInfoComponent } from './order-info.component';
import { EOrderInfoSection, IStyleInfoDTO } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-info.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { QimaTooltipService } from '@qsp-ui-library/services/exported-services/qima-tooltip/qima-tooltip.service';
import { ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('OrderInfoComponent', () => {
  let component: OrderInfoComponent;
  let mockOrderDetailService: any;
  let mockCdr: any;
  let mockActivatedRoute: any;
  let mockQimaIconService: any;
  let mockQimaInputService: any;
  let mockQimaTooltipService: any;

  beforeEach(() => {
    mockOrderDetailService = {
      getOrderInfo$: jest.fn().mockReturnValue(of({})),
    };

    mockCdr = {
      markForCheck: jest.fn(),
    };

    mockActivatedRoute = {
      snapshot: { params: { id: 'test-order-id' } },
    };

    mockQimaIconService = {
      iconName: { reports: 'reports' },
    };

    mockQimaInputService = {
      inputBorder: { full: 'full' },
      inputSize: { large: 'large' },
    };

    mockQimaTooltipService = {};

    component = new OrderInfoComponent(
      mockQimaIconService as QimaIconService,
      mockQimaInputService as QimaInputService,
      mockQimaTooltipService as QimaTooltipService,
      mockOrderDetailService as OrderDetailService,
      mockCdr as ChangeDetectorRef,
      mockActivatedRoute as ActivatedRoute
    );
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(component.selectedSection).toBe(EOrderInfoSection.RECIPIENTS);
    expect(component.data).toBeNull();
    expect(component.isLoading).toBe(false);
    expect(component.orderId).toBe('');
  });

  it('should initialize orderId from route params on ngOnInit', () => {
    component.ngOnInit();
    expect(component.orderId).toBe('test-order-id');
  });

  it('should update selectedSection when onSectionChange is called', () => {
    component.onSectionChange(EOrderInfoSection.SAMPLE_INFO);
    expect(component.selectedSection).toBe(EOrderInfoSection.SAMPLE_INFO);
  });

  it('should return correct field labels', () => {
    expect(component.getFieldLabel('reportCompany')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_COMPANY');
    expect(component.getFieldLabel('unknownField')).toBe('unknownField');
  });

  it('should return correct field labels for Style Info fields', () => {
    expect(component.getFieldLabel('assortment')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.ASSORTMENT');
    expect(component.getFieldLabel('commonStyleNo')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.COMMON_STYLE_NO');
    expect(component.getFieldLabel('sampleNo')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SAMPLE_NO');
    expect(component.getFieldLabel('styleDescription')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.STYLE_DESCRIPTION');
    expect(component.getFieldLabel('individualStyleNo')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.INDIVIDUAL_STYLE_NO');
    expect(component.getFieldLabel('upc')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.UPC');
    expect(component.getFieldLabel('quantity')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.QTY');
    expect(component.getFieldLabel('units')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.UNITS');
    expect(component.getFieldLabel('quantityDescription')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.QTY_DESCR');
    expect(component.getFieldLabel('customFields')).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.CUSTOM_FIELDS');
  });

  describe('style Info functionality', () => {
    const mockStyleInfoData: IStyleInfoDTO = {
      assortment: 'Assortment1',
      commonStyleNo: 'Common style No.1',
      orderStyles: [
        {
          styleDescription: 'Bequem-Ballerina Federl. Salbei/6740138 /salbei',
          sampleNumber: 'T-25004632-19-S01',
          mfrStyleNumber: '685491',
          upc: '685491',
          quantity: '2',
          units: 'pcs',
          quantityDescription: '--',
          customFields: [
            {
              fieldLabel: 'style_info_dropdown',
              fieldValue: 'value4',
            },
            {
              fieldLabel: 'style_info_text',
              fieldValue: 'value6',
            },
          ],
        },
      ],
    };

    it('should identify Style Info DTO correctly', () => {
      expect(component.isStyleInfoDTO(mockStyleInfoData)).toBe(true);
      expect(component.isStyleInfoDTO({})).toBe(false);
      expect(component.isStyleInfoDTO(null)).toBe(false);
    });

    it('should return correct order style fields with labels', () => {
      const [orderStyle] = mockStyleInfoData.orderStyles;
      const fields = component.getOrderStyleFieldsWithLabels(orderStyle);

      expect(fields).toHaveLength(8);
      expect(fields[0]).toStrictEqual({
        key: 'sampleNumber',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SAMPLE_NO',
        value: 'T-25004632-19-S01',
        displayValue: 'T-25004632-19-S01',
      });
      expect(fields[1]).toStrictEqual({
        key: 'styleDescription',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.STYLE_DESCRIPTION',
        value: 'Bequem-Ballerina Federl. Salbei/6740138 /salbei',
        displayValue: 'Bequem-Ballerina Federl. Salbei/6740138 /salbei',
      });
      expect(fields[7]).toStrictEqual({
        key: 'customFields',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.CUSTOM_FIELDS',
        value: null,
        displayValue: '',
        customFields: orderStyle.customFields,
      });
    });

    it('should return all order style fields', () => {
      component.data = mockStyleInfoData;
      const allFields = component.allOrderStyleFields;

      expect(allFields).toHaveLength(1);
      const [firstOrderStyleData] = allFields;
      expect(firstOrderStyleData.orderStyle).toBe(mockStyleInfoData.orderStyles[0]);
      expect(firstOrderStyleData.fields).toHaveLength(8);
      expect(firstOrderStyleData.fields[0].key).toBe('sampleNumber');
      expect(firstOrderStyleData.fields[7].key).toBe('customFields');
    });

    it('should return empty array for all order style fields when no data', () => {
      component.data = null;
      expect(component.allOrderStyleFields).toStrictEqual([]);
    });

    it('should handle field display values correctly', () => {
      expect(component.getFieldDisplayValue('test value')).toBe('test value');
      expect(component.getFieldDisplayValue(null)).toBe('--');
      expect(component.getFieldDisplayValue('')).toBe('--');
      expect(component.getFieldDisplayValue('   ')).toBe('--');
    });

    it('should identify tag fields correctly', () => {
      expect(component.isTagField('distributionRegion')).toBe(true);
      expect(component.isTagField('distributionCountry')).toBe(true);
      expect(component.isTagField('originalCountry')).toBe(true);
      expect(component.isTagField('clientPONumber')).toBe(false);
    });

    it('should parse tags from values correctly', () => {
      expect(component.parseTagsFromValue('USA;Canada;UK')).toStrictEqual(['USA', 'Canada', 'UK']);
      expect(component.parseTagsFromValue(null)).toStrictEqual([]);
      expect(component.parseTagsFromValue('')).toStrictEqual([]);
      expect(component.parseTagsFromValue('USA ; Canada ; UK')).toStrictEqual(['USA', 'Canada', 'UK']);
      expect(component.parseTagsFromValue('USA;;UK;')).toStrictEqual(['USA', 'UK']);
    });

    it('should handle display tags correctly', () => {
      expect(component.getDisplayTags(['A', 'B', 'C', 'D'])).toStrictEqual(['A', 'B']);
      expect(component.getDisplayTags(['A', 'B'])).toStrictEqual(['A', 'B']);
    });

    it('should calculate extra tags count correctly', () => {
      expect(component.getExtraTagsCount(['A', 'B', 'C', 'D'])).toBe(2);
      expect(component.getExtraTagsCount(['A', 'B'])).toBe(0);
    });

    it('should generate extra tags tooltip correctly', () => {
      expect(component.getExtraTagsTooltip(['A', 'B', 'C', 'D'])).toBe('C;\nD');
      expect(component.getExtraTagsTooltip(['A', 'B'])).toBe('');
    });
  });

  it('should identify recipient DTO correctly', () => {
    const recipientData = { reportDeliveryPreference: 'Email' };
    expect(component.isRecipientDTO(recipientData)).toBe(true);
    expect(component.isRecipientDTO({})).toBe(false);
    expect(component.isRecipientDTO(null)).toBe(false);
  });

  it('should identify sample info DTO correctly', () => {
    const sampleData = { clientPONumber: 'PO123' };
    expect(component.isSampleInfoDTO(sampleData)).toBe(true);
    expect(component.isSampleInfoDTO({})).toBe(false);
    expect(component.isSampleInfoDTO(null)).toBe(false);
  });

  it('should identify custom fields array correctly', () => {
    const customFields = [{ fieldLabel: 'Test', fieldValue: 'Value' }];
    expect(component.isCustomFieldsArray(customFields)).toBe(true);
    expect(component.isCustomFieldsArray([])).toBe(false);
    expect(component.isCustomFieldsArray(null)).toBe(false);
  });

  it('should have correct section options', () => {
    expect(component.sectionOptions).toStrictEqual([
      { value: EOrderInfoSection.RECIPIENTS, label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.RECIPIENTS' },
      { value: EOrderInfoSection.SAMPLE_INFO, label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.SAMPLE_INFO' },
      { value: EOrderInfoSection.SAMPLE_CUSTOM_FIELDS, label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.SAMPLE_CUSTOM_FIELDS' },
      { value: EOrderInfoSection.STYLE_INFO, label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.STYLE_INFO' },
    ]);
  });

  it('should expose readonly enum reference', () => {
    expect(component.eOrderInfoSection).toBe(EOrderInfoSection);
  });

  it('should return correct shouldShowEmptyState values', () => {
    component.isLoading = false;
    component.data = null;
    component.selectedSection = EOrderInfoSection.RECIPIENTS;
    expect(component.shouldShowEmptyState).toBe(true);

    component.isLoading = true;
    expect(component.shouldShowEmptyState).toBe(false);

    component.isLoading = false;
    component.selectedSection = EOrderInfoSection.SAMPLE_CUSTOM_FIELDS;
    expect(component.shouldShowEmptyState).toBe(false);
  });
});
