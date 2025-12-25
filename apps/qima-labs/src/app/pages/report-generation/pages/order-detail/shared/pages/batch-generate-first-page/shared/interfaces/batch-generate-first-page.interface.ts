export interface ITestItem {
  [key: string]: unknown;

  country: string;
  createBy: string | null;
  createTime: string | null;
  department: string;
  id: string;
  labCode: string;
  region: string;
  regionCountry: string;
  testName: string;
  updateBy: string | null;
  updateTime: string | null;
}

export interface IBatchGenerateFirstPage {
  description: string | null;
  testList: ITestItem[];
}
