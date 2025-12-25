export enum EFirstPageStatus {
  INITIAL = 'Initial',
  // eslint-disable-next-line typescript-sort-keys/string-enum
  AWAITING_SUBMISSION = 'Awaiting submission',
  GENERATING = 'Generating',
  GENERATION_FAILED = 'Generation failed',
  UNDER_REVIEW = 'Under review',
  // eslint-disable-next-line typescript-sort-keys/string-enum
  APPROVED = 'Approved',
  REQUIRES_RESUBMISSION = 'Requires resubmission',
  // eslint-disable-next-line typescript-sort-keys/string-enum
  DEACTIVATED = 'Deactivated',
}
