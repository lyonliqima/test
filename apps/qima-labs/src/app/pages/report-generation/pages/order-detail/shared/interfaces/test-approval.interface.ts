import { IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';

export interface IDepartmentReport {
  accreditationType: string;
  approvalStatus: 'REVIEW_FILE_GENERATE_FAILED' | 'GENERATING_REVIEW_FILE' | 'AWAITING_FINAL_APPROVAL' | 'AWAITING_RESULT_OR_TECHNICAL_REVIEW' | 'FINAL_APPROVED' | 'REJECTED';
  department: string;
  orderId: string;
  reportDepartmentId: string;
  reportId: string;
  reportName: string | null;
  reportPreviewFileId: string | null;
  reportPreviewUrl: IThumbnailImage | null;
  reportType: string;
  wordFileUrl: string | null;
}

export interface IDepartmentReportResponse {
  departmentReports: IDepartmentReport[];
  departmentStatus: string;
}

export interface IRejectHistory {
  firstPageSection: IFirstPageSection;
  photoSections: { [key: string]: IPhotoSection[] };
  reportId: string;
  testSections: ITestSection[];
}

export interface IFirstPageSection {
  history: IHistory[] | null;
  reason: string | null;
  reportId: string;
}

export interface ITestSection {
  history: IHistory[] | null;
  reason: string | null;
  reportTestId: string;
  testName: string;
}

export interface IPhotoSection {
  description: string;
  history: IHistory[] | null;
  largeImage: boolean;
  photoName: string;
  photoUrl: IThumbnailImage;
  reason: string | null;
  reportPhotoId: string;
  reportTestId: string | null;
  sectionName: string;
  testName: string;
}

export interface IOverallResult {
  isAllDepartmentApproved: boolean;
  overallResult: null;
  reportId: null;
}

export interface IHistory {
  content: string;
  timestamp: string;
}
