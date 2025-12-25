import { IFirstPage, IDepartmentStatusItem, IOverView, IReport } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { SendReportModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/send-report-modal/send-report-modal.component';
import { ISendReportModal } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/send-report-modal/send-report-modal.interface';
import {
  OrderProgressWithImgComponent,
  OrderStatusType,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/over-view/components/order-progress-with-img/order-progress-with-img.component';
import {
  ISelectReportsModalResult,
  SelectReportsModalComponent,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/over-view/components/select-reports-modal/select-reports-modal.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { SendReportService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/send-report.service';
import { EnumBadgeComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-badge/enum-badge.component';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { BasicDialogModalComponent } from '@qima-labs/app/shared/components/basic-dialog-modal/basic-dialog-modal.component';
import { IImagePreviewItem } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { EPositionStrategy } from '@qsp-ui-library/components/modal/shared/models/enums/position-strategy.enum';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { NgClass, NgIf, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaBadgeSize, EQimaSnackbarType, QimaButtonModule, QimaIconModule, QimaOptionalType } from '@qima/ngx-qima';
import dayjs from 'dayjs';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';

export interface IMemberInfo {
  details: string;
  name: string;
}

@UntilDestroy()
@Component({
  selector: 'app-over-view',
  standalone: true,
  providers: [OrderDetailService, SendReportService],
  imports: [
    NgIf,
    OrderProgressWithImgComponent,
    NgTemplateOutlet,
    LoadingDirective,
    QimaIconModule,
    QimaButtonModule,
    EmptyContentModule,
    TranslateModule,
    NgClass,
    EnumDotLabelComponent,
    EnumBadgeComponent,
  ],
  templateUrl: './over-view.component.html',
  styleUrl: './over-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverViewComponent implements OnInit {
  public routerId: string = '';
  public isFromAims: boolean = false;

  public overviewData: IOverView | undefined = undefined;

  public isLoading: boolean = false;

  public emptyImg: string = LOCAL_IMAGES.overViewEmpty;
  public emptyText: string = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OVER_VIEW.EMPTY_MESSAGE';

  public images: IImagePreviewItem[] = [];

  public eQimaBadgeSize = EQimaBadgeSize;

  public pmInfo: IMemberInfo[] = [{ details: '', name: '--' }];
  public csrInfo: IMemberInfo[] = [{ details: '', name: '--' }];
  public bookedByInfo: IMemberInfo[] = [{ details: '', name: '--' }];
  public sicInfo: IMemberInfo[] = [{ details: '', name: '--' }];

  // Selected reports for sending
  private _selectedReports: IFirstPage[] = [];
  private _sendReportData: ISendReportModal | null = null;

  public constructor(
    @Inject(WINDOW) private readonly _window: IMyWindow,
    public readonly qimaColor: QimaColorService,
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService,
    private readonly _service: OrderDetailService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _dialog: DialogService,
    private readonly _sendReportService: SendReportService,
    private readonly _appSnackbarService: AppSnackbarService
  ) {}

  public ngOnInit(): void {
    this._init();
  }

  public reportNameClick(report: IReport): void {
    this._subscribeService.setReportClick(report.id);
  }

  /**
   * @description parse member info, extract name and details from parentheses. Supports multiple members separated by semicolon
   * @param {string} memberInfo - member info string like 'Hydie Chan (Login: hydie.chan, BU: QIMA)' or 'Merlin (merlin.zhang@qima.com);Vanessa (vanessa.liang@qima.com)'
   * @returns {IMemberInfo[]} parsed name and details array
   */
  public parseMemberInfo(memberInfo: string | undefined): IMemberInfo[] {
    if (!memberInfo || memberInfo === '--') {
      return [{ details: '', name: '--' }];
    }

    // Check if there are multiple members separated by semicolon
    const members = memberInfo.includes(';') ? memberInfo.split(';') : [memberInfo];
    const regex = /^(.+?)\s*\((.+)\)$/;

    return members.map((member: string): IMemberInfo => {
      const trimmedMember = member.trim();
      const match = regex.exec(trimmedMember);

      if (match) {
        return {
          details: match[2].trim(),
          name: match[1].trim(),
        };
      }

      return { details: '', name: trimmedMember };
    });
  }

  /**
   * Handle Send report(s) button click
   * Fetches ready-to-send reports and opens selection modal
   */
  public onSendReportsClick(): void {
    this.isLoading = true;
    this._changeDetectorRef.detectChanges();

    this._service
      .getReadyToSendReports$(this.routerId)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (reports: IFirstPage[]): void => {
          this.isLoading = false;
          this._changeDetectorRef.detectChanges();

          if (reports.length === 0) {
            this._appSnackbarService.showSnackbar('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OVER_VIEW.NO_READY_TO_SEND_REPORTS', EQimaSnackbarType.WARNING, 2000);

            return;
          }

          this._openSelectReportsModal(reports);
        },
        error: (): void => {
          this.isLoading = false;
          this._changeDetectorRef.detectChanges();
        },
      });
  }

  private _init(): void {
    this.routerId = this._activeRouter.parent?.snapshot.params['id'];
    this.isFromAims = coerceBooleanProperty(this._activeRouter.parent?.snapshot.queryParams['fromAims']);

    this._getOrderDetail(this.routerId, this.isFromAims);
  }

  private _getOrderDetail(id: string, isFromAims: boolean): void {
    this.isLoading = true;
    this._changeDetectorRef.detectChanges();
    this._service
      .getOverViewData$(id, isFromAims)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (res): void => {
          this._subscribeService.setData(res);
          this.isLoading = false;
          this.images = [
            {
              url: res.mainPhotoUrl,
            },
          ];
          res.orderStatus = res.orderStatus?.toLowerCase() as OrderStatusType;

          if (res.reports?.length) {
            res.reports = res.reports.map((report: IReport): IReport => {
              const updatedReport = { ...report };

              if (updatedReport.labResultDueDate) {
                updatedReport.labResultDueDate = this._formatDate(updatedReport.labResultDueDate);
              }

              if (updatedReport.clientResultDueDate) {
                updatedReport.clientResultDueDate = this._formatDate(updatedReport.clientResultDueDate);
              }

              if (updatedReport.reportIssueDate) {
                updatedReport.reportIssueDate = this._formatDate(updatedReport.reportIssueDate);
              }

              // 处理 departmentStatus 数据
              if (updatedReport.departmentStatus && Array.isArray(updatedReport.departmentStatus)) {
                updatedReport.departmentStatusShow = this._processDepartmentStatus(updatedReport.departmentStatus);
              }

              return updatedReport;
            });
          }

          this.pmInfo = this.parseMemberInfo(res.pm);
          this.csrInfo = this.parseMemberInfo(res.csr);
          this.bookedByInfo = this.parseMemberInfo(res.bookedBy);
          this.sicInfo = this.parseMemberInfo(res.sic);

          this.overviewData = res;
          this._changeDetectorRef.detectChanges();
        },
        error: (): void => {
          this.isLoading = false;
          this._changeDetectorRef.detectChanges();
        },
      });
  }

  /**
   * @description format date
   * @param {string} dateStr - origin data
   * @returns {string} format date (DD-MMM-YYYY)
   */
  private _formatDate(dateStr: string): string {
    if (!dateStr) {
      return '';
    }

    const formattedDate = dayjs(dateStr).format('DD-MMM-YYYY');

    return formattedDate || dateStr;
  }

  /**
   * @description process department status data
   * @param {string[]} departmentStatusArray - department status array
   * @returns {IDepartmentStatusItem[]} processed department status array
   * @private
   */
  private _processDepartmentStatus(departmentStatusArray: string[]): IDepartmentStatusItem[] {
    return departmentStatusArray
      .filter((item: string): boolean => Boolean(item?.includes(':')))
      .map((item: string): IDepartmentStatusItem => {
        const [department, state] = item.split(':');

        return {
          department: department?.trim() || '',
          state: state?.trim() || '',
        };
      });
  }

  /**
   * Open select reports modal
   * @param {IFirstPage[]} reports - List of reports to select from
   * @private
   */
  private _openSelectReportsModal(reports: IFirstPage[]): void {
    const dialogRef: DialogRef<ISelectReportsModalResult> = this._dialog.open(SelectReportsModalComponent, {
      data: {
        reports,
        title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OVER_VIEW.SEND_REPORTS',
      },
      customPanelClass: 'select-reports-modal-panel',
    });

    dialogRef
      .afterClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((result: QimaOptionalType<ISelectReportsModalResult>): void => {
        if (result?.selectedReports && result.selectedReports.length > 0) {
          this._selectedReports = result.selectedReports;
          this._getEmailPreviewForSelectedReports();
        }
      });
  }

  /**
   * Get email preview for selected reports
   * @private
   */
  private _getEmailPreviewForSelectedReports(): void {
    const reportIds = this._selectedReports.map((report): string => report.id);

    this.isLoading = true;
    this._changeDetectorRef.detectChanges();

    this._sendReportService
      .getEmailPreviewByOrderId$(this.routerId, reportIds)
      .pipe(untilDestroyed(this))
      .subscribe({
        next: (response: ISendReportModal): void => {
          // Create new object with selected reports to avoid mutating response
          const sendReportData: ISendReportModal = {
            ...response,
            reports: this._selectedReports,
          };

          this._openSendReportModal(sendReportData);
          this.isLoading = false;
          this._changeDetectorRef.detectChanges();
        },
        error: (): void => {
          this.isLoading = false;
          this._changeDetectorRef.detectChanges();
        },
      });
  }

  /**
   * Open send report modal
   * @param {ISendReportModal} sendReportData - Email data to send
   * @private
   */
  private _openSendReportModal(sendReportData: ISendReportModal): void {
    const submitDisabledSubject$ = new BehaviorSubject<boolean>(true);
    const config = {
      title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SEND_REPORT',
      component: SendReportModalComponent,
      width: '95vw',
      isLoading$: new BehaviorSubject<boolean>(false),
      submitCallback: this._onSendReportConfirm$.bind(this),
      originData: sendReportData,
      submitDisabled$: submitDisabledSubject$.asObservable(),
      masterDataId: this.routerId,
      confirmButtonLabel: 'COMMON.SEND',
      isBottomFixStyle: true,
    };
    const dialogRef: DialogRef<boolean> = this._dialog.open(BasicDialogModalComponent, {
      data: config,
      stopCloseWhenClickBackdrop: true,
      positionStrategy: EPositionStrategy.BOTTOM,
    });

    dialogRef
      .beforeClosed$()
      .pipe(untilDestroyed(this))
      .subscribe((sendReportData: unknown): void => {
        this._sendReportData = sendReportData as unknown as ISendReportModal;
      });

    dialogRef
      .afterInit$()
      .pipe(
        switchMap((componentRef): Observable<boolean> => {
          const instance = componentRef?.instance as SendReportModalComponent;

          instance.submitDisabled$.pipe(untilDestroyed(this)).subscribe((isDisabled): void => {
            submitDisabledSubject$.next(isDisabled);
          });

          return instance.loadingStatus$.pipe(untilDestroyed(this));
        }),
        untilDestroyed(this)
      )
      .subscribe({
        next(isLoading: boolean): void {
          config.isLoading$.next(isLoading);
        },
      });
  }

  /**
   * Handle send report confirmation
   * @returns {Observable<boolean>} Send result
   * @private
   */
  private _onSendReportConfirm$(): Observable<boolean> {
    if (!this._sendReportData) {
      return of(false);
    }

    return this._sendReportService.sendEmail$(this.routerId, this._sendReportData).pipe(
      tap({
        next: (): void => {
          this._appSnackbarService.showSnackbar('COMMON.EMAIL_SEND_SUCCESS', EQimaSnackbarType.SUCCESS, 2000);
          setTimeout((): void => {
            this._window.location.reload();
          }, 1000);
        },
      }),
      map((): boolean => true),
      catchError((): Observable<boolean> => of(false)),
      untilDestroyed(this)
    );
  }
}
