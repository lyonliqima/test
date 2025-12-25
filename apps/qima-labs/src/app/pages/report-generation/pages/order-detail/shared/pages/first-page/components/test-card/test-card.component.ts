import { IDepartmentTest, ITest } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { StyleTextPipe } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pipes/style-text.pipe';
import { EnumDotLabelComponent } from '@qima-labs/app/pages/report-generation/shared/components/enum-dot-label/enum-dot-label.component';
import { QimaButtonIconService } from '@qsp-ui-library/services/exported-services/qima-button-icon/qima-button-icon.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonIconModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';

interface IFormattedTest extends ITest {
  formattedTestPoints: string;
}

@Component({
  selector: 'app-test-card',
  standalone: true,
  imports: [EnumDotLabelComponent, QimaButtonIconModule, TranslateModule, QimaTooltipDirectiveModule, StyleTextPipe],
  templateUrl: './test-card.component.html',
  styleUrl: './test-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('expandCollapse', [
      state(
        'expanded',
        style({
          height: '*',
          opacity: 1,
        })
      ),
      state(
        'collapsed',
        style({
          height: '0px',
          opacity: 0,
        })
      ),
      transition('expanded <=> collapsed', [animate('300ms ease-in-out')]),
    ]),
  ],
})
export class TestCardComponent implements OnChanges {
  /**
   * @description
   * Department test data
   * @type {IDepartmentTest | null}
   * @default null
   */
  @Input('testCardData')
  public data: IDepartmentTest | null = null;

  /**
   * @description
   * Expanded state
   * @type {boolean}
   * @default true
   */
  @Input('testCardIsExpanded')
  public isExpanded: boolean = true;

  /**
   * @description
   * Formatted tests with test points
   * @type {IFormattedTest[]}
   * @default []
   */
  public formattedTests: IFormattedTest[] = [];

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButtonIcon: QimaButtonIconService
  ) {}

  public get expandCollapseState(): string {
    return this.isExpanded ? 'expanded' : 'collapsed';
  }

  public ngOnChanges(): void {
    this._updateFormattedTests();
  }

  public toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  private _updateFormattedTests(): void {
    if (!this.data?.tests) {
      this.formattedTests = [];

      return;
    }

    this.formattedTests = this.data.tests.map(
      (test: ITest): IFormattedTest => ({
        ...test,
        formattedTestPoints: this._formatTestPoints(test.testPoints),
      })
    );
  }

  private _formatTestPoints(testPoints: unknown): string {
    if (!testPoints || !Array.isArray(testPoints) || testPoints.length === 0) {
      return '--';
    }

    // Ensure all elements are IReportTestPoint[]
    const labels: string[] = (testPoints as Array<{ breakdownTestPoint?: string }>).map((p): string => p?.breakdownTestPoint || '').filter((v): v is string => v.length > 0);

    return labels.length ? labels.join(', ') : '--';
  }
}
