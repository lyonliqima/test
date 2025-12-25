import { IPhotoManage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.interface';
import { IOrderStyleDTO } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-info.interface';
import { IAttachmentFile } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-result-response.interface';
import { ResultStatusCodeType, ResultStatusType } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/upload-result-table-file.inerface';
import { ICommonFields } from '@qima-labs/app/shared/models/interfaces/common-field.interface';

export interface IReportTestPoint {
  breakdownId: string;
  breakdownTestPoint: string;
  breakdownTestPointId: string;
  id: string;
  reportTestId: string;
}

export interface IReportAllocation {
  additionalRemarkAttachments?: IAttachmentFile[];
  additionalRemarkText?: string;
  additionalRemarkTitle?: string;
  appendixStatementId: string;
  appendixStatementText: string;
  attachment: null;
  createTime: string;
  customDisclaimerAttachmentChecked: boolean;
  customDisclaimerAttachments: IAttachmentFile[];
  customDisclaimerChecked: boolean;
  customDisclaimerText: string | null;
  dataInformation: string;
  dataInformationChecked: boolean;
  defectDescription: string;
  defectDescriptionChecked: boolean;
  disclaimerChecked: boolean;
  disclaimerReportNumber: string;
  disclaimerReportNumberChecked: boolean;
  emptyValueDescriptionChecked: boolean;
  failureRemark: string;
  failureRemarkShowOnFinalReportChecked?: boolean;
  fileStatus?: number | null;
  id: string;
  nameOfSubContractLab: string;
  reportName: string;
  reportSectionPhotoList: IPhotoManage[];
  reportTestId: string;
  reportTestPointList: IReportTestPoint[];
  reportTestPointText: string | undefined;
  reportTestPoints: string | undefined;
  reportTestStyleGroup: string | undefined;
  reportTestStyleGroupList: IStyleGroupResponse[];
  reportTestStyleGroupText: string | undefined;
  resultStatus: ResultStatusType;
  resultStatusCode: ResultStatusCodeType;
  resultTableTitle: string;
  subContract: boolean;
  subContractReportNumber: string;
  testResult: string | null;
  testResultId: string;
  testResultText: string;
  transferResult: boolean;
  transferResultDate: string | null;
  transferResultTestName: string;
  transferResultTestReportNumber: string;
}

export interface IStyleGroupResponse extends ICommonFields {
  id?: string;
  isDeleted?: boolean;
  orderId?: string;
  reportId?: string;
  reportTestId?: string;
  shardingNumber?: string;
  styleGroupId: string;
  styleGroupName?: string;
  styles: IOrderStyleDTO[];
}
