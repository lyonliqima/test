import { NoResultTableEditModalComponent } from './no-result-table-edit-modal.component';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaInputService } from '@qsp-ui-library/services/exported-services/qima-input/qima-input.service';
import { TRANSLATE_IMPORTS } from '@qsp-ui-library/test/helpers/translate.import';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';

describe('noResultTableEditModalComponent', () => {
  let spectator: Spectator<NoResultTableEditModalComponent>;

  const mockDialogData: IAbstractTableDialog = {
    originData: {
      invoiceNumberOfTest: 5,
      invoiceNumberOfFoc: 2,
      testReportingName: 'Test Report Name',
    },
  } as unknown as IAbstractTableDialog;

  const mockQimaInputService = {
    inputSize: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      SMALL: 'small',
      // eslint-disable-next-line @typescript-eslint/naming-convention
      MEDIUM: 'medium',
      // eslint-disable-next-line @typescript-eslint/naming-convention
      LARGE: 'large',
    },
  };

  const createComponent = createComponentFactory({
    component: NoResultTableEditModalComponent,
    imports: [ReactiveFormsModule, ...TRANSLATE_IMPORTS],
    providers: [{ provide: DIALOG_DATA, useValue: mockDialogData }, { provide: QimaInputService, useValue: mockQimaInputService }, FormBuilder],
    detectChanges: false,
    shallow: true,
  });

  beforeEach(() => {
    spectator = createComponent();
    spectator.detectChanges();
  });

  it('should create', () => {
    expect(spectator.component).toBeDefined();
  });

  it('should initialize form with dialog data', () => {
    expect(spectator.component.formGroup).toBeDefined();
    expect(spectator.component.formGroup.get('invoiceNumberOfTest')?.value).toBe(5);
    expect(spectator.component.formGroup.get('invoiceNumberOfFoc')?.value).toBe(2);
    expect(spectator.component.formGroup.get('testReportingName')?.value).toBe('Test Report Name');
  });

  it('should validate required testReportingName field', () => {
    spectator.component.formGroup.get('testReportingName')?.setValue('');
    expect(spectator.component.formGroup.get('testReportingName')?.valid).toBe(false);
    spectator.component.formGroup.get('testReportingName')?.setValue('Valid Name');
    expect(spectator.component.formGroup.get('testReportingName')?.valid).toBe(true);
  });

  it('should trim whitespace from testReportingName', () => {
    spectator.component.formGroup.get('testReportingName')?.setValue('  Test Name  ');
    expect(spectator.component.formGroup.get('testReportingName')?.value).toBe('Test Name');
  });

  it('should update submitDisabled$ when form validity changes', () => {
    const submitDisabledSpy = jest.spyOn(spectator.component.submitDisabled$, 'next');
    spectator.component.formGroup.get('testReportingName')?.setValue('');
    expect(submitDisabledSpy).toHaveBeenCalledWith(true);
    spectator.component.formGroup.get('testReportingName')?.setValue('Valid Name');
    expect(submitDisabledSpy).toHaveBeenCalledWith(false);
  });
});
