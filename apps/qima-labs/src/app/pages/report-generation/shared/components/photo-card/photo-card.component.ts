import { IReportPhoto } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { DropdownButtonComponent, IDropdownButtonMenuItem } from '@qima-labs/app/shared/components/dropdown-button/dropdown-button.component';
import { IImagePreviewItem, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { LOCAL_IMAGES } from '@qima-labs/app/shared/constants/images.constants';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { EQimaButtonSize, EQimaButtonStyle, QimaIconModule } from '@qima/ngx-qima';

export interface IDragDropEvent {
  draggedPhoto: IReportPhoto;
  sectionName: string;
  targetPhoto: IReportPhoto;
}

@Component({
  selector: 'app-photo-card',
  standalone: true,
  imports: [QimaIconModule, ImagePreviewComponent, NgIf, DropdownButtonComponent],
  templateUrl: './photo-card.component.html',
  styleUrl: './photo-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotoCardComponent implements OnChanges {
  /**
   * @description
   * Single photo data
   * @type {IReportPhoto | null}
   * @default null
   */
  @Input('photoCardData')
  public data: IReportPhoto | null = null;

  /**
   * @description
   * Whether this photo is marked as main photo
   * @type {boolean}
   * @default false
   */
  @Input('photoCardIsMainPhoto')
  public isMainPhoto: boolean = false;

  /**
   * @description
   * Whether to show drag handle (true when there are multiple photos)
   * @type {boolean}
   * @default false
   */
  @Input('photoCardShowDragHandle')
  public shouldShowDragHandle: boolean = false;

  /**
   * @description
   * Section name for drag and drop validation
   * @type {string}
   * @default ''
   */
  @Input('photoCardSectionName')
  public sectionName: string = '';

  /**
   * @description
   * Whether to show thumbnail border and background color
   * @type {boolean}
   * @default true
   */
  @Input('photoCardShowThumbnailBorder')
  public shouldShowThumbnailBorder: boolean = true;

  /**
   * @description
   * Whether to show photo actions dropdown button
   * @type {boolean}
   * @default false
   */
  @Input('photoCardShowActions')
  public shouldShowActions: boolean = false;

  /**
   * @description
   * Menu items for photo action dropdown
   * @type {IDropdownButtonMenuItem[]}
   * @default []
   */
  @Input('photoCardActionMenuItems')
  public actionMenuItems: IDropdownButtonMenuItem[] = [];

  /**
   * @description
   * Event emitted when drag operation starts
   */
  @Output('photoCardDragStart')
  public readonly dragStart = new EventEmitter<{ photo: IReportPhoto; sectionName: string }>();

  /**
   * @description
   * Event emitted when photo is dropped on another photo
   */
  @Output('photoCardDropOn')
  public readonly dropOn = new EventEmitter<IDragDropEvent>();

  /**
   * @description
   * show large icon for photo card
   * @type {boolean}
   * @default false
   */
  @Input('photoCardShowLargeIcon')
  public isShowLargeIcon: boolean = false;

  /**
   * @description
   * Event emitted when a dropdown menu item is clicked
   */
  @Output('photoCardActionClick')
  public readonly actionClick = new EventEmitter<{ menuItem: IDropdownButtonMenuItem; photo: IReportPhoto }>();

  public imageList: IImagePreviewItem[] = [];

  public isDragging: boolean = false;
  public isDragOver: boolean = false;

  public largeIcon = LOCAL_IMAGES.largeIcon;

  @ViewChild(ImagePreviewComponent, { static: false })
  private readonly _imagePreviewComponent!: ImagePreviewComponent;

  public constructor(
    public readonly qimaIcon: QimaIconService,
    private readonly _changeDetectorRef: ChangeDetectorRef
  ) {}

  public get buttonSize(): typeof EQimaButtonSize {
    return EQimaButtonSize;
  }

  public get buttonStyle(): typeof EQimaButtonStyle {
    return EQimaButtonStyle;
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this._updateImageList();
    }
  }

  public onPhotoActionMenuItemClick(item: IDropdownButtonMenuItem): void {
    if (!this.data) {
      return;
    }

    // Emit the action click event to parent component
    this.actionClick.emit({
      menuItem: item,
      photo: this.data,
    });
  }

  public onDragStart(event: DragEvent): void {
    if (!this.data || !this.shouldShowDragHandle) {
      event.preventDefault();

      return;
    }

    this.isDragging = true;

    // Set drag data
    event.dataTransfer!.effectAllowed = 'move';
    event.dataTransfer!.setData(
      'text/plain',
      JSON.stringify({
        photo: this.data,
        sectionName: this.sectionName,
      })
    );

    // Emit drag start event
    this.dragStart.emit({
      photo: this.data,
      sectionName: this.sectionName,
    });
  }

  public onDragEnd(): void {
    this.isDragging = false;
  }

  public onDragEnter(): void {
    if (!this.shouldShowDragHandle) {
      return;
    }

    this.isDragOver = true;
  }

  public onDragLeave(): void {
    this.isDragOver = false;
  }

  public onDragOver(event: DragEvent): void {
    if (!this.data || !this.shouldShowDragHandle) {
      return;
    }

    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }

  public onDrop(event: DragEvent): void {
    if (!this.data || !this.shouldShowDragHandle) {
      return;
    }

    event.preventDefault();
    this.isDragOver = false;

    try {
      const dragData = JSON.parse(event.dataTransfer!.getData('text/plain'));
      const draggedPhoto = dragData.photo as IReportPhoto;
      const draggedSectionName = dragData.sectionName as string;

      // Only allow drops within the same section
      if (draggedSectionName !== this.sectionName) {
        return;
      }

      // Don't drop on self
      if (draggedPhoto.id === this.data.id) {
        return;
      }

      // Emit drop event
      this.dropOn.emit({
        draggedPhoto,
        sectionName: this.sectionName,
        targetPhoto: this.data,
      });
    } catch (error) {
      console.error('Error parsing drag data:', error);
    }
  }

  /**
   * @description
   * Handle click event on photo card content area to trigger image preview
   * @param {MouseEvent} event - Mouse click event
   * @private
   */
  public onPhotoCardContentClick(event: MouseEvent): void {
    // Prevent triggering when drag operations are in progress
    if (this.isDragging || this.isDragOver) {
      return;
    }

    // Prevent triggering if the click is on the actions dropdown
    const target = event.target as HTMLElement;

    if (target?.closest('.photo-card__actions')) {
      return;
    }

    // Prevent triggering if the click is on the drag handle
    if (target?.closest('.photo-card__drag-handle')) {
      return;
    }

    // Trigger image preview if we have valid image data
    if (this.data?.fileUrl && this._imagePreviewComponent) {
      this._imagePreviewComponent.showImage(0);
    }
  }

  private _updateImageList(): void {
    if (!this.data?.fileUrl) {
      this.imageList = [];

      return;
    }

    this.imageList = [
      {
        // url: typeof this.data.fileUrl === 'string' ? this.data.fileUrl : this.data.fileUrl?.originalUrl || '',
        url: this.data.fileUrl,
        alt: this.data.fileName || 'Photo',
        title: this.data.fileName || 'Photo',
      },
    ];

    this._changeDetectorRef.detectChanges();
  }
}
