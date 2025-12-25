import { IPhotoManage, IPhotoManageData } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage/photo-manage.interface';
import { PhotoManageModalComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/photo-manage-modal/photo-manage-modal.component';
import { IReportPhoto, IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { PhotoManageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/photo-manage.service';
import { DropdownButtonComponent, IDropdownButtonMenuItem } from '@qima-labs/app/shared/components/dropdown-button/dropdown-button.component';
import { EThumbnailSize, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { UserPermissionDirective } from '@qima-labs/app/shared/directives/user-permission.directive';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { EPositionStrategy } from '@qsp-ui-library/components/modal/shared/models/enums/position-strategy.enum';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonModule, QimaIconModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-photo-manage',
  imports: [
    QimaIconModule,
    QimaButtonModule,
    CommonModule,
    ImagePreviewComponent,
    DropdownButtonComponent,
    TranslateModule,
    QimaTooltipDirectiveModule,
    UserPermissionDirective,
    EmptyContentModule,
  ],
  providers: [PhotoManageService],
  templateUrl: './photo-manage.component.html',
  styleUrl: './photo-manage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotoManageComponent implements OnChanges {
  @Input('photoManageData')
  public data: IPhotoManage[] = [];

  @Input('photoManageTableHeaderData')
  public tableHeaderData: IPhotoManageData[] = [];

  @Input('photoManageOrderId')
  public orderId: string = '';

  @Input('photoManageTestId')
  public testId: string = '';

  @Input('photoManageReportId')
  public reportId: string = '';

  @Input('photoManageAimsOrderId')
  public aimsOrderId: string = '';

  @Input('photoManageType')
  public photoType: 'REPORT_TEST_PHOTO' | 'REPORT_PHOTO' = 'REPORT_TEST_PHOTO';

  @Input('photoManageIsShowManageButton')
  public isShowManageButton: boolean = true;

  /**
   * @description Maximum height of the photo table area, supports CSS units (e.g., '500px', '50vh')
   * @type {string}
   * @default '500px'
   */
  @Input('photoManageMaxHeight')
  public maxHeight: string = '350px';

  /**
   * @description Maximum height of the photo area container, supports CSS units (e.g., '500px', '50vh')
   * When set, enables vertical scrolling for the photo area
   * @type {string | undefined}
   */
  @Input('photoManagePhotoAreaMaxHeight')
  public photoAreaMaxHeight?: string;

  /*
   * @description used for passing the test ID to the photo management modal, so that the uploaded photos can be associated with the corresponding test
   * */
  @Input('photoManageTestIdInModal')
  public testIdInModal: string = '';

  @Output('photoManageActionClick')
  public readonly actionClick = new EventEmitter<{ menuItem: IDropdownButtonMenuItem; photo: IReportPhoto }>();

  @Output('photoManageAfterSave')
  public readonly afterSave = new EventEmitter<unknown>();

  public photoIcon = LOCAL_IMAGES.photoArea;

  public largeHoleIcon = LOCAL_IMAGES.largeIcon;

  public thumbnailSize = EThumbnailSize;

  public defaultMenuItems: IDropdownButtonMenuItem[] = [];

  // Default table header configuration
  private readonly _defaultTableHeaderData: IPhotoManageData[] = [
    {
      key: null,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.NAME',
      type: 'picture',
      minWidth: '220px',
    },
    {
      key: 'testName',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.TEST_NAME',
      type: 'text',
      minWidth: '220px',
    },
    // {
    //   key: 'updateTime',
    //   label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.UPLOAD_DATE',
    //   type: 'text',
    //   width: '150px',
    // },
    {
      key: 'updateBy',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.TABLE_HEADERS.UPLOAD_BY',
      type: 'text',
      width: '120px',
    },
    // TODO: SAVE FOR FUTURE USE
    // {
    //   key: null,
    //   label: null,
    //   type: 'operate',
    //   width: '80px',
    // },
  ];

  // Cache image preview list to avoid repeated creation
  private readonly _imagePreviewCache = new Map<
    string,
    Array<{
      alt: string;
      title: string;
      url: IThumbnailImage | string;
    }>
  >();

  public constructor(
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _dialog: DialogService,
    private readonly _photoManageService: PhotoManageService,
    private readonly _appOverlay: AppOverlayService
  ) {
    this._initializeMenuItems();
  }

  /**
   * Get table header configuration, use default configuration if not provided
   * @returns {IPhotoManageData[]} Table header configuration array
   * @public
   */
  public get effectiveTableHeaderData(): IPhotoManageData[] {
    return this.tableHeaderData.length > 0 ? this.tableHeaderData : this._defaultTableHeaderData;
  }

  public get photoCounts(): number {
    return this.data.reduce((count: number, section: IPhotoManage): number => count + section.photos.length, 0);
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && changes['data'].currentValue !== changes['data'].previousValue) {
      // Clear cache when data changes
      this._clearImagePreviewCache();
    }
  }

  /**
   * Handle photo operation menu item click (called from template)
   * @param {IDropdownButtonMenuItem} menuItem - Menu item
   * @param {IReportPhoto} photo - Photo object
   * @public
   */
  public onPhotoActionClickFromTemplate(menuItem: IDropdownButtonMenuItem, photo: IReportPhoto): void {
    this.actionClick.emit({ menuItem, photo });
  }

  /**
   * @description Handle upload photo action
   */
  public onUploadPhoto(): void {
    this._getPhotoData();
  }

  private _getPhotoData(): void {
    this._appOverlay.updateIsLoading(true);
    this._photoManageService
      .getCurrentReport$(this.reportId, this.photoType)
      .pipe(
        switchMap((result): Observable<unknown> => {
          this._appOverlay.updateIsLoading(false);
          const config = {
            title: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.ADD_ARRANGE_PHOTOS',
            notCloseOnConfirm: true,
            isLoading$: new BehaviorSubject<boolean>(false),
            masterDataId: this.orderId,
            originData: result,
            extraIds: [this.aimsOrderId, this.reportId, this.testIdInModal],
          };
          const dialogRef = this._dialog.open(PhotoManageModalComponent, {
            data: config,
            stopCloseWhenClickBackdrop: true,
            positionStrategy: EPositionStrategy.BOTTOM,
          });

          return dialogRef.afterClosed$();
        }),
        untilDestroyed(this)
      )
      .subscribe((result): void => {
        if (result) {
          this.afterSave.emit(result);
          this._changeDetectorRef.detectChanges();
        }
      });
  }

  /**
   * Initialize menu items
   * @private
   */
  private _initializeMenuItems(): void {
    this.defaultMenuItems = [
      {
        id: 'edit',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.EDIT_DESCRIPTION',
        iconName: this.qimaIcon.iconName.EDIT,
      },
      {
        id: 'display',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DISPLAY_REGULAR_PHOTO',
        iconName: this.qimaIcon.iconName.IMAGE,
      },
      {
        id: 'delete',
        label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.OPERATE_FIRST_PAGE.DROPDOWN_MENU.DELETE',
        iconName: this.qimaIcon.iconName.DELETE,
      },
    ];
  }

  /**
   * Clear image preview cache
   * @private
   */
  private _clearImagePreviewCache(): void {
    this._imagePreviewCache.clear();
  }
}
