import {
  ISendReportFormControl,
  ISendReportModal,
} from '@qima-labs/app/pages/report-generation/pages/order-detail/shared/pages/first-page/components/send-report-modal/send-report-modal.interface';
import { IAbstractTableDialog } from '@qima-labs/app/pages/test-set-up/shared/components/abstract-table-list/components/abstract-table-dialog/interfaces/abstract-table-dialog.interface';
import { UploadService } from '@qima-labs/app/shared/services/upload-services/upload.service';
import { FileUploadUtilService } from '@qsp-ui-library/components/file-upload/shared/services/file-upload-util.service';
import { DIALOG_DATA } from '@qsp-ui-library/components/modal/shared/tokens/dialog.token';
import { IFileResponse } from '@qsp-ui-library/interfaces/file-response.interface';
import { QimaButtonService } from '@qsp-ui-library/services/exported-services/qima-button/qima-button.service';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { AppSnackbarService } from '@qsp-ui-library/services/modal-services/app-snackbar/app-snackbar.service';
import { DOCUMENT, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  EQimaMimeType,
  EQimaSnackbarType,
  IQimaFile,
  QimaButtonModule,
  QimaFileModule,
  QimaIconModule,
  QimaInputFileSelectModule,
  QimaInputMultipleEmailModule,
  QimaInputTextareaModule,
  QimaOptionalType,
} from '@qima/ngx-qima';
import { cloneDeep } from 'lodash/index';
import { BehaviorSubject, Subject } from 'rxjs';
import { finalize } from 'rxjs/operators';

@UntilDestroy()
@Component({
  selector: 'app-send-report-modal',
  imports: [
    NgFor,
    NgIf,
    QimaIconModule,
    QimaInputMultipleEmailModule,
    QimaInputTextareaModule,
    ReactiveFormsModule,
    QimaButtonModule,
    TranslateModule,
    QimaInputFileSelectModule,
    QimaFileModule,
  ],
  providers: [UploadService, FileUploadUtilService, AppSnackbarService],
  templateUrl: './send-report-modal.component.html',
  styleUrl: './send-report-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SendReportModalComponent implements OnInit, OnDestroy {
  public formData: ISendReportFormControl[] = [
    {
      key: 'to',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.TO',
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.ENTER_RECIPIENT',
      type: 'email',
      required: true,
    },
    {
      key: 'cc',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.CC',
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.ENTER_CC',
      type: 'email',
      required: false,
    },
    {
      key: 'subject',
      label: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.SUBJECT',
      placeholder: 'QIMA-LABS.REPORT_GENERATION.ORDER_DETAIL.FIRST_PAGE.ENTER_SUBJECT',
      type: 'text-area',
      required: true,
    },
  ];

  public errorStates: Record<string, { email: boolean; required: boolean }> = {};

  public loadingStatus$ = new Subject<boolean>();
  public submitDisabled$ = new BehaviorSubject<boolean>(true);
  public dialogData: QimaOptionalType<unknown> = undefined;
  public testData: ISendReportModal | undefined = undefined;
  public isEditMode = true;
  public sendReportForm!: FormGroup;
  public editableContent = '';
  public originalContent = '';
  public editableContentDisplay = '';
  // Email array format for qima-input-multiple-email component
  public toEmails: string[] = [];
  public ccEmails: string[] = [];
  // File upload properties
  public fileAccept: EQimaMimeType[] = [];
  public uploadedFiles: IFileResponse[] = [];
  public isDisabledState: boolean = false;
  // Order ID for file upload association
  public orderId: string = '';
  @ViewChild('editableDiv', { static: false }) public editableDiv!: ElementRef<HTMLDivElement>;
  private readonly _injectedStyleId = 'send-report-dynamic-styles';
  private readonly _emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  public constructor(
    @Inject(DIALOG_DATA) public readonly postDialogData: IAbstractTableDialog,
    public readonly qimaButton: QimaButtonService,
    public readonly qimaIcon: QimaIconService,
    @Inject(DOCUMENT) private readonly _document: Document,
    private readonly _renderer: Renderer2,
    private readonly _formBuilder: FormBuilder,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _fileUploadUtilService: FileUploadUtilService,
    private readonly _uploadService: UploadService,
    private readonly _appSnackbarService: AppSnackbarService
  ) {}

  // Email validation function reference for template
  public emailValidationFn = (email: string): boolean => {
    // Use the same validation logic as Angular's Validators.email
    return this._emailRegex.test(email.trim());
  };

  public ngOnInit(): void {
    this._initializeComponent();
  }

  /**
   * Clean up injected styles when component is destroyed
   * @private
   */
  public ngOnDestroy(): void {
    this._removeInjectedStyles();
  }

  /**
   * Toggle edit mode
   */
  public toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;

    if (this.isEditMode && this.testData) {
      // Enter edit mode, save current content (ensure inline styles are included)
      this.editableContent = this.testData.body;

      // Set DOM content directly to avoid re-rendering through innerHTML
      setTimeout((): void => {
        if (this.editableDiv) {
          this.editableDiv.nativeElement.innerHTML = this.editableContent;
        }

        this._updateTemplateProperties();
      }, 0);
    } else if (this.testData) {
      // Exit edit mode, update content
      this.testData.body = this.editableContent;
      this._injectStyles(); // Re-inject styles
      this._updateTemplateProperties();

      // Log complete HTML content for backend saving
      this._logContentForBackend();
    }
  }

  /**
   * Save edited content
   */
  public saveContent(): void {
    if (this.testData) {
      this.testData.body = this.editableContent;
    }

    this._injectStyles(); // Re-inject styles
    this._updateTemplateProperties();

    // Log complete HTML content for backend saving
    this.dialogData = this._logContentForBackend();
  }

  /**
   * Cancel editing and restore original content
   */
  public cancelEdit(): void {
    this.editableContent = this.originalContent;
    this._updateTemplateProperties();
  }

  /**
   * Reset to original content
   */
  public resetContent(): void {
    if (this.testData) {
      this.testData.body = this.originalContent;
    }

    this.editableContent = this.originalContent;
    // this.isEditMode = false;
    this._injectStyles(); // Re-inject styles
    this._updateTemplateProperties();

    // In edit mode, manually update DOM content
    if (this.isEditMode && this.editableDiv) {
      this.editableDiv.nativeElement.innerHTML = this.originalContent;
    }
  }

  /**
   * Handle content changes
   * @param {Event} event - Input event
   */
  public onContentChange(event: Event): void {
    const target = event.target as HTMLDivElement;

    // Save complete HTML content including inline styles
    this.editableContent = target.innerHTML;

    // Also update testData.body to keep in sync
    if (this.isEditMode && this.testData) {
      this.testData.body = this.editableContent;
    }

    // Do not update template properties here to avoid losing cursor position
    // Only update other preview areas in non-edit mode
    if (!this.isEditMode) {
      this._updateTemplateProperties();
    }
  }

  /**
   * Handle paste events, support image pasting
   * @param {ClipboardEvent} event - Paste event
   */
  public onPaste(event: ClipboardEvent): void {
    const items = event.clipboardData?.items;

    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (item.type.indexOf('image') !== -1) {
          // Handle image pasting
          const file = item.getAsFile();

          if (file) {
            this._handleImagePaste(file);
            event.preventDefault();
          }
        }
      }
    }
  }

  /**
   * Get current edited content
   * @returns {string} Edited content
   */
  public getCurrentContent(): string {
    return this.isEditMode ? this.editableContent : this.testData?.body || '';
  }

  /**
   * Get form control by key
   * @param {string} key - Control key
   * @returns {AbstractControl | null} Form control
   */
  public getFormControl(key: string): AbstractControl | null {
    return this.sendReportForm.get(key);
  }

  /**
   * Handle refused email values - attempt to split multiple emails
   * @param {string} refusedValue - The refused email value
   * @param {string} controlKey - Form control key
   */
  public onEmailValueRefused(refusedValue: string, controlKey: string): void {
    if (!refusedValue?.trim()) {
      return;
    }

    // Extract valid emails from the refused value
    const extractedEmails = this._extractEmailsFromText(refusedValue);

    if (extractedEmails.length > 0) {
      // Get current form control value
      const formControl = this.getFormControl(controlKey);
      const currentEmails = (formControl?.value as string[]) || [];
      // Merge current emails with extracted emails (remove duplicates)
      const allEmails = [...currentEmails, ...extractedEmails];
      const uniqueEmails = Array.from(new Set(allEmails));

      // Update form control value
      formControl?.setValue(uniqueEmails);
      formControl?.markAsTouched();
      formControl?.markAsDirty();
      this._changeDetectorRef.markForCheck();
    }
  }

  /**
   * Check if email should be accepted for qima-input-multiple-email component
   * @param {string} email - Email to validate
   * @param {string} controlKey - Form control key
   * @returns {boolean} Whether to accept the email
   */
  public qimaInputMultipleEmailAcceptEmail(email: string, controlKey: string): boolean {
    // Use the same validation logic as Angular's Validators.email
    // Check if email is valid
    const isValidEmail = this._emailRegex.test(email.trim());

    // Update error state for this control
    if (this.errorStates[controlKey]) {
      this.errorStates[controlKey].email = !isValidEmail;
    }

    return isValidEmail;
  }

  /**
   * Called when the dialog submit button is clicked
   * This method is called by BasicDialogModalComponent when submit is triggered
   * @public
   */
  public onDialogSubmit(): void {
    // Save current content before submit
    this.saveContent();
  }

  /**
   * Handle file selection change
   * @param {IQimaFile[]} files - Selected files
   */
  public onSelectFileChange(files: IQimaFile[]): void {
    // Filter files by size (like lab-info)
    // files = files.filter((file): boolean => {
    //   // exclude files larger than 10M
    //   if (file.size > 1024 * 1024 * 45) {
    //     this._appSnackbarService.showSnackbar('File size exceeds 45MB limit', EQimaSnackbarType.ERROR, 3000);
    //
    //     return false;
    //   }
    //
    //   return true;
    // });

    if (!files.length) {
      return;
    }

    if (files && files.length > 0) {
      this.loadingStatus$.next(true);

      this._uploadService
        .uploadFileBase$('REPORT_FINAL_REPORT_PDF_MANUAL_UPLOAD', this.orderId, files)
        .pipe(
          untilDestroyed(this),
          finalize((): void => {
            this.loadingStatus$.next(false);
          })
        )
        .subscribe({
          next: (res: IFileResponse[]): void => {
            if (res && res.length > 0) {
              // Replace the url of the uploaded file with the local url (like lab-info)
              files.forEach((file): void => {
                res.forEach((item): void => {
                  if (item.fileName === file.name && item.fileSize === file.size) {
                    item.s3Url = file.url;
                  }
                });
              });

              // Update form attachments field with IFileResponse directly
              const currentAttachments = this.sendReportForm.get('attachments')?.value || [];
              let uploadFiles: IFileResponse[] = [];

              if (currentAttachments.length > 0) {
                uploadFiles = currentAttachments.concat(res);
              } else {
                uploadFiles = res;
              }

              this.sendReportForm.patchValue({
                attachments: uploadFiles,
              });

              // Update uploadedFiles array to match form attachments
              this.uploadedFiles = uploadFiles;

              // Mark attachments control as touched to trigger validation
              this.sendReportForm.get('attachments')?.markAsTouched();

              this._changeDetectorRef.markForCheck();
            }
          },
          error: (error): void => {
            console.error('File upload error:', error);
            const content: string = 'File upload failed';

            this._appSnackbarService.showSnackbar(content, EQimaSnackbarType.ERROR);
          },
        });
    }
  }

  /**
   * Handle file click
   * @param {IFileResponse} file - The file to open
   */
  public onFileClick(file: IFileResponse): void {
    if (file.s3Url) {
      this._downloadFileWithCustomName(file.s3Url, file.fileName);
    }
  }

  /**
   * Handle file download click
   * @param {IFileResponse} file - The file to download
   */
  public onDownloadClick(file: IFileResponse): void {
    if (file.s3Url) {
      this._downloadFileWithCustomName(file.s3Url, file.fileName);
    }
  }

  /**
   * Handle file removal
   * @param {IFileResponse} file - The file to remove
   * @param {number} fileIndex - The index of the file to remove
   */
  public onRemoveClick(file: IFileResponse, fileIndex: number): void {
    // Remove file from uploadedFiles array
    this.uploadedFiles = this.uploadedFiles.filter((_, index): boolean => index !== fileIndex);

    // Remove file from form attachments
    const currentAttachments = this.sendReportForm.get('attachments')?.value || [];
    const updatedAttachments = currentAttachments.filter((attachment: IFileResponse): boolean => attachment.s3Url !== file.s3Url);

    this.sendReportForm.patchValue({
      attachments: updatedAttachments,
    });

    // Mark attachments control as touched to trigger validation
    this.sendReportForm.get('attachments')?.markAsTouched();

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Download file with custom filename
   * @param {string} url - File URL
   * @param {string} filename - Desired filename
   * @private
   */
  private _downloadFileWithCustomName(url: string, filename: string): void {
    // Create a temporary anchor element
    const link = this._document.createElement('a');

    link.href = url;
    link.download = filename;
    link.target = '_blank';

    // Append to body, click, and remove
    this._document.body.appendChild(link);
    link.click();
    this._document.body.removeChild(link);
  }

  /**
   * Initialize file upload settings
   * @private
   */
  private _initializeFileUpload(): void {
    this.fileAccept = this._fileUploadUtilService.getAcceptType('doc,docx,pdf');
  }

  /**
   * Initialize error states for form controls
   * @private
   */
  private _initializeErrorStates(): void {
    this.formData.forEach((control: ISendReportFormControl): void => {
      this.errorStates[control.key] = { email: false, required: false };
    });
  }

  /**
   * Update error states for all form controls
   * @private
   */
  private _updateErrorStates(): void {
    this.formData.forEach((control: ISendReportFormControl): void => {
      const formControl = this.getFormControl(control.key as string);

      if (formControl) {
        this.errorStates[control.key] = {
          email: !!(formControl.hasError('email') && formControl.touched),
          required: !!(formControl.hasError('required') && formControl.touched),
        };
      }
    });
  }

  /**
   * Initialize reactive form based on formData configuration
   * @private
   */
  private _initializeForm(): void {
    const formControls: Record<string, [string | string[] | IFileResponse[], ValidatorFn[]]> = {};

    this.formData.forEach((control: ISendReportFormControl): void => {
      const validators: ValidatorFn[] = [];

      if (control.required) {
        validators.push(Validators.required);
      }

      if (control.type === 'email') {
        validators.push(this._multipleEmailValidator);
      }

      // Initialize with empty values initially
      let initialValue: string | string[] | IFileResponse[] = '';

      if (control.type === 'email') {
        initialValue = [];
      }

      formControls[control.key] = [initialValue, validators];
    });

    // Add attachments field to form without required validation
    formControls['attachments'] = [[], []];

    this.sendReportForm = this._formBuilder.group(formControls);
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Update form with loaded data
   * @private
   */
  private _updateFormWithData(): void {
    if (!this.testData || !this.sendReportForm) {
      return;
    }

    // Update form controls with loaded data
    this.sendReportForm.patchValue({
      to: this.toEmails, // Use already converted email arrays
      cc: this.ccEmails, // Use already converted email arrays
      subject: this.testData.subject || '',
      attachments: this.testData.attachments || [],
    });

    // Initialize uploadedFiles array with existing attachments
    this.uploadedFiles = this.testData.attachments || [];

    // Mark form controls as touched to trigger validation
    this.sendReportForm.markAllAsTouched();

    // Ensure attachments control is marked as touched for validation display
    this.sendReportForm.get('attachments')?.markAsTouched();

    // Update error states and submit button state
    this._updateErrorStates();
    this._updateSubmitButtonState();

    this._changeDetectorRef.detectChanges();
  }

  /**
   * Subscribe to form value changes to update testData
   * @private
   */
  private _subscribeToFormChanges(): void {
    this.sendReportForm.valueChanges.pipe(untilDestroyed(this)).subscribe((formValue: Record<string, string | string[] | IFileResponse[]>): void => {
      // Update testData with form values
      if (this.testData) {
        this._updateTestDataFromForm(formValue);
      }

      // Update error states and submit button state
      this._updateErrorStates();
      this._updateSubmitButtonState();
    });
  }

  /**
   * Update testData from form values
   * @param {Record<string, string | string[] | IFileResponse[]>} formValue - Form values
   * @private
   */
  private _updateTestDataFromForm(formValue: Record<string, string | string[] | IFileResponse[]>): void {
    if (!this.testData) {
      return;
    }

    if (formValue.to !== undefined && Array.isArray(formValue.to)) {
      this.toEmails = formValue.to as string[];
      this.testData.to = this._emailArrayToString(this.toEmails);
    }

    if (formValue.cc !== undefined && Array.isArray(formValue.cc)) {
      this.ccEmails = formValue.cc as string[];
      this.testData.cc = this._emailArrayToString(this.ccEmails);
    }

    if (formValue.subject !== undefined) {
      this.testData.subject = formValue.subject as string;
    }

    if (formValue.attachments !== undefined) {
      this.testData.attachments = formValue.attachments as IFileResponse[];
    }
  }

  /**
   * Update submit button disabled state based on form validity
   * @private
   */
  private _updateSubmitButtonState(): void {
    const isFormValid = this.sendReportForm.valid;
    const isFormTouched = this.sendReportForm.touched;
    const hasRequiredFields = this._hasRequiredFields();
    // Disable submit button if:
    // 1. Form is not valid, OR
    // 2. Form is not touched (user hasn't interacted with it), OR
    // 3. Required fields are missing
    const isDisabled = !isFormValid || !isFormTouched || !hasRequiredFields;

    this.submitDisabled$.next(isDisabled);
  }

  /**
   * Check if all required fields have values
   * @private
   * @returns {boolean} Whether all required fields have values
   */
  private _hasRequiredFields(): boolean {
    // Check form data controls
    const isFormDataValid = this.formData.every((control: ISendReportFormControl): boolean => {
      if (!control.required) {
        return true;
      }

      const formControl = this.getFormControl(control.key as string);

      if (!formControl) {
        return false;
      }

      const { value } = formControl;

      if (control.type === 'email') {
        return Array.isArray(value) && value.length > 0;
      }

      return value && value.toString().trim().length > 0;
    });

    return isFormDataValid;
  }

  /**
   * Convert email string to array format
   * @param {string} emailString - Email string, may contain multiple emails separated by commas or semicolons
   * @returns {string[]} Email array with valid email addresses only
   * @private
   */
  private _stringToEmailArray(emailString: string): string[] {
    if (!emailString || emailString.trim() === '') {
      return [];
    }

    // Split by both comma and semicolon, then filter out invalid emails
    return emailString
      .split(/[,;]/) // Split by comma or semicolon
      .map((email: string): string => email.trim())
      .filter((email: string): boolean => {
        // Filter out empty strings and invalid email formats
        return email.length > 0 && this._emailRegex.test(email);
      });
  }

  /**
   * Extract valid email addresses from text with various delimiters
   * @param {string} text - Text to extract emails from
   * @returns {string[]} Array of valid email addresses
   * @private
   */
  private _extractEmailsFromText(text: string): string[] {
    if (!text?.trim()) {
      return [];
    }

    // Replace various delimiters with space
    // Supports: space, English comma, Chinese comma, English semicolon, Chinese semicolon, Chinese pause mark
    const normalized = text
      .replace(/[,，;；、\s]+/g, ' ') // Replace commas, semicolons, pause marks, and spaces with single space
      .trim();
    // Split by space and filter valid emails
    const emailCandidates = normalized.split(/\s+/);

    return emailCandidates
      .map((email: string): string => email.trim())
      .filter((email: string): boolean => {
        return email.length > 0 && this._emailRegex.test(email);
      });
  }

  /**
   * Convert email array to string format
   * @param {string[]} emailArray - Email array
   * @returns {string} Email string separated by commas
   * @private
   */
  private _emailArrayToString(emailArray: string[]): string {
    return emailArray.filter((email: string): boolean => email.trim().length > 0).join(', ');
  }

  /**
   * Custom validator for multiple email addresses
   * @param {AbstractControl} control - Form control
   * @returns {ValidationErrors | null} Validation errors or null
   * @private
   */
  private readonly _multipleEmailValidator = (control: AbstractControl): ValidationErrors | null => {
    // If control is empty, let required validator handle it
    if (!control.value || (Array.isArray(control.value) && control.value.length === 0)) {
      return null;
    }

    const emails = Array.isArray(control.value) ? control.value : [control.value];

    // Check each email for validity
    for (const email of emails) {
      if (email && typeof email === 'string') {
        const trimmedEmail = email.trim();

        if (trimmedEmail.length > 0 && !this._emailRegex.test(trimmedEmail)) {
          return { email: true };
        }
      }
    }

    return null;
  };

  /**
   * Handle image pasting
   * @param {File} file - Image file
   * @private
   */
  private _handleImagePaste(file: File): void {
    const reader = new FileReader();

    reader.onload = (e: ProgressEvent<FileReader>): void => {
      const result = e.target?.result as string;
      const img = `<img src="${result}" style="max-width: 100%; height: auto;" alt="Pasted image" />`;
      // Insert image at current cursor position
      const selection = this._document.getSelection();

      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);

        range.deleteContents();

        const div = this._document.createElement('div');

        div.innerHTML = img;
        const fragment = this._document.createDocumentFragment();

        while (div.firstChild) {
          fragment.appendChild(div.firstChild);
        }

        range.insertNode(fragment);
      }
    };

    reader.readAsDataURL(file);
  }

  /**
   * Initialize component with external data or fallback to test data
   * @private
   */
  private _initializeComponent(): void {
    // Initialize orderId from dialog data
    this.orderId = (this.postDialogData?.masterDataId as string) || '';

    // Initialize basic component state
    this._initializeErrorStates();
    this._initializeForm();
    this._initializeFileUpload();
    this._subscribeToFormChanges();

    // Load data from external source or use test data as fallback
    this._loadReportData();

    // Initialize submit button state
    this._updateSubmitButtonState();
  }

  /**
   * Load report data from external source
   * @private
   */
  private _loadReportData(): void {
    // Use external data if available
    if (this.postDialogData?.originData) {
      this.testData = cloneDeep(this.postDialogData.originData as unknown as ISendReportModal);
      // Initialize all data-dependent properties
      this._initializeDataProperties();
    }
  }

  /**
   * Initialize all data-dependent properties
   * @private
   */
  private _initializeDataProperties(): void {
    if (!this.testData) {
      return;
    }

    // Initialize email arrays
    this.toEmails = this._stringToEmailArray((this.testData?.to as string) || '');
    this.ccEmails = this._stringToEmailArray((this.testData?.cc as string) || '');

    // Initialize editable content
    this.originalContent = this.testData.body || '';
    this.editableContent = this.originalContent;
    this.editableContentDisplay = this.originalContent;

    // Update form with loaded data
    this._updateFormWithData();

    // Initialize content display
    this._initializeContentDisplay();
  }

  /**
   * Initialize content display for edit mode
   * @private
   */
  private _initializeContentDisplay(): void {
    if (this.isEditMode && this.testData) {
      // Delay DOM content setting to ensure styles are injected
      setTimeout((): void => {
        if (this.editableDiv) {
          this.editableDiv.nativeElement.innerHTML = this.editableContent;
        }

        this._updateTemplateProperties();
      }, 100);
    } else {
      this._updateTemplateProperties();
    }
  }

  /**
   * Inject styles from HTML content to page head
   * @private
   */
  private _injectStyles(): void {
    // First remove existing styles
    this._removeInjectedStyles();

    // Extract styles from HTML content
    const styles = this._extractStylesFromHtml();

    if (styles.length > 0) {
      const styleElement = this._renderer.createElement('style');

      this._renderer.setAttribute(styleElement, 'id', this._injectedStyleId);
      this._renderer.setProperty(styleElement, 'textContent', styles.join('\n'));

      // Add styles to head
      this._renderer.appendChild(this._document.head, styleElement);
    }
  }

  /**
   * Extract styles from HTML content
   * @private
   * @returns {string[]} Style array
   */
  private _extractStylesFromHtml(): string[] {
    if (!this.testData?.body) {
      return [];
    }

    const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    const styles: string[] = [];
    let styleMatch;

    while ((styleMatch = styleRegex.exec((this.testData?.body as string) || '')) !== null) {
      styles.push(styleMatch[1]);
    }

    return styles;
  }

  /**
   * Remove injected styles
   * @private
   */
  private _removeInjectedStyles(): void {
    const existingStyle = this._document.getElementById(this._injectedStyleId);

    if (existingStyle) {
      this._renderer.removeChild(this._document.head, existingStyle);
    }
  }

  /**
   * Update editable content display
   * @private
   */
  private _updateTemplateProperties(): void {
    // Only update editable content display in non-edit mode, keep DOM state in edit mode
    if (!this.isEditMode) {
      this.editableContentDisplay = this.testData?.body || '';
    }
  }

  /**
   * Get report data for backend saving
   * @private
   * @returns {unknown} Report data object
   */
  private _logContentForBackend(): unknown {
    if (!this.testData?.body) {
      return {};
    }

    return {
      cc: this.testData.cc,
      subject: this.testData.subject,
      from: this.testData.from,
      to: this.testData.to,
      body: this.testData.body,
      attachments: this.testData.attachments || [],
      reports: this.testData.reports || [],
      bcc: this.testData.bcc,
    };
  }
}
