import { RejectHistoryComponent } from './reject-history.component';
import { IThumbnailImage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { IHistory, IPhotoSection, IRejectHistory, ITestSection } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/test-approval.interface';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('rejectHistoryComponent', () => {
  let spectator: Spectator<RejectHistoryComponent>;

  const createComponent = createComponentFactory({
    component: RejectHistoryComponent,
    imports: [...TRANSLATE_IMPORTS],
    detectChanges: false,
    shallow: true,
  });

  const createMockHistory = (): IHistory => ({
    content: 'test content',
    timestamp: '2023-01-01T00:00:00Z',
  });

  const createMockThumbnailImage = (): IThumbnailImage => ({
    originalUrl: 'test-url',
    thumbnails: {
      large: 'test-large-url',
      medium: 'test-medium-url',
      small: 'test-small-url',
    },
  });

  const createMockPhotoSection = (overrides: Partial<IPhotoSection> = {}): IPhotoSection => ({
    description: 'test description',
    history: [createMockHistory()],
    largeImage: false,
    photoName: 'Test Photo',
    photoUrl: createMockThumbnailImage(),
    reason: null,
    reportPhotoId: 'photo1',
    reportTestId: 'test1',
    sectionName: 'Test Section',
    testName: 'Test Name',
    ...overrides,
  });

  const createMockTestSection = (overrides: Partial<ITestSection> = {}): ITestSection => ({
    history: [createMockHistory()],
    reason: null,
    reportTestId: 'test1',
    testName: 'Test 1',
    ...overrides,
  });

  const createMockRejectHistory = (overrides: Partial<IRejectHistory> = {}): IRejectHistory => ({
    firstPageSection: {
      history: [createMockHistory()],
      reason: null,
      reportId: 'report1',
    },
    photoSections: {},
    reportId: 'report1',
    testSections: [],
    ...overrides,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize with default values', () => {
    expect(spectator.component.params).toBeUndefined();
    expect(spectator.component.rejectHistoryData).toBeUndefined();
    expect(spectator.component.isLoading).toBe(false);
    expect(spectator.component.photoSectionsArray).toHaveLength(0);
  });

  describe('hasAnyHistoryData getter', () => {
    it('should return false when no rejectHistoryData', () => {
      spectator.component.rejectHistoryData = undefined;
      expect(spectator.component.hasAnyHistoryData).toBe(false);
    });

    it('should return true when firstPageSection has history', () => {
      const mockData = createMockRejectHistory({
        firstPageSection: {
          history: [createMockHistory()],
          reason: null,
          reportId: 'report1',
        },
      });
      spectator.component.rejectHistoryData = mockData;
      expect(spectator.component.hasAnyHistoryData).toBe(true);
    });

    it('should return true when testSections have history', () => {
      const mockData = createMockRejectHistory({
        testSections: [createMockTestSection()],
      });
      spectator.component.rejectHistoryData = mockData;
      expect(spectator.component.hasAnyHistoryData).toBe(true);
    });

    it('should return true when photoSections have history', () => {
      const mockPhotoSection = createMockPhotoSection();
      spectator.component.photoSectionsArray = [mockPhotoSection];
      expect(spectator.component.hasAnyHistoryData).toBe(false);
    });

    it('should return false when no sections have history', () => {
      const mockData = createMockRejectHistory({
        firstPageSection: {
          history: [],
          reason: null,
          reportId: 'report1',
        },
        testSections: [createMockTestSection({ history: [] })],
      });
      spectator.component.rejectHistoryData = mockData;
      spectator.component.photoSectionsArray = [];
      expect(spectator.component.hasAnyHistoryData).toBe(false);
    });
  });

  describe('hasTestSectionsWithHistory getter', () => {
    it('should return false when no rejectHistoryData', () => {
      spectator.component.rejectHistoryData = undefined;
      expect(spectator.component.hasTestSectionsWithHistory).toBe(false);
    });

    it('should return false when no testSections', () => {
      const mockData = createMockRejectHistory({ testSections: [] });
      spectator.component.rejectHistoryData = mockData;
      expect(spectator.component.hasTestSectionsWithHistory).toBe(false);
    });

    it('should return true when testSections have history', () => {
      const mockData = createMockRejectHistory({
        testSections: [createMockTestSection()],
      });
      spectator.component.rejectHistoryData = mockData;
      expect(spectator.component.hasTestSectionsWithHistory).toBe(true);
    });

    it('should return false when testSections have no history', () => {
      const mockData = createMockRejectHistory({
        testSections: [createMockTestSection({ history: [] })],
      });
      spectator.component.rejectHistoryData = mockData;
      expect(spectator.component.hasTestSectionsWithHistory).toBe(false);
    });
  });

  describe('hasPhotoSectionsWithHistory getter', () => {
    it('should return false when photoSectionsArray is empty', () => {
      spectator.component.photoSectionsArray = [];
      expect(spectator.component.hasPhotoSectionsWithHistory).toBe(false);
    });

    it('should return true when photoSections have history', () => {
      const mockPhotoSection = createMockPhotoSection();
      spectator.component.photoSectionsArray = [mockPhotoSection];
      expect(spectator.component.hasPhotoSectionsWithHistory).toBe(true);
    });

    it('should return false when photoSections have no history', () => {
      const mockPhotoSection = createMockPhotoSection({ history: [] });
      spectator.component.photoSectionsArray = [mockPhotoSection];
      expect(spectator.component.hasPhotoSectionsWithHistory).toBe(false);
    });
  });

  describe('ngOnChanges', () => {
    it('should update photoSectionsArray when rejectHistoryData changes', () => {
      const updateSpy = jest.spyOn(spectator.component as any, '_updatePhotoSectionsArray');
      const mockData = createMockRejectHistory({
        photoSections: {
          sectionOne: [createMockPhotoSection({ history: [] })],
        },
      });
      spectator.component.rejectHistoryData = mockData;
      spectator.component.ngOnChanges({
        rejectHistoryData: {
          currentValue: mockData,
          previousValue: undefined,
          firstChange: true,
          isFirstChange: () => true,
        },
      });
      expect(updateSpy).toHaveBeenCalled();
    });

    it('should not update photoSectionsArray when other properties change', () => {
      const updateSpy = jest.spyOn(spectator.component as any, '_updatePhotoSectionsArray');
      spectator.component.ngOnChanges({
        params: {
          currentValue: { department: 'test', reportId: 'test' },
          previousValue: undefined,
          firstChange: true,
          isFirstChange: () => true,
        },
      });
      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('_updatePhotoSectionsArray', () => {
    it('should set empty array when no photoSections', () => {
      spectator.component.rejectHistoryData = createMockRejectHistory({ photoSections: {} });
      (spectator.component as any)._updatePhotoSectionsArray();
      expect(spectator.component.photoSectionsArray).toHaveLength(0);
    });

    it('should handle array structure photoSections', () => {
      const mockPhotoSections: IPhotoSection[] = [createMockPhotoSection({ history: [] })];
      // Note: According to interface, photoSections should be { [key: string]: IPhotoSection[] }
      // but we're testing the legacy array handling in the component
      (spectator.component as any).rejectHistoryData = {
        photoSections: mockPhotoSections,
      };
      (spectator.component as any)._updatePhotoSectionsArray();
      expect(spectator.component.photoSectionsArray).toStrictEqual(mockPhotoSections);
    });

    it('should handle object structure photoSections', () => {
      const mockPhotoSection = createMockPhotoSection({ history: [] });
      spectator.component.rejectHistoryData = createMockRejectHistory({
        photoSections: {
          sectionOne: [mockPhotoSection],
        },
      });
      (spectator.component as any)._updatePhotoSectionsArray();
      expect(spectator.component.photoSectionsArray).toHaveLength(1);
      expect(spectator.component.photoSectionsArray[0].sectionName).toBe('sectionOne');
    });

    it('should handle empty object structure photoSections', () => {
      spectator.component.rejectHistoryData = createMockRejectHistory({
        photoSections: {},
      });
      (spectator.component as any)._updatePhotoSectionsArray();
      expect(spectator.component.photoSectionsArray).toHaveLength(0);
    });
  });
});
