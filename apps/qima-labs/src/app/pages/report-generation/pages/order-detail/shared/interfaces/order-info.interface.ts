export interface IRecipientDTO {
  mailingDate?: string;
  programReportContact?: string;
  reportAttn?: string;
  reportCompany?: string;
  reportCompanyAddress?: string;
  reportDeliveryPreference?: string;
  reportEmailCC?: string;
  reportEmailTo?: string;
  reportPreparedBy?: string;
  reportSentBy?: string;
  submitterAddress?: string;
  submittingForAddress?: string;
}

export interface ISampleInfoDTO {
  agencyName?: string;
  buyerName?: string;
  clientPONumber?: string;
  distributionCountry?: string;
  distributionRegion?: string;
  endUse?: string;
  labeledAgeGrade?: string;
  manufacturerFactoryName?: string;
  materialComposition?: string;
  orderSupplier?: string;
  originalCountry?: string;
  productDivision?: string;
  productReference?: string;
  requestedAgeGrade?: string;
  sampleColor?: string;
  sampleReturnPolicy?: string;
  sampleSKU?: string;
  shipmentPONumber?: string;
}

export interface IOrderCustomFieldDTO {
  fieldLabel: string;
  fieldValue: string;
}

export interface IOrderStyleDTO {
  customFields: IOrderCustomFieldDTO[];
  mfrStyleNumber: string;
  quantity: string | undefined;
  quantityDescription: string | undefined;
  sampleNumber: string;
  styleDescription: string;
  units: string | undefined;
  upc: string;
}

export interface IStyleInfoDTO {
  assortment: string;
  commonStyleNo: string;
  orderStyles: IOrderStyleDTO[];
}

export interface IProductClassificationInfoDTO {
  testedAgeGrade?: string;
}

export enum EOrderInfoSection {
  PRODUCT_CLASSIFICATION_INFO = 'PRODUCT_CLASSIFICATION_INFO',
  RECIPIENTS = 'RECIPIENTS',
  SAMPLE_CUSTOM_FIELDS = 'SAMPLE_CUSTOM_FIELDS',
  SAMPLE_INFO = 'SAMPLE_INFO',
  STYLE_INFO = 'STYLE_INFO',
}

export interface IOrderInfoOption {
  label: string;
  value: EOrderInfoSection;
}
