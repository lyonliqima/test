import { ITestPageHeaderButton } from '@qima-labs/app/pages/report-generation/shared/models/test-page-header.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';

/**
 * Abstract base component for test result pages
 * Provides shared actionMap for button configurations
 */
export abstract class AbstractTestResultComponent {
  public readonly actionMap: Map<string, ITestPageHeaderButton> = new Map();

  public constructor(
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService
  ) {
    this._initializeActionMap();
  }

  /**
   * Get action button by key
   * @param {string} key - The action key
   * @returns {ITestPageHeaderButton} The action button configuration
   * @throws {Error} If the action button key is not found
   */
  protected _getActionButton(key: string): ITestPageHeaderButton {
    const button = this.actionMap.get(key);

    if (!button) {
      throw new Error(`Action button with key '${key}' not found`);
    }

    return button;
  }

  /**
   * Initialize the action map with common button configurations
   */
  private _initializeActionMap(): void {
    this.actionMap.set('generateResultTable', {
      id: 'generateResultTable',
      iconName: this.qimaIcon.iconName.TESTS_CHECKLIST,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.GENERATE_RESULT_TABLE',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
    });

    this.actionMap.set('reGenerateResultTable', {
      id: 'reGenerateResultTable',
      iconName: this.qimaIcon.iconName.REPEAT,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.REGENERATE_RESULT_TABLE',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
    });

    this.actionMap.set('uploadResultTable', {
      id: 'uploadResultTable',
      iconName: this.qimaIcon.iconName.UPLOAD,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.TEST.UPLOAD_RESULT_TABLE_FILE',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
    });

    this.actionMap.set('noResultTableNeeded', {
      id: 'noResultTableNeeded',
      iconName: this.qimaIcon.iconName.TEXT,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.NO_RESULT_TABLE_NEEDED',
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
    });

    this.actionMap.set('viewBreakdown', {
      id: 'viewBreakdown',
      iconName: this.qimaIcon.iconName.DOCUMENT,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.UPLOAD_RESULT_TABLE.VIEW_BREAKDOWN',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
    });

    this.actionMap.set('submitForApproval', {
      id: 'submitForApproval',
      iconName: this.qimaIcon.iconName.IMPORT_FROM_FILE,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SUBMIT_FOR_APPROVAL',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.PRIMARY,
    });

    this.actionMap.set('reject', {
      id: 'reject',
      iconName: this.qimaIcon.iconName.CANCEL,
      label: 'QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECT',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.PRIMARY_DESTRUCTIVE,
      permission: ['REPORTGENERATION:RESULTTABLE:APPROVER'],
    });

    this.actionMap.set('rejected', {
      id: 'rejected',
      iconName: this.qimaIcon.iconName.TESTS_CHECKLIST,
      label: 'QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.REJECTED',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY_DESTRUCTIVE,
    });

    this.actionMap.set('approve', {
      id: 'approve',
      iconName: this.qimaIcon.iconName.TICK_CIRCLE,
      label: 'QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.APPROVE',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.PRIMARY_SUCCESS,
      permission: ['REPORTGENERATION:RESULTTABLE:APPROVER'],
    });

    this.actionMap.set('approved', {
      id: 'approved',
      iconName: this.qimaIcon.iconName.TICK_CIRCLE,
      label: 'QIMA-LABS.TEST_RESULT_APPROVAL_PREVIEW.APPROVED',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY_SUCCESS,
    });

    this.actionMap.set('previewResultTable', {
      id: 'previewResultTable',
      iconName: this.qimaIcon.iconName.MATCH_BOTH,
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.PREVIEW_RESULT_TABLE',
      buttonSize: this.qimaButton.buttonSize.SMALL,
      buttonStyle: this.qimaButton.buttonStyle.SECONDARY,
    });
  }
}
