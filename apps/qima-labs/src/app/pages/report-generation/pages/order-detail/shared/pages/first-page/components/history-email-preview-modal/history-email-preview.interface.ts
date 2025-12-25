import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';

export interface IHistoryEmailPreview {
  createTime: string;
  reportEmail: IHistoryReportEmail;
  who: string;
}

export interface IHistoryReportEmail {
  attachmentMandatory: boolean;
  attachments: IFileResponse[];
  bcc: string | null;
  body: string;
  cc: string | null;
  from: string;
  reportId: string;
  reportName: string;
  subject: string;
  to: string;
}
