import { LastApprovalModalComponent } from './last-approval-modal.component';
import { ITestApprovalModal, ITestGroupData, ITestMap } from './last-approval-modal.interface';
import { OVERALL_RESULT_MAP } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/test-reject/test-reject.constant';
import { UserService } from '@qima-labs/app/shared/services/user-services/user.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef, ValueProvider } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { BehaviorSubject } from 'rxjs';

describe('lastApprovalModalComponent', () => {
  let spectator: Spectator<LastApprovalModalComponent>;

  const mockTestApprovalModalData: ITestApprovalModal = {
    allowUpdateResult: false,
    conflictResultDetail: 'Test conflict detail',
    hasConflictResult: false,
    isAllDepartmentApproved: true,
    overallResult: 'PASS' as keyof typeof OVERALL_RESULT_MAP,
    reportDepartmentId: 'dept-123',
    testMap: {
      testGroup1: [
        {
          appendixStatementId: null,
          appendixStatementText: null,
          department: 'chemistry',
          fileStatus: 1,
          id: 'test-1',
          nameOfSubContractLab: null,
          orderTestId: 'order-test-1',
          reportResultTableWordFileId: null,
          subContractReportNumber: null,
          testId: 'test-id-1',
          testName: 'Chemical Test 1',
          testPoints: [],
          testReportingName: 'Chemical Test 1 Report',
          testResultId: 'result-1',
          testResultStatus: 1,
          testResultStatusText: 'Completed',
          testResultText: 'Pass',
          testResultType: 'PASS',
          testResultTypeText: 'Pass',
        },
        {
          appendixStatementId: null,
          appendixStatementText: null,
          department: 'mechanical',
          fileStatus: 1,
          id: 'test-2',
          nameOfSubContractLab: null,
          orderTestId: 'order-test-2',
          reportResultTableWordFileId: null,
          subContractReportNumber: null,
          testId: 'test-id-2',
          testName: 'Mechanical Test 1',
          testPoints: [],
          testReportingName: 'Mechanical Test 1 Report',
          testResultId: 'result-2',
          testResultStatus: 1,
          testResultStatusText: 'Completed',
          testResultText: 'Fail',
          testResultType: 'FAIL',
          testResultTypeText: 'Fail',
        },
      ],
    } as ITestMap,
  };

  const mockDialogData = {
    originData: mockTestApprovalModalData,
    title: 'Test Title',
    confirmButtonLabel: 'COMMON.APPROVE',
    width: '70vw',
    isLoading$: new BehaviorSubject<boolean>(false),
    dialogFormData: [],
  };

  const mockQimaButtonService = {
    buttonSize: {
      large: 'large',
      medium: 'medium',
      small: 'small',
    },
    buttonStyle: {
      primary: 'primary',
      secondary: 'secondary',
      secondaryDestructive: 'secondary-destructive',
    },
    buttonIconStyle: {
      tertiary: 'tertiary',
    },
  };

  const mockQimaIconService = {};

  const mockChangeDetectorRef = {
    markForCheck: jest.fn(),
    detectChanges: jest.fn(),
  };

  const mockUserService = {
    hasPermissions: jest.fn().mockReturnValue(false),
  };

  const createComponent = createComponentFactory({
    component: LastApprovalModalComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: QimaIconService,
        useValue: mockQimaIconService,
      },
      {
        provide: QimaButtonService,
        useValue: mockQimaButtonService,
      },
      {
        provide: DialogRef,
        useValue: {
          close: jest.fn(),
          confirmBeforeClose: jest.fn(),
          afterInit: jest.fn(),
        },
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      } as ValueProvider,
      {
        provide: ChangeDetectorRef,
        useValue: mockChangeDetectorRef,
      },
      {
        provide: UserService,
        useValue: mockUserService,
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize component properties correctly', () => {
    spectator.component.ngOnInit();
    expect(spectator.component.overallResultMap).toBe(OVERALL_RESULT_MAP);
    expect(spectator.component.iconName).toBeDefined();
    expect(spectator.component.successIcon).toBeDefined();
    expect(spectator.component.errorIcon).toBeDefined();
  });

  it('should return correct CSS class for pass ratings', () => {
    const passRatings = ['Pass', 'Pass with information', 'Conditional pass'];

    passRatings.forEach(rating => {
      expect(spectator.component.getStatusClass(rating)).toBe('status-pass');
    });
  });

  it('should return correct CSS class for fail ratings', () => {
    const failRatings = ['Fail', 'Fail with information', 'Fail-accepted'];

    failRatings.forEach(rating => {
      expect(spectator.component.getStatusClass(rating)).toBe('status-fail');
    });
  });

  it('should return default CSS class for unknown ratings', () => {
    const unknownRatings = ['Unknown', 'Pending', 'In Progress', ''];

    unknownRatings.forEach(rating => {
      expect(spectator.component.getStatusClass(rating)).toBe('status-default');
    });
  });

  it('should return overall-fail class when processedData is undefined', () => {
    spectator.component.data = mockTestApprovalModalData;
    spectator.component.processedData = undefined as any;

    expect(spectator.component.overallStatusClass).toBe('overall-fail');
  });

  it('should return overall-fail class when overallResult is undefined', () => {
    spectator.component.data = mockTestApprovalModalData;
    spectator.component.processedData = {
      allowUpdateResult: false,
      overallResult: undefined as any,
      testGroups: [],
      title: 'Test Title',
    };

    expect(spectator.component.overallStatusClass).toBe('overall-fail');
  });

  it('should convert test approval modal data to processed data correctly', () => {
    spectator.component.data = mockTestApprovalModalData;

    const result = (spectator.component as any)._convertToProcessedData(mockTestApprovalModalData);

    expect(result.overallResult).toBe('PASS');
    expect(result.testGroups).toHaveLength(2);
    expect(result.title).toBe('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST_APPROVAL.TEST_APPROVAL_TITLE');

    const chemistryGroup = result.testGroups.find((group: ITestGroupData) => group.groupName === 'Chemistry');
    const mechanicalGroup = result.testGroups.find((group: ITestGroupData) => group.groupName === 'Mechanical');

    expect(chemistryGroup).toBeDefined();
    expect(mechanicalGroup).toBeDefined();
    expect(chemistryGroup?.tests).toHaveLength(1);
    expect(mechanicalGroup?.tests).toHaveLength(1);
    expect(chemistryGroup?.tests[0].test).toBe('Chemical Test 1');
    expect(mechanicalGroup?.tests[0].test).toBe('Mechanical Test 1');
  });

  it('should handle test items with missing testName', () => {
    const testDataWithMissingName: ITestApprovalModal = {
      ...mockTestApprovalModalData,
      testMap: {
        testGroup1: [
          {
            ...mockTestApprovalModalData.testMap.testGroup1[0],
            testName: '',
            testReportingName: 'Reporting Name Test',
          },
        ],
      } as ITestMap,
    };

    const result = (spectator.component as any)._convertToProcessedData(testDataWithMissingName);
    expect(result.testGroups[0].tests[0].test).toBe('Reporting Name Test');
  });

  it('should handle test items with missing testName and testReportingName', () => {
    const testDataWithMissingNames: ITestApprovalModal = {
      ...mockTestApprovalModalData,
      testMap: {
        testGroup1: [
          {
            ...mockTestApprovalModalData.testMap.testGroup1[0],
            testName: '',
            testReportingName: null,
          },
        ],
      } as ITestMap,
    };

    const result = (spectator.component as any)._convertToProcessedData(testDataWithMissingNames);
    expect(result.testGroups[0].tests[0].test).toBe('Unknown Test');
  });

  it('should handle empty testResultText', () => {
    const testDataWithEmptyResult: ITestApprovalModal = {
      ...mockTestApprovalModalData,
      testMap: {
        testGroup1: [
          {
            ...mockTestApprovalModalData.testMap.testGroup1[0],
            testResultText: null,
          },
        ],
      } as ITestMap,
    };

    const result = (spectator.component as any)._convertToProcessedData(testDataWithEmptyResult);
    expect(result.testGroups[0].tests[0].rating).toBe('--');
  });

  it('should capitalize first letter of string correctly', () => {
    expect((spectator.component as any)._capitalizeFirstLetter('chemistry')).toBe('Chemistry');
    expect((spectator.component as any)._capitalizeFirstLetter('MECHANICAL')).toBe('Mechanical');
    expect((spectator.component as any)._capitalizeFirstLetter('tEST')).toBe('Test');
  });

  it('should handle empty string in capitalizeFirstLetter', () => {
    expect((spectator.component as any)._capitalizeFirstLetter('')).toBe('');
  });

  it('should handle null/undefined string in capitalizeFirstLetter', () => {
    expect((spectator.component as any)._capitalizeFirstLetter(null)).toBeNull();
    expect((spectator.component as any)._capitalizeFirstLetter(undefined)).toBeUndefined();
  });

  it('should handle single character string in capitalizeFirstLetter', () => {
    expect((spectator.component as any)._capitalizeFirstLetter('a')).toBe('A');
    expect((spectator.component as any)._capitalizeFirstLetter('Z')).toBe('Z');
  });

  it('should group tests by department correctly', () => {
    const testDataWithMultipleDepartments: ITestApprovalModal = {
      ...mockTestApprovalModalData,
      testMap: {
        testGroup1: [
          {
            ...mockTestApprovalModalData.testMap.testGroup1[0],
            department: 'chemistry',
            testName: 'Test 1',
          },
          {
            ...mockTestApprovalModalData.testMap.testGroup1[0],
            department: 'chemistry',
            testName: 'Test 2',
          },
          {
            ...mockTestApprovalModalData.testMap.testGroup1[0],
            department: 'mechanical',
            testName: 'Test 3',
          },
        ],
      } as ITestMap,
    };

    const result = (spectator.component as any)._convertToProcessedData(testDataWithMultipleDepartments);

    const chemistryGroup = result.testGroups.find((group: ITestGroupData) => group.groupName === 'Chemistry');
    const mechanicalGroup = result.testGroups.find((group: ITestGroupData) => group.groupName === 'Mechanical');

    expect(chemistryGroup?.tests).toHaveLength(2);
    expect(mechanicalGroup?.tests).toHaveLength(1);
  });
});
