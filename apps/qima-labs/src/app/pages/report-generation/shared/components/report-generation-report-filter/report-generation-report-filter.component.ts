import { EFinalReportPdfStatus, FINAL_REPORT_PDF_STATUS_LABELS } from '../../enum/final-report-pdf-status.enum';
import { enumToDropdownOptions } from '../../utils/enum-utils';
import { EFirstPageStatus } from '@qima-labs/app/pages/report-generation/shared/enum/first-page-status.enum';
import { IReportGenerationReportFilter } from '@qima-labs/app/pages/report-generation/shared/models/report-generation-report-filter.interface';
import { AbstractFilterContainerComponent } from '@qima-labs/app/shared/components/filter-container/abstract-filter-container.component';
import { DropdownSelectComponent } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/dropdown-select.component';
import { TypeToSearchComponent } from '@qima-labs/app/shared/components/type-to-search/type-to-search.component';
import { DEPARTMENT_STATUS_COLLECTION } from '@qima-labs/app/shared/functions/deparment-status-collection.function';
import { ILabInfo } from '@qima-labs/app/shared/models/interfaces/lab-info.interface';
import { AppLabService } from '@qima-labs/app/shared/services/lab-services/app-lab.service';
import { AppOfficeService } from '@qima-labs/app/shared/services/office-services/app-office.service';
import { AppOrderService } from '@qima-labs/app/shared/services/order-services/app-order.service';
import { MultipleSelectModule } from '@qsp-ui-library/components/multiple-select/multiple-select.module';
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
  QimaInputSelectModule,
  QimaInputTextModule,
  QimaMenuItemTextModule,
  QimaMenuModule,
} from '@qima/ngx-qima';
import localForage from 'localforage';
import { cloneDeep, isEmpty, isEqual } from 'lodash/index';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-report-generation-report-filter',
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
    QimaDropdownMultiselectModule,
    DropdownSelectComponent,
    MultipleSelectModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report-generation-report-filter.component.html',
  styleUrl: './report-generation-report-filter.component.scss',
})
export class ReportGenerationReportFilterComponent extends AbstractFilterContainerComponent implements OnInit, OnDestroy {
  @Input('reportGenerationReportFilterIsCollapse')
  public isCollapse: boolean = true;

  @Output('reportGenerationReportFilterChange')
  public readonly searchFilters: EventEmitter<IReportGenerationReportFilter> = new EventEmitter<IReportGenerationReportFilter>();

  @Output('reportGenerationReportFilterSearch')
  public readonly searchAssignmentList: EventEmitter<IReportGenerationReportFilter> = new EventEmitter<IReportGenerationReportFilter>();

  @Output('reportGenerationReportEnterKeyPress')
  public readonly enterKeyPress: EventEmitter<void> = new EventEmitter<void>();

  public readonly emptyQueryParams: IReportGenerationReportFilter = {
    clientResultDueFrom: '',
    clientResultDueTo: '',
    department: undefined,
    labResultDueFrom: '',
    labResultDueTo: '',
    labCode: undefined,
    office: '',
    orderStatus: undefined,
    reportDueFrom: '',
    reportDueTo: '',
    reportIssueDateFrom: '',
    reportIssueDateTo: '',
    reportNumber: '',
    firstPageStatus: undefined,
    departmentStatus: undefined,
    pdfStatus: undefined,
    labCodeIds: new Set(),
    officeIds: new Set(),
    firstPageStatusIds: new Set(),
    pdfStatusIds: new Set(),
    cs: '',
    pm: '',
    submittingFor: '',
    submitter: '',
    reportGenerationMethod: undefined,
    reportGenerationMethodIds: new Set(),
  };

  /* office,labCode,firstPageStatus,pdfReportStatus=> "id1,id2"
   * officeIds,labCodeIds,firstPageStatusIds,pdfReportStatusIds=> new Set({id1,id2})
   * */
  public queryParams: IReportGenerationReportFilter = cloneDeep(this.emptyQueryParams);

  public constructor(
    public readonly qimaInput: QimaInputService,
    public readonly qimaIcon: QimaIconService,
    private readonly _appSnackbarService: AppSnackbarService,
    appOrderService: AppOrderService,
    qimaButton: QimaButtonService,
    appOfficeService: AppOfficeService,
    changeDetectorRef: ChangeDetectorRef,
    private readonly _appLabService: AppLabService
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

  public search(): void {
    this._handleDateTimeParameters();
  }

  public clearFilter(): void {
    this.queryParams = cloneDeep(this.emptyQueryParams);
    this.enterKeyPress.emit();
  }

  public setDefault(): void {
    this._handleDateTimeParameters();
    void localForage.setItem(EStorageKeys.REPORT_GENERATION_REPORT_FILTER, this.queryParams, (): void => {
      this._appSnackbarService.showSnackbar('ASSIGNMENT-LIST.FILTER.SET-DEFAULT-SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
    });

    this._changeDetectorRef.markForCheck();
  }

  public filterConditionChange(value: string, type: string): void {
    this._searchCondition$.next({ value, type });
  }

  public ngOnInit(): void {
    this._initDate();
  }

  public ngOnDestroy(): void {
    this._destroy$.next();
  }

  public resetFilter(): void {
    void localForage.getItem(EStorageKeys.REPORT_GENERATION_REPORT_FILTER).then((data): void => {
      this.queryParams = (data || cloneDeep(this.emptyQueryParams)) as IReportGenerationReportFilter;

      if (!isEqual(this.queryParams, this.emptyQueryParams)) {
        this.enterKeyPress.emit();
      }
    });
  }

  public onSelectItem($event: ISelect): void {
    if (!isEmpty($event.value)) {
      this.enterKeyPress.emit(); // trigger search
    }
  }

  public getSelectSubmittingFor($event: ISelect): void {
    this.searchSubmittingFor($event.value);
  }

  public getSelectSubmitter($event: ISelect): void {
    this.searchSubmitter($event.value);
  }

  public onMultiselectDone($event: string | Set<IQimaTreeNode>, key: string): void {
    const idArray = $event ? ($event as string).split(',') : [];

    // TODO: Handle the tree node selection to the component - app-dropdown-select
    if (key === 'departmentStatus') {
      const selectedItems = DEPARTMENT_STATUS_COLLECTION.filter((item): boolean => {
        const isDirectlySelected = idArray.includes(item.id);
        const isChildOfSelected = item.parentId !== undefined && typeof item.parentId === 'string' && idArray.includes(item.parentId);

        return isDirectlySelected || isChildOfSelected;
      });

      this.queryParams[key] = selectedItems.map((item): string => item.id as string).join(',');
      // Fix type error by ensuring we're setting the right type
      this.queryParams.departmentStatusIds = new Set(selectedItems.map((item): string => item.id));

      return;
    }

    this.queryParams[`${key}Ids`] = new Set(idArray);
  }

  private _handleDateTimeParameters(): void {
    this.handleDateTimeParameters(this.queryParams);
  }

  private _initDate(): void {
    const optionKeys = ['OFFICE', 'DEPARTMENT', 'LAB_CODE', 'DEPARTMENT_STATUS', 'PDF_STATUS', 'FIRST_PAGE_STATUS'];

    optionKeys.forEach((key): void => {
      this.optionTreeNodeMap[key] = [];
    });

    // PDF Report Status options
    // this.optionTreeNodeMap['PDF_STATUS'] = Object.entries(EFinalReportPdfStatus).map(([key, value]): IQimaTreeNode => this._convertToTreeNode(key, value, 0));
    this.optionTreeNodeMap['PDF_STATUS'] = enumToDropdownOptions(EFinalReportPdfStatus, FINAL_REPORT_PDF_STATUS_LABELS);
    // First Page Status options
    this.optionTreeNodeMap['FIRST_PAGE_STATUS'] = Object.entries(EFirstPageStatus).map(([key, value]): IQimaTreeNode => this._convertToTreeNode(key, value, 0));

    this.optionTreeNodeMap['DEPARTMENT_STATUS'] = DEPARTMENT_STATUS_COLLECTION;

    // Load office and lab data
    this._loadFilterOptions();

    super.initData();
  }

  private _convertToTreeNode(id: string, name: string, level: number): IQimaTreeNode {
    return { id, level, name };
  }

  private _loadFilterOptions(): void {
    // Use forkJoin to combine both requests
    forkJoin({
      // eslint-disable-next-line rxjs/finnish
      officeDataList: this.appOrderService.batchGetCategoryDataConfigByKey$(['OFFICE']),
      // eslint-disable-next-line rxjs/finnish
      labDataList: this._appLabService.getLabList$(),
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ officeDataList, labDataList }): void => {
          // Handle office data
          if (officeDataList?.length) {
            officeDataList.forEach((item): void => {
              if (this.optionTreeNodeMap[item.key]) {
                this.optionTreeNodeMap[item.key as string] =
                  item.dataConfigValueList?.map((dataItem): IQimaTreeNode => this.getTreeNode(dataItem.id as string, dataItem.key as string, dataItem.value as string)) || [];
              }
            });
          }

          // Handle lab data
          let labTreeNodes: IQimaTreeNode[] = [];

          if (labDataList?.['pageItems']) {
            labTreeNodes = labDataList['pageItems'].map((item): IQimaTreeNode => {
              const lab = item as unknown as ILabInfo;

              return {
                id: `${lab.code || ''}||${lab.id || ''}`,
                name: `${lab.name} (${lab.code})`,
                value: `${lab.code}`,
                label: `${lab.code}`,
                level: 0,
              };
            });
          }

          this.optionTreeNodeMap['LAB_CODE'] = labTreeNodes;

          // Call resetFilter only after all requests complete
          this.resetFilter();
          this._changeDetectorRef.markForCheck();
        },
        error: (): void => {
          // Handle error case
          this.resetFilter();
          this._changeDetectorRef.markForCheck();
        },
      });
  }
}
