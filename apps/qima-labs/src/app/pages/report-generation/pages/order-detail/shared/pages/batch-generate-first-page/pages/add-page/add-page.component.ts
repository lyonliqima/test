import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { InstructionService } from '@qima-labs/app/pages/test-assignment/shared/components/instruction/shared/services/instruction.service';
import { ERouters } from '@qima-labs/app/shared/models/enums/routers.enum';
import { LogService } from '@qima-labs/app/shared/services/log-services/log.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaIconName, QimaButtonModule, QimaInputNumberModule } from '@qima/ngx-qima';

@UntilDestroy()
@Component({
  selector: 'app-add-page',
  imports: [CommonModule, ReactiveFormsModule, QimaButtonModule, QimaInputNumberModule, TranslateModule],
  templateUrl: './add-page.component.html',
  styleUrl: './add-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class AddPageComponent implements OnInit {
  /**
   * Form control for page count input
   * @description Controls the number of first pages to generate with validation
   * @type {FormControl<number | null>}
   * @default 1
   */
  public pageCountControl: FormControl<number | null> = new FormControl<number | null>(1, [
    Validators.required,
    Validators.min(1),
    Validators.max(20),
    Validators.pattern(/^\d+$/),
  ]);

  public readonly eQimaIconName: typeof EQimaIconName = EQimaIconName;

  private _orderId: string = '';

  public constructor(
    public readonly qimaButton: QimaButtonService,
    public readonly qimaInput: QimaInputService,
    private readonly _activeRouter: ActivatedRoute,
    private readonly _router: Router,
    private readonly _instructionService: InstructionService,
    private readonly _logService: LogService,
    private readonly _orderDetailService: OrderDetailService
  ) {}

  public ngOnInit(): void {
    this._activeRouter.parent?.params.pipe(untilDestroyed(this)).subscribe((params): void => {
      this._orderId = params.id;
      this._getOrderInfo();
    });
  }

  /**
   * Checks if the manual generate button should be disabled
   * @description Button is disabled when form control is invalid or value is null
   * @returns {boolean} True if button should be disabled
   */
  public get isManualGenerateDisabled(): boolean {
    return this.pageCountControl.invalid || this.pageCountControl.value === null;
  }

  /**
   * Gets the error message for page count control
   * @description Returns the appropriate error message based on validation errors
   * @returns {string} The error message translation key
   */
  public get pageCountErrorMessage(): string {
    if (this.pageCountControl.hasError('required')) {
      return 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.PAGE_COUNT_REQUIRED_ERROR';
    }

    if (this.pageCountControl.hasError('min')) {
      return 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.PAGE_COUNT_MIN_ERROR';
    }

    if (this.pageCountControl.hasError('max')) {
      return 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.BATCH_GENERATE_FIRST_PAGE.PAGE_COUNT_MAX_ERROR';
    }

    return '';
  }

  /**
   * Handles auto batch generation per region/country
   * @returns {void}
   */
  public onAutoBatchGenerate(): void {
    void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this._orderId, ERouters.BATCH_GENERATE_FIRST_PAGE_ADD]);
  }

  /**
   * Handles manual generation of first pages
   * @returns {void}
   */
  public onManualGenerate(): void {
    if (this.pageCountControl.valid && this.pageCountControl.value !== null) {
      void this._router.navigate([ERouters.REPORT_GENERATION, ERouters.ORDER_DETAIL, this._orderId, ERouters.BATCH_GENERATE_FIRST_PAGE_ADD], {
        queryParams: { count: this.pageCountControl.value },
      });
    }
  }

  /**
   * Handles keydown event to allow only numeric input and trigger generation on Enter
   * @description Prevents input of non-numeric characters, allowing only digits and control keys. Triggers manual generation when Enter is pressed.
   * @param {KeyboardEvent} event - The keyboard event
   * @returns {void}
   */
  public onKeyDown(event: KeyboardEvent): void {
    const allowedKeys: string[] = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    const isNumberKey: boolean = event.key >= '0' && event.key <= '9';
    const isAllowedKey: boolean = allowedKeys.includes(event.key);
    const isCtrlOrCmd: boolean = event.ctrlKey || event.metaKey;

    if (event.key === 'Enter') {
      event.preventDefault();
      this.onManualGenerate();

      return;
    }

    if (!isNumberKey && !isAllowedKey && !isCtrlOrCmd) {
      event.preventDefault();
    }
  }

  private _getOrderInfo(): void {
    this._orderDetailService
      .getOrderInfoBasicInfo$(this._orderId)
      .pipe(untilDestroyed(this))
      .subscribe((response): void => {
        const { aimsOrderId } = response;

        this._instructionService.updateAIMSOrderId(aimsOrderId);
        this._logService.labsSourceId = this._orderId;
        this._logService.aimsSourceId = aimsOrderId;
      });
  }
}
