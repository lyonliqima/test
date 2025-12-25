import { EmailHtmlStyleService } from './email-html-style.service';
import { DOCUMENT } from '@angular/common';
import { Renderer2, RendererFactory2 } from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('EmailHtmlStyleService', () => {
  let service: EmailHtmlStyleService;
  let mockDocument: Document;
  let mockRenderer: jest.Mocked<Renderer2>;
  let mockRendererFactory: jest.Mocked<RendererFactory2>;
  let mockStyleElement: HTMLStyleElement;

  beforeEach(() => {
    // Create mock document
    mockDocument = {
      head: document.createElement('head'),
      getElementById: jest.fn(),
    } as unknown as Document;

    // Create mock style element
    mockStyleElement = document.createElement('style');

    // Create mock renderer
    mockRenderer = {
      createElement: jest.fn(),
      setAttribute: jest.fn(),
      setProperty: jest.fn(),
      appendChild: jest.fn(),
      removeChild: jest.fn(),
    } as unknown as jest.Mocked<Renderer2>;

    mockRenderer.createElement.mockReturnValue(mockStyleElement);

    // Create mock renderer factory
    mockRendererFactory = {
      createRenderer: jest.fn(),
    } as unknown as jest.Mocked<RendererFactory2>;

    mockRendererFactory.createRenderer.mockReturnValue(mockRenderer);

    TestBed.configureTestingModule({
      providers: [
        EmailHtmlStyleService,
        { provide: DOCUMENT, useValue: mockDocument },
        {
          provide: RendererFactory2,
          useValue: mockRendererFactory,
        },
      ],
    });

    service = TestBed.inject(EmailHtmlStyleService);
  });

  it('should be created', () => {
    // eslint-disable-next-line jest/no-restricted-matchers
    expect(service).toBeTruthy();
  });

  describe('extractStylesFromHtml', () => {
    it('should extract single style block from HTML', () => {
      const html = '<div><style>body { color: red; }</style></div>';
      const result = service.extractStylesFromHtml(html);

      expect(result).toStrictEqual(['body { color: red; }']);
    });

    it('should extract multiple style blocks from HTML', () => {
      const html = `
        <div>
          <style>body { color: red; }</style>
          <p>Content</p>
          <style>p { margin: 10px; }</style>
        </div>
      `;
      const result = service.extractStylesFromHtml(html);

      expect(result).toStrictEqual(['body { color: red; }', 'p { margin: 10px; }']);
    });

    it('should extract styles with attributes on style tag', () => {
      const html = '<style type="text/css" id="custom">.class { font-size: 14px; }</style>';
      const result = service.extractStylesFromHtml(html);

      expect(result).toStrictEqual(['.class { font-size: 14px; }']);
    });

    it('should trim whitespace from extracted styles', () => {
      const html = '<style>   body { color: red; }   </style>';
      const result = service.extractStylesFromHtml(html);

      expect(result).toStrictEqual(['body { color: red; }']);
    });

    it('should handle multiline styles', () => {
      const html = `
        <style>
          body {
            color: red;
            margin: 0;
          }
        </style>
      `;
      const result = service.extractStylesFromHtml(html);

      expect(result).toHaveLength(1);
      expect(result[0]).toContain('color: red');
      expect(result[0]).toContain('margin: 0');
    });

    it('should return empty array for HTML without style tags', () => {
      const html = '<div><p>No styles here</p></div>';
      const result = service.extractStylesFromHtml(html);

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for empty HTML string', () => {
      const result = service.extractStylesFromHtml('');

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for whitespace-only HTML string', () => {
      const result = service.extractStylesFromHtml('   ');

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for null or undefined input', () => {
      const result = service.extractStylesFromHtml(null as unknown as string);

      expect(result).toStrictEqual([]);
    });

    it('should handle empty style tags', () => {
      const html = '<style></style>';
      const result = service.extractStylesFromHtml(html);

      expect(result).toStrictEqual([]);
    });

    it('should handle complex CSS with media queries', () => {
      const html = `
        <style>
          @media (max-width: 600px) {
            body { font-size: 12px; }
          }
        </style>
      `;
      const result = service.extractStylesFromHtml(html);

      expect(result).toHaveLength(1);
      expect(result[0]).toContain('@media');
      expect(result[0]).toContain('max-width: 600px');
    });
  });

  describe('injectStyles', () => {
    it('should inject single style into document head', () => {
      const styles = ['body { color: red; }'];
      const styleId = 'test-style';

      service.injectStyles(styles, styleId);

      expect(mockRenderer.createElement).toHaveBeenCalledWith('style');
      expect(mockRenderer.setAttribute).toHaveBeenCalledWith(mockStyleElement, 'id', styleId);
      expect(mockRenderer.setAttribute).toHaveBeenCalledWith(mockStyleElement, 'type', 'text/css');
      expect(mockRenderer.setProperty).toHaveBeenCalledWith(mockStyleElement, 'textContent', 'body { color: red; }');
      expect(mockRenderer.appendChild).toHaveBeenCalledWith(mockDocument.head, mockStyleElement);
    });

    it('should inject multiple styles joined by newline', () => {
      const styles = ['body { color: red; }', 'p { margin: 10px; }'];
      const styleId = 'test-style';

      service.injectStyles(styles, styleId);

      expect(mockRenderer.setProperty).toHaveBeenCalledWith(mockStyleElement, 'textContent', 'body { color: red; }\np { margin: 10px; }');
    });

    it('should remove existing styles before injecting new ones', () => {
      const styles = ['body { color: blue; }'];
      const styleId = 'test-style';
      const existingStyle = document.createElement('style');
      existingStyle.id = styleId;

      (mockDocument.getElementById as jest.Mock).mockReturnValue(existingStyle);

      service.injectStyles(styles, styleId);

      expect(mockDocument.getElementById).toHaveBeenCalledWith(styleId);
      expect(mockRenderer.removeChild).toHaveBeenCalledWith(mockDocument.head, existingStyle);
    });

    it('should not inject styles for empty array', () => {
      const styles: string[] = [];
      const styleId = 'test-style';

      service.injectStyles(styles, styleId);

      expect(mockRenderer.createElement).not.toHaveBeenCalled();
      expect(mockRenderer.appendChild).not.toHaveBeenCalled();
    });

    it('should not inject styles for null input', () => {
      const styles = null as unknown as string[];
      const styleId = 'test-style';

      service.injectStyles(styles, styleId);

      expect(mockRenderer.createElement).not.toHaveBeenCalled();
      expect(mockRenderer.appendChild).not.toHaveBeenCalled();
    });

    it('should not inject styles for undefined input', () => {
      const styles = undefined as unknown as string[];
      const styleId = 'test-style';

      service.injectStyles(styles, styleId);

      expect(mockRenderer.createElement).not.toHaveBeenCalled();
      expect(mockRenderer.appendChild).not.toHaveBeenCalled();
    });
  });

  describe('removeStyles', () => {
    it('should remove existing style element by ID', () => {
      const styleId = 'test-style';
      const existingStyle = document.createElement('style');
      existingStyle.id = styleId;

      (mockDocument.getElementById as jest.Mock).mockReturnValue(existingStyle);

      service.removeStyles(styleId);

      expect(mockDocument.getElementById).toHaveBeenCalledWith(styleId);
      expect(mockRenderer.removeChild).toHaveBeenCalledWith(mockDocument.head, existingStyle);
    });

    it('should not throw error when style element does not exist', () => {
      const styleId = 'non-existent-style';

      (mockDocument.getElementById as jest.Mock).mockReturnValue(null);

      expect(() => service.removeStyles(styleId)).not.toThrow();
      expect(mockDocument.getElementById).toHaveBeenCalledWith(styleId);
      expect(mockRenderer.removeChild).not.toHaveBeenCalled();
    });

    it('should handle empty styleId', () => {
      (mockDocument.getElementById as jest.Mock).mockReturnValue(null);

      expect(() => service.removeStyles('')).not.toThrow();
      expect(mockRenderer.removeChild).not.toHaveBeenCalled();
    });
  });

  describe('extractAndInjectStyles', () => {
    it('should extract styles from HTML and inject them', () => {
      const html = '<div><style>body { color: red; }</style></div>';
      const styleId = 'test-style';

      const result = service.extractAndInjectStyles(html, styleId);

      expect(result).toStrictEqual(['body { color: red; }']);
      expect(mockRenderer.createElement).toHaveBeenCalled();
      expect(mockRenderer.appendChild).toHaveBeenCalled();
    });

    it('should return extracted styles', () => {
      const html = `
        <div>
          <style>body { color: red; }</style>
          <style>p { margin: 10px; }</style>
        </div>
      `;
      const styleId = 'test-style';

      const result = service.extractAndInjectStyles(html, styleId);

      expect(result).toStrictEqual(['body { color: red; }', 'p { margin: 10px; }']);
    });

    it('should return empty array for HTML without styles', () => {
      const html = '<div><p>No styles</p></div>';
      const styleId = 'test-style';

      const result = service.extractAndInjectStyles(html, styleId);

      expect(result).toStrictEqual([]);
      expect(mockRenderer.createElement).not.toHaveBeenCalled();
    });

    it('should handle empty HTML', () => {
      const result = service.extractAndInjectStyles('', 'test-style');

      expect(result).toStrictEqual([]);
      expect(mockRenderer.createElement).not.toHaveBeenCalled();
    });
  });

  describe('parseEmailString', () => {
    it('should parse single email', () => {
      const emailString = 'test@example.com';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test@example.com']);
    });

    it('should parse multiple emails separated by commas', () => {
      const emailString = 'test1@example.com,test2@example.com,test3@example.com';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test1@example.com', 'test2@example.com', 'test3@example.com']);
    });

    it('should parse multiple emails separated by semicolons', () => {
      const emailString = 'test1@example.com;test2@example.com;test3@example.com';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test1@example.com', 'test2@example.com', 'test3@example.com']);
    });

    it('should parse emails with mixed separators', () => {
      const emailString = 'test1@example.com,test2@example.com;test3@example.com';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test1@example.com', 'test2@example.com', 'test3@example.com']);
    });

    it('should trim whitespace from emails', () => {
      const emailString = '  test1@example.com  ,  test2@example.com  ';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test1@example.com', 'test2@example.com']);
    });

    it('should filter out empty entries', () => {
      const emailString = 'test1@example.com,,test2@example.com,,,test3@example.com';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test1@example.com', 'test2@example.com', 'test3@example.com']);
    });

    it('should handle email string with only separators', () => {
      const emailString = ',,,;;;,;,;';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for empty string', () => {
      const result = service.parseEmailString('');

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for whitespace-only string', () => {
      const result = service.parseEmailString('   ');

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for null input', () => {
      const result = service.parseEmailString(null);

      expect(result).toStrictEqual([]);
    });

    it('should return empty array for undefined input', () => {
      const result = service.parseEmailString(undefined);

      expect(result).toStrictEqual([]);
    });

    it('should handle emails with whitespace around separators', () => {
      const emailString = 'test1@example.com , test2@example.com ; test3@example.com';
      const result = service.parseEmailString(emailString);

      expect(result).toStrictEqual(['test1@example.com', 'test2@example.com', 'test3@example.com']);
    });
  });
});
