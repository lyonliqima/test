import { SelectReportsModalComponent, ISelectReportsModalData } from './select-reports-modal.component';
import { IFirstPage } from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/interfaces/order-detail.interface';
import { DialogRef } from '@qsp-ui-library/components/modal/shared/classes/dialog.ref';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import { TranslateModule } from '@ngx-translate/core';
import { EQimaCheckboxState } from '@qima/ngx-qima';
import { AngularSvgIconModule } from 'angular-svg-icon';

describe('SelectReportsModalComponent', () => {
  let spectator: Spectator<SelectReportsModalComponent>;
  let component: SelectReportsModalComponent;

  const mockDialogRef = {
    close: jest.fn(),
  };

  const mockQimaButtonService = {
    buttonStyle: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      PRIMARY: 'primary',
      // eslint-disable-next-line @typescript-eslint/naming-convention
      SECONDARY: 'secondary',
    },
    buttonIconStyle: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      TERTIARY: 'tertiary',
    },
    buttonSize: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      LARGE: 'large',
    },
  };

  const mockQimaIconService = {
    iconName: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      CLOSE: 'close',
    },
  };

  const mockReports: IFirstPage[] = [
    {
      id: 'report1',
      reportName: 'Test Report 1',
      orderId: 'order1',
    } as IFirstPage,
    {
      id: 'report2',
      reportName: 'Test Report 2',
      orderId: 'order1',
    } as IFirstPage,
  ];

  const mockDialogData: ISelectReportsModalData = {
    reports: mockReports,
    title: 'Select Reports',
  };

  const createComponent = createComponentFactory({
    component: SelectReportsModalComponent,
    imports: [HttpClientTestingModule, TranslateModule.forRoot(), AngularSvgIconModule.forRoot()],
    providers: [
      {
        provide: DialogRef,
        useValue: mockDialogRef,
      },
      {
        provide: DIALOG_DATA,
        useValue: mockDialogData,
      },
      {
        provide: QimaButtonService,
        useValue: mockQimaButtonService,
      },
      {
        provide: QimaIconService,
        useValue: mockQimaIconService,
      },
    ],
    detectChanges: false,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    spectator = createComponent();
    ({ component } = spectator);
  });

  describe('component initialization', () => {
    it('should create the component', () => {
      expect(component).toBeDefined();
    });

    it('should initialize report items from dialog data', () => {
      spectator.detectChanges();
      expect(component.reportItems).toHaveLength(2);
      expect(component.reportItems[0].report.id).toBe('report1');
      expect(component.reportItems[1].report.id).toBe('report2');
    });

    it('should initialize all reports as checked by default', () => {
      spectator.detectChanges();
      expect(component.reportItems[0].checked).toBe(EQimaCheckboxState.CHECKED);
      expect(component.reportItems[1].checked).toBe(EQimaCheckboxState.CHECKED);
    });

    it('should set header checkbox to checked when all items are checked', () => {
      spectator.detectChanges();
      expect(component.headerCheckboxState).toBe(EQimaCheckboxState.CHECKED);
    });
  });

  describe('selectedCount getter', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should return correct count of selected reports', () => {
      expect(component.selectedCount).toBe(2);

      component.reportItems[0].checked = EQimaCheckboxState.UNCHECKED;
      expect(component.selectedCount).toBe(1);
    });

    it('should return 0 when no reports are selected', () => {
      component.reportItems.forEach(item => {
        item.checked = EQimaCheckboxState.UNCHECKED;
      });
      expect(component.selectedCount).toBe(0);
    });
  });

  describe('isNextDisabled getter', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should return false when at least one report is selected', () => {
      expect(component.isNextDisabled).toBe(false);
    });

    it('should return true when no reports are selected', () => {
      component.reportItems.forEach(item => {
        item.checked = EQimaCheckboxState.UNCHECKED;
      });
      expect(component.isNextDisabled).toBe(true);
    });
  });

  describe('onHeaderCheckboxClick', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should deselect all when all are selected', () => {
      component.onHeaderCheckboxClick();

      expect(component.headerCheckboxState).toBe(EQimaCheckboxState.UNCHECKED);
      expect(component.reportItems.every(item => item.checked === EQimaCheckboxState.UNCHECKED)).toBe(true);
    });

    it('should select all when none are selected', () => {
      component.headerCheckboxState = EQimaCheckboxState.UNCHECKED;
      component.reportItems.forEach(item => {
        item.checked = EQimaCheckboxState.UNCHECKED;
      });

      component.onHeaderCheckboxClick();

      expect(component.headerCheckboxState).toBe(EQimaCheckboxState.CHECKED);
      expect(component.reportItems.every(item => item.checked === EQimaCheckboxState.CHECKED)).toBe(true);
    });
  });

  describe('onReportCheckboxClick', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should toggle individual report checkbox', () => {
      component.onReportCheckboxClick(0);
      expect(component.reportItems[0].checked).toBe(EQimaCheckboxState.UNCHECKED);

      component.onReportCheckboxClick(0);
      expect(component.reportItems[0].checked).toBe(EQimaCheckboxState.CHECKED);
    });

    it('should update header checkbox to partially checked', () => {
      component.onReportCheckboxClick(0);
      expect(component.headerCheckboxState).toBe(EQimaCheckboxState.PARTIALLY_CHECKED);
    });

    it('should update header checkbox to unchecked when all deselected', () => {
      component.onReportCheckboxClick(0);
      component.onReportCheckboxClick(1);
      expect(component.headerCheckboxState).toBe(EQimaCheckboxState.UNCHECKED);
    });
  });

  describe('onCancel', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should close dialog without result', () => {
      component.onCancel();
      expect(mockDialogRef.close).toHaveBeenCalledWith();
    });
  });

  describe('onNext', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should close dialog with selected reports', () => {
      component.onNext();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        selectedReports: mockReports,
      });
    });

    it('should only include checked reports in result', () => {
      component.reportItems[0].checked = EQimaCheckboxState.UNCHECKED;
      component.onNext();

      expect(mockDialogRef.close).toHaveBeenCalledWith({
        selectedReports: [mockReports[1]],
      });
    });
  });

  describe('closeDialog', () => {
    beforeEach(() => {
      spectator.detectChanges();
    });

    it('should close dialog', () => {
      component.closeDialog();
      expect(mockDialogRef.close).toHaveBeenCalled();
    });
  });
});
