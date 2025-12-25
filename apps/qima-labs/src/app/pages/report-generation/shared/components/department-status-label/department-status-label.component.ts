import { ICustomizedTableCellComponent } from '@qsp-ui-library/components/table/shared/components/customized-table-cell/shared/interfaces/customized-table-cell.interface';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-department-status-label',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './department-status-label.component.html',
  styleUrl: './department-status-label.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DepartmentStatusLabelComponent implements ICustomizedTableCellComponent, OnInit {
  /**
   * @description
   * Department status array like ["TEX:Awaiting result/technical review"]
   * @type {string[]}
   * @default []
   */
  @Input('departmentStatusLabelData')
  public data: string[] = [];

  public statusItems: { prefix: string; status: string }[] = [];

  public trackByIndex(index: number): number {
    return index;
  }

  public ngOnInit(): void {
    this._parseStatusLabels();
  }

  private _parseStatusLabels(): void {
    if (!this.data || !Array.isArray(this.data)) {
      this.statusItems = [];

      return;
    }

    // Parse each status string to separate prefix and status text
    this.statusItems = this.data
      .map((status: string): string => status.trim())
      .filter((status: string): boolean => status.length > 0)
      .map((status: string): { prefix: string; status: string } => {
        const colonIndex = status.indexOf(':');

        if (colonIndex !== -1) {
          const prefix = status.substring(0, colonIndex + 1);
          const statusText = status.substring(colonIndex + 1).trim();

          return {
            prefix,
            status: statusText,
          };
        }

        return {
          prefix: '',
          status,
        };
      });
  }
}
