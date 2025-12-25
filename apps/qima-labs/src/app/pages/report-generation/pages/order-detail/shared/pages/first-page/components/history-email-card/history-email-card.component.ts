import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaIconUnit, QimaIconModule, QimaPixelsToEmPipeModule, QimaTooltipDirectiveModule } from '@qima/ngx-qima';

export interface IHistoricalEmailItem {
  createTime: string;
  reportEmail: {
    attachmentMandatory: boolean;
    attachments: IFileResponse[];
    bcc: string | null;
    body: string;
    cc: string | null;
    from: string;
    reportId: string;
    reportName: string;
    subject: string;
    to: string;
  };
  who: string;
}

@Component({
  selector: 'app-history-email-card',
  standalone: true,
  imports: [QimaIconModule, QimaTooltipDirectiveModule, TranslateModule, QimaPixelsToEmPipeModule],
  templateUrl: './history-email-card.component.html',
  styleUrl: './history-email-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoryEmailCardComponent {
  @Input() public historyEmailCardData!: IHistoricalEmailItem;
  @Output() public readonly historyEmailCardAttachmentClick = new EventEmitter<{ attachment: IFileResponse; event: Event }>();
  @Output() public readonly historyEmailCardClick = new EventEmitter<IHistoricalEmailItem>();

  public readonly iconEmUnit: EQimaIconUnit = EQimaIconUnit.EM;

  public constructor(public readonly qimaIcon: QimaIconService) {}

  /**
   * Get the first email address from the 'to' field
   * @returns {string} First email address or empty string
   */
  public get firstToEmail(): string {
    return this._getFirstEmails(this.historyEmailCardData?.reportEmail?.to, 1);
  }

  /**
   * Get the first three email addresses from the 'to' field
   * @returns {string} First three email addresses joined by comma
   */
  public get firstThreeToEmails(): string {
    return this._getFirstEmails(this.historyEmailCardData?.reportEmail?.to, 3);
  }

  /**
   * Get the count of remaining 'to' emails
   * @returns {number} Count of remaining emails
   */
  public get remainingToCount(): number {
    return this._getRemainingCount(this.historyEmailCardData?.reportEmail?.to, 3);
  }

  /**
   * Get tooltip content for remaining 'to' emails
   * @returns {string} Tooltip content with remaining emails
   */
  public get remainingToTooltip(): string {
    return this._getRemainingTooltip(this.historyEmailCardData?.reportEmail?.to, 3);
  }

  /**
   * Get the first email address from the 'cc' field
   * @returns {string} First email address or empty string
   */
  public get firstCcEmail(): string {
    return this._getFirstEmails(this.historyEmailCardData?.reportEmail?.cc, 1);
  }

  /**
   * Get the first three email addresses from the 'cc' field
   * @returns {string} First three email addresses joined by comma
   */
  public get firstThreeCcEmails(): string {
    return this._getFirstEmails(this.historyEmailCardData?.reportEmail?.cc, 3);
  }

  /**
   * Get the count of remaining 'cc' emails
   * @returns {number} Count of remaining emails
   */
  public get remainingCcCount(): number {
    return this._getRemainingCount(this.historyEmailCardData?.reportEmail?.cc, 3);
  }

  /**
   * Get tooltip content for remaining 'cc' emails
   * @returns {string} Tooltip content with remaining emails
   */
  public get remainingCcTooltip(): string {
    return this._getRemainingTooltip(this.historyEmailCardData?.reportEmail?.cc, 3);
  }

  /**
   * Handle card click event
   */
  public onCardClick(): void {
    this.historyEmailCardClick.emit(this.historyEmailCardData);
  }

  /**
   * Handle attachment click event
   * @param {IFileResponse} attachment - The attachment that was clicked
   * @param {Event} event - The click event
   */
  public onAttachmentClick(attachment: IFileResponse, event: Event): void {
    event.stopPropagation();
    this.historyEmailCardAttachmentClick.emit({ attachment, event });
  }

  /**
   * Get the first N email addresses from email string
   * @param {string | null} emailString - Email string separated by comma or semicolon
   * @param {number} count - Number of emails to return
   * @returns {string} First N email addresses joined by comma
   */
  private _getFirstEmails(emailString: string | null, count: number): string {
    const emails = this._parseEmailString(emailString);

    return emails.slice(0, count).join(', ');
  }

  /**
   * Get the count of remaining emails after showing first N
   * @param {string | null} emailString - Email string separated by comma or semicolon
   * @param {number} visibleCount - Number of emails that are visible
   * @returns {number} Count of remaining emails
   */
  private _getRemainingCount(emailString: string | null, visibleCount: number): number {
    const emails = this._parseEmailString(emailString);

    return Math.max(0, emails.length - visibleCount);
  }

  /**
   * Get tooltip content for remaining emails after showing first N
   * @param {string | null} emailString - Email string separated by comma or semicolon
   * @param {number} visibleCount - Number of emails that are visible
   * @returns {string} Tooltip content with remaining emails
   */
  private _getRemainingTooltip(emailString: string | null, visibleCount: number): string {
    const emails = this._parseEmailString(emailString);

    return emails.slice(visibleCount).join(', ');
  }

  /**
   * Parse email string to array
   * @param {string | null} emailString - Email string separated by comma or semicolon
   * @returns {string[]} Array of email addresses
   */
  private _parseEmailString(emailString: string | null): string[] {
    if (!emailString || emailString.trim() === '') {
      return [];
    }

    return emailString
      .split(/[,;]/)
      .map((email: string): string => email.trim())
      .filter((email: string): boolean => email.length > 0);
  }
}
