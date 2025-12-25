import { TestResultTableDialogComponent } from './test-result-table-dialog.component';
import { ITestResultTableDialogData } from '../../interfaces/test-page.interface';
import { OrderDetailService } from '../../services/order-detail.service';
import { IAddedLinkedTableData } from '@qima-labs/app/pages/test-set-up/pages/test/shared/pages/test-detail/interfaces/test-detail.interface';
import { ImagePreviewComponent } from '@qima-labs/app/shared/components/image-preview/image-preview.component';
import { EmptyContentModule } from '@qsp-ui-library/components/empty-content/empty-content.module';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaSnackbarService } from '@qima/ngx-qima';
import { of } from 'rxjs';

describe('testResultTableDialogComponent', () => {
  let spectator: Spectator<TestResultTableDialogComponent>;
  let component: TestResultTableDialogComponent;

  const mockDialogRef = {
    close: jest.fn(),
  };

  const mockResultTables: IAddedLinkedTableData[] = [
    {
      id: 'test-id',
      previewPictureFileId: null,
      previewPictureFileUrl: null,
      resultTablePictureFileId: null,
      resultTablePictureFileUrl: 'test-url',
      resultTableWordFileId: null,
      resultTableWordFileUrl: null,
      status: '1' as any,
      templateDescription: 'Test Template Description',
      templateId: 'template-id',
      templateName: 'Test Template',
      testId: 'test-id',
      defaultRound: 1,
      roundEnabled: true,
      resultTableObjectType: '',
    },
  ];

  const mockDialogData: ITestResultTableDialogData = {
    orderId: 'order-123',
    orderTestId: 'order-test-123',
    resultTables: mockResultTables,
    testCategory: 'test-category',
    testId: 'test-id',
    isRegenerate: false,
  };

  const mockQimaInputService = {
    inputBorder: {
      full: 'full',
    },
    inputSize: {
      large: 'large',
    },
  };

  const mockQimaButtonService = {
    buttonSize: {
      large: 'large',
    },
    buttonStyle: {
      primary: 'primary',
      secondary: 'secondary',
      tertiary: 'tertiary',
    },
  };

  const mockChangeDetectorRef = {
    detectChanges: jest.fn(),
  };

  const mockOrderDetailService = {
    bindTemplate$: jest.fn().mockReturnValue(of({})),
  };

  const createComponent = createComponentFactory({
    component: TestResultTableDialogComponent,
    imports: [...TRANSLATE_IMPORTS],
    providers: [
      { provide: DialogRef, useValue: mockDialogRef },
      { provide: DIALOG_DATA, useValue: mockDialogData },
      { provide: QimaButtonService, useValue: mockQimaButtonService },
      { provide: QimaInputService, useValue: mockQimaInputService },
      { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
      { provide: OrderDetailService, useValue: mockOrderDetailService },
      QimaSnackbarService,
    ],
    detectChanges: false,
    shallow: true,
    mocks: [DialogCommonModule, EmptyContentModule, ImagePreviewComponent],
  });

  beforeEach(() => {
    spectator = createComponent();
    ({ component } = spectator);
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should initialize with dialog data', () => {
    component.ngOnInit();
    expect(component.resultTables).toHaveLength(1);
    expect(component.resultTables[0].id).toBe('test-id');
    expect(component.selectedTemplateName).toBe('Test Template');
    expect(component.selectedTemplateId).toBe('test-id');
  });

  it('should close dialog', () => {
    component.close();
    expect(mockDialogRef.close).toHaveBeenCalledWith(false);
  });
});
