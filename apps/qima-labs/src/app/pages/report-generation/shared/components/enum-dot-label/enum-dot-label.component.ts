import { DotLabelComponent } from '@qima-labs/app/shared/components/dot-label/dot-label.component';
import { ICustomizedTableCellComponent } from '@qsp-ui-library/components/table/shared/components/customized-table-cell/shared/interfaces/customized-table-cell.interface';
import { QimaColorService } from '@qsp-ui-library/services/exported-services/qima-color/qima-color.service';
import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges, OnInit, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-enum-dot-label',
  standalone: true,
  imports: [DotLabelComponent, NgClass],
  templateUrl: './enum-dot-label.component.html',
  styleUrl: './enum-dot-label.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EnumDotLabelComponent implements ICustomizedTableCellComponent, OnInit, OnChanges {
  /**
   * @description
   * label
   * @type {string}
   * @default ''
   */
  @Input('enumDotLabel')
  public label: string = '';

  /**
   * @description
   * data for table cell interface compatibility
   * @type {string}
   * @default ''
   */
  @Input('enumDotLabelData')
  public data: string = '';

  /**
   * @description
   * is label wrap
   * @type {boolean}
   * @default true
   */
  @Input('enumDotIsLabelWrap')
  public isWrap: boolean = true;

  public color: string = '';

  public dotColor: string = '';

  private readonly _dictionary: Record<string, string> = {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    NOT_AVAILABLE: 'Not available',
  };

  public constructor(public readonly qimaColor: QimaColorService) {}

  public ngOnInit(): void {
    this._init();
  }

  public ngOnChanges(): void {
    this._init();
  }

  private _init(): void {
    // Use data if available (for table cell usage), otherwise use label
    const labelToUse = this.data || this.label;

    this.label = labelToUse;
    this._getColor(labelToUse);
  }

  private _getColor(label: string): void {
    this.dotColor = '';

    if (
      label === 'AWAITING_SUBMISSION' ||
      label === 'Awaiting submission' ||
      label === 'Awaiting result' ||
      label === 'Generating' ||
      label === 'Awaiting test result' ||
      label === 'READY_TO_GENERATE' ||
      label === 'READY_TO_SEND' ||
      label === 'Ready to send' ||
      label === 'Ready to generate' ||
      label === 'Awaiting confirmation'
    ) {
      this.color = this.qimaColor.pool.POOL_600;
    } else if (
      label === 'UNDER_REVIEW' ||
      label === 'Under technical review' ||
      label === 'AWAITING_RESULT_OR_TECHNICAL_REVIEW' ||
      label === 'AWAITING_FINAL_APPROVAL' ||
      label === 'Awaiting result/technical review' ||
      label === 'Awaiting final approval' ||
      label === 'Under review' ||
      label === 'Generating review file' ||
      label === 'Review file generate failed'
    ) {
      this.color = this.qimaColor.orange.ORANGE_600;
    } else if (
      label === 'First page approved' ||
      label === 'Result submitted' ||
      label === 'FINAL_APPROVED' ||
      label === 'SENT' ||
      label === 'Sent' ||
      label === 'APPROVED' ||
      label === 'Approved' ||
      label === 'Final approved'
    ) {
      this.color = this.qimaColor.kiwi.KIWI_600;
    } else if (
      label === 'Requires resubmission' ||
      label === 'Requires FP resubmission' ||
      label === 'Requires test resubmission' ||
      label === 'GENERATION_FAILED' ||
      label === 'Generation failed' ||
      label === 'Rejected' ||
      label === 'Requires result resubmission'
    ) {
      this.color = this.qimaColor.cherry.CHERRY_600;
    } else if (label === 'NOT_AVAILABLE' || label === 'Not available' || label === 'Initial' || label === 'DEACTIVATED' || label === 'Deactivated') {
      this.label = this._dictionaryLookup(label);
      this.color = this.qimaColor.neutral.NEUTRAL_CARBON;
      this.dotColor = this.qimaColor.neutral.NEUTRAL_SMOKE;
    } else {
      this.color = this.qimaColor.neutral.NEUTRAL_CARBON;
      this.dotColor = this.qimaColor.neutral.NEUTRAL_SMOKE;
    }
  }

  private _dictionaryLookup(label: string): string {
    return this._dictionary[label] || label;
  }
}
