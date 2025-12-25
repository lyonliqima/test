import { ICommonFields } from '@qima-labs/app/shared/models/interfaces/common-field.interface';

export interface ISubContractTestPoint extends ICommonFields {
  breakdownId: string;
  overallResult: string | null;
  testPoint: string;
}
