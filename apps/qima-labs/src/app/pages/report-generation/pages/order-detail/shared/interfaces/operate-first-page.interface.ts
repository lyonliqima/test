import { IUploadPanel } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';

export enum EFormFieldType {
  DATE = 'date',
  DATE_RANGE = 'date_range',
  DROPDOWN = 'dropdown',
  DROPDOWN_NO_SEARCH = 'dropdown_no_search',
  EMAIL_MULTIPLE = 'email_multiple',
  TEXT = 'text',
}

export interface IFormFieldConfig {
  defaultValue?: string | Date | string[] | null;
  isFullWidth?: boolean;
  key: string;
  label: string;
  options?: ISimpleSelectItem[];
  placeholder?: string;
  required?: boolean;
  type: EFormFieldType;
  validation?: {
    max?: Date;
    min?: Date;
  };
}

export interface ITestingPeriod {
  endDate: Date | null;
  id?: string | null; // Optional id field for edit mode
  startDate: Date | null;
}

export interface IOperateFirstPageForm {
  accreditationType: string;
  clientResultDueDate: Date | null;
  customReportNumber: string;
  mailSubject: string;
  recipient: string[];
  reportDescription: string;
  reportDueDate: Date | null;
  reportFileName: string;
  reportTemplateId: string;
  reportTemplateName: string;
  reportTurnaroundTime: string;
  reportType: string;
  testingPeriods: ITestingPeriod[];
  uploadPanels: IUploadPanel[];
}

export interface IOperateBasicData {
  accreditationType: string;
  aimsOrderId: string;
  aimsOrderUrl: string | null;
  clientDueDate: string;
  createBy: string;
  createTime: string;
  departments: string | null;
  id: string;
  labCodes: string | null;
  labDueDate: string;
  mainDescription: string;
  office: string;
  orderStatus: string;
  productReference: string | null;
  reportDueDate: string;
  reportNumber: string;
  requestTurnaroundTime: string;
  station: string;
  submissionType: string;
  submitter: string;
  submittingFor: string;
  testAssignment: string | null;
  testStartDate: string;
  updateBy: string;
  updateTime: string;
}

export interface IActionRequestFirstPage {
  regenerate?: boolean;
  rejectReasonDetail?: string;
  rejectReasonId?: string;
  rejectReasonText?: string;
}

export interface IActionResponseFirstPage {
  data: unknown;
  message: string;
}

export interface IGenerateFinalReportRequest {
  eSignatureReportType?: 'NON_NABL' | 'NABL';
  testingPeriods: ITestingPeriod[];
}

export interface IFinalReportWithEsignature {
  esignatureStatus: number;
  esignatureStatusText: string;
  fileId: string;
  fileType: 'REPORT_FINAL_REPORT_PDF' | 'REPORT_FINAL_REPORT_WORD';
  orderId: string;
}
