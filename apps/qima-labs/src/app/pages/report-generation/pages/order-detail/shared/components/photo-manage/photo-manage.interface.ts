import { IReportPhoto } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';

export interface IPhotoManage {
  customSection: boolean;
  isCollapsed: boolean;
  photos: IReportPhoto[];
  sectionName: string;
}

export interface IPhotoManageData {
  key: string | null;
  label: string | null;
  minWidth?: string;
  type: 'picture' | 'operate' | 'text';
  width?: string | number;
}

export interface IPhotoManageTestName {
  appendixStatementId: null;
  appendixStatementText: null;
  department: string;
  fileStatus: number;
  id: string;
  nameOfSubContractLab: null;
  orderTestId: string;
  subContractReportNumber: null;
  testId: string;
  testName: string;
  testPoints: null;
  testResultId: null;
  testResultStatus: number;
  testResultStatusText: null;
  testResultText: null;
  testResultType: null;
  testResultTypeText: null;
}
