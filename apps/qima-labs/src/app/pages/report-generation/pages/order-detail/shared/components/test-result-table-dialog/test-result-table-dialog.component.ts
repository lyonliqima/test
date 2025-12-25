import { IStyleGroup, ITestResultTableDialogData } from '../../interfaces/test-page.interface';
import { StyleGroupOperationComponent } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/components/style-group-operation/style-group-operation.component';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestResultService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-result.service';
import { IStyleInfo } from '@qima-labs/app/pages/test-assignment/shared/models/interfaces/style-info.interface';
import { TestAssignmentService } from '@qima-labs/app/pages/test-assignment/shared/serivces/test-assignment/test-assignment.service';
import { IAddedLinkedTableData } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { IImagePreviewItem, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { ISimpleSelectItem } from '@qima-labs/app/shared/components/qimalabs-dropdown-select/shared/models/interfaces/select-item.interface';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { TrackByUuidDirective } from '@qsp-ui-library/directives/track-by-uuid.directive';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { NgForOf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EQimaSnackbarType, QimaButtonModule, QimaInputNumberModule, QimaInputSelectModule, QimaMenuItemTextModule, QimaMenuModule } from '@qima/ngx-qima';
import { forkJoin } from 'rxjs';

@UntilDestroy()
@Component({
  selector: 'app-test-result-table-dialog',
  standalone: true,
  imports: [
    DialogCommonModule,
    TranslateModule,
    EmptyContentModule,
    NgForOf,
    FormsModule,
    ImagePreviewComponent,
    QimaButtonModule,
    QimaInputSelectModule,
    QimaMenuModule,
    QimaMenuItemTextModule,
    QimaInputNumberModule,
    LoadingDirective,
    TrackByUuidDirective,
    StyleGroupOperationComponent,
  ],
  providers: [TestResultService],
  templateUrl: './test-result-table-dialog.component.html',
  styleUrls: ['./test-result-table-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestResultTableDialogComponent implements OnInit {
  public isLoading = false;
  public resultTables: IAddedLinkedTableData[] = [];
  public templateDropdown: ISimpleSelectItem[] = [];
  public selectedTemplate: string = '';
  public selectedTemplateName: string = '';
  public resultTableObjectType: 'TEST_POINT' | 'STYLE' | undefined = undefined;
  public previewImage: IImagePreviewItem[] = [];
  public selectedTemplateId: string = '';
  public inputNumberMin: number = 0;
  public inputNumberMax: number = 20;
  public inputNumberStep: number = 1;
  public hasTestRound: boolean = false;
  public testRound: number = 0;
  public testId: string = '';
  public dialogTitle: string = 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.RESULT_TABLE_DIALOG.TITLE';
  public styleGroups: IStyleGroup[] = [
    {
      groupName: 'Style group 1', // TODO
      styleIds: [],
      id: '',
    },
  ];

  public styleInfoMap: Map<string, string> = new Map<string, string>();

  private _orderTestId: string = '';
  private _orderId: string = '';

  public constructor(
    @Inject(DialogRef) private readonly _dialogRef: DialogRef<unknown>,
    @Inject(DIALOG_DATA) public readonly dialogData: ITestResultTableDialogData,
    public readonly qimaInput: QimaInputService,
    public readonly qimaButton: QimaButtonService,
    private readonly _testAssignmentService: TestAssignmentService,
    private readonly _testResultService: TestResultService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _appSnackbarService: AppSnackbarService,
    private readonly _subscribeService: OrderDetailSubscribeService,
    private readonly _translateService: TranslateService
  ) {}

  public ngOnInit(): void {
    this.resultTables = this.dialogData.resultTables || [];
    this._orderTestId = this.dialogData.orderTestId;
    this._orderId = this.dialogData.orderId;
    this.testId = this.dialogData.testId;
    this.dialogTitle = this.dialogData.isRegenerate ? 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.RESULT_TABLE_DIALOG.REGENERATE_TITLE' : this.dialogTitle;

    const { id, templateName, previewPictureFileUrl, defaultRound: testRound, roundEnabled: isRoundEnabled } = this.resultTables[0] || {};

    this.hasTestRound = isRoundEnabled || true;
    this.testRound = testRound || 0;

    if (this.resultTables.length > 1) {
      this.templateDropdown = this.resultTables.map(
        (table): ISimpleSelectItem => ({
          id: table.id,
          name: table.templateName,
          level: 0,
        })
      );

      this.selectedTemplate = id;
      this.selectedTemplateId = id;
    } else {
      this.selectedTemplateName = templateName;
      this.selectedTemplateId = id;
      this.previewImage = [
        {
          url: previewPictureFileUrl?.originalUrl || '',
        },
      ];

      if (this.resultTables.length === 1) {
        const { id, defaultRound: testRound, roundEnabled: isRoundEnabled, resultTableObjectType } = this.resultTables[0] || {};

        this.selectedTemplateId = id || '';
        this.hasTestRound = isRoundEnabled || false;
        this.testRound = testRound || 0;
        this.resultTableObjectType = resultTableObjectType as 'TEST_POINT' | 'STYLE';
      }
    }

    this.loadStyleData();
  }

  public loadStyleData(): void {
    forkJoin({
      // eslint-disable-next-line rxjs/finnish
      existStyleGroups: this._testResultService.getExistStyleGroup$(this._orderTestId),
      // eslint-disable-next-line rxjs/finnish
      styleInfo: this._testAssignmentService.getStyleInfo$(this._orderId),
    })
      .pipe(untilDestroyed(this))
      .subscribe({
        next: ({ existStyleGroups, styleInfo }): void => {
          if (existStyleGroups?.length) {
            this.styleGroups = existStyleGroups.map((item): IStyleGroup => {
              return {
                id: item.id,
                groupName: item.groupName,
                styleIds: item.styles?.map((style): string => style.id) || [],
              };
            });

            // check all styles exist in the styleGroups,if not ,will be added into first groups
            this._checkAndAddMissingStyles(styleInfo);
          } else {
            this.styleGroups = [
              {
                id: '',
                groupName: 'Style group 1', // TODO
                styleIds: styleInfo?.map((item): string => item.id) || [],
              },
            ];
          }

          this.styleInfoMap = new Map<string, string>(styleInfo?.map((item): [string, string] => [item.id, item.sampleNumber]));

          this._changeDetectorRef.markForCheck();
        },
      });
  }

  public onStyleGroupChange(updatedGroups: IStyleGroup[]): void {
    this.styleGroups = updatedGroups;
  }

  public onSelectChange(event: string): void {
    const selectedTable = this.resultTables.find((table): boolean => table.id === event);
    const { id, previewPictureFileUrl, defaultRound: testRound, roundEnabled: isRoundEnabled, resultTableObjectType } = selectedTable || {};

    this.selectedTemplate = id || '';
    this.selectedTemplateId = id || '';
    this.hasTestRound = isRoundEnabled || false;
    this.testRound = testRound || 0;
    this.resultTableObjectType = resultTableObjectType as 'TEST_POINT' | 'STYLE';

    if (previewPictureFileUrl?.originalUrl) {
      this.previewImage = [
        {
          url: previewPictureFileUrl.originalUrl,
        },
      ];
    } else {
      this.previewImage = [];
    }

    this._changeDetectorRef.detectChanges();
  }

  public close(): void {
    this._dialogRef.close(false);
  }

  public submit(): void {
    // Validate style groups if resultTableObjectType is 'STYLE'
    if (this.resultTableObjectType === 'STYLE') {
      const hasEmptyStyleGroup = this.styleGroups.some((group): boolean => group.styleIds.length === 0);

      if (hasEmptyStyleGroup) {
        const errorMessage = this._translateService.instant('QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.STYLE_GROUP_EMPTY_ERROR') as string;

        this._appSnackbarService.showSnackbar(errorMessage, EQimaSnackbarType.ERROR, 3000);

        return;
      }
    }

    this.isLoading = true;
    const template = this.resultTables.find((table): boolean => table.id === this.selectedTemplateId);

    if (this._orderTestId && template) {
      this._testResultService
        .bindTemplate$(this._orderTestId, {
          reportTemplateId: template.templateId ?? '',
          testRound: this.hasTestRound ? this.testRound : null,
          styleGroupList: this.styleGroups,
          testId: this.testId,
        })
        .pipe(untilDestroyed(this))
        .subscribe({
          next: (): void => {
            this.isLoading = false;
            this._subscribeService.setData({ refreshMenu: true });
            this._dialogRef.close(true);
            this._changeDetectorRef.detectChanges();
          },
          error: (): void => {
            this.isLoading = false;
            this._changeDetectorRef.detectChanges();
          },
        });
    } else {
      this.isLoading = false;
      this._changeDetectorRef.detectChanges();
    }
  }

  public inputNumberChange($event: Event): void {
    const input = ($event.target as HTMLInputElement).value as unknown as number;

    if (input > this.inputNumberMax) {
      this.testRound = this.inputNumberMax;
    } else if (input < this.inputNumberMin) {
      this.testRound = this.inputNumberMin;
    }
  }

  private _checkAndAddMissingStyles(styleInfo: IStyleInfo[] | null): void {
    if (styleInfo?.length && this.styleGroups.length > 0) {
      const existingStyleIds = new Set<string>();

      this.styleGroups.forEach((group): void => {
        group.styleIds.forEach((styleId): void => {
          existingStyleIds.add(styleId);
        });
      });

      const missingStyleIds = styleInfo.filter((style): boolean => !existingStyleIds.has(style.id)).map((style): string => style.id);

      if (missingStyleIds.length > 0) {
        this.styleGroups[0].styleIds.push(...missingStyleIds);
      }
    }
  }
}
