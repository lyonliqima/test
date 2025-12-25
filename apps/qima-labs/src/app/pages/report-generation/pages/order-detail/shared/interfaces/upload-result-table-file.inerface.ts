import { IReportPhotoV2 } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';

/**
 * Result status enum name constants
 */
export const RESULT_STATUS = {
  awaitingResult: 'AWAITING_RESULT',
  underTechnicalReview: 'UNDER_TECHNICAL_REVIEW',
  requiresResubmission: 'REQUIRES_RESUBMISSION',
  resultSubmitted: 'RESULT_SUBMITTED',
  approved: 'APPROVED',
} as const;

/**
 * Result status type
 */
export type ResultStatusType = (typeof RESULT_STATUS)[keyof typeof RESULT_STATUS];

/**
 * Result status code constants
 */
export const RESULT_STATUS_CODE = {
  awaitingResult: 10,
  underTechnicalReview: 20,
  requiresResubmission: 30,
  resultSubmitted: 40,
  approved: 300,
} as const;

/**
 * Result status code type
 */
export type ResultStatusCodeType = (typeof RESULT_STATUS_CODE)[keyof typeof RESULT_STATUS_CODE];

export interface IUploadResultTableFileData {
  durationId: string;
  failureRemark: string;
  id: string;
  invoiceNumberOfFoc: number | null;
  invoiceNumberOfTest: number | null;
  note: string;
  noteAttachmentList: null;
  orderId: string | null;
  overallResult: string;
  records: IUploadResultTableFileDataRecord[];
  remark: string;
  remarkAttachmentList: null;
  reportAllocationList: IUploadResultTableFileDataInterface[];
  reportTemplateId: string;
  resultTableTitle: string;
  simulantId: string;
  subcontractReportTestPointList: null;
  temperatureId: string;
  testAnalyticalMethodList: null;
  testAssignmentDetailId: string;
  testId: string;
  testMethodList: null;
  testName: string;
  testReportSubContractTestParameterList: null;
  testReportingName: string;
  testResult: string | null;
  testResultStatus: number;
  testResultStatusText: string;
  testRound: number;
  webFormId: string;
}

export interface IFactorFieldValue {
  factorFieldKey: string;
  factorFieldSourceId: string;
  factorFieldValue: string | null;
  id: string;
  resultId: string;
}

export interface IUploadResultTableFileDataRecord {
  factorFieldValues: IFactorFieldValue[];
  fieldName: string;
  fieldValue: string;
  id: string;
  systemField: string;
  testResultId: string;
}

export interface IUploadResultTableFileDataInterface {
  appendixStatementId: string | null;
  appendixStatementText: string | null;
  attachment: IUploadResultTableAttachment;
  attachments: IUploadResultTableAttachment[];
  customDisclaimerAttachmentChecked: boolean;
  customDisclaimerAttachments: IUploadResultTableAttachment[];
  customDisclaimerChecked: boolean;
  customDisclaimerText: string | null;
  dataInformation?: string;
  dataInformationChecked?: boolean;
  defectDescription?: string;
  defectDescriptionChecked?: boolean;
  disclaimerChecked?: boolean;
  disclaimerReportNumber?: string;
  disclaimerReportNumberChecked?: boolean;
  emptyValueDescriptionChecked: boolean;
  id: string;
  nameOfSubContractLab: string | null;
  reportName: string;
  reportSectionPhotoList: IReportPhotoV2[];
  reportTestId: string | null;
  reportTestPointList: IReportTestPoint[];
  resultStatus: ResultStatusType;
  resultStatusCode: ResultStatusCodeType;
  subContract: boolean | null;
  subContractReportNumber: string | null;
  testResultId: string;
  testResultText: string;
  transferResult: boolean;
  transferResultDate: string;
  transferResultTestName: string;
  transferResultTestReportNumber: string;
}

export interface IUploadResultTableAttachment {
  fileId: string;
  fileName: string;
  fileType?: string;
  fileUrl?: string;
  id: string;
  sourceId?: string;
  sourceType?: string;
}

export interface IReportTestPoint {
  breakdownId: string;
  breakdownTestPoint: string;
  breakdownTestPointId: string;
  id: string;
  reportTestId: string;
}

export interface ITestPointList {
  breakdownId: string;
  createBy: string;
  createTime: string;
  id: string;
  overallResult: string | null;
  testPoint: string;
  updateBy: string;
  updateTime: string;
}

export interface ITestResultData {
  description: string;
  disabled: boolean;
  id: string;
  isNew: boolean | null;
  key: string;
  label: string;
  level: number;
  name: string;
  previousId: string | null;
  sequence: string;
  status: string;
  value: string;
}
