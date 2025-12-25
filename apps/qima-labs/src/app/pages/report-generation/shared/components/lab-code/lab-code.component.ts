import { ICustomizedTableCellComponent } from '@qsp-ui-library/components/table/shared/components/customized-table-cell/shared/interfaces/customized-table-cell.interface';
import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { QimaTooltipDirectiveModule } from '@qima/ngx-qima';

@Component({
  selector: 'app-lab-code',
  standalone: true,
  imports: [TranslateModule, QimaTooltipDirectiveModule],
  templateUrl: './lab-code.component.html',
  styleUrl: './lab-code.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabCodeComponent implements ICustomizedTableCellComponent, OnInit {
  /**
   * @description
   * the data past from other place
   * @type {string}
   * @default ''
   */
  @Input('LabCodeData')
  public data: string = '';

  /**
   * @description
   * label number
   * @type {string | number}
   * @default 0
   */
  @Input('LabCodeLabelNumber')
  public labelNumber: string | number = 0;

  /**
   * @description
   * label tooltip
   * @type {string}
   * @default ''
   */
  @Input('LabCodeTooltip')
  public labelTooltip: string = '';

  public ngOnInit(): void {
    this._initData();
  }

  private _initData(): void {
    this.labelNumber = this.data.split(',').length;
    this.labelTooltip = this.data.split(',').join('<br/>');
  }
}
