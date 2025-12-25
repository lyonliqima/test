import { IReportAllocation } from './report-allocation.interface';
import { ISubContractParameter } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/sub-contract-parameter.interface';
import { IResultTable, IStandaloneField } from '@qima-labs/app/pages/report-generation/shared/models/result-table-response.interface';
import { ITemplateResponse } from '@qima-labs/app/pages/template/shared/models/template-response.interface';
import { ICommonFields } from '@qima-labs/app/shared/models/interfaces/common-field.interface';

/**
 * Interface for attachment data
 */
export interface IAttachment {
  /** File ID from the server */
  fileId: string;
  /** File name */
  fileName: string;
  /** File URL */
  fileUrl: string;
  /** Unique identifier (empty for new uploads) */
  id: string;
}

export interface IAttachmentFile {
  fileId: string;
  fileName: string;
  fileType: string;
  fileUrl: { originalUrl: string } | null;
  id: string;
  sourceId: string;
  sourceType: string;
}

export interface ITestResultResponse {
  dataInformation: string;
  dataInformationChecked: boolean;
  defectDescription: string;
  defectDescriptionChecked: boolean;
  disclaimerChecked: boolean;
  disclaimerReportNumber: string;
  disclaimerReportNumberChecked: boolean;

  durationId: string;
  durationText?: string;
  failureRemark: string;
  formId: string;
  formInstruction: string;
  formLabel: string;
  formName: string;
  id: string;
  invoiceNumberOfFoc: number;
  invoiceNumberOfTest: number;
  note: string;
  noteAttachmentList: IAttachmentFile[];
  orderId: string | null;
  orderTestId: string;
  overallResult: string;
  records: unknown[];
  remark: string;
  remarkAttachmentList: IAttachmentFile[];
  reportAllocationList: IReportAllocation[] | null;
  reportDate: string;
  reportTemplate: ITemplateResponse;
  reportTemplateId: string;
  resultTableTitle: string;
  resultTables: IResultTable[];
  simulantId: string;
  simulantText?: string;
  standaloneFields: IStandaloneField[];
  subContractParameter?: string;
  subContractParameterTexts?: string;
  subContractTestPoint?: string;
  subContractTestPointTexts?: string;
  subcontractReportTestPointIds?: string | undefined;
  subcontractReportTestPointList: ISubcontractReportTestPoint[];
  temperatureId: string;
  //
  temperatureText?: string;
  templateId: string;
  testAnalyticalMethodIds?: string | undefined;
  testAnalyticalMethodList: ITestAnalyticalMethodItem[];
  testAnalyticalMethodTexts?: string;
  testAssignmentDetailId: string;
  testId: string;
  testMethodIds?: string | undefined;
  testMethodList: ITestMethodItem[];
  //
  testMethodTexts?: string;
  testName: string;
  testReportSubContractTestParameterList: ISubContractParameter[];
  testReportingName: string;
  testResult: number;
  testResultRejectReason?: string;
  testResultStatus: number;
  testResultStatusText?: string;
  testResultType?: string;
  testRound: number;
  transferResult: boolean;
  versionNumber?: string;
  webFormId: string;
}

export interface ITestMethodItem extends ICommonFields {
  testId: string;
  testResultId: string;
  value: ICategoryValue;
}

export interface ISubcontractReportTestPoint {
  breakdownId: string;
  breakdownTestPoint: string;
  breakdownTestPointId: string;
  id: string;
  reportTestId: string;
}

export interface ITestAnalyticalMethodItem extends ICommonFields {
  id: string;
  testId: string;
  testResultId: string;
  value: ICategoryValue;
}

export interface ICategoryValue extends ICommonFields {
  categoryId: string;
  categoryKey: string | null;
  categoryName: string | null;
  description: string | null;
  id: string;
  isSynRelevantTestsOrders: boolean;
  key: string;
  num: number | null;
  sequence: string;
  synRelevantTestsOrders: boolean;
  value: string;
}
