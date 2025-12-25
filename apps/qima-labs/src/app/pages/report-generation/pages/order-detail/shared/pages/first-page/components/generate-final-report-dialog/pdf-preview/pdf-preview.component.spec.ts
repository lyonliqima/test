import { PdfPreviewComponent } from './pdf-preview.component';
import { QimaIconService } from '@qsp-ui-library/services/exported-services/qima-icon/qima-icon.service';
import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { NgxExtendedPdfViewerService } from 'ngx-extended-pdf-viewer';

describe('PdfPreviewComponent', () => {
  let component: PdfPreviewComponent;
  let fixture: ComponentFixture<PdfPreviewComponent>;
  let mockQimaIconService: Partial<QimaIconService>;
  let mockPdfService: Partial<NgxExtendedPdfViewerService>;

  beforeEach(async () => {
    mockQimaIconService = {
      getIcon: jest.fn(),
    } as Partial<QimaIconService>;

    mockPdfService = {
      find: jest.fn(),
    } as Partial<NgxExtendedPdfViewerService>;

    await TestBed.configureTestingModule({
      imports: [PdfPreviewComponent, TranslateModule.forRoot()],
      providers: [
        { provide: QimaIconService, useValue: mockQimaIconService },
        {
          provide: NgxExtendedPdfViewerService,
          useValue: mockPdfService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PdfPreviewComponent);
    component = fixture.componentInstance;

    // Spy on the component's private _changeDetectorRef
    jest.spyOn(component['_changeDetectorRef'], 'markForCheck');
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('component initialization', () => {
    it('should have default values', () => {
      expect(component.pdfUrl).toBe('');
      expect(component.isLoading).toBe(true);
      expect(component.actualPdfUrl).toBe('');
    });

    it('should have injected services', () => {
      expect(component.qimaIcon).toBe(mockQimaIconService);
      expect(component.pdfService).toBeDefined();
    });
  });

  describe('ngOnInit', () => {
    it('should set actualPdfUrl and isLoading to false when pdfUrl is provided', () => {
      component.pdfUrl = 'https://example.com/test.pdf';
      component.isLoading = true;

      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();
      component.ngOnInit();

      expect(component.actualPdfUrl).toBe('https://example.com/test.pdf');
      expect(component.isLoading).toBe(false);
      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalled();
    });

    it('should set isLoading to false when pdfUrl is empty', () => {
      component.pdfUrl = '';
      component.isLoading = true;

      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();
      component.ngOnInit();

      expect(component.actualPdfUrl).toBe('');
      expect(component.isLoading).toBe(false);
      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalled();
    });

    it('should call markForCheck on change detector', () => {
      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();
      component.ngOnInit();

      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnChanges', () => {
    it('should update actualPdfUrl when pdfUrl changes', () => {
      const changes = {
        pdfUrl: new SimpleChange(null, 'https://example.com/new-test.pdf', false),
      };

      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();
      component.ngOnChanges(changes);

      expect(component.actualPdfUrl).toBe('https://example.com/new-test.pdf');
      expect(component.isLoading).toBe(false);
      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalled();
    });

    it('should not update when pdfUrl change has no currentValue', () => {
      component.actualPdfUrl = 'https://example.com/old.pdf';
      const changes = {
        pdfUrl: new SimpleChange(null, null, false),
      };

      component.ngOnChanges(changes);

      expect(component.actualPdfUrl).toBe('https://example.com/old.pdf');
    });

    it('should not update when pdfUrl is not in changes', () => {
      component.actualPdfUrl = 'https://example.com/old.pdf';
      const changes = {
        otherProperty: new SimpleChange(null, 'value', false),
      };

      component.ngOnChanges(changes);

      expect(component.actualPdfUrl).toBe('https://example.com/old.pdf');
    });

    it('should handle multiple changes with pdfUrl update', () => {
      const changes = {
        pdfUrl: new SimpleChange('https://example.com/old.pdf', 'https://example.com/new.pdf', false),
        otherProperty: new SimpleChange('old', 'new', false),
      };

      component.ngOnChanges(changes);

      expect(component.actualPdfUrl).toBe('https://example.com/new.pdf');
      expect(component.isLoading).toBe(false);
    });

    it('should set isLoading to false on each update', () => {
      component.isLoading = true;
      const changes = {
        pdfUrl: new SimpleChange(null, 'https://example.com/test.pdf', false),
      };

      component.ngOnChanges(changes);

      expect(component.isLoading).toBe(false);
    });
  });

  describe('integration scenarios', () => {
    it('should handle initialization with pdfUrl then update via ngOnChanges', () => {
      component.pdfUrl = 'https://example.com/initial.pdf';
      component.ngOnInit();

      expect(component.actualPdfUrl).toBe('https://example.com/initial.pdf');
      expect(component.isLoading).toBe(false);

      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();

      const changes = {
        pdfUrl: new SimpleChange('https://example.com/initial.pdf', 'https://example.com/updated.pdf', false),
      };
      component.ngOnChanges(changes);

      expect(component.actualPdfUrl).toBe('https://example.com/updated.pdf');
      expect(component.isLoading).toBe(false);
      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalledTimes(1);
    });

    it('should handle empty pdfUrl in initialization', () => {
      component.pdfUrl = '';
      component.ngOnInit();

      expect(component.actualPdfUrl).toBe('');
      expect(component.isLoading).toBe(false);
    });

    it('should handle switching from empty to valid PDF URL', () => {
      component.pdfUrl = '';
      component.ngOnInit();

      expect(component.actualPdfUrl).toBe('');

      const changes = {
        pdfUrl: new SimpleChange('', 'https://example.com/test.pdf', false),
      };
      component.ngOnChanges(changes);

      expect(component.actualPdfUrl).toBe('https://example.com/test.pdf');
      expect(component.isLoading).toBe(false);
    });

    it('should handle switching from valid to empty PDF URL', () => {
      component.pdfUrl = 'https://example.com/test.pdf';
      component.ngOnInit();

      const changes = {
        pdfUrl: new SimpleChange('https://example.com/test.pdf', '', false),
      };
      component.ngOnChanges(changes);

      expect(component.isLoading).toBe(false);
    });
  });

  describe('change detection', () => {
    it('should mark for check after ngOnInit', () => {
      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();

      component.ngOnInit();

      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalledTimes(1);
    });

    it('should mark for check after ngOnChanges with valid pdfUrl', () => {
      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();

      const changes = {
        pdfUrl: new SimpleChange(null, 'https://example.com/test.pdf', false),
      };
      component.ngOnChanges(changes);

      expect(component['_changeDetectorRef'].markForCheck).toHaveBeenCalledTimes(1);
    });

    it('should not mark for check when ngOnChanges receives no pdfUrl update', () => {
      (component['_changeDetectorRef'].markForCheck as jest.Mock).mockClear();

      const changes = {
        otherProperty: new SimpleChange(null, 'value', false),
      };
      component.ngOnChanges(changes);

      expect(component['_changeDetectorRef'].markForCheck).not.toHaveBeenCalled();
    });
  });
});
