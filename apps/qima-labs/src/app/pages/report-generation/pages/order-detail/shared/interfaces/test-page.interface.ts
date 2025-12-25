import { IThumbnailImage } from './order-detail.interface';
import { IAddedLinkedTableData } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { ISampleNumber } from '@qima-labs/app/shared/models/interfaces/confirm-parameters.interface';

export interface ITestResultTableDialogData {
  isRegenerate: boolean;
  orderId: string;
  orderTestId: string;
  resultTables: IAddedLinkedTableData[];
  testCategory: string;
  testId: string;
}

export interface ITestResultDialogData {
  reportTemplateId: string;
  styleGroupList: IStyleGroup[];
  testId: string;
  testRound?: number | null;
}

export interface IStyleGroup {
  groupName: string;
  id: string;
  styleGroupName?: string;
  styleIds: string[];
  styles?: ISampleNumber[] | null;
}

export interface IActionRequest {
  regenerate?: boolean;
  rejectReasonDetail?: string;
  rejectReasonId?: string;
  rejectReasonText?: string;
  reportIds?: string[];
}

export interface IActionResponse {
  data: IReportGenerationActionResponse | boolean;
  message: string;
}

export interface IReportGenerationActionResponse {
  code: number;
  message?: string;
}

export interface IPreviewTestResultTableDto {
  previewResultPictures: IPreviewReportPictureDto[];
  testId?: string;
  testName?: string;
  testResultRejectReason?: string;
  testResultStatus?: number;
  testResultStatusText?: string;
}

export interface IPreviewReportPictureDto {
  fileStatus: number;
  fileStatusText: string;
  fileUrl: IThumbnailImage;
  reportId: string;
  reportName: string;
  wordFileUrl: string | null;
}
