import { ITestingPeriod } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/operate-first-page.interface';
import { IReportTestPoint } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/report-allocation.interface';
import { IStyleGroup } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-page.interface';
import { OrderStatusType } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/over-view/components/order-progress-with-img/order-progress-with-img.component';
import { EFinalReportPdfStatus } from '@qima-labs/app/pages/report-generation/shared/enum/final-report-pdf-status.enum';
import { ITemplateResponse } from '@qima-labs/app/pages/template/shared/models/template-response.interface';
import { EQimaButtonIconStyle, EQimaButtonStyle, EQimaIconName } from '@qima/ngx-qima';

export type PdfStatusTextType =
  | 'Deactivated'
  | 'Not available'
  | 'Ready to generate'
  | 'Awaiting confirmation'
  | 'Generating'
  | 'Generation failed'
  | 'Ready to send'
  | 'Sent'
  | null;

export interface IDepartmentStatusItem {
  department: string;
  state: string;
}

export interface IOverView {
  bookedBy: string;
  csr: string;
  holdReason: string;
  mainPhotoUrl: string;
  orderId: string;
  orderStatus: OrderStatusType;
  pm: string;
  productDescription: string;
  reportNumber: string;
  reports: IReport[];
  sic: string;
  submitter: string;
  submittingFor: string;
}

export interface IReport {
  accreditationType: string | null;
  aimsOrderId: string | null;
  aimsOrderUrl: string | null;
  clientResultDueDate: string;
  departmentStatus: string[];
  departmentStatusShow?: IDepartmentStatusItem[];
  departmentTests: unknown;
  files: unknown;
  firstPageStatus: string;
  id: string;
  labCodes: string | null;
  labResultDueDate: string;
  office: string | null;
  orderId: string | null;
  overallRating: string;
  pdfStatus: EFinalReportPdfStatus;
  pdfStatusText: PdfStatusTextType;
  referenceNumber: string | null;
  reportDescription: string | null;
  reportDueDate: string | null;
  reportIssueDate: string;
  reportMailSubject: string | null;
  reportName: string;
  reportNumber: string | null;
  reportRecipient: string | null;
  reportTemplateId: string | null;
  reportTemplateName: string | null;
  reportTurnaroundTime: string | null;
  reportType: string | null;
  targetDueDate: string | null;
}

export interface IFirstPage {
  accreditationType: string | null;
  aimsOrderId: string | null;
  aimsOrderUrl: string | null;
  clientResultDueDate: string | null;
  customReportNumber: string | null;
  departmentStatus: string | null;
  departmentTests: IDepartmentTest[];
  files: unknown;
  finalReportNumber: number | null;
  finalReportWordStatus: 'AWAITING_GENERATION' | 'GENERATING' | 'GENERATION_FAILED' | 'GENERATED' | null;
  finalReportWordStatusCode: number;
  finalReportWordStatusText: 'Awaiting generation' | 'Generating' | 'Generation failed' | 'Generated' | null;
  firstPageStatus:
    | 'INITIAL'
    | 'AWAITING_SUBMISSION'
    | 'GENERATING'
    | 'GENERATION_FAILED'
    | 'UNDER_REVIEW'
    | 'APPROVED'
    | 'REQUIRES_RESUBMISSION'
    | 'AWAITING_RESULT_OR_TECHNICAL_REVIEW'
    | 'AWAITING_FINAL_APPROVAL'
    | 'FINAL_APPROVED'
    | 'DEACTIVATED'
    | null;
  firstPageStatusText: string | null;
  id: string;
  labCodes: string | null;
  labResultDueDate: string | null;
  office: string | null;
  orderId: string;
  overallRating: string | null;
  pdfStatus: EFinalReportPdfStatus;
  pdfStatusText: PdfStatusTextType;
  referenceNumber: string | null;
  regenerateCount?: number;
  rejectReason?: string | null;
  reportDescription: string | null;
  reportDueDate: string | null;
  reportFileName: string;
  reportFiles: IReportFile[];
  reportIssueDate: string | null;
  reportMailSubject: string;
  reportName: string;
  reportNumber: string | null;
  reportPhotos: IReportPhotoV2[];
  reportRecipient: string;
  reportTemplateId: string;
  reportTemplateName: string;
  reportTurnaroundTime: string | null;
  reportType: string | null;
  targetDueDate: string | null;
  testingPeriods: ITestingPeriod[];
}

export interface IReportPhotoV2 {
  customName: string;
  customSection: boolean;
  isCollapsed: boolean;
  photos: IReportPhoto[];
  sectionName: string;
}

export interface IReportFile {
  createTime: string;
  esignatureStatus?: number;
  fileId: string;
  fileName: string;
  fileType: 'REPORT_TEST_RESULT' | 'REPORT_FIRST_PAGE' | 'REPORT_FINAL_REPORT_PDF' | 'REPORT_FINAL_REPORT_WORD';
  fileUrl: IThumbnailImage | string;
  sourceWordFileUrl: IThumbnailImage | string;
}

export interface IDepartmentTest {
  department: string;
  departmentStatus: string | null;
  tests: ITest[];
}

export interface ITest {
  department: string;
  reportTemplate: ITemplateResponse;
  reportTestStyleGroupList: IStyleGroup[];
  testId: string;
  testName: string;
  testPoints: IReportTestPoint[];
  testResult: string;
  testResultStatus: number;
  testResultStatusText: string | null;
  testResultText: string;
}

export interface IFileCardAction {
  disabled?: boolean;
  disabledTooltipText?: string;
  hide?: boolean;
  icon?: EQimaIconName;
  iconSrc?: string;
  iconStyle?: EQimaButtonIconStyle;
  isShowTooltip?: boolean;
  key: string;
  label?: string;
  permission?: string[];
  style?: EQimaButtonStyle;
  tooltipText?: string;
}

export interface IReportPhoto {
  aimsAttachmentId?: string;
  description?: string;
  fileId: string;
  fileName: string;
  fileUrl: IThumbnailImage | string;
  id: string;
  isLocalUpload?: boolean; // better not to use
  largeImage?: boolean;
  rejectReason?: string;
  sectionName: string;
  testName?: string;
  updateBy?: string;
  updateTime?: string;
  upload?: boolean; // from backend
}

export interface IThumbnailImage {
  originalUrl: string;
  thumbnails?: {
    large: string;
    medium: string;
    small: string;
  };
}

export interface IUploadImage {
  description?: string;
  fileId: string;
  fileName: string;
  fileUrl: string;
  id: string;
  isLocalUpload?: boolean;
  name: string;
  sectionName: string;
  upload?: boolean;
  url: string;
}

export interface IUploadPanel {
  customName: string;
  customSection: boolean;
  id?: string;
  images: IUploadImage[];
  isCollapsed: boolean;
  photos?: IReportPhoto[];
  sectionName: string;
}

export interface IGetOrderDetailResponse {
  attachments: IFileAttachment[];
  defaultPhotoAttachmentId: string;
  defaultPhotoFileHashcode: string;
}

export interface IFileAttachment {
  fileHashcode: string;
  fileName: string;
  fileSize: number;
  id: string;
  label: string;
  status: string;
  ubLabel: string;
}

export interface IFinalReportPreview {
  pdfFileId: string;
  pdfFileUrl: string;
  pdfStatus: EFinalReportPdfStatus;
  pdfStatusText: PdfStatusTextType;
  regenerateCount: number;
  reportId: string;
}

export interface IGenerateFinalReport {
  eSignatureReportType?: 'NON_NABL' | 'NABL' | null;
  reportType?: string;
  testingPeriods?: ITestingPeriod[];
}
