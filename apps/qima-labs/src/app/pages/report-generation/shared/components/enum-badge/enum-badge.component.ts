import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { QimaBadgeService } from '@qsp-ui-library/services/exported-services/qima-badge/qima-badge.service';
import { NgClass, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { EQimaBadgeSize, EQimaBadgeStyle, QimaBadgeModule } from '@qima/ngx-qima';

@Component({
  selector: 'app-enum-badge',
  standalone: true,
  imports: [QimaBadgeModule, NgClass, NgIf],
  templateUrl: './enum-badge.component.html',
  styleUrls: ['./enum-badge.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnumBadgeComponent implements OnChanges {
  /**
   * @description
   * label
   * @type {string}
   * @default ''
   */
  @Input('enumBadgeLabel')
  public label: string = '';

  /**
   * @description
   * style
   * @type {'normal'|'full'}
   * @default 'normal'
   */
  @Input('enumBadgeStyle')
  public enumBadgeStyle: 'normal' | 'full' = 'normal';

  /**
   * @description
   * size
   * @type {EQimaBadgeSize}
   * @default EQimaBadgeSize.MEDIUM
   */
  @Input('enumBadgeSize')
  public enumBadgeSize: EQimaBadgeSize = EQimaBadgeSize.MEDIUM;

  public style: EQimaBadgeStyle = this.qimaBadge.badgeStyle.POOL;

  public errorFull = LOCAL_IMAGES.errorFull;
  public successFull = LOCAL_IMAGES.successFull;

  public constructor(public readonly qimaBadge: QimaBadgeService) {}

  public ngOnChanges(): void {
    this._getColor(this.label);
  }

  private _getColor(label: string): void {
    if (label === 'Pass' || label === 'Pass with information' || label === 'Conditional pass') {
      this.style = this.qimaBadge.badgeStyle.KIWI_LIGHT;
    } else if (
      label === 'Fail' ||
      label === 'Fail with information' ||
      label === 'Fail-accepted' ||
      label === 'Conditional fail' ||
      label === 'Marginal' ||
      label === 'Inconclusive' ||
      label === 'Inconclusive with information'
    ) {
      this.style = this.qimaBadge.badgeStyle.CHERRY_LIGHT;
    } else if (label === 'Not applicable' || label === 'Information only' || label === 'Exempted' || label === 'Quality') {
      this.style = this.qimaBadge.badgeStyle.CLOUD;
    } else {
      // Default to CLOUD style for unknown labels
      this.style = this.qimaBadge.badgeStyle.CLOUD;
    }
  }
}
