export interface ITestPageHeaderButton {
  buttonSize?: string;
  buttonStyle?: string;
  iconName: string;
  id: string;
  isDisabled?: boolean;
  // when set to true, clicking the button will not trigger any extra actions, such as pop-ups. Currently mainly used in test-result-setup.
  isNoExtraAction?: boolean;
  isVisible?: boolean;
  label: string;
  permission?: string[];
}

export interface ITestPageHeaderData {
  orderId?: string;
  orderTestId: string;
  testId: string;
  testName: string;
  testResultRejectReason?: string | null;
  testResultStatus: number;
  testResultStatusText: string | null;
  workflowStatus?: string;
}
