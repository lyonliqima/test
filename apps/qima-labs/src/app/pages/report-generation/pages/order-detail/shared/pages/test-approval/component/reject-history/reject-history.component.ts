import { IPhotoSection, IRejectHistory, ITestSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-approval.interface';
import { EThumbnailSize, ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { LoadingDirective } from '@qsp-ui-library/directives/loading/loading.directive';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { QimaButtonModule, QimaIconModule } from '@qima/ngx-qima';

interface IRejectHistoryParams {
  department: string;
  reportId: string;
}

@Component({
  selector: 'app-reject-history',
  imports: [CommonModule, QimaButtonModule, QimaIconModule, TranslateModule, LoadingDirective, EmptyContentModule, ImagePreviewComponent],
  templateUrl: './reject-history.component.html',
  styleUrl: './reject-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RejectHistoryComponent implements OnChanges {
  /**
   * Parameters containing reportId and department for API request
   * @description Contains reportId and department values from test-approval component
   * @type {IRejectHistoryParams | undefined}
   * @default undefined
   */
  @Input({ alias: 'rejectHistoryParams' }) public params: IRejectHistoryParams | undefined = undefined;

  /**
   * Reject history data to display
   * @description Data received from parent component
   * @type {IRejectHistory | undefined}
   * @default undefined
   */
  @Input({ alias: 'rejectHistoryData' }) public rejectHistoryData: IRejectHistory | undefined = undefined;

  /**
   * Loading state
   * @description Indicates if data is being fetched
   * @type {boolean}
   * @default false
   */
  @Input({ alias: 'isLoading' }) public isLoading: boolean = false;

  /**
   * Cached photo sections array for template iteration
   * @description Converts photoSections object to array for template display
   * @type {IPhotoSection[]}
   * @default []
   */
  public photoSectionsArray: IPhotoSection[] = [];

  protected readonly _thumbnailSize = EThumbnailSize;

  /**
   * @description
   * Handles input changes and updates cached photo sections array
   * @param {SimpleChanges} changes - The changes object
   * @public
   */
  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['rejectHistoryData'] && this.rejectHistoryData) {
      this._updatePhotoSectionsArray();
    }
  }

  /**
   * @description
   * Checks if there is any data with history content
   * @returns {boolean} True if there is any data with history, false otherwise
   * @public
   */
  public get hasAnyHistoryData(): boolean {
    if (!this.rejectHistoryData) {
      return false;
    }

    // Check first page section
    if (this.rejectHistoryData.firstPageSection?.history?.length) {
      return true;
    }

    // Check test sections
    if (this.rejectHistoryData.testSections?.some((section: ITestSection): boolean => !!section.history?.length)) {
      return true;
    }

    // Check photo sections
    if (this.photoSectionsArray.some((section: IPhotoSection): boolean => !!section.history?.length)) {
      return true;
    }

    return false;
  }

  /**
   * @description
   * Checks if there are any test sections with history data
   * @returns {boolean} True if there are test sections with history, false otherwise
   * @public
   */
  public get hasTestSectionsWithHistory(): boolean {
    return !!this.rejectHistoryData?.testSections?.some((section: ITestSection): boolean => !!section.history?.length);
  }

  /**
   * @description
   * Checks if there are any photo sections with history data
   * @returns {boolean} True if there are photo sections with history, false otherwise
   * @public
   */
  public get hasPhotoSectionsWithHistory(): boolean {
    return this.photoSectionsArray.some((section: IPhotoSection): boolean => !!section.history?.length);
  }

  /**
   * Updates the cached photo sections array
   * @description Converts photoSections object to array for template display
   * @private
   */
  private _updatePhotoSectionsArray(): void {
    if (!this.rejectHistoryData?.photoSections) {
      this.photoSectionsArray = [];

      return;
    }

    const { photoSections } = this.rejectHistoryData;
    const photoArray: IPhotoSection[] = [];

    // Handle both old array structure and new object structure
    if (Array.isArray(photoSections)) {
      this.photoSectionsArray = photoSections;

      return;
    }

    // Handle new object structure: { [key: string]: IPhotoSection[] }
    if (typeof photoSections === 'object') {
      Object.keys(photoSections).forEach((sectionName: string): void => {
        const sectionPhotos = photoSections[sectionName];

        if (Array.isArray(sectionPhotos)) {
          sectionPhotos.forEach((photo: IPhotoSection): void => {
            photoArray.push({
              ...photo,
              sectionName, // Ensure sectionName is set from the key
            });
          });
        }
      });
    }

    this.photoSectionsArray = photoArray;
  }
}
