import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { QimaButtonModule, QimaIconModule } from '@qima/ngx-qima';

/**
 * Component for displaying an attachment file with optional download and delete functionality
 */
@Component({
  selector: 'app-attachment-file-display',
  standalone: true,
  imports: [NgIf, QimaIconModule, QimaButtonModule],
  templateUrl: './attachment-file-display.component.html',
  styleUrl: './attachment-file-display.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttachmentFileDisplayComponent {
  /**
   * @description
   * File name to display
   * @type { string }
   * @default ''
   */
  @Input()
  public attachmentFileDisplayFileName: string = '';

  /**
   * @description
   * File ID for download functionality
   * @type { string }
   * @default ''
   */
  @Input()
  public attachmentFileDisplayFileId: string = '';

  /**
   * @description
   * Whether the component is disabled
   * @type { boolean }
   * @default false
   */
  @Input('attachmentFileDisplayIsDisabled')
  public isDisabled: boolean = false;

  /**
   * @description
   * Whether to show the delete button
   * @type { boolean }
   * @default false
   */
  @Input('attachmentFileDisplayShowDeleteButton')
  public shouldShowDeleteButton: boolean = false;

  /**
   * @description
   * Event emitted when download is clicked
   * @type { EventEmitter<void> }
   */
  @Output()
  public readonly attachmentFileDisplayDownloadClick = new EventEmitter<void>();

  /**
   * @description
   * Event emitted when delete is clicked
   * @type { EventEmitter<void> }
   */
  @Output()
  public readonly attachmentFileDisplayDeleteClick = new EventEmitter<void>();

  public constructor(
    public readonly qimaIcon: QimaIconService,
    public readonly qimaButton: QimaButtonService
  ) {}

  /**
   * Handle download click
   * @public
   */
  public onDownloadClick(): void {
    this.attachmentFileDisplayDownloadClick.emit();
  }

  /**
   * Handle delete click
   * @public
   */
  public onDeleteClick(): void {
    if (!this.isDisabled) {
      this.attachmentFileDisplayDeleteClick.emit();
    }
  }
}
