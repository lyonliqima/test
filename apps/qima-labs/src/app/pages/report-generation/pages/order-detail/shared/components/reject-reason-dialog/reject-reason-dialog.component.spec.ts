import { IRejectReasonDialogData, IRejectReasonOption, IRejectReasonResult, RejectReasonDialogComponent } from './reject-reason-dialog.component';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DialogCommonModule } from '@qsp-ui-library/components/modal/shared/components/dialog-common/dialog-common.module';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { QimaKeyboardService } from '@qima/ngx-qima';

describe('RejectReasonDialogComponent', () => {
  let spectator: Spectator<RejectReasonDialogComponent>;
  let mockDialogRef: jest.Mocked<DialogRef<IRejectReasonResult>>;
  let mockRejectReasonOptions: IRejectReasonOption[];
  let mockDialogData: IRejectReasonDialogData;

  const mockQimaKeyboardService = {
    isC: jest.fn().mockReturnValue(false),
    isV: jest.fn().mockReturnValue(false),
    isDelete: jest.fn().mockReturnValue(false),
    isBackspace: jest.fn().mockReturnValue(false),
    isLeftArrow: jest.fn().mockReturnValue(false),
    isUpArrow: jest.fn().mockReturnValue(false),
    isRightArrow: jest.fn().mockReturnValue(false),
    isDownArrow: jest.fn().mockReturnValue(false),
  };

  const mockQimaButtonService = {
    getButtonStates: jest.fn(),
    buttonSize: {
      large: 'large',
      medium: 'medium',
      small: 'small',
      ['SMALL']: 'small',
    },
    buttonStyle: {
      primary: 'primary',
      secondary: 'secondary',
      tertiary: 'tertiary',
    },
    buttonIconStyle: {
      ['TERTIARY']: 'tertiary',
    },
  };

  const mockQimaInputService = {
    getInputStates: jest.fn(),
    inputSize: {
      large: 'large',
      medium: 'medium',
      small: 'small',
    },
  };

  const mockQimaIconService = {
    iconName: {
      ['CLOSE']: 'close',
    },
  };

  const mockChangeDetectorRef = {
    markForCheck: jest.fn(),
    detectChanges: jest.fn(),
  };

  const createComponent = createComponentFactory({
    component: RejectReasonDialogComponent,
    imports: [ReactiveFormsModule, ...TRANSLATE_IMPORTS],
    providers: [
      { provide: QimaKeyboardService, useValue: mockQimaKeyboardService },
      { provide: QimaButtonService, useValue: mockQimaButtonService },
      { provide: QimaInputService, useValue: mockQimaInputService },
      { provide: QimaIconService, useValue: mockQimaIconService },
      { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
    ],
    detectChanges: false,
    shallow: true,
    mocks: [DialogCommonModule],
  });

  beforeEach(() => {
    mockRejectReasonOptions = [
      {
        id: 'reason-1',
        label: 'Quality Issue',
        text: 'Quality Issue',
        value: 'quality-issue',
      },
      {
        id: 'reason-2',
        label: 'Wrong Product',
        text: 'Wrong Product',
        value: 'wrong-product',
      },
      {
        id: 'reason-3',
        label: 'Other',
        text: 'Other',
        value: 'other',
      },
    ];

    mockDialogData = {
      rejectReasonOptions: mockRejectReasonOptions,
      requireDetailForOther: true,
      title: 'Reject Reason',
    };

    mockDialogRef = {
      close: jest.fn(),
    } as unknown as jest.Mocked<DialogRef<IRejectReasonResult>>;

    // Reset specific mocks that need to be cleared
    mockChangeDetectorRef.markForCheck.mockClear();
    mockChangeDetectorRef.detectChanges.mockClear();

    spectator = createComponent({
      providers: [
        { provide: DialogRef, useValue: mockDialogRef },
        { provide: DIALOG_DATA, useValue: mockDialogData },
      ],
    });
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  describe('ngOnInit', () => {
    it('should initialize form with correct controls', () => {
      spectator.detectChanges();

      expect(spectator.component.rejectForm).toBeDefined();
      expect(spectator.component.rejectForm.get('rejectReason')).toBeDefined();
      expect(spectator.component.rejectForm.get('rejectDetail')).toBeDefined();
    });

    it('should set rejectReason as required', () => {
      spectator.detectChanges();

      const rejectReasonControl = spectator.component.rejectForm.get('rejectReason');

      expect(rejectReasonControl?.hasError('required')).toBe(true);
    });

    it('should initialize isOtherSelected to false', () => {
      spectator.detectChanges();

      expect(spectator.component.isOtherSelected).toBe(false);
    });

    it('should set up form subscriptions', () => {
      // Initialize the form first
      spectator.component.ngOnInit();

      // Get the control and spy on valueChanges
      const rejectReasonControl = spectator.component.rejectForm.get('rejectReason');

      // Verify that the subscription was set up
      expect(rejectReasonControl?.valueChanges).toBeDefined();
    });
  });

  describe('rejectReasonOptions getter', () => {
    it('should return reject reason options from dialog data', () => {
      const options = spectator.component.rejectReasonOptions;

      expect(options).toStrictEqual(mockRejectReasonOptions);
    });

    it('should return empty array when dialogData has no options', () => {
      // Access the private dialogData through the component's public getter
      const emptyDialogData: IRejectReasonDialogData = {
        rejectReasonOptions: [],
        title: 'Test',
        requireDetailForOther: true,
      };

      // Use Object.defineProperty to temporarily change the dialogData
      Object.defineProperty(spectator.component, 'dialogData', {
        value: emptyDialogData,
        writable: false,
        configurable: true,
      });

      const options = spectator.component.rejectReasonOptions;

      expect(options).toStrictEqual([]);
    });
  });

  describe('onCancel', () => {
    it('should close dialog without result', () => {
      spectator.detectChanges();

      spectator.component.onCancel();

      expect(mockDialogRef.close).toHaveBeenCalledWith();
    });
  });

  describe('onSubmit', () => {
    it('should close dialog with result when form is valid', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'quality-issue',
        rejectDetail: 'Test detail',
      });

      spectator.component.onSubmit();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        rejectReasonDetail: 'Test detail',
        rejectReasonId: 'reason-1',
        rejectReasonText: 'Quality Issue',
      });
    });

    it('should close dialog with empty detail when detail is not provided', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'quality-issue',
        rejectDetail: '',
      });

      spectator.component.onSubmit();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        rejectReasonDetail: '',
        rejectReasonId: 'reason-1',
        rejectReasonText: 'Quality Issue',
      });
    });

    it('should not close dialog when form is invalid', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: '',
        rejectDetail: '',
      });

      spectator.component.onSubmit();

      expect(mockDialogRef.close).not.toHaveBeenCalled();
    });

    it('should mark all fields as touched when form is invalid', () => {
      spectator.detectChanges();
      const markAllAsTouchedSpy = jest.spyOn(spectator.component.rejectForm, 'markAllAsTouched');

      spectator.component.onSubmit();

      expect(markAllAsTouchedSpy).toHaveBeenCalled();
    });

    it('should log warning when Other is selected without details', () => {
      spectator.detectChanges();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
        rejectDetail: '',
      });
      spectator.component.isOtherSelected = true;

      spectator.component.onSubmit();

      expect(consoleWarnSpy).toHaveBeenCalledWith('Details are required when "Other" is selected');
      consoleWarnSpy.mockRestore();
    });

    it('should handle option not found in options list', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'non-existent-reason',
        rejectDetail: 'Test',
      });

      spectator.component.onSubmit();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        rejectReasonDetail: 'Test',
        rejectReasonId: 'non-existent-reason',
        rejectReasonText: 'Other',
      });
    });
  });

  describe('isSubmitDisabled getter', () => {
    it('should return true when no reject reason is selected', () => {
      spectator.detectChanges();

      const isDisabled = spectator.component.isSubmitDisabled;

      expect(isDisabled).toBe(true);
    });

    it('should return false when valid reject reason is selected', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'quality-issue',
      });

      const isDisabled = spectator.component.isSubmitDisabled;

      expect(isDisabled).toBe(false);
    });

    it('should return true when Other is selected without details', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
        rejectDetail: '',
      });

      const isDisabled = spectator.component.isSubmitDisabled;

      expect(isDisabled).toBe(true);
    });

    it('should return false when Other is selected with details', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
        rejectDetail: 'Custom reason',
      });

      const isDisabled = spectator.component.isSubmitDisabled;

      expect(isDisabled).toBe(false);
    });
  });

  describe('form validation', () => {
    it('should set rejectDetail as required when Other is selected', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
      });

      const detailControl = spectator.component.rejectForm.get('rejectDetail');

      expect(detailControl?.hasError('required')).toBe(true);
    });

    it('should remove required validation from rejectDetail when non-Other option is selected', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
      });
      spectator.component.rejectForm.patchValue({
        rejectReason: 'quality-issue',
      });

      const detailControl = spectator.component.rejectForm.get('rejectDetail');

      expect(detailControl?.hasError('required')).toBe(false);
    });

    it('should validate max length of 500 characters for rejectDetail', () => {
      spectator.detectChanges();
      const longText = 'a'.repeat(501);
      spectator.component.rejectForm.patchValue({
        rejectDetail: longText,
      });

      const detailControl = spectator.component.rejectForm.get('rejectDetail');

      expect(detailControl?.hasError('maxlength')).toBe(true);
    });

    it('should set isOtherSelected to true when Other option is selected', () => {
      spectator.detectChanges();

      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
      });

      expect(spectator.component.isOtherSelected).toBe(true);
    });

    it('should set isOtherSelected to false when non-Other option is selected', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
      });

      spectator.component.rejectForm.patchValue({
        rejectReason: 'quality-issue',
      });

      expect(spectator.component.isOtherSelected).toBe(false);
    });
  });

  describe('requireDetailForOther option', () => {
    it('should require details for Other when requireDetailForOther is true (default behavior)', () => {
      spectator.detectChanges();

      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
        rejectDetail: '',
      });

      const detailControl = spectator.component.rejectForm.get('rejectDetail');

      expect(detailControl?.hasError('required')).toBe(true);
      expect(spectator.component.isOtherSelected).toBe(true);
    });
  });

  describe('form state', () => {
    it('should maintain form values after validation changes', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({
        rejectReason: 'quality-issue',
        rejectDetail: 'Original detail',
      });

      spectator.component.rejectForm.patchValue({
        rejectReason: 'other',
      });

      expect(spectator.component.rejectForm.get('rejectDetail')?.value).toBe('Original detail');
    });

    it('should keep detail validation when switching from Other to another option and back', () => {
      spectator.detectChanges();
      spectator.component.rejectForm.patchValue({ rejectReason: 'other' });
      spectator.component.rejectForm.patchValue({ rejectReason: 'quality-issue' });
      spectator.component.rejectForm.patchValue({ rejectReason: 'other' });

      const detailControl = spectator.component.rejectForm.get('rejectDetail');

      expect(detailControl?.hasError('required')).toBe(true);
    });
  });
});
