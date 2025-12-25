# PDF Preview Component - Package Installation

## Required Package

To use this PDF preview component, you need to install the following package:

```bash
npm install ngx-extended-pdf-viewer
```

## Package.json Entry

Add this to your `package.json` dependencies:

```json
{
  "dependencies": {
    "ngx-extended-pdf-viewer": "^18.0.0"
  }
}
```

## Angular.json Configuration

Add the PDF.js worker path to your `angular.json`:

```json
{
  "projects": {
    "your-app": {
      "architect": {
        "build": {
          "options": {
            "assets": ["node_modules/ngx-extended-pdf-viewer/assets"]
          }
        }
      }
    }
  }
}
```

## Global Styles

Add this to your global styles (e.g., `styles.scss`):

```scss
@import 'ngx-extended-pdf-viewer/assets/pdf-viewer.css';
```

## Features Included

- ✅ Full PDF viewer with toolbar
- ✅ Thumbnail navigation
- ✅ Zoom controls (in/out/reset)
- ✅ Page navigation
- ✅ Search functionality
- ✅ Print and download
- ✅ Text selection
- ✅ Annotation support
- ✅ Form filling
- ✅ Fullscreen mode
- ✅ Presentation mode
- ✅ Hand tool for panning
- ✅ Rotation controls
- ✅ Responsive design

## Usage

The component is ready to use with the `pdfUrl` input:

```html
<app-pdf-preview [pdfUrl]="yourPdfUrl"></app-pdf-preview>
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Performance Notes

- Uses Web Workers for better performance
- Supports WebGL for hardware acceleration
- Lazy loads pages for large PDFs
- Optimized for mobile devices
