import { OVERALL_RESULT_MAP } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-reject/test-reject.constant';

/**
 * @description Interface for test result form data
 */
export interface ITestResultFormData {
  allowUpdateResult: boolean;
  newOverallRating: string;
}

/**
 * @description Interface for test data row
 */
export interface ITestApprovalData {
  rating: string;
  ratingClass?: string;
  test: string;
  testLinkClass?: string;
}

/**
 * @description Interface for grouped test data
 */
export interface ITestGroupData {
  groupName: string;
  tests: ITestApprovalData[];
}

/**
 * @description Interface for modal data
 */
export interface ILastApprovalModalData {
  hasConflictResult?: boolean | null;
  overallResult: keyof typeof OVERALL_RESULT_MAP;
  testGroups: ITestGroupData[];
  title: string;
}

export interface ITestApprovalModal {
  allowUpdateResult: boolean;
  conflictResultDetail: string;
  hasConflictResult: boolean | null;
  isAllDepartmentApproved: boolean;
  overallResult: keyof typeof OVERALL_RESULT_MAP;
  reportDepartmentId: string;
  testMap: ITestMap;
}

export interface ITestMap {
  [key: string]: Array<{
    appendixStatementId: string | null;
    appendixStatementText: string | null;
    department: string;
    fileStatus: number;
    id: string;
    nameOfSubContractLab: string | null;
    orderTestId: string;
    reportResultTableWordFileId: string | null;
    subContractReportNumber: string | null;
    testId: string;
    testName: string;
    testPoints: unknown[];
    testReportingName: string | null;
    testResultId: string | null;
    testResultStatus: number;
    testResultStatusText: string | null;
    testResultText: string | null;
    testResultType: string | null;
    testResultTypeText: string | null;
  }>;
}
