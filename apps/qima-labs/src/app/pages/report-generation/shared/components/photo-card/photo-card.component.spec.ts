import { IDragDropEvent, PhotoCardComponent } from './photo-card.component';
import { IReportPhoto } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IImagePreviewItem, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { STORAGE_PROVIDERS } from '@qsp-ui-library/test/helpers/storage.provider';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { NgIf } from '@angular/common';
import { SimpleChanges } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaIconModule } from '@qima/ngx-qima';
import { CookieModule } from 'ngx-cookie';

describe('photoCardComponent', () => {
  let spectator: Spectator<PhotoCardComponent>;

  const mockPhoto: IReportPhoto = {
    fileId: 'test-file-id',
    fileName: 'test-photo.jpg',
    fileUrl: 'https://example.com/test-photo.jpg',
    description: 'Test photo description',
    sectionName: 'test-section',
    id: 'test-photo-id',
  };

  const createComponent = createComponentFactory({
    component: PhotoCardComponent,
    imports: [QimaIconModule, ImagePreviewComponent, NgIf, CookieModule.forRoot(), ...TRANSLATE_IMPORTS],
    providers: [QimaIconService, ...STORAGE_PROVIDERS],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnChanges', () => {
    it('should call _updateImageList when data changes', () => {
      const updateImageListSpy = jest.spyOn(spectator.component as any, '_updateImageList');
      const changes: SimpleChanges = {
        data: {
          currentValue: mockPhoto,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(updateImageListSpy).toHaveBeenCalled();
    });

    it('should not call _updateImageList when other properties change', () => {
      const updateImageListSpy = jest.spyOn(spectator.component as any, '_updateImageList');
      const changes: SimpleChanges = {
        isMainPhoto: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      spectator.component.ngOnChanges(changes);

      expect(updateImageListSpy).not.toHaveBeenCalled();
    });
  });

  describe('onDragStart', () => {
    let mockEvent: DragEvent;

    beforeEach(() => {
      mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          effectAllowed: '',
          setData: jest.fn(),
        },
      } as any;
    });

    it('should prevent default and return early when data is null', () => {
      spectator.component.data = null;
      spectator.component.shouldShowDragHandle = true;

      spectator.component.onDragStart(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(spectator.component.isDragging).toBe(false);
    });

    it('should prevent default and return early when shouldShowDragHandle is false', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = false;

      spectator.component.onDragStart(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(spectator.component.isDragging).toBe(false);
    });

    it('should set drag data and emit dragStart event when conditions are met', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;
      spectator.component.sectionName = 'test-section';
      const dragStartSpy = jest.spyOn(spectator.component.dragStart, 'emit');

      spectator.component.onDragStart(mockEvent);

      expect(spectator.component.isDragging).toBe(true);
      expect(mockEvent.dataTransfer?.effectAllowed).toBe('move');
      expect(mockEvent.dataTransfer?.setData).toHaveBeenCalledWith(
        'text/plain',
        JSON.stringify({
          photo: mockPhoto,
          sectionName: 'test-section',
        })
      );
      expect(dragStartSpy).toHaveBeenCalledWith({
        photo: mockPhoto,
        sectionName: 'test-section',
      });
    });
  });

  describe('onDragEnd', () => {
    it('should set isDragging to false', () => {
      spectator.component.isDragging = true;

      spectator.component.onDragEnd();

      expect(spectator.component.isDragging).toBe(false);
    });
  });

  describe('onDragEnter', () => {
    it('should set isDragOver to true when shouldShowDragHandle is true', () => {
      spectator.component.shouldShowDragHandle = true;

      spectator.component.onDragEnter();

      expect(spectator.component.isDragOver).toBe(true);
    });

    it('should not set isDragOver when shouldShowDragHandle is false', () => {
      spectator.component.shouldShowDragHandle = false;
      spectator.component.isDragOver = false;

      spectator.component.onDragEnter();

      expect(spectator.component.isDragOver).toBe(false);
    });
  });

  describe('onDragLeave', () => {
    it('should set isDragOver to false', () => {
      spectator.component.isDragOver = true;

      spectator.component.onDragLeave();

      expect(spectator.component.isDragOver).toBe(false);
    });
  });

  describe('onDragOver', () => {
    let mockEvent: DragEvent;

    beforeEach(() => {
      mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          dropEffect: '',
        },
      } as any;
    });

    it('should return early when data is null', () => {
      spectator.component.data = null;
      spectator.component.shouldShowDragHandle = true;

      spectator.component.onDragOver(mockEvent);

      expect(mockEvent.preventDefault).not.toHaveBeenCalled();
    });

    it('should return early when shouldShowDragHandle is false', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = false;

      spectator.component.onDragOver(mockEvent);

      expect(mockEvent.preventDefault).not.toHaveBeenCalled();
    });

    it('should prevent default and set drop effect when conditions are met', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;

      spectator.component.onDragOver(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.dataTransfer?.dropEffect).toBe('move');
    });
  });

  describe('onDrop', () => {
    let mockEvent: DragEvent;
    const draggedPhoto: IReportPhoto = {
      fileId: 'dragged-file-id',
      fileName: 'dragged-photo.jpg',
      fileUrl: 'https://example.com/dragged-photo.jpg',
      description: 'Dragged photo description',
      sectionName: 'test-section',
      id: 'dragged-photo-id',
    };

    beforeEach(() => {
      mockEvent = {
        preventDefault: jest.fn(),
        dataTransfer: {
          getData: jest.fn(),
        },
      } as any;
    });

    it('should return early when data is null', () => {
      spectator.component.data = null;
      spectator.component.shouldShowDragHandle = true;

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).not.toHaveBeenCalled();
      expect(spectator.component.isDragOver).toBe(false);
    });

    it('should return early when shouldShowDragHandle is false', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = false;

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).not.toHaveBeenCalled();
      expect(spectator.component.isDragOver).toBe(false);
    });

    it('should emit dropOn event when valid drop occurs', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;
      spectator.component.sectionName = 'test-section';
      spectator.component.isDragOver = true;

      const dragData = {
        photo: draggedPhoto,
        sectionName: 'test-section',
      };
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue(JSON.stringify(dragData));

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(spectator.component.isDragOver).toBe(false);
      expect(dropOnSpy).toHaveBeenCalledWith({
        draggedPhoto,
        sectionName: 'test-section',
        targetPhoto: mockPhoto,
      } as IDragDropEvent);
    });

    it('should not emit dropOn when dragged from different section', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;
      spectator.component.sectionName = 'test-section';

      const dragData = {
        photo: draggedPhoto,
        sectionName: 'different-section',
      };
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue(JSON.stringify(dragData));

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(dropOnSpy).not.toHaveBeenCalled();
    });

    it('should not emit dropOn when dropping on self', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;
      spectator.component.sectionName = 'test-section';

      const dragData = {
        photo: mockPhoto,
        sectionName: 'test-section',
      };
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue(JSON.stringify(dragData));

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(dropOnSpy).not.toHaveBeenCalled();
    });

    it('should handle JSON parse error gracefully', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue('invalid-json');

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error parsing drag data:', expect.any(Error));
      expect(dropOnSpy).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle valid data on drop', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;
      spectator.component.sectionName = 'from-section';

      const dragData = { photo: mockPhoto, sectionName: 'from-section' };
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue(JSON.stringify(dragData));

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.dataTransfer?.getData).toHaveBeenCalledWith('text/plain');
      expect(dropOnSpy).not.toHaveBeenCalled(); // Won't emit because it's dropping on self
    });

    it('should handle invalid data on drop - missing photo', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;

      const dragData = { sectionName: 'from-section' };
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue(JSON.stringify(dragData));

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.dataTransfer?.getData).toHaveBeenCalledWith('text/plain');
      expect(dropOnSpy).not.toHaveBeenCalled();
    });

    it('should handle invalid data on drop - missing sectionName', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;

      const dragData = { photo: mockPhoto };
      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue(JSON.stringify(dragData));

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.dataTransfer?.getData).toHaveBeenCalledWith('text/plain');
      expect(dropOnSpy).not.toHaveBeenCalled();
    });

    it('should handle malformed JSON data on drop', () => {
      spectator.component.data = mockPhoto;
      spectator.component.shouldShowDragHandle = true;

      (mockEvent.dataTransfer?.getData as jest.Mock).mockReturnValue('invalid-json');

      const dropOnSpy = jest.spyOn(spectator.component.dropOn, 'emit');

      spectator.component.onDrop(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.dataTransfer?.getData).toHaveBeenCalledWith('text/plain');
      expect(dropOnSpy).not.toHaveBeenCalled();
    });
  });

  describe('_updateImageList', () => {
    it('should create imageList with photo data when fileUrl exists', () => {
      spectator.component.data = mockPhoto;
      const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      (spectator.component as any)._updateImageList();

      expect(spectator.component.imageList).toHaveLength(1);
      expect(spectator.component.imageList[0]).toStrictEqual({
        url: mockPhoto.fileUrl,
        alt: mockPhoto.fileName,
        title: mockPhoto.fileName,
      } as IImagePreviewItem);
      expect(markForCheckSpy).toHaveBeenCalled();
    });

    it('should use default alt and title when fileName is not provided', () => {
      spectator.component.data = { ...mockPhoto, fileName: '' };
      const markForCheckSpy = jest.spyOn(spectator.component['_changeDetectorRef'], 'detectChanges');

      (spectator.component as any)._updateImageList();

      expect(spectator.component.imageList).toHaveLength(1);
      expect(spectator.component.imageList[0]).toStrictEqual({
        url: mockPhoto.fileUrl,
        alt: 'Photo',
        title: 'Photo',
      } as IImagePreviewItem);
      expect(markForCheckSpy).toHaveBeenCalled();
    });
  });
});
