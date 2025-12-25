import { EReportDeliveryMethod } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/report-delivery-method-badge/report-delivery-method-badge.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { EDepartmentStatus } from '@qima-labs/app/shared/models/enums/department-status.enum';
import { IFilter } from '@qima-labs/app/shared/models/interfaces/filter.interface';
import { EQimaIconName } from '@qima/ngx-qima';

export interface IMenuItem {
  children?: IMenuItem[];
  // whether the menu can click
  disabled?: boolean;
  extraData?: unknown;
  extraIcons?: IMenuItemExtraIcon[];
  icons?: IMenuItemExtraIcon[];
  id: string;
  isCurrentSelected?: boolean;
  isDeactivated?: boolean;
  isExpanded?: boolean;
  isSelected?: boolean;
  label: string;
  level?: number;
  status?: EDepartmentStatus | string | null;
}

export interface IMenuItemExtraIcon {
  iconColor?: string;
  iconDropdown?: IMenuItemDropdown[];
  iconHeight?: number;
  iconKey: string;
  iconName: EQimaIconName | string;
  iconWidth?: number;
  isCustom?: boolean;
  isHidden?: boolean;
  isShowCounts?: boolean;
  isShowTooltip?: boolean;
  showDropdown?: boolean;
  tooltipText?: string;
}

export interface IMenuItemDropdown {
  data?: ISimpleSelectItem[];
  id?: EMenuItemDropdown;
}

export enum EMenuItemDropdown {
  DEPARTMENT = 'department',
  TEST_NAME = 'name',
  TEST_STATUS = 'testResultStatusText',
}

export interface IResponseMenuData {
  aimsOrderId: string;
  aimsOrderUrl: string;
  bookedBy: string | null;
  cs: string | null;
  departmentTests: IDepartmentTest[];
  orderId: string;
  orderStatus: string;
  pm: string | null;
  reportDeliveryMethod: EReportDeliveryMethod | null;
  reportNumber: string | null;
  reports: IResponseMenuDataReport[];
  sic: string | null;
}

export interface IResponseMenuDataReport {
  firstPageStatus: string;
  firstPageStatusText: string;
  id: string;
  reportName: string;
  subReportNumber?: string;
}

export interface IDepartmentTest {
  department: string;
  departmentStatus: string | null;
  tests: IResponseMenuDataDepartmentTest[];
}

export interface IResponseMenuDataDepartmentTest {
  appendixStatementId: string | null;
  appendixStatementText: string | null;
  department: string;
  nameOfSubContractLab: string | null;
  orderTestId: string;
  resultStatus: string | null;
  subContractReportNumber: string | null;
  testId: string;
  testName: string;
  testPoints: unknown;
  testResult: unknown;
  testResultId: string | null;
  testResultStatus: number;
  testResultStatusText: string;
  testResultText: string | null;
  testResultType: string;
  testResultTypeText: string;
  workflowStatus?: string;
}

export interface IIconDropdown extends IFilter {
  department?: string;
  departmentIds?: Set<string>;
  status?: string;
  statusIds?: Set<string>;
  testName?: string;
  testNameIds?: Set<string>;
}
