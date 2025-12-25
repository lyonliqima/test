import { IReportAllocation } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/report-allocation.interface';

export interface INoTestResultTableResponse {
  invoiceNumberOfFoc: number;
  invoiceNumberOfTest: number;
  reportAllocationList: IReportAllocation[];
  testId: string;
  testReportingName: string;
  testResultStatus: number;
  testResultStatusText: string;
}
