import { EQimaCheckboxState } from '@qima/ngx-qima';

export interface ITestResultGeneralInfo {
  dataInformation: string;
  dataInformationCheckbox: EQimaCheckboxState;
  dataInformationChecked: boolean;
  defectDescription: string;
  defectDescriptionCheckbox: EQimaCheckboxState;
  defectDescriptionChecked: boolean;
  disclaimerCheckbox: EQimaCheckboxState;
  disclaimerChecked: boolean;
  disclaimerReportNumber: string;
  disclaimerReportNumberCheckbox: EQimaCheckboxState;
  disclaimerReportNumberChecked: boolean;
  durationId: string;
  durationText?: string;
  failureRemark: string;
  invoiceNumberOfFoc: number;
  invoiceNumberOfTest: number;
  note: string;
  remark: string;
  reportDate: string;
  resultTableTitle: string;
  simulantId: string;
  simulantText?: string;
  subContractParameter: string;
  subcontractReportTestPointIds: string;
  temperatureId: string;
  temperatureText?: string;
  testAnalyticalMethodIds: string;
  testMethodIds: string;
  testReportingName: string;
  transferResult: boolean;
}
