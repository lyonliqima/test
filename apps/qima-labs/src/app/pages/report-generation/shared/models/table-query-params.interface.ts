import { ESortOrder } from '@qima-labs/app/shared/models/enums/sort-order.enum';
import { IFilter } from '@qima-labs/app/shared/models/interfaces/filter.interface';

export interface ITableQueryParams {
  advanceSearch?: IFilter;
  keyword?: string;
  page: number;
  pageSize: number;

  sorts?: {
    field: string;
    type: ESortOrder;
  };
}
