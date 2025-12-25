import { IReportGenerationOrderFilter } from '@qima-labs/app/pages/report-generation/shared/models/report-generation-order-filter.interface';
import { AbstractFilterContainerComponent } from '@qima-labs/app/shared/components/filter-container/abstract-filter-container.component';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { TypeToSearchComponent } from '@qima-labs/app/shared/components/type-to-search/type-to-search.component';
import { AppOfficeService } from '@qima-labs/app/shared/services/office-services/app-office.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { EStorageKeys } from '@qsp-ui-library/models/enums/storage-keys.enum';
import { ISelect } from '@qsp-ui-library/models/interfaces/select.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaSnackbarType,
  IQimaTreeNode,
  QimaDropdownMultiselectModule,
  QimaInputDateModule,
  QimaInputDropdownSelectModule,
  QimaInputSelectModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
  QimaPixelsToEmPipeModule,
} from '@qima/ngx-qima';
import localForage from 'localforage';
import { cloneDeep, isEmpty, isEqual } from 'lodash/index';

@Component({
  selector: 'app-report-generation-order-filter',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    QimaInputDateModule,
    QimaInputSelectModule,
    QimaInputTextModule,
    QimaMenuItemTextModule,
    QimaMenuModule,
    TranslateModule,
    TypeToSearchComponent,
    FormsModule,
    LoadingDirective,
    QimaInputDropdownSelectModule,
    QimaDropdownMultiselectModule,
    DropdownSelectComponent,
    QimaPixelsToEmPipeModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report-generation-order-filter.component.html',
  styleUrl: './report-generation-order-filter.component.scss',
})
export class ReportGenerationOrderFilterComponent extends AbstractFilterContainerComponent implements OnInit, OnDestroy {
  @Input('reportGenerationOrderFilterIsCollapse')
  public isCollapse: boolean = true;

  @Output('reportGenerationOrderFilterChange')
  public readonly searchFilters: EventEmitter<IReportGenerationOrderFilter> = new EventEmitter<IReportGenerationOrderFilter>();

  @Output('reportGenerationOrderFilterSearch')
  public readonly searchAssignmentList: EventEmitter<IReportGenerationOrderFilter> = new EventEmitter<IReportGenerationOrderFilter>();

  @Output('reportGenerationOrderEnterKeyPress')
  public readonly enterKeyPress: EventEmitter<void> = new EventEmitter<void>();

  public readonly emptyQueryParams: IReportGenerationOrderFilter = {
    reportNumber: '',
    office: undefined,
    department: undefined,
    submittingFor: '',
    submitter: '',
    productReference: '',
    station: undefined,
    orderStatus: undefined,
    officeIds: new Set(),
    departmentIds: new Set(),
    stationIds: new Set(),
    orderStatusIds: new Set(),
    cs: '',
    pm: '',
    reportGenerationMethod: undefined,
    reportGenerationMethodIds: new Set(),
  };

  public queryParams: IReportGenerationOrderFilter = cloneDeep(this.emptyQueryParams);

  public constructor(
    public readonly qimaInput: QimaInputService,
    public readonly qimaIcon: QimaIconService,
    private readonly _appSnackbarService: AppSnackbarService,
    appOrderService: AppOrderService,
    qimaButton: QimaButtonService,
    appOfficeService: AppOfficeService,
    changeDetectorRef: ChangeDetectorRef
  ) {
    super(qimaButton, appOrderService, appOfficeService, changeDetectorRef);
  }

  public get filtersCount(): number {
    return this.filtersCountCalc(this.queryParams, this.emptyQueryParams) as number;
  }

  @HostListener('keydown', ['$event'])
  public onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === 'Return' || event.keyCode === 13 || event.which === 13) {
      this.enterKeyPress.emit();
    }
  }

  public onSelectItem($event: ISelect): void {
    if (!isEmpty($event.value)) {
      this.enterKeyPress.emit(); // trigger search
    }
  }

  public search(): void {
    this._handleDateTimeParameters();
  }

  public clearFilter(): void {
    this.queryParams = cloneDeep(this.emptyQueryParams);
    this.enterKeyPress.emit();
  }

  public setDefault(): void {
    this._handleDateTimeParameters();
    void localForage.setItem(EStorageKeys.REPORT_GENERATION_ORDER_FILTER, this.queryParams, (): void => {
      this._appSnackbarService.showSnackbar('ASSIGNMENT-LIST.FILTER.SET-DEFAULT-SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
    });

    this._changeDetectorRef.markForCheck();
  }

  public filterConditionChange(value: string, type: string): void {
    this._searchCondition$.next({ value, type });
  }

  public getSelectSubmittingFor($event: ISelect): void {
    this.searchSubmittingFor($event.value);
  }

  public getSelectSubmitter($event: ISelect): void {
    this.searchSubmitter($event.value);
  }

  public ngOnInit(): void {
    this._initDate();
  }

  public ngOnDestroy(): void {
    this._destroy$.next();
  }

  public resetFilter(): void {
    void localForage.getItem(EStorageKeys.REPORT_GENERATION_ORDER_FILTER).then((data): void => {
      this.queryParams = (data || cloneDeep(this.emptyQueryParams)) as IReportGenerationOrderFilter;

      if (!isEqual(this.queryParams, this.emptyQueryParams)) {
        this.enterKeyPress.emit();
      }

      this._changeDetectorRef.markForCheck();
    });
  }

  public onMultiselectDone($event: string | Set<IQimaTreeNode>, key: string): void {
    const idArray = $event ? ($event as string).split(',') : [];

    this.queryParams[`${key}Ids`] = new Set(idArray);
  }

  private _handleDateTimeParameters(): void {
    this.handleDateTimeParameters(this.queryParams);
  }

  private _initDate(): void {
    const optionKeys = ['OFFICE', 'DEPARTMENT', 'STATION', 'ORDER_STATUS'];

    // initial
    optionKeys.forEach((key): void => {
      this.optionTreeNodeMap[key] = [];
    });
    // this.batchGetTreeNodeOptions(optionKeys);
    this.appOrderService
      .batchGetCategoryDataConfigByKey$(optionKeys)
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        if (response?.length) {
          response.forEach((item): void => {
            if (this.optionTreeNodeMap[item.key]) {
              this.optionTreeNodeMap[item.key as string] =
                item.dataConfigValueList?.map((dataItem): IQimaTreeNode => this.getTreeNode(dataItem.id as string, dataItem.key as string, dataItem.value as string)) || [];
            }

            this.resetFilter();
          });
        }
      });
    super.initData();
  }
}
