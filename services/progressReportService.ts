import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { applyExportTypographyFixes, waitForExportFonts } from '../utils/html2canvasExport';

export interface PdfExportOptions {
  element: HTMLElement;
  filename?: string;
}

export async function renderElementToPdf({
  element,
  filename,
}: PdfExportOptions): Promise<{ pdf: jsPDF; blob: Blob; filename: string }> {
  await waitForExportFonts();

  const exportTag = element.getAttribute('data-export-root');
  if (!exportTag) {
    element.setAttribute('data-export-root', 'pdf-capture');
  }
  const selector = `[data-export-root="${exportTag || 'pdf-capture'}"]`;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: Math.max(element.scrollWidth, 720),
    windowHeight: Math.max(element.scrollHeight, 400),
    onclone: (clonedDoc) => {
      applyExportTypographyFixes(clonedDoc, selector, false);
    },
  });

  if (!exportTag) {
    element.removeAttribute('data-export-root');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidthMm = pdf.internal.pageSize.getWidth();
  const pageHeightMm = pdf.internal.pageSize.getHeight();
  const marginMm = 10;
  const printableWidthMm = pageWidthMm - marginMm * 2;
  const printableHeightMm = pageHeightMm - marginMm * 2;

  const imgWidthPx = canvas.width;
  const imgHeightPx = canvas.height;
  const pxPerMm = imgWidthPx / printableWidthMm;
  const pageSliceHeightPx = Math.floor(printableHeightMm * pxPerMm);

  let offsetY = 0;
  let pageIndex = 0;

  while (offsetY < imgHeightPx) {
    const sliceHeightPx = Math.min(pageSliceHeightPx, imgHeightPx - offsetY);
    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = imgWidthPx;
    pageCanvas.height = sliceHeightPx;

    const ctx = pageCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        offsetY,
        imgWidthPx,
        sliceHeightPx,
        0,
        0,
        imgWidthPx,
        sliceHeightPx
      );
    }

    const sliceDataUrl = pageCanvas.toDataURL('image/png');
    const sliceHeightMm = sliceHeightPx / pxPerMm;

    if (pageIndex > 0) {
      pdf.addPage();
    }
    pdf.addImage(sliceDataUrl, 'PNG', marginMm, marginMm, printableWidthMm, sliceHeightMm);

    offsetY += sliceHeightPx;
    pageIndex += 1;
  }

  const dateSlug = new Date().toISOString().slice(0, 10);
  const safeFilename = filename || `IQRO-Learning-Progress-${dateSlug}.pdf`;
  const blob = pdf.output('blob');
  return { pdf, blob, filename: safeFilename };
}

export async function exportElementToPdf(options: PdfExportOptions): Promise<void> {
  const { pdf, filename } = await renderElementToPdf(options);
  pdf.save(filename);
}
