import { IStyleGroup } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-page.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonModule, QimaIconModule } from '@qima/ngx-qima';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-style-group-operation',
  standalone: true,
  imports: [CommonModule, DragDropModule, QimaIconModule, TranslateModule, QimaButtonModule],
  templateUrl: './style-group-operation.component.html',
  styleUrls: ['./style-group-operation.component.scss'],
})
export class StyleGroupOperationComponent {
  /**
   * @description
   * Array of style groups containing grouped style information
   * @type { IStyleGroup[] }
   * @default []
   */
  @Input('styleGroupOperationStyleGroups')
  public styleGroups: IStyleGroup[] = [];

  /**
   * @description
   * Map containing style ID to style name mapping for display purposes
   * @type { Map<string, string> }
   * @default new Map<string, string>()
   */
  @Input('styleGroupOperationStyleInfoMap')
  public styleInfoMap: Map<string, string> = new Map<string, string>();

  @Output() public readonly styleGroupChange = new EventEmitter<IStyleGroup[]>();

  // eslint-disable-next-line @typescript-eslint/naming-convention
  public readonly maxStyleGroupNum: number = 10;

  public get styleTotalNum(): number {
    return this.styleGroups.reduce((total, group): number => total + group.styleIds.length, 0);
  }

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService
  ) {}

  public onStyleDrop(event: CdkDragDrop<string[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    }

    this._emitChange();
  }

  public addStyleGroup(): void {
    const newGroup: IStyleGroup = {
      groupName: '',
      styleIds: [],
      id: '',
    };

    this.styleGroups.push(newGroup);
    this._emitChange();
  }

  public deleteStyleGroup(index: number): void {
    if (index === 0) {
      return;
    }

    const groupToDelete = this.styleGroups[index];

    if (groupToDelete.styleIds.length > 0) {
      this.styleGroups[0].styleIds.push(...groupToDelete.styleIds);
    }

    this.styleGroups.splice(index, 1);
    this._emitChange();
  }

  public canDeleteGroup(index: number): boolean {
    return index !== 0; // Style group1 can't be removed
  }

  public getConnectedDropLists(): string[] {
    return this.styleGroups.map((_, index): string => `group-${index}`);
  }

  public trackByGroupIndex(_index: number, item: IStyleGroup): string {
    return item.groupName;
  }

  public trackByStyleIndex(_index: number, item: string): string {
    return item;
  }

  private _emitChange(): void {
    // TODO: i118n for 'Style group'
    this.styleGroups.forEach((item, idx): void => {
      item.groupName = `Style group ${idx + 1}`;
    });

    console.log(this.styleGroups);
    this.styleGroupChange.emit([...this.styleGroups]);
  }
}
