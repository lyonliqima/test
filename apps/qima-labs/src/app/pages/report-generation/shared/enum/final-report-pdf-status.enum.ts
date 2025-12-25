export enum EFinalReportPdfStatus {
  NOT_AVAILABLE = 0,
  READY_TO_GENERATE = 10,
  GENERATING = 15,
  GENERATION_FAILED = 20,
  AWAITING_CONFIRMATION = 25,
  READY_TO_SEND = 30,
  SENT = 35,
}

export const FINAL_REPORT_PDF_STATUS_LABELS: Record<EFinalReportPdfStatus, string> = {
  [EFinalReportPdfStatus.NOT_AVAILABLE]: 'Not Available',
  [EFinalReportPdfStatus.READY_TO_GENERATE]: 'Ready to Generate',
  [EFinalReportPdfStatus.GENERATING]: 'Generating',
  [EFinalReportPdfStatus.GENERATION_FAILED]: 'Generation Failed',
  [EFinalReportPdfStatus.AWAITING_CONFIRMATION]: 'Awaiting Confirmation',
  [EFinalReportPdfStatus.READY_TO_SEND]: 'Ready to Send',
  [EFinalReportPdfStatus.SENT]: 'Sent',
};

export enum EFinalReportEsignatureStatus {
  IN_PROGRESS = 0,
  FAILED = 1,
  FINISHED = 2,
}
