import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, Input, OnInit, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { QimaIconModule } from '@qima/ngx-qima';
import { NgxExtendedPdfViewerModule, NgxExtendedPdfViewerComponent, pdfDefaultOptions, NgxExtendedPdfViewerService, PdfSidebarView } from 'ngx-extended-pdf-viewer';

@Component({
  selector: 'app-pdf-preview',
  standalone: true,
  imports: [CommonModule, TranslateModule, QimaIconModule, NgxExtendedPdfViewerModule],
  templateUrl: './pdf-preview.component.html',
  styleUrls: ['./pdf-preview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfPreviewComponent implements OnInit, OnChanges {
  @ViewChild('pdfViewer') public pdfViewer!: NgxExtendedPdfViewerComponent;

  @Input() public pdfUrl: string = '';

  public isLoading: boolean = true;
  public actualPdfUrl: string = '';
  public activeSidebarView: PdfSidebarView = PdfSidebarView.THUMBS;

  public constructor(
    private readonly _changeDetectorRef: ChangeDetectorRef,
    @Inject(QimaIconService) public readonly qimaIcon: QimaIconService,
    public readonly pdfService: NgxExtendedPdfViewerService
  ) {
    pdfDefaultOptions.assetsFolder = 'assets/ngx-extended-pdf-viewer';
  }

  public ngOnInit(): void {
    if (this.pdfUrl) {
      this.actualPdfUrl = this.pdfUrl;
      this.isLoading = false;
    } else {
      this.isLoading = false;
    }

    this._changeDetectorRef.markForCheck();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['pdfUrl']?.currentValue) {
      this.actualPdfUrl = changes['pdfUrl'].currentValue;
      this.isLoading = false;
      this._changeDetectorRef.markForCheck();
    }
  }
}
