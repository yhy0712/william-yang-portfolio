# PDFs

Drop your PDFs here. The frontend looks for:

| What | Filename |
|---|---|
| Your resume (rendered inside the Resume window) | `resume.pdf` |
| Cocoa forecasting report (Projects → Cocoa) | `cocoa.pdf` |
| Expedia analysis report (Projects → Expedia) | `expedia.pdf` |

All PDFs are rendered to canvas with a "PORTFOLIO ONLY — NOT FOR DISTRIBUTION"
watermark and right-click is disabled on the canvas. If a file is missing, an
HTML fallback summary is shown instead.

To change the filenames it looks for, edit `frontend/js/config.js`.
