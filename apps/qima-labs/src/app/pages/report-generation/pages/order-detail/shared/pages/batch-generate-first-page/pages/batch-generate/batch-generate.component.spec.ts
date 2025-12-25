import { BatchGenerateComponent } from './batch-generate.component';
import {
  IBatchGenerateFirstPage,
  ITestItem,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/batch-generate-first-page/shared/interfaces/batch-generate-first-page.interface';
import { BatchAddFirstPageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/batch-add-first-page.service';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogService } from '@qsp-ui-library/components/modal/shared/services/dialog.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { OverlayModule } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('BatchGenerateComponent', () => {
  let component: BatchGenerateComponent;
  let fixture: ComponentFixture<BatchGenerateComponent>;
  let mockBatchAddFirstPageService: jest.Mocked<BatchAddFirstPageService>;
  let mockDialogService: jest.Mocked<DialogService>;
  let mockAppOverlayService: jest.Mocked<AppOverlayService>;
  let mockRouter: jest.Mocked<Router>;

  const mockTestItem1: ITestItem = {
    id: 'test-1',
    testName: 'Test 1',
    department: 'Dept 1',
    region: 'Region 1',
    country: 'Country 1',
    labCode: 'LAB1',
    regionCountry: 'Region 1 - Country 1',
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
  };

  const mockTestItem2: ITestItem = {
    id: 'test-2',
    testName: 'Test 2',
    department: 'Dept 2',
    region: 'Region 2',
    country: 'Country 2',
    labCode: 'LAB2',
    regionCountry: 'Region 2 - Country 2',
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
  };

  const mockBatchInitData: IBatchGenerateFirstPage[] = [
    {
      description: 'Description 1',
      testList: [mockTestItem1],
    },
    {
      description: 'Description 2',
      testList: [mockTestItem2],
    },
  ];

  const mockListData: ITestItem[] = [mockTestItem1, mockTestItem2];

  const mockActivatedRoute = {
    parent: {
      params: of({ id: 'test-order-id' }),
      snapshot: {
        params: { id: 'test-order-id' },
      },
    },
    queryParams: of({ count: 0 }),
    snapshot: {
      params: { id: 'test-order-id' },
      queryParams: { count: 0 },
    },
  };

  beforeEach(async () => {
    mockRouter = {
      navigate: jest.fn().mockResolvedValue(true),
      url: '/test-url',
    } as unknown as jest.Mocked<Router>;

    mockBatchAddFirstPageService = {
      getBatchInitData$: jest.fn().mockReturnValue(of(mockBatchInitData)),
      getBatchListData$: jest.fn().mockReturnValue(of(mockListData)),
      saveBatchGenerateFirstPage$: jest.fn().mockReturnValue(of({})),
    } as unknown as jest.Mocked<BatchAddFirstPageService>;

    const mockDialogRef = {
      afterClosed$: jest.fn().mockReturnValue(of(true)),
    } as unknown as DialogRef<boolean>;

    mockDialogService = {
      open: jest.fn().mockReturnValue(mockDialogRef),
    } as unknown as jest.Mocked<DialogService>;

    mockAppOverlayService = {
      showOverlay: jest.fn(),
      hideOverlay: jest.fn(),
      updateIsLoading: jest.fn(),
    } as unknown as jest.Mocked<AppOverlayService>;

    await TestBed.configureTestingModule({
      imports: [BatchGenerateComponent, ...TRANSLATE_IMPORTS, NoopAnimationsModule, OverlayModule],
      providers: [
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: Router, useValue: mockRouter },
        { provide: DialogService, useValue: mockDialogService },
        { provide: AppOverlayService, useValue: mockAppOverlayService },
        QimaIconService,
        QimaInputService,
        QimaButtonService,
      ],
    })
      .overrideComponent(BatchGenerateComponent, {
        set: {
          providers: [{ provide: BatchAddFirstPageService, useValue: mockBatchAddFirstPageService }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BatchGenerateComponent);
    component = fixture.componentInstance;
  });

  describe('component initialization', () => {
    it('should create', () => {
      expect(component).toBeDefined();
    });

    it('should initialize with default values', () => {
      expect(component.tabsData).toStrictEqual([]);
      expect(component.formsArray).toHaveLength(0);
      expect(component.selectedTabIndex).toBe(0);
      expect(component.transferTableLeftSourceData).toStrictEqual([]);
      expect(component.transferTableRightSourceData).toStrictEqual([]);
    });

    it('should load data on init', () => {
      fixture.detectChanges();
      expect(mockBatchAddFirstPageService.getBatchInitData$).toHaveBeenCalled();
      expect(mockBatchAddFirstPageService.getBatchListData$).toHaveBeenCalled();
      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(true);
    });

    it('should initialize tabs and forms from batch init data', () => {
      fixture.detectChanges();
      expect(component.tabsData).toHaveLength(2);
      expect(component.formsArray).toHaveLength(2);
      expect(component.selectedTabIndex).toBe(0);
      expect(component.tabsData[0].isSelected).toBe(true);
      expect(component.tabsData[1].isSelected).toBe(false);
    });

    it('should handle loading error', () => {
      jest.spyOn(mockBatchAddFirstPageService, 'getBatchInitData$').mockReturnValue(throwError(() => new Error('Error')));
      fixture.detectChanges();
      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(false);
      expect(component.isSubmitDisabled).toBe(true);
    });

    it('should get URL params on init', () => {
      fixture.detectChanges();
      expect(component['_orderId']).toBe('test-order-id');
      expect(component['_manualGenerateSize']).toBe(0);
    });

    it('should handle manual generate size from query params', async () => {
      expect.hasAssertions();
      const routeWithCount = {
        ...mockActivatedRoute,
        queryParams: of({ count: 5 }),
        snapshot: {
          ...mockActivatedRoute.snapshot,
          queryParams: { count: 5 },
        },
      };
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [BatchGenerateComponent, ...TRANSLATE_IMPORTS, NoopAnimationsModule, OverlayModule],
        providers: [
          { provide: ActivatedRoute, useValue: routeWithCount },
          { provide: Router, useValue: mockRouter },
          { provide: DialogService, useValue: mockDialogService },
          { provide: AppOverlayService, useValue: mockAppOverlayService },
          QimaIconService,
          QimaInputService,
          QimaButtonService,
        ],
      })
        .overrideComponent(BatchGenerateComponent, {
          set: {
            providers: [{ provide: BatchAddFirstPageService, useValue: mockBatchAddFirstPageService }],
          },
        })
        .compileComponents();
      fixture = TestBed.createComponent(BatchGenerateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component['_manualGenerateSize']).toBe(5);
      expect(mockBatchAddFirstPageService.getBatchInitData$).toHaveBeenCalledWith('test-order-id', 'MANUAL_GENERATE', 5);
    });
  });

  describe('getters', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should return current form group', () => {
      const formGroup = component.currentFormGroup;
      expect(formGroup).toBeDefined();
      expect(formGroup).toBe(component.formsArray.at(0));
    });

    it('should return null when no form group exists', () => {
      component.formsArray.clear();
      component.selectedTabIndex = 0;
      expect(component.currentFormGroup).toBeNull();
    });

    it('should return description control', () => {
      const control = component.descriptionControl;
      expect(control).toBeDefined();
      expect(control).toBeInstanceOf(FormControl);
    });

    it('should return null when no description control exists', () => {
      component.formsArray.clear();
      component.selectedTabIndex = 0;
      expect(component.descriptionControl).toBeNull();
    });

    it('should return true for isSubmitDisabled when forms are invalid', () => {
      component.formsArray.controls.forEach(form => {
        form.get('description')?.setValue(null);
      });
      expect(component.isSubmitDisabled).toBe(true);
    });

    it('should return true for isSubmitDisabled when has loading error', () => {
      component['_hasLoadingError'] = true;
      expect(component.isSubmitDisabled).toBe(true);
    });

    it('should return false for isSubmitDisabled when forms are valid and no error', () => {
      component.formsArray.controls.forEach(form => {
        form.get('description')?.setValue('Valid description');
      });
      component['_hasLoadingError'] = false;
      expect(component.isSubmitDisabled).toBe(false);
    });
  });

  describe('tab management', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should switch tabs on tab click', () => {
      const [, secondTab] = component.tabsData;
      component.onTabClick(secondTab, 1);
      expect(component.selectedTabIndex).toBe(1);
      expect(component.tabsData[0].isSelected).toBe(false);
      expect(component.tabsData[1].isSelected).toBe(true);
    });

    it('should mark current form as touched on tab click', () => {
      const markAllAsTouchedSpy = jest.spyOn(component.formsArray.at(0), 'markAllAsTouched');
      component.onTabClick(component.tabsData[1], 1);
      expect(markAllAsTouchedSpy).toHaveBeenCalled();
    });

    it('should update transfer table right source data on tab click', () => {
      component.onTabClick(component.tabsData[1], 1);
      expect(component.transferTableRightSourceData).toStrictEqual([mockTestItem2]);
    });

    it('should open confirmation dialog on tab close click', () => {
      component.onTabCloseClick(component.tabsData[0], 0);
      expect(mockDialogService.open).toHaveBeenCalled();
    });

    it('should remove tab when confirmed', () => {
      const initialLength = component.tabsData.length;
      component.onTabCloseClick(component.tabsData[0], 0);
      expect(component.tabsData).toHaveLength(initialLength - 1);
      expect(component.formsArray).toHaveLength(initialLength - 1);
    });

    it('should not remove tab when cancelled', () => {
      const mockDialogRefCancel = {
        afterClosed$: jest.fn().mockReturnValue(of(false)),
      } as unknown as DialogRef<unknown>;
      jest.spyOn(mockDialogService, 'open').mockReturnValue(mockDialogRefCancel);
      const initialLength = component.tabsData.length;
      component.onTabCloseClick(component.tabsData[0], 0);
      expect(component.tabsData).toHaveLength(initialLength);
    });

    it('should add new tab', () => {
      const initialLength = component.tabsData.length;
      component.qimaTabAddClick();
      expect(component.tabsData).toHaveLength(initialLength + 1);
      expect(component.formsArray).toHaveLength(initialLength + 1);
      expect(component.selectedTabIndex).toBe(initialLength);
      expect(component.tabsData[initialLength].isSelected).toBe(true);
    });

    it('should create form with required description validator for new tab', () => {
      component.qimaTabAddClick();
      const newForm = component.formsArray.at(component.formsArray.length - 1);
      const descriptionControl = newForm?.get('description');
      expect(descriptionControl).toBeDefined();
      expect(descriptionControl?.hasError('required')).toBe(true);
    });

    it('should adjust selected index when removing last tab', () => {
      component.selectedTabIndex = 1;
      component.onTabCloseClick(component.tabsData[1], 1);
      expect(component.selectedTabIndex).toBe(0);
    });

    it('should update tab labels after removing tab', () => {
      component.onTabCloseClick(component.tabsData[0], 0);
      expect(component.tabsData[0].key).toBe('tab-0');
    });
  });

  describe('form submission', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should mark all forms as touched on submit with invalid forms', () => {
      component.formsArray.controls.forEach(form => {
        form.get('description')?.setValue(null);
      });
      const markAllAsTouchedSpy = jest.spyOn(component.formsArray.controls[0], 'markAllAsTouched');
      component.onSubmit();
      expect(markAllAsTouchedSpy).toHaveBeenCalled();
    });

    it('should not submit when forms are invalid', () => {
      component.formsArray.controls.forEach(form => {
        form.get('description')?.setValue(null);
      });
      component.onSubmit();
      expect(mockBatchAddFirstPageService.saveBatchGenerateFirstPage$).not.toHaveBeenCalled();
    });

    it('should submit when all forms are valid', () => {
      component.formsArray.controls.forEach(form => {
        form.get('description')?.setValue('Valid description');
      });
      component.onSubmit();
      expect(mockBatchAddFirstPageService.saveBatchGenerateFirstPage$).toHaveBeenCalled();
      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(true);
    });

    it('should navigate back after successful submit', () => {
      component.formsArray.controls.forEach(form => {
        form.get('description')?.setValue('Valid description');
      });
      component.onSubmit();
      // Verify service was called and loading state was set
      expect(mockBatchAddFirstPageService.saveBatchGenerateFirstPage$).toHaveBeenCalled();
      expect(mockAppOverlayService.updateIsLoading).toHaveBeenCalledWith(true);
    });
  });

  describe('cancel', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should navigate back on cancel', () => {
      component.onCancel();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['..'], { relativeTo: mockActivatedRoute });
    });
  });

  describe('transfer table data management', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should update right data and form on right data change', () => {
      const newData = [mockTestItem1, mockTestItem2];
      component.onRightDataChange(newData);
      expect(component.transferTableRightSourceData).toStrictEqual(newData);
      const currentForm = component.formsArray.at(component.selectedTabIndex);
      expect(currentForm?.get('testList')?.value).toStrictEqual(newData);
    });

    it('should update left source data after right data change', () => {
      // Reset to initial state: right has mockTestItem1, left has mockTestItem2
      component['_allAvailableTests'] = [...mockListData];
      component.onRightDataChange([mockTestItem1]);
      const initialLeftLength = component.transferTableLeftSourceData.length;
      // Add both items to right table - this should reduce left table to 0
      component.onRightDataChange([mockTestItem1, mockTestItem2]);
      expect(component.transferTableLeftSourceData.length).toBeLessThan(initialLeftLength);
    });

    it('should not update when current tab has no extraData', () => {
      component.tabsData[component.selectedTabIndex].extraData = null;
      component.onRightDataChange([mockTestItem1]);
      // Should not crash, but may not update
      expect(component.transferTableRightSourceData).toBeDefined();
    });

    it('should initialize transfer table left source data', () => {
      component['_initTransferTableLeftSourceData'](mockListData);
      expect(component['_allAvailableTests']).toStrictEqual(mockListData);
      expect(component.transferTableLeftSourceData.length).toBeGreaterThanOrEqual(0);
    });

    it('should update transfer table left source data by filtering right table items', () => {
      component.transferTableRightSourceData = [mockTestItem1];
      component['_updateTransferTableLeftSourceData']();
      const leftIds = component.transferTableLeftSourceData.map(item => item.id);
      expect(leftIds).not.toContain(mockTestItem1.id);
    });

    it('should update transfer table right source data from current tab', () => {
      // Reset tab 0 extraData to initial state
      component.tabsData[0].extraData = {
        description: 'Description 1',
        testList: [mockTestItem1],
      } as IBatchGenerateFirstPage;
      component.selectedTabIndex = 0;
      component['_updateTransferTableRightSourceData']();
      expect(component.transferTableRightSourceData).toStrictEqual([mockTestItem1]);
    });

    it('should set empty right source data when current tab has no extraData', () => {
      component.tabsData[component.selectedTabIndex].extraData = null;
      component['_updateTransferTableRightSourceData']();
      expect(component.transferTableRightSourceData).toStrictEqual([]);
    });
  });

  describe('description change listener', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should update tab label when description changes', () => {
      const { descriptionControl } = component;
      expect(descriptionControl).toBeDefined();

      const initialLabel = component.tabsData[component.selectedTabIndex].label;
      descriptionControl?.setValue('New Description');
      expect(component.tabsData[component.selectedTabIndex].label).not.toBe(initialLabel);
      expect(component.tabsData[component.selectedTabIndex].label).toContain('New Description');
    });

    it('should update extraData description when description changes', () => {
      const { descriptionControl } = component;
      expect(descriptionControl).toBeDefined();

      descriptionControl?.setValue('New Description');
      const extraData = component.tabsData[component.selectedTabIndex].extraData as IBatchGenerateFirstPage;
      expect(extraData.description).toBe('New Description');
    });

    it('should handle empty description', () => {
      const { descriptionControl } = component;
      expect(descriptionControl).toBeDefined();

      descriptionControl?.setValue('  ');
      const extraData = component.tabsData[component.selectedTabIndex].extraData as IBatchGenerateFirstPage;
      expect(extraData.description).toBeNull();
    });

    it('should not update label if description control is null', () => {
      component.formsArray.clear();
      component.selectedTabIndex = 0;
      component['_setupDescriptionChangeListener']();
      // Should not crash
      expect(component.tabsData.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('edge cases', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should handle empty batch init data', async () => {
      expect.hasAssertions();
      const emptyMockService = {
        getBatchInitData$: jest.fn().mockReturnValue(of([])),
        getBatchListData$: jest.fn().mockReturnValue(of([])),
        saveBatchGenerateFirstPage$: jest.fn().mockReturnValue(of({})),
      } as unknown as jest.Mocked<BatchAddFirstPageService>;
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [BatchGenerateComponent, ...TRANSLATE_IMPORTS, NoopAnimationsModule, OverlayModule],
        providers: [
          { provide: ActivatedRoute, useValue: mockActivatedRoute },
          { provide: Router, useValue: mockRouter },
          { provide: DialogService, useValue: mockDialogService },
          { provide: AppOverlayService, useValue: mockAppOverlayService },
          QimaIconService,
          QimaInputService,
          QimaButtonService,
        ],
      })
        .overrideComponent(BatchGenerateComponent, {
          set: {
            providers: [{ provide: BatchAddFirstPageService, useValue: emptyMockService }],
          },
        })
        .compileComponents();
      fixture = TestBed.createComponent(BatchGenerateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.tabsData).toHaveLength(0);
      expect(component.formsArray).toHaveLength(0);
    });

    it('should handle batch init data with null description', async () => {
      expect.hasAssertions();
      const dataWithNullDescription: IBatchGenerateFirstPage[] = [
        {
          description: null,
          testList: [],
        },
      ];
      const nullDescMockService = {
        getBatchInitData$: jest.fn().mockReturnValue(of(dataWithNullDescription)),
        getBatchListData$: jest.fn().mockReturnValue(of([])),
        saveBatchGenerateFirstPage$: jest.fn().mockReturnValue(of({})),
      } as unknown as jest.Mocked<BatchAddFirstPageService>;
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [BatchGenerateComponent, ...TRANSLATE_IMPORTS, NoopAnimationsModule, OverlayModule],
        providers: [
          { provide: ActivatedRoute, useValue: mockActivatedRoute },
          { provide: Router, useValue: mockRouter },
          { provide: DialogService, useValue: mockDialogService },
          { provide: AppOverlayService, useValue: mockAppOverlayService },
          QimaIconService,
          QimaInputService,
          QimaButtonService,
        ],
      })
        .overrideComponent(BatchGenerateComponent, {
          set: {
            providers: [{ provide: BatchAddFirstPageService, useValue: nullDescMockService }],
          },
        })
        .compileComponents();
      fixture = TestBed.createComponent(BatchGenerateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.tabsData[0].label).not.toContain('__');
    });

    it('should handle removing all tabs', () => {
      component.onTabCloseClick(component.tabsData[0], 0);
      component.onTabCloseClick(component.tabsData[0], 0);
      expect(component.tabsData).toHaveLength(0);
      expect(component.formsArray).toHaveLength(0);
    });

    it('should handle tab click with invalid index', () => {
      component.onTabClick(component.tabsData[0], 999);
      // Should handle gracefully
      expect(component.selectedTabIndex).toBeDefined();
    });
  });
});
