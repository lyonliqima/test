import { FpSingleTestEditComponent } from './fp-single-test-edit.component';
import { BatchAddFirstPageService } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/services/batch-add-first-page.service';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { AppOverlayService } from '@qsp-ui-library/services/modal-services/app-overlay/app-overlay.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

describe('FpSingleTestEditComponent', () => {
  let component: FpSingleTestEditComponent;
  let fixture: ComponentFixture<FpSingleTestEditComponent>;

  const mockActivatedRoute = {
    parent: {
      params: of({ id: 'test-order-id' }),
      parent: {
        snapshot: {
          params: { id: 'test-order-id' },
        },
      },
    },
    params: of({ reportId: 'test-report-id', testId: 'test-test-id' }),
    snapshot: {
      params: { reportId: 'test-report-id', testId: 'test-test-id' },
    },
  };

  const mockRouter = {
    navigate: jest.fn().mockResolvedValue(true),
    url: '/test-url',
  };

  const mockBatchAddFirstPageService = {
    getTestItemList$: jest.fn().mockReturnValue(of({ data: { listData: [] } })),
    getManualGenerateFirstPageTestList$: jest.fn().mockReturnValue(of({ data: { testList: [] } })),
    patchManualGenerateFirstPageTestList$: jest.fn().mockReturnValue(of({})),
  };

  const mockAppOverlayService = {
    showOverlay: jest.fn(),
    hideOverlay: jest.fn(),
    updateIsLoading: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FpSingleTestEditComponent, ...TRANSLATE_IMPORTS],
      providers: [
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: Router, useValue: mockRouter },
        { provide: BatchAddFirstPageService, useValue: mockBatchAddFirstPageService },
        { provide: AppOverlayService, useValue: mockAppOverlayService },
        QimaIconService,
        QimaInputService,
        QimaButtonService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FpSingleTestEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });
});
