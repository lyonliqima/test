/**
 * Report Delivery Method enum - Backend values
 */
export enum EReportDeliveryMethod {
  NO_REPORT_REQUIRED = 'No report required',
  OFFLINE = 'Offline',
  QIMA_LABS = 'QIMAlabs',
}

/**
 * Display labels mapping for Report Delivery Method
 * Maps backend value to frontend display value
 */
export const REPORT_DELIVERY_METHOD_DISPLAY_LABELS: Record<EReportDeliveryMethod, string> = {
  [EReportDeliveryMethod.NO_REPORT_REQUIRED]: 'No report required',
  [EReportDeliveryMethod.QIMA_LABS]: 'Online',
  [EReportDeliveryMethod.OFFLINE]: 'Offline',
};

/**
 * Convert backend value to display value
 * @param {string} backendValue - The backend value (e.g., 'QIMAlabs')
 * @returns {string} The display value (e.g., 'Online')
 */
export function getReportDeliveryMethodDisplayLabel(backendValue: string): string {
  return REPORT_DELIVERY_METHOD_DISPLAY_LABELS[backendValue as EReportDeliveryMethod] || backendValue;
}
