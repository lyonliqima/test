import {
  EOrderInfoSection,
  IOrderCustomFieldDTO,
  IOrderInfoOption,
  IOrderStyleDTO,
  IProductClassificationInfoDTO,
  IRecipientDTO,
  ISampleInfoDTO,
  IStyleInfoDTO,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-info.interface';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { QimaTooltipService } from '@qsp-ui-library/services/exported-services/qima-tooltip/qima-tooltip.service';
import { NgForOf, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaIconModule, QimaInputSelectModule, QimaMenuItemTextModule, QimaMenuModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';
import dayjs from 'dayjs';

@UntilDestroy()
@Component({
  selector: 'app-order-info',
  standalone: true,
  imports: [
    QimaIconModule,
    QimaInputSelectModule,
    QimaMenuModule,
    QimaMenuItemTextModule,
    QimaTooltipDirectiveModule,
    NgForOf,
    TranslateModule,
    LoadingDirective,
    NgSwitch,
    NgSwitchCase,
    NgIf,
    FormsModule,
    EmptyContentModule,
    UserPermissionDirective,
    TrackByUuidDirective,
  ],
  templateUrl: './order-info.component.html',
  styleUrl: './order-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderInfoComponent implements OnInit {
  public readonly eOrderInfoSection = EOrderInfoSection;

  public selectedSection: EOrderInfoSection = EOrderInfoSection.RECIPIENTS;
  public data: IRecipientDTO | ISampleInfoDTO | IOrderCustomFieldDTO[] | IStyleInfoDTO | IProductClassificationInfoDTO | null = null;
  public isLoading: boolean = false;
  public orderId: string = '';

  public readonly sectionOptions: IOrderInfoOption[] = [
    { value: EOrderInfoSection.RECIPIENTS, label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.RECIPIENTS' },
    { value: EOrderInfoSection.SAMPLE_INFO, label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.SAMPLE_INFO' },
    {
      value: EOrderInfoSection.SAMPLE_CUSTOM_FIELDS,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.SAMPLE_CUSTOM_FIELDS',
    },
    {
      value: EOrderInfoSection.STYLE_INFO,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.STYLE_INFO',
    },
    {
      value: EOrderInfoSection.PRODUCT_CLASSIFICATION_INFO,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.PRODUCT_CLASSIFICATION_INFO',
    },
  ];

  private readonly _recipientFieldKeys: string[] = [
    'reportDeliveryPreference',
    'reportCompany',
    'reportCompanyAddress',
    'reportAttn',
    'reportEmailTo',
    'reportEmailCC',
    'mailingDate',
    'reportPreparedBy',
    'reportSentBy',
    'submitterAddress',
    'submittingForAddress',
    'programReportContact',
  ];

  private readonly _sampleInfoFieldKeys: string[] = [
    'clientPONumber',
    'distributionRegion',
    'sampleSKU',
    'distributionCountry',
    'orderSupplier',
    'originalCountry',
    'productDivision',
    'labeledAgeGrade',
    'manufacturerFactoryName',
    'requestedAgeGrade',
    'sampleReturnPolicy',
    'productReference',
    'agencyName',
    'materialComposition',
    'buyerName',
    'sampleColor',
    'shipmentPONumber',
    'endUse',
  ];

  private readonly _productClassificationInfoFieldKeys: string[] = ['testedAgeGrade'];

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaInput: QimaInputService,
    public readonly qimaTooltip: QimaTooltipService,
    private readonly _orderDetailService: OrderDetailService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _activatedRoute: ActivatedRoute
  ) {}

  public get allRecipientFields(): { key: string; value: string | null }[] {
    const recipientData = this.isRecipientDTO(this.data) ? this.data : {};

    return this._recipientFieldKeys.map((key: string): { key: string; value: string | null } => ({
      key,
      value: ((recipientData as Record<string, string | undefined>)[key] as string) || null,
    }));
  }

  public get allSampleInfoFields(): { key: string; value: string | null }[] {
    const sampleInfoData = this.isSampleInfoDTO(this.data) ? this.data : {};

    return this._sampleInfoFieldKeys.map((key: string): { key: string; value: string | null } => ({
      key,
      value: ((sampleInfoData as Record<string, string | undefined>)[key] as string) || null,
    }));
  }

  public get allProductClassificationInfoFields(): { key: string; value: string | null }[] {
    const productClassificationInfoData = this.isProductClassificationInfoDTO(this.data) ? this.data : {};

    return this._productClassificationInfoFieldKeys.map((key: string): { key: string; value: string | null } => ({
      key,
      value: ((productClassificationInfoData as Record<string, string | undefined>)[key] as string) || null,
    }));
  }

  public get recipientFieldsWithLabels(): Array<{
    displayValue: string;
    key: string;
    label: string;
    value: string | null;
  }> {
    return this.allRecipientFields.map(
      (
        entry
      ): {
        displayValue: string;
        key: string;
        label: string;
        value: string | null;
      } => ({
        key: entry.key,
        value: entry.value,
        label: this.getFieldLabel(entry.key),
        displayValue: this.getFieldDisplayValue(entry.value) || 'N/A',
      })
    );
  }

  public get sampleInfoFieldsWithMeta(): Array<{
    displayTags: string[];
    displayValue: string;
    extraTagsCount: number;
    extraTagsTooltip: string;
    isTagField: boolean;
    key: string;
    label: string;
    tags: string[];
    value: string | null;
  }> {
    return this.allSampleInfoFields.map(
      (
        entry
      ): {
        displayTags: string[];
        displayValue: string;
        extraTagsCount: number;
        extraTagsTooltip: string;
        isTagField: boolean;
        key: string;
        label: string;
        tags: string[];
        value: string | null;
      } => {
        const isTag = this.isTagField(entry.key);
        const tags = isTag && entry.value ? this.parseTagsFromValue(entry.value) : [];
        const displayTags = this.getDisplayTags(tags);
        const extraTagsCount = this.getExtraTagsCount(tags);
        const extraTagsTooltip = this.getExtraTagsTooltip(tags);

        return {
          key: entry.key,
          value: entry.value,
          label: this.getFieldLabel(entry.key),
          displayValue: this.getFieldDisplayValue(entry.value) || 'N/A',
          isTagField: isTag,
          tags,
          displayTags,
          extraTagsCount,
          extraTagsTooltip,
        };
      }
    );
  }

  public get customFieldsData(): Array<{ displayValue: string; fieldLabel: string; fieldValue: string | null }> {
    if (!this.isCustomFieldsArray(this.data)) {
      return [];
    }

    return this.data.map((field): { displayValue: string; fieldLabel: string; fieldValue: string | null } => ({
      fieldLabel: field.fieldLabel,
      fieldValue: field.fieldValue,
      displayValue: this.getFieldDisplayValue(field.fieldValue) || 'N/A',
    }));
  }

  public get hasCustomFields(): boolean {
    return this.isCustomFieldsArray(this.data);
  }

  public get styleInfoData(): IStyleInfoDTO | null {
    return this.isStyleInfoDTO(this.data) ? this.data : null;
  }

  public get hasStyleInfo(): boolean {
    return this.isStyleInfoDTO(this.data) && !!this.data?.orderStyles?.length;
  }

  public get productClassificationInfoFieldsWithLabels(): Array<{
    displayValue: string;
    key: string;
    label: string;
    value: string | null;
  }> {
    return this.allProductClassificationInfoFields.map(
      (
        entry
      ): {
        displayValue: string;
        key: string;
        label: string;
        value: string | null;
      } => ({
        key: entry.key,
        value: entry.value,
        label: this.getFieldLabel(entry.key),
        displayValue: this.getFieldDisplayValue(entry.value) || 'N/A',
      })
    );
  }

  public get generalStyleFieldsWithLabels(): Array<{
    displayValue: string;
    key: string;
    label: string;
    value: string | null;
  }> {
    if (!this.isStyleInfoDTO(this.data)) {
      return [];
    }

    return [
      {
        key: 'assortment',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.ASSORTMENT',
        value: this.data.assortment || null,
        displayValue: this.getFieldDisplayValue(this.data.assortment),
      },
      {
        key: 'commonStyleNo',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.COMMON_STYLE_NO',
        value: this.data.commonStyleNo || null,
        displayValue: this.getFieldDisplayValue(this.data.commonStyleNo),
      },
    ];
  }

  public getOrderStyleFieldsWithLabels(orderStyle: IOrderStyleDTO): Array<{
    customFields?: IOrderCustomFieldDTO[];
    displayValue: string;
    key: string;
    label: string;
    value: string | null;
  }> {
    return [
      {
        key: 'sampleNumber',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SAMPLE_NO',
        value: orderStyle.sampleNumber || null,
        displayValue: this.getFieldDisplayValue(orderStyle.sampleNumber),
      },
      {
        key: 'styleDescription',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.STYLE_DESCRIPTION',
        value: orderStyle.styleDescription || null,
        displayValue: this.getFieldDisplayValue(orderStyle.styleDescription),
      },
      {
        key: 'mfrStyleNumber',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.INDIVIDUAL_STYLE_NO',
        value: orderStyle.mfrStyleNumber || null,
        displayValue: this.getFieldDisplayValue(orderStyle.mfrStyleNumber),
      },
      {
        key: 'upc',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.UPC',
        value: orderStyle.upc || null,
        displayValue: this.getFieldDisplayValue(orderStyle.upc),
      },
      {
        key: 'quantity',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.QTY',
        value: orderStyle.quantity ?? null,
        displayValue: this.getFieldDisplayValue(orderStyle.quantity ?? null),
      },
      {
        key: 'units',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.UNITS',
        value: orderStyle.units || null,
        displayValue: this.getFieldDisplayValue(orderStyle.units || null),
      },
      {
        key: 'quantityDescription',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.QTY_DESCR',
        value: orderStyle.quantityDescription ?? null,
        displayValue: this.getFieldDisplayValue(orderStyle.quantityDescription ?? null),
      },
      {
        key: 'customFields',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.CUSTOM_FIELDS',
        value: null,
        displayValue: '',
        customFields: orderStyle.customFields,
      },
    ];
  }

  public get allOrderStyleFields(): Array<{
    fields: Array<{
      customFields?: IOrderCustomFieldDTO[];
      displayValue: string;
      key: string;
      label: string;
      value: string | null;
    }>;
    orderStyle: IOrderStyleDTO;
  }> {
    if (!this.styleInfoData?.orderStyles) {
      return [];
    }

    return this.styleInfoData.orderStyles.map(
      (
        orderStyle: IOrderStyleDTO
      ): {
        fields: Array<{
          customFields?: IOrderCustomFieldDTO[];
          displayValue: string;
          key: string;
          label: string;
          value: string | null;
        }>;
        orderStyle: IOrderStyleDTO;
      } => ({
        orderStyle,
        fields: this.getOrderStyleFieldsWithLabels(orderStyle),
      })
    );
  }

  public get shouldShowEmptyState(): boolean {
    return (
      !this.isLoading &&
      !this.data &&
      this.selectedSection !== EOrderInfoSection.SAMPLE_CUSTOM_FIELDS &&
      this.selectedSection !== EOrderInfoSection.STYLE_INFO &&
      this.selectedSection !== EOrderInfoSection.PRODUCT_CLASSIFICATION_INFO
    );
  }

  public ngOnInit(): void {
    this._initOrderId();
    this._loadData();
  }

  public onSectionChange(section: EOrderInfoSection): void {
    this.selectedSection = section;
    this._loadData();
  }

  public isRecipientDTO(data: unknown): data is IRecipientDTO {
    return data !== null && typeof data === 'object' && 'reportDeliveryPreference' in data;
  }

  public isSampleInfoDTO(data: unknown): data is ISampleInfoDTO {
    return data !== null && typeof data === 'object' && 'clientPONumber' in data;
  }

  public isCustomFieldsArray(data: unknown): data is IOrderCustomFieldDTO[] {
    return Array.isArray(data) && data.length > 0 && 'fieldLabel' in data[0];
  }

  public isStyleInfoDTO(data: unknown): data is IStyleInfoDTO {
    return data !== null && typeof data === 'object' && 'assortment' in data && 'orderStyles' in data;
  }

  public isProductClassificationInfoDTO(data: unknown): data is IProductClassificationInfoDTO {
    return data !== null && typeof data === 'object' && 'testedAgeGrade' in data;
  }

  public getFieldLabel(fieldKey: string): string {
    const labelMap: Record<string, string> = {
      reportDeliveryPreference: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_DELIVERY_PREFERENCE',
      reportCompanyAddress: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_COMPANY_ADDRESS',
      reportEmailTo: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_EMAIL_TO',
      mailingDate: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.MAILING_DATE',
      reportSentBy: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_SENT_BY',
      submittingForAddress: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SUBMITTING_FOR_ADDRESS',
      reportCompany: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_COMPANY',
      reportAttn: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_ATTN',
      reportEmailCC: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_EMAIL_CC',
      reportPreparedBy: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REPORT_PREPARED_BY',
      submitterAddress: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SUBMITTER_ADDRESS',
      programReportContact: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.PROGRAM_REPORT_CONTACT',
      clientPONumber: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.CLIENT_PO_NUMBER',
      orderSupplier: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SUPPLIER',
      manufacturerFactoryName: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.MANUFACTURER_FACTORY_NAME',
      agencyName: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.AGENCY_NAME',
      shipmentPONumber: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SHIPMENT_PO_NUMBER',
      distributionRegion: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REGIONS_OF_DISTRIBUTION',
      originalCountry: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.COUNTRIES_OF_ORIGIN',
      requestedAgeGrade: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.REQUESTED_AGE_GRADE',
      materialComposition: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.MATERIAL_COMPOSITION',
      endUse: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.END_USE',
      sampleSKU: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SKU',
      productDivision: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.PRODUCT_DIVISION',
      sampleReturnPolicy: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SAMPLE_RETURN_POLICY',
      buyerName: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.BUYER_NAME',
      distributionCountry: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.COUNTRIES_OF_DISTRIBUTION',
      labeledAgeGrade: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.LABELED_AGE_GRADE',
      productReference: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.PRODUCT_REFERENCE_NO',
      sampleColor: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.COLOR',
      // Style Info fields
      assortment: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.ASSORTMENT',
      commonStyleNo: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.COMMON_STYLE_NO',
      sampleNo: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.SAMPLE_NO',
      styleDescription: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.STYLE_DESCRIPTION',
      individualStyleNo: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.INDIVIDUAL_STYLE_NO',
      upc: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.UPC',
      quantity: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.QTY',
      units: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.UNITS',
      quantityDescription: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.QTY_DESCR',
      customFields: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.CUSTOM_FIELDS',
      testedAgeGrade: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.ORDER_INFO.FIELDS.TESTED_AGE_GRADE',
    };

    return labelMap[fieldKey] || fieldKey;
  }

  public getFieldDisplayValue(value: string | number | null): string {
    if (value === null || value === undefined) {
      return '--';
    }

    const stringValue = value.toString();

    if (!stringValue.trim()) {
      return '--';
    }

    if (this._isDateString(stringValue)) {
      return this._transform(stringValue, 'DD-MMM-YYYY');
    }

    return stringValue.replace(/\\n/g, '\n');
  }

  public isTagField(fieldKey: string): boolean {
    const tagFields = ['distributionRegion', 'distributionCountry', 'originalCountry'];

    return tagFields.includes(fieldKey);
  }

  public parseTagsFromValue(value: string | null | undefined): string[] {
    if (!value) {
      return [];
    }

    return value
      .split(';')
      .map((tag: string): string => tag.trim())
      .filter((tag: string): boolean => tag.length > 0);
  }

  public getDisplayTags(tags: string[]): string[] {
    return tags.slice(0, 2);
  }

  public getExtraTagsCount(tags: string[]): number {
    return Math.max(0, tags.length - 2);
  }

  public getExtraTagsTooltip(tags: string[]): string {
    const extraTags = tags.slice(2);

    return extraTags.join(';\n');
  }

  private _initOrderId(): void {
    this.orderId = this._activatedRoute.snapshot.params['id'] ?? '';
  }

  private _loadData(): void {
    if (!this.orderId) {
      return;
    }

    this.isLoading = true;
    this.data = null;
    this._changeDetectorRef.markForCheck();

    this._orderDetailService
      .getOrderInfo$(this.orderId, this.selectedSection)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response): void => {
          this.data = response;
          this.isLoading = false;
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          this.isLoading = false;
          this.data = null;
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  private _isDateString(value: string): boolean {
    const datePatterns = [/^\d{1,2}-[A-Za-z]{3}-\d{4}\s+\d{2}:\d{2}:\d{2}$/, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/];

    return datePatterns.some((pattern: RegExp): boolean => pattern.test(value));
  }

  private _transform(value: string, targetFormat: string, sourceFormat: string | undefined = 'DD-MMM-YYYY hh:mm:ss'): string {
    if (!value) {
      return value;
    }

    const date = dayjs(value, sourceFormat);

    return date.format(targetFormat);
  }
}
