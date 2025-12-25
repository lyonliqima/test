import { TestCardComponent } from './test-card.component';
import { IDepartmentTest } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IReportTestPoint } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/report-allocation.interface';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { CommonModule } from '@angular/common';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaButtonIconModule } from '@qima/ngx-qima';

describe('testCardComponent', () => {
  let spectator: Spectator<TestCardComponent>;

  const createComponent = createComponentFactory({
    component: TestCardComponent,
    imports: [CommonModule, QimaButtonIconModule, EnumDotLabelComponent],
    providers: [
      {
        provide: QimaIconService,
        useValue: {
          getIcon: jest.fn(),
        },
      },
      {
        provide: QimaButtonIconService,
        useValue: {
          getButtonIcon: jest.fn(),
        },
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

  describe('initialization', () => {
    it('should initialize with default values', () => {
      expect(spectator.component.data).toBeNull();
      expect(spectator.component.isExpanded).toBe(true);
      expect(spectator.component.formattedTests).toHaveLength(0);
    });

    it('should inject services correctly', () => {
      expect(spectator.component.qimaIcon).toBeDefined();
      expect(spectator.component.qimaButtonIcon).toBeDefined();
    });
  });

  describe('ngOnChanges', () => {
    it('should call _updateFormattedTests on ngOnChanges', () => {
      const updateFormattedTestsSpy = jest.spyOn(spectator.component as any, '_updateFormattedTests');

      spectator.component.ngOnChanges();

      expect(updateFormattedTestsSpy).toHaveBeenCalled();
    });
  });
  describe('_updateFormattedTests', () => {
    it('should set formattedTests to empty array when data is null', () => {
      spectator.component.data = null;

      (spectator.component as any)._updateFormattedTests();

      expect(spectator.component.formattedTests).toHaveLength(0);
    });

    it('should set formattedTests to empty array when tests is undefined', () => {
      spectator.component.data = {} as IDepartmentTest;

      (spectator.component as any)._updateFormattedTests();

      expect(spectator.component.formattedTests).toHaveLength(0);
    });

    it('should format tests correctly when data.tests exists', () => {
      const mockData: IDepartmentTest = {
        department: 'Test Department',
        departmentStatus: 'active',
        tests: [
          {
            testId: '1',
            testName: 'Test 1',
            testPoints: [
              {
                breakdownId: 'bd1',
                breakdownTestPoint: 'Point 1',
                breakdownTestPointId: 'btp1',
                id: 'id1',
                reportTestId: 'rt1',
              },
              {
                breakdownId: 'bd2',
                breakdownTestPoint: 'Point 2',
                breakdownTestPointId: 'btp2',
                id: 'id2',
                reportTestId: 'rt2',
              },
            ] as IReportTestPoint[],
            department: 'Test Department',
            testResultStatus: 1,
            testResult: 'Success',
            reportTemplate: {} as any,
            reportTestStyleGroupList: [],
            testResultStatusText: 'Passed',
            testResultText: 'Test passed successfully',
          },
          {
            testId: '2',
            testName: 'Test 2',
            testPoints: [
              {
                breakdownId: 'bd3',
                breakdownTestPoint: 'Point 3',
                breakdownTestPointId: 'btp3',
                id: 'id3',
                reportTestId: 'rt3',
              },
            ] as IReportTestPoint[],
            department: 'Test Department',
            testResultStatus: 2,
            testResult: 'Failed',
            reportTemplate: {} as any,
            reportTestStyleGroupList: [],
            testResultStatusText: 'Failed',
            testResultText: 'Test failed',
          },
        ],
      };

      spectator.component.data = mockData;
      const formatTestPointsSpy = jest.spyOn(spectator.component as any, '_formatTestPoints');
      formatTestPointsSpy.mockReturnValue('Point 1, Point 2');

      (spectator.component as any)._updateFormattedTests();

      expect(spectator.component.formattedTests).toHaveLength(2);
      expect(formatTestPointsSpy).toHaveBeenCalledTimes(2);
      expect(spectator.component.formattedTests[0].formattedTestPoints).toBe('Point 1, Point 2');
    });
  });

  describe('_formatTestPoints', () => {
    it('should return "--" when testPoints is null', () => {
      const result = (spectator.component as any)._formatTestPoints(null);

      expect(result).toBe('--');
    });

    it('should return "--" when testPoints is undefined', () => {
      const result = (spectator.component as any)._formatTestPoints(undefined);

      expect(result).toBe('--');
    });

    it('should return "--" when testPoints is not an array', () => {
      const result = (spectator.component as any)._formatTestPoints('not an array');

      expect(result).toBe('--');
    });

    it('should return "--" when testPoints is empty array', () => {
      const result = (spectator.component as any)._formatTestPoints([]);

      expect(result).toBe('--');
    });

    it('should return "--" when no string elements in testPoints', () => {
      const result = (spectator.component as any)._formatTestPoints([1, 2, null, undefined]);

      expect(result).toBe('--');
    });

    it('should join breakdownTestPoint values with comma and space', () => {
      const testPoints: IReportTestPoint[] = [
        {
          breakdownId: 'bd1',
          breakdownTestPoint: 'Point 1',
          breakdownTestPointId: 'btp1',
          id: 'id1',
          reportTestId: 'rt1',
        },
        {
          breakdownId: 'bd2',
          breakdownTestPoint: 'Point 2',
          breakdownTestPointId: 'btp2',
          id: 'id2',
          reportTestId: 'rt2',
        },
        {
          breakdownId: 'bd3',
          breakdownTestPoint: 'Point 3',
          breakdownTestPointId: 'btp3',
          id: 'id3',
          reportTestId: 'rt3',
        },
      ];
      const result = (spectator.component as any)._formatTestPoints(testPoints);

      expect(result).toBe('Point 1, Point 2, Point 3');
    });

    it('should filter out items without breakdownTestPoint and join remaining', () => {
      const testPoints = [
        {
          breakdownId: 'bd1',
          breakdownTestPoint: 'Point 1',
          breakdownTestPointId: 'btp1',
          id: 'id1',
          reportTestId: 'rt1',
        },
        {
          breakdownId: 'bd2',
          breakdownTestPoint: '',
          breakdownTestPointId: 'btp2',
          id: 'id2',
          reportTestId: 'rt2',
        },
        {
          breakdownId: 'bd3',
          breakdownTestPoint: 'Point 3',
          breakdownTestPointId: 'btp3',
          id: 'id3',
          reportTestId: 'rt3',
        },
        {} as IReportTestPoint,
      ];
      const result = (spectator.component as any)._formatTestPoints(testPoints);

      expect(result).toBe('Point 1, Point 3');
    });

    it('should handle single test point', () => {
      const testPoints: IReportTestPoint[] = [
        {
          breakdownId: 'bd1',
          breakdownTestPoint: 'Single Point',
          breakdownTestPointId: 'btp1',
          id: 'id1',
          reportTestId: 'rt1',
        },
      ];
      const result = (spectator.component as any)._formatTestPoints(testPoints);

      expect(result).toBe('Single Point');
    });
  });

  describe('integration tests', () => {
    it('should update formattedTests when data changes', () => {
      const mockData: IDepartmentTest = {
        department: 'Integration Test Department',
        departmentStatus: 'active',
        tests: [
          {
            testId: '1',
            testName: 'Integration Test',
            testPoints: [
              {
                breakdownId: 'ibd1',
                breakdownTestPoint: 'Integration Point 1',
                breakdownTestPointId: 'ibtp1',
                id: 'iid1',
                reportTestId: 'irt1',
              },
              {
                breakdownId: 'ibd2',
                breakdownTestPoint: 'Integration Point 2',
                breakdownTestPointId: 'ibtp2',
                id: 'iid2',
                reportTestId: 'irt2',
              },
            ] as IReportTestPoint[],
            department: 'Integration Test Department',
            testResultStatus: 1,
            testResult: 'Success',
            reportTemplate: {} as any,
            reportTestStyleGroupList: [],
            testResultStatusText: 'Passed',
            testResultText: 'Test passed successfully',
          },
        ],
      };

      spectator.component.data = mockData;
      spectator.component.ngOnChanges();

      expect(spectator.component.formattedTests).toHaveLength(1);
      expect(spectator.component.formattedTests[0].testName).toBe('Integration Test');
      expect(spectator.component.formattedTests[0].formattedTestPoints).toBe('Integration Point 1, Integration Point 2');
    });

    it('should handle data changes from null to valid data', () => {
      spectator.component.data = null;
      spectator.component.ngOnChanges();
      expect(spectator.component.formattedTests).toHaveLength(0);

      const mockData: IDepartmentTest = {
        department: 'New Department',
        departmentStatus: 'active',
        tests: [
          {
            testId: '1',
            testName: 'New Test',
            testPoints: [
              {
                breakdownId: 'nbd1',
                breakdownTestPoint: 'New Point',
                breakdownTestPointId: 'nbtp1',
                id: 'nid1',
                reportTestId: 'nrt1',
              },
            ] as IReportTestPoint[],
            department: 'New Department',
            testResultStatus: 1,
            testResult: 'Success',
            reportTemplate: {} as any,
            reportTestStyleGroupList: [],
            testResultStatusText: 'Passed',
            testResultText: 'Test passed successfully',
          },
        ],
      };

      spectator.component.data = mockData;
      spectator.component.ngOnChanges();

      expect(spectator.component.formattedTests).toHaveLength(1);
      expect(spectator.component.formattedTests[0].testName).toBe('New Test');
    });
  });
});
