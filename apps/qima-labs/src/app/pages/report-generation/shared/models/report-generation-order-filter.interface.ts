import { IFilter } from '@qima-labs/app/shared/models/interfaces/filter.interface';

export interface IReportGenerationOrderFilter extends IFilter {
  cs?: string;
  departmentIds: Set<string>;
  departmentList?: string[];
  labCodeList?: string[];
  office?: string;
  officeIds: Set<string>;
  officeList?: string[];
  orderStatusIds: Set<string>;
  orderStatusList?: string[];
  pm?: string;
  productReference?: string;
  reportGenerationMethodIds: Set<string>;
  reportGenerationMethodList?: string[];
  reportNumber?: string;
  stationIds: Set<string>;
  stationList?: string[];
  submitter?: string;
  submittingFor?: string;
}
