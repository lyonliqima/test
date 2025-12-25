import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, Renderer2, RendererFactory2 } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EmailHtmlStyleService {
  private readonly _renderer: Renderer2;
  private readonly _styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;

  public constructor(
    @Inject(DOCUMENT) private readonly _document: Document,
    private readonly _rendererFactory: RendererFactory2
  ) {
    this._renderer = this._rendererFactory.createRenderer(null, null);
  }

  public extractStylesFromHtml(html: string): string[] {
    if (!html || html.trim() === '') {
      return [];
    }

    const styles: string[] = [];
    let styleMatch;

    this._styleRegex.lastIndex = 0;

    while ((styleMatch = this._styleRegex.exec(html)) !== null) {
      if (styleMatch[1]) {
        styles.push(styleMatch[1].trim());
      }
    }

    return styles;
  }

  public injectStyles(styles: string[], styleId: string): void {
    if (!styles || styles.length === 0) {
      return;
    }

    this.removeStyles(styleId);

    const styleElement = this._renderer.createElement('style');

    this._renderer.setAttribute(styleElement, 'id', styleId);
    this._renderer.setAttribute(styleElement, 'type', 'text/css');
    this._renderer.setProperty(styleElement, 'textContent', styles.join('\n'));

    this._renderer.appendChild(this._document.head, styleElement);
  }

  public removeStyles(styleId: string): void {
    const existingStyle = this._document.getElementById(styleId);

    if (existingStyle) {
      this._renderer.removeChild(this._document.head, existingStyle);
    }
  }

  public extractAndInjectStyles(html: string, styleId: string): string[] {
    const styles = this.extractStylesFromHtml(html);

    this.injectStyles(styles, styleId);

    return styles;
  }

  public parseEmailString(emailString: string | null | undefined): string[] {
    if (!emailString || emailString.trim() === '') {
      return [];
    }

    return emailString
      .split(/[,;]/)
      .map((email: string): string => email.trim())
      .filter((email: string): boolean => email.length > 0);
  }
}
