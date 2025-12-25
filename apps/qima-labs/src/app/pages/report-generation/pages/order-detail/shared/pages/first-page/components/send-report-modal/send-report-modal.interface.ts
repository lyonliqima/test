import { IFirstPage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IBasicFormControl } from '@qima-labs/app/pages/test-set-up/shared/interfaces/form-control.interface';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';

export interface ISendReportModal {
  attachments?: IFileResponse[];
  bcc: string;
  body: string;
  cc: string;
  from: string;
  reports: IFirstPage[];
  subject: string;
  to: string;
}

export interface ISendReportFormControl extends IBasicFormControl {
  type: 'email' | 'file' | 'text-area';
}
