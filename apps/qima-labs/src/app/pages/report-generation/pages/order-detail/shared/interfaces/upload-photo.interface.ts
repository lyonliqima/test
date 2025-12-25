import { IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IImageItem } from '@qima-labs/app/shared/models/interfaces/image-item.interface';

export interface IUploadPhoto extends IImageItem {
  aimsAttachmentId?: string;
  description?: string;
  fileId: string;
  fileName: string;
  fileSize?: number;
  fileUrl: string;
  isLocalUpload?: boolean;
  reportTestId?: string;
  sectionName: string;
  testName?: string;
  upload: boolean;
}

export interface IPanelState {
  customSection: boolean;
  id: string;
  images?: IImageItem[];
  isCollapsed: boolean;
  selectedImageIds?: string[];
  showCustomName: boolean;
  title: string;
}

export interface IUploadPhotoChild {
  children: IUploadPhotoChild[] | null;
  default: boolean;
  fileName: string | null;
  id: string;
  title: string | null;
  url: string | null;
}

export interface IUploadPhotoSection {
  children: IUploadPhotoChild[];
  default: boolean;
  fileName: string | null;
  id: string;
  thumbnailUrls?: IThumbnailImage['thumbnails'];
  title: string;
  url: string | null;
}

export interface IReportTemplate {
  reportTemplateName: string;
  templateFileId: string;
}
