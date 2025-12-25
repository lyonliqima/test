import { IFilter } from '@qima-labs/app/shared/models/interfaces/filter.interface';

export interface IReportGenerationReportFilter extends IFilter {
  clientResultDueFrom?: string;
  clientResultDueTo?: string;
  cs?: string;
  departmentStatus?: string;
  firstPageStatusIds: Set<string>;
  firstPageStatusList?: string[];
  labCodeIds: Set<string>;
  labCodeList?: string[];
  labResultDueFrom?: string;
  labResultDueTo?: string;
  officeIds: Set<string>;
  officeList?: string[];
  pdfStatusIds: Set<string>;
  pm?: string;
  reportDueFrom?: string;
  reportDueTo?: string;
  reportGenerationMethodIds: Set<string>;
  reportGenerationMethodList?: string[];
  reportIssueDateFrom?: string;
  reportIssueDateTo?: string;
  reportNumber?: string;
  submitter?: string;
  submittingFor?: string;
}
