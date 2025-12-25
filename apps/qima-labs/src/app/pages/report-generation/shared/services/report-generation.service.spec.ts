import { ReportGenerationService } from './report-generation.service';
import { SERVER_URL } from '@qima-labs/app/shared/constants/app.constants';
import { ETableDataType } from '@qsp-ui-library/components/table/shared/enums/table-data-type.enum';
import { ETableHeaderLayoutMode } from '@qsp-ui-library/components/table/shared/enums/table-header-layout-mode.enum';
import { createServiceFactory, SpectatorService } from '@ngneat/spectator/jest';

describe('reportGenerationService', () => {
  let spectator: SpectatorService<ReportGenerationService>;
  const createService = createServiceFactory({
    service: ReportGenerationService,
  });

  beforeEach(() => {
    spectator = createService();
  });

  describe('initialization', () => {
    it('should create service', () => {
      expect(spectator.service).toBeDefined();
    });

    it('should have correct baseUrl', () => {
      expect(spectator.service.baseUrl).toBe(`${SERVER_URL}/lab-service-cloud`);
    });
  });

  describe('reportTableHeader', () => {
    it('should have correct number of headers', () => {
      expect(spectator.service.reportTableHeader).toHaveLength(20);
    });

    it('should have correct report number header configuration', () => {
      const reportNumberHeader = spectator.service.reportTableHeader[0];
      expect(reportNumberHeader.label).toBe('TABLE.REPORT_NUMBER');
      expect(reportNumberHeader.key).toBe('reportNumber');
      expect(reportNumberHeader.type).toBe(ETableDataType.LINK);
      expect(reportNumberHeader.width).toBe('145');
      expect(reportNumberHeader.mode).toBe(ETableHeaderLayoutMode.STICKY_LEFT);
      expect(reportNumberHeader.cellTransform).toBeDefined();
    });

    it('should have correct report name header configuration', () => {
      const reportNameHeader = spectator.service.reportTableHeader[1];
      expect(reportNameHeader.label).toBe('TABLE.REPORT_NAME');
      expect(reportNameHeader.key).toBe('reportName');
      expect(reportNameHeader.type).toBe(ETableDataType.STRING);
      expect(reportNameHeader.width).toBe('280');
      expect(reportNameHeader.mode).toBe(ETableHeaderLayoutMode.STICKY_LEFT);
    });

    it('should have cellTransform functions for configurable headers', () => {
      const reportNumberHeader = spectator.service.reportTableHeader[0];
      const firstPageStatusHeader = spectator.service.reportTableHeader[2];
      const departmentStatusHeader = spectator.service.reportTableHeader[3];
      const pdfStatusHeader = spectator.service.reportTableHeader[4];

      expect(reportNumberHeader.cellTransform).toBeDefined();
      expect(firstPageStatusHeader.cellTransform).toBeDefined();
      expect(departmentStatusHeader.cellTransform).toBeDefined();
      expect(pdfStatusHeader.cellTransform).toBeDefined();
    });
  });

  describe('orderTableHeader', () => {
    it('should have correct number of headers', () => {
      expect(spectator.service.orderTableHeader).toHaveLength(13);
    });

    it('should have correct report number header configuration for order table', () => {
      const reportNumberHeader = spectator.service.orderTableHeader[0];
      expect(reportNumberHeader.label).toBe('TABLE.REPORT_NUMBER');
      expect(reportNumberHeader.key).toBe('reportNumber');
      expect(reportNumberHeader.type).toBe(ETableDataType.LINK);
      expect(reportNumberHeader.width).toBe('145');
      expect(reportNumberHeader.mode).toBe(ETableHeaderLayoutMode.STICKY_LEFT);
    });

    it('should have correct department header configuration', () => {
      const departmentHeader = spectator.service.orderTableHeader[2];
      expect(departmentHeader.label).toBe('TABLE.DEPARTMENT');
      expect(departmentHeader.key).toBe('department');
      expect(departmentHeader.type).toBe(ETableDataType.CUSTOMIZED);
      expect(departmentHeader.cellTransform).toBeDefined();
    });

    it('should have cellTransform functions for configurable headers', () => {
      const reportNumberHeader = spectator.service.orderTableHeader[0];
      const departmentHeader = spectator.service.orderTableHeader[2];

      expect(reportNumberHeader.cellTransform).toBeDefined();
      expect(departmentHeader.cellTransform).toBeDefined();
    });
  });

  describe('setTableUrl', () => {
    it('should return base url when minimal query params provided', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toBe(`${SERVER_URL}${url}?page=1&pageSize=10`);
    });

    it('should handle basic query parameters', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        keyword: 'test',
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toContain('page=1');
      expect(result).toContain('pageSize=10');
      expect(result).toContain('keyword=test');
    });

    it('should handle sorts parameter correctly', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        sorts: { field: 'reportNumber', type: 'asc' as any },
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toContain('sorts=');
      expect(result).toContain(encodeURIComponent(JSON.stringify(queryParams.sorts)));
    });

    it('should handle advance search parameters with report filter', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        advanceSearch: {
          reportNumber: 'RN123',
          firstPageStatusIds: new Set<string>(),
          labCodeIds: new Set<string>(),
          officeIds: new Set<string>(),
          pdfReportStatusIds: new Set<string>(),
        },
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toContain('reportNumber=RN123');
    });

    it('should handle collection fields with List suffix', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        advanceSearch: {
          office: 'Office1,Office2,Office3',
          station: 'Station1,Station2',
          departmentIds: new Set<string>(),
          officeIds: new Set<string>(),
          orderStatusIds: new Set<string>(),
          stationIds: new Set<string>(),
        },
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toContain('officeList=Office1');
      expect(result).toContain('officeList=Office2');
      expect(result).toContain('officeList=Office3');
      expect(result).toContain('stationList=Station1');
      expect(result).toContain('stationList=Station2');
    });

    it('should handle mixed parameters with sorts', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        sorts: { field: 'reportNumber', type: 'desc' as any },
        advanceSearch: {
          office: 'Office1,Office2',
          reportNumber: 'RN123',
          departmentIds: new Set<string>(),
          officeIds: new Set<string>(),
          orderStatusIds: new Set<string>(),
          stationIds: new Set<string>(),
        },
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toContain('page=1');
      expect(result).toContain('pageSize=10');
      expect(result).toContain('officeList=Office1');
      expect(result).toContain('officeList=Office2');
      expect(result).toContain('reportNumber=RN123');
      expect(result).toContain('sorts=');
    });

    it('should ignore empty or null values', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        keyword: '',
        advanceSearch: {
          reportNumber: '',
          office: null as any,
          firstPageStatusIds: new Set<string>(),
          labCodeIds: new Set<string>(),
          officeIds: new Set<string>(),
          pdfReportStatusIds: new Set<string>(),
        },
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toBe(`${SERVER_URL}${url}?page=1&pageSize=10`);
    });

    it('should trim whitespace from values', () => {
      const queryParams = {
        page: 1,
        pageSize: 10,
        advanceSearch: {
          reportNumber: '  RN123  ',
          office: ' Office1 , Office2 , Office3 ',
          departmentIds: new Set<string>(),
          officeIds: new Set<string>(),
          orderStatusIds: new Set<string>(),
          stationIds: new Set<string>(),
        },
      };
      const url = '/test-url';
      const result = spectator.service.setTableUrl(queryParams, url);

      expect(result).toContain('reportNumber=RN123');
      expect(result).toContain('officeList=Office1');
      expect(result).toContain('officeList=Office2');
      expect(result).toContain('officeList=Office3');
    });
  });
});
