/* eslint-disable @typescript-eslint/naming-convention */
import { TestRejectComponent } from './test-reject.component';
import { OrderDetailService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.service';
import { OrderDetailSubscribeService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/order-detail.subscrible.service';
import { TestApprovalService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/test-approval.sevice';
import { IMyWindow } from '@qsp-ui-library/interfaces/my-window.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { WINDOW } from '@qsp-ui-library/tokens/window.token';
import { ChangeDetectorRef } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { EQimaCheckboxState } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('testRejectComponent', () => {
  let spectator: Spectator<TestRejectComponent>;

  const mockWindow: Partial<IMyWindow> = {
    location: {
      origin: 'http://localhost:4200',
    } as Location,
    open: jest.fn(),
  };

  const createComponent = createComponentFactory({
    component: TestRejectComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      {
        provide: WINDOW,
        useValue: mockWindow,
      },
      {
        provide: OrderDetailService,
        useValue: {
          getTestRejectHistory$: jest.fn().mockReturnValue(of([])),
          getPhotoRejectHistory$: jest.fn().mockReturnValue(of([])),
        },
      },
      {
        provide: TestApprovalService,
        useValue: {
          getDepartmentReports$: jest.fn().mockReturnValue(of({})),
          getRejectReason$: jest.fn().mockReturnValue(of({})),
          saveRejectReason$: jest.fn().mockReturnValue(of(undefined)),
        },
      },
      {
        provide: ChangeDetectorRef,
        useValue: {
          markForCheck: jest.fn(),
          detectChanges: jest.fn(),
        },
      },
      {
        provide: AppOverlayService,
        useValue: {
          updateIsLoading: jest.fn(),
        },
      },
      {
        provide: ActivatedRoute,
        useValue: {
          parent: {
            snapshot: {
              params: {
                id: 'test-order-id',
              },
            },
          },
          snapshot: {
            params: {
              reportId: 'test-report-id',
            },
            queryParams: {
              id: 'test-department',
            },
          },
        },
      },
      {
        provide: Router,
        useValue: {
          navigate: jest.fn(),
        },
      },
      {
        provide: OrderDetailSubscribeService,
        useValue: {
          subscribeOrderDetail$: jest.fn().mockReturnValue(of({})),
          setTestRejectData: jest.fn(),
        },
      },
      {
        provide: FormBuilder,
        useValue: new FormBuilder(),
      },
      {
        provide: QimaButtonService,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        useValue: {
          onLoading: jest.fn(),
          offLoading: jest.fn(),
          // eslint-disable-next-line @typescript-eslint/naming-convention
          buttonSize: {
            LARGE: 'large',
            MEDIUM: 'medium',
            SMALL: 'small',
          },
          // eslint-disable-next-line @typescript-eslint/naming-convention
          buttonStyle: {
            PRIMARY: 'primary',
            SECONDARY: 'secondary',
            TERTIARY: 'tertiary',
          },
          // eslint-disable-next-line @typescript-eslint/naming-convention
          buttonWidth: {
            MIN: 'min',
            MAX: 'max',
            AUTO: 'auto',
          },
        },
      },
    ],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize form correctly', () => {
    expect(spectator.component.rejectForm).toBeDefined();
    expect(spectator.component.rejectForm.get('firstPageSection')).toBeDefined();
    expect(spectator.component.rejectForm.get('testSections')).toBeDefined();
    expect(spectator.component.rejectForm.get('photoSections')).toBeDefined();
  });

  it('should handle checkbox change correctly when checked', () => {
    spectator.component.rejectForm.patchValue({
      firstPageSection: { isShowRejectReason: EQimaCheckboxState.CHECKED },
    });

    spectator.component.onCheckboxChange();

    expect(spectator.component.isShowRejectReason).toBe(true);
  });

  it('should handle checkbox change correctly when unchecked', () => {
    spectator.component.rejectForm.patchValue({
      firstPageSection: { isShowRejectReason: EQimaCheckboxState.UNCHECKED },
    });

    spectator.component.onCheckboxChange();

    expect(spectator.component.isShowRejectReason).toBe(false);
  });

  it('should clear reason field when checkbox is unchecked', () => {
    // First set some reason text
    spectator.component.rejectForm.patchValue({
      firstPageSection: {
        reason: 'Some reject reason',
        isShowRejectReason: EQimaCheckboxState.UNCHECKED,
      },
    });

    spectator.component.onCheckboxChange();

    expect(spectator.component.rejectForm.get('firstPageSection.reason')?.value).toBe('');
    expect(spectator.component.isShowRejectReason).toBe(false);
  });

  it('should handle test section checkbox state change correctly', () => {
    spectator.component.testSections = [
      { reportTestId: '1', testName: 'Test 1', reason: null, history: null },
      { reportTestId: '2', testName: 'Test 2', reason: null, history: null },
    ];

    spectator.component.selectedTestSections.add('1');
    (spectator.component as any)._updateHeaderCheckboxState();

    expect(spectator.component.headerCheckboxState).toBeDefined();
  });

  it('should handle photo section checkbox state change correctly', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];

    spectator.component.selectedPhotoSections.add('1');
    (spectator.component as any)._updatePhotoHeaderCheckboxState();

    expect(spectator.component.photoHeaderCheckboxState).toBeDefined();
  });

  it('should submit reject form correctly', () => {
    // eslint-disable-next-line jest/prefer-spy-on
    (spectator.component as any)._saveRejectReason = jest.fn();

    spectator.component['_orderId'] = 'test-order-id';
    spectator.component['_reportId'] = 'test-report-id';
    spectator.component['_department'] = 'test-department';

    spectator.component.onSubmitClick();

    expect((spectator.component as any)._saveRejectReason).toHaveBeenCalledWith('test-report-id', 'TEST-DEPARTMENT', expect.any(Object));
  });

  it('should return correct test sections count', () => {
    spectator.component.testSections = [
      { reportTestId: '1', testName: 'Test 1', reason: null, history: null },
      { reportTestId: '2', testName: 'Test 2', reason: null, history: null },
    ];

    expect(spectator.component.testSectionsCount).toBe(2);
  });

  it('should return correct photo sections count', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];

    expect(spectator.component.photoSectionsCount).toBe(1);
  });

  it('should handle ngOnInit correctly', () => {
    // eslint-disable-next-line jest/prefer-spy-on
    (spectator.component as any)._init = jest.fn();

    spectator.component.ngOnInit();

    expect(spectator.component['_orderId']).toBe('test-order-id');
    expect((spectator.component as any)._init).toHaveBeenCalled();
  });

  it('should handle ngOnDestroy correctly', () => {
    const subscribeServiceSpy = jest.spyOn(spectator.inject(OrderDetailSubscribeService), 'setTestRejectData');

    spectator.component.ngOnDestroy();

    expect(subscribeServiceSpy).toHaveBeenCalledWith(undefined);
  });

  it('should toggle checkbox on label click', () => {
    spectator.component.rejectForm.patchValue({
      firstPageSection: { isShowRejectReason: EQimaCheckboxState.UNCHECKED },
    });

    spectator.component.onLabelClick();

    expect(spectator.component.rejectForm.get('firstPageSection.isShowRejectReason')?.value).toBe(EQimaCheckboxState.CHECKED);
    expect(spectator.component.isShowRejectReason).toBe(true);
  });

  it('should handle header checkbox click to select all', () => {
    spectator.component.testSections = [
      { reportTestId: '1', testName: 'Test 1', reason: null, history: null },
      { reportTestId: '2', testName: 'Test 2', reason: null, history: null },
    ];
    (spectator.component as any)._initializeTestSectionsForm();

    spectator.component.onHeaderCheckboxClick();

    expect(spectator.component.selectedTestSections.size).toBe(2);
    expect(spectator.component.headerCheckboxState).toBe(EQimaCheckboxState.CHECKED);
  });

  it('should handle header checkbox click to unselect all', () => {
    spectator.component.testSections = [
      { reportTestId: '1', testName: 'Test 1', reason: null, history: null },
      { reportTestId: '2', testName: 'Test 2', reason: null, history: null },
    ];
    (spectator.component as any)._initializeTestSectionsForm();
    spectator.component.selectedTestSections.add('1');
    spectator.component.selectedTestSections.add('2');

    spectator.component.onHeaderCheckboxClick();

    expect(spectator.component.selectedTestSections.size).toBe(0);
    expect(spectator.component.headerCheckboxState).toBe(EQimaCheckboxState.UNCHECKED);
  });

  it('should check if test section is selected', () => {
    spectator.component.testSections = [{ reportTestId: '1', testName: 'Test 1', reason: null, history: null }];
    (spectator.component as any)._initializeTestSectionsForm();
    spectator.component.selectedTestSections.add('1');
    spectator.component.testSectionsFormArray.at(0).patchValue({ isSelected: EQimaCheckboxState.CHECKED });

    expect(spectator.component.isTestSectionSelected('1')).toBe(true);
    expect(spectator.component.isTestSectionSelected('2')).toBe(false);
  });

  it('should check if photo section is selected', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    (spectator.component as any)._initializePhotoSectionsForm();
    spectator.component.selectedPhotoSections.add('1');
    spectator.component.photoSectionsFormArray.at(0).patchValue({ isSelected: EQimaCheckboxState.CHECKED });

    expect(spectator.component.isPhotoSectionSelected('1')).toBe(true);
    expect(spectator.component.isPhotoSectionSelected('2')).toBe(false);
  });

  it('should handle photo header checkbox click to select all', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
          {
            reportPhotoId: '2',
            photoName: 'Photo 2',
            testName: 'Test 2',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url-2' },
            reportTestId: 'test-id-2',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    (spectator.component as any)._initializePhotoSectionsForm();

    spectator.component.onPhotoHeaderCheckboxClick();

    expect(spectator.component.selectedPhotoSections.size).toBe(2);
    expect(spectator.component.photoHeaderCheckboxState).toBe(EQimaCheckboxState.CHECKED);
  });

  it('should handle cancel click', () => {
    const routerSpy = jest.spyOn(spectator.inject(Router), 'navigate').mockResolvedValue(true);
    spectator.component['_orderId'] = 'test-order-id';

    spectator.component.onCancelClick();

    expect(routerSpy).toHaveBeenCalled();
  });

  it('should get test section history correctly', () => {
    spectator.component.testSections = [{ reportTestId: '1', testName: 'Test 1', reason: null, history: [{ content: 'Test', timestamp: '2023-01-01' }] }];
    (spectator.component as any)._initializeTestSectionsForm();

    const history = spectator.component.getTestSectionHistory('1');

    expect(history).toHaveLength(1);
  });

  it('should get photo section history correctly', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: [{ content: 'Test', timestamp: '2023-01-01' }],
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    (spectator.component as any)._initializePhotoSectionsForm();

    const history = spectator.component.getPhotoSectionHistory('1');

    expect(history).toHaveLength(1);
  });

  it('should return empty array for non-existent test section history', () => {
    spectator.component.testSections = [];

    const history = spectator.component.getTestSectionHistory('non-existent');

    expect(history).toHaveLength(0);
  });

  it('should return empty array for non-existent photo section history', () => {
    spectator.component.photoGroups = [];

    const history = spectator.component.getPhotoSectionHistory('non-existent');

    expect(history).toHaveLength(0);
  });

  it('should get first page history correctly', () => {
    spectator.component.rejectForm.patchValue({
      firstPageSection: {
        history: [{ content: 'Test', timestamp: '2023-01-01' }],
      },
    });

    const history = spectator.component.firstPageHistory;

    expect(history).toHaveLength(1);
  });

  it('should handle test section checkbox change', () => {
    spectator.component.testSections = [{ reportTestId: '1', testName: 'Test 1', reason: null, history: null }];
    (spectator.component as any)._initializeTestSectionsForm();

    spectator.component.testSectionsFormArray.at(0).patchValue({ isSelected: EQimaCheckboxState.CHECKED });
    spectator.component.onTestSectionCheckboxChange('1');

    expect(spectator.component.selectedTestSections.has('1')).toBe(true);
  });

  it('should handle test section label click', () => {
    spectator.component.testSections = [{ reportTestId: '1', testName: 'Test 1', reason: null, history: null }];
    (spectator.component as any)._initializeTestSectionsForm();

    spectator.component.onTestSectionLabelClick('1');

    expect(spectator.component.selectedTestSections.has('1')).toBe(true);
  });

  it('should handle photo section checkbox change', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    (spectator.component as any)._initializePhotoSectionsForm();

    spectator.component.photoSectionsFormArray.at(0).patchValue({ isSelected: EQimaCheckboxState.CHECKED });
    spectator.component.onPhotoSectionCheckboxChange('1');

    expect(spectator.component.selectedPhotoSections.has('1')).toBe(true);
  });

  it('should handle photo section label click', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    (spectator.component as any)._initializePhotoSectionsForm();

    spectator.component.onPhotoSectionLabelClick('1');

    expect(spectator.component.selectedPhotoSections.has('1')).toBe(true);
  });

  it('should return effective photo table header data', () => {
    const headerData = spectator.component.effectivePhotoTableHeaderData;

    expect(headerData).toBeDefined();
    expect(headerData.length).toBeGreaterThan(0);
  });

  it('should get test section selected map', () => {
    spectator.component.testSections = [{ reportTestId: '1', testName: 'Test 1', reason: null, history: null }];
    spectator.component.selectedTestSections.add('1');

    const selectedMap = spectator.component.testSectionSelectedMap;

    expect(selectedMap['1']).toBe(true);
  });

  it('should get photo section selected map', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    spectator.component.selectedPhotoSections.add('1');

    const selectedMap = spectator.component.photoSectionSelectedMap;

    expect(selectedMap['1']).toBe(true);
  });

  it('should return partially checked state for header when some tests are selected', () => {
    spectator.component.testSections = [
      { reportTestId: '1', testName: 'Test 1', reason: null, history: null },
      { reportTestId: '2', testName: 'Test 2', reason: null, history: null },
    ];
    spectator.component.selectedTestSections.add('1');
    (spectator.component as any)._updateHeaderCheckboxState();

    expect(spectator.component.headerCheckboxState).toBe(EQimaCheckboxState.PARTIALLY_CHECKED);
  });

  it('should return partially checked state for photo header when some photos are selected', () => {
    spectator.component.photoGroups = [
      {
        sectionName: 'Group 1',
        photos: [
          {
            reportPhotoId: '1',
            photoName: 'Photo 1',
            testName: 'Test 1',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url' },
            reportTestId: 'test-id',
            sectionName: 'Group 1',
          },
          {
            reportPhotoId: '2',
            photoName: 'Photo 2',
            testName: 'Test 2',
            description: '',
            reason: null,
            history: null,
            largeImage: false,
            photoUrl: { originalUrl: 'test-url-2' },
            reportTestId: 'test-id-2',
            sectionName: 'Group 1',
          },
        ],
      },
    ];
    spectator.component.selectedPhotoSections.add('1');
    (spectator.component as any)._updatePhotoHeaderCheckboxState();

    expect(spectator.component.photoHeaderCheckboxState).toBe(EQimaCheckboxState.PARTIALLY_CHECKED);
  });
});
