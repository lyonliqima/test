import { IHistoryEmailPreview } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/history-email-preview-modal/history-email-preview.interface';
import { EmailHtmlStyleService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/email-html-style.service';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { QimaIconModule } from '@qima/ngx-qima';

@UntilDestroy()
@Component({
  selector: 'app-history-email-preview',
  standalone: true,
  imports: [NgFor, NgIf, QimaIconModule, TranslateModule],
  templateUrl: './history-email-preview.component.html',
  styleUrl: './history-email-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoryEmailPreviewComponent implements OnInit, OnDestroy {
  public emailData: IHistoryEmailPreview | undefined = undefined;
  public toEmails: string[] = [];
  public ccEmails: string[] = [];
  public emailBodyHtml = '';

  @ViewChild('emailContentDiv', { static: false }) public emailContentDiv!: ElementRef<HTMLDivElement>;

  private readonly _styleId = 'history-email-preview-styles';

  public constructor(
    @Inject(DIALOG_DATA) public readonly dialogData: IAbstractTableDialog,
    public readonly qimaIcon: QimaIconService,
    private readonly _emailHtmlStyleService: EmailHtmlStyleService,
    private readonly _changeDetectorRef: ChangeDetectorRef
  ) {}

  public ngOnInit(): void {
    this._initializeComponent();
  }

  public ngOnDestroy(): void {
    this._emailHtmlStyleService.removeStyles(this._styleId);
  }

  private _initializeComponent(): void {
    this._loadEmailData();

    if (this.emailData) {
      this._parseEmailAddresses();

      this._injectStyles();

      setTimeout((): void => {
        this._prepareEmailBody();
        this._changeDetectorRef.markForCheck();
      }, 200);
    } else {
      this._changeDetectorRef.markForCheck();
    }
  }

  private _loadEmailData(): void {
    if (this.dialogData?.originData) {
      this.emailData = this.dialogData.originData as unknown as IHistoryEmailPreview;
    }
  }

  private _parseEmailAddresses(): void {
    if (!this.emailData) {
      return;
    }

    this.toEmails = this._emailHtmlStyleService.parseEmailString(this.emailData.reportEmail.to);

    this.ccEmails = this._emailHtmlStyleService.parseEmailString(this.emailData.reportEmail.cc);
  }

  private _injectStyles(): void {
    if (!this.emailData?.reportEmail.body) {
      return;
    }

    this._emailHtmlStyleService.extractAndInjectStyles(this.emailData.reportEmail.body, this._styleId);
  }

  private _prepareEmailBody(): void {
    if (!this.emailData?.reportEmail.body) {
      return;
    }

    const cleanedHtml = this.emailData.reportEmail.body;

    if (this.emailContentDiv) {
      this.emailContentDiv.nativeElement.innerHTML = cleanedHtml;
    }

    this.emailBodyHtml = cleanedHtml;
  }
}
