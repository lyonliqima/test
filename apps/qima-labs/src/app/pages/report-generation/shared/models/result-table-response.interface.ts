export interface IResultTableContent {
  formId: string;
  formInstruction: string;
  formLabel: string;
  formName: string;
  orderTestId: string;
  resultTables: IResultTable[];
  standaloneFields: IStandaloneField[];
  testId: string;
}

export interface IStandaloneField {
  conclusionForField: string | null;
  dataFactors: string[] | null;
  defaultValue: string | null;
  editable: boolean;
  factorFieldValues: IFactorFieldValue[];
  fieldLabel: string;
  fieldName: string;
  fieldOption: IFieldOption | null;
  fieldOptionSource: string | null;
  fieldSeq: number;
  fieldType: string;
  fieldValue: string;
  multilingualLabel: IMultilingualContent;
  multilingualTooltips: IMultilingualContent | null;
  prefilled: boolean | null;
  required: boolean | null;
  style: string | null;
  systemField: string | null;
  tooltips: string;
  uniqueId: string;
  validator: IValidator;
  visible: boolean | null;
}

export interface IResultTable {
  dataCellMatrix: IDataCell[][];
  seq: number;
  tableLabel: string;
  tableName: string;
}

export interface IDataCell {
  classes: { [key: string]: boolean } | null;
  colIndex: number;
  editRowNo?: string;
  extendable: boolean | null;
  factorField: IFactorField | null;
  id: string | null;
  isFactorField: boolean;
  label: string;
  resultField: IResultField | null;
  rowIndex: number;
}

export interface IFactorField {
  extendable: boolean | null;
  factorFieldStatus: string | null;
  factorValueId: string | null;
  fieldLabel: string;
  fieldName: string;
  fieldSeq: number;
  fieldType: string | null;
  fieldValue: string | null;
  isNewRecord: boolean | null;
  multilingualLabel: IMultilingualContent | null;
  multilingualTooltips: IMultilingualContent | null;
  previewMockLabels: string[] | null;
  relatedResultField: IResultField | null;
  style: { [key: string]: [value: string] } | null;
  systemField: string | null;
  tooltips: string;
}

export interface IResultField {
  conclusionForField: string | null;
  dataFactors: string[] | null;
  defaultValue: string | null;
  editable: boolean;
  factorFieldValues?: IFactorFieldValue[];
  fieldLabel: string;
  fieldName: string;
  fieldOption: IFieldOption | null;
  fieldOptionSource: string | null;
  fieldSeq: number;
  fieldType: string;
  fieldValue?: string;
  multilingualLabel: IMultilingualContent | null;
  multilingualTooltips: IMultilingualContent | null;
  prefilled: boolean | null;
  readonly: boolean | null;
  required: boolean | null;
  style: { [key: string]: [value: string] } | null;
  systemField: string | null;
  tooltips: string;
  uniqueId?: string;
  validator: IValidator;
  visible: boolean | null;
}

export interface IMultilingualContent {
  chinese: string;
  english?: string;
  portuguese?: string;
  spanish?: string;
}

export interface IFieldOption {
  optionKey: string | null;
  options: IOption[];
}

export interface IOption {
  optionName: string;
  optionValue: string;
}

export interface IValidator {
  email: boolean | null;
  max: number | null;
  maxLength: number | null;
  min: number | null;
  minLength: number | null;
  pattern: string | null;
  required: boolean;
}

export interface IFactorFieldValue {
  factorFieldKey: string;
  factorFieldSourceId: string;
  factorFieldValue: string | null;
  id: string | null;
  resultId: string | null;
}
