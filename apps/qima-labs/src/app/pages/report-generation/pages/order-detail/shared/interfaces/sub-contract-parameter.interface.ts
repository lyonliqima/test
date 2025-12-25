import { ICommonFields } from '@qima-labs/app/shared/models/interfaces/common-field.interface';

export interface ISubContractParameter extends ICommonFields {
  applicability: boolean;
  assignmentDetailId: string;
  casNo: string;
  limitUnit: string;
  limitValue: string;
  name: string;
  orderTestParameterId: string;
  parameterId: string;
  parameterName: string;
  reportingName?: string;
}
