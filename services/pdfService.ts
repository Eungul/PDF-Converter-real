
import { PDFPageImage, ImageFormat } from "../types";

// PDF.js is loaded via script tag in index.html
declare const pdfjsLib: any;

export const convertPDFToImages = async (
  file: File,
  format: ImageFormat,
  quality: number,
  onProgress: (page: number, total: number) => void
): Promise<PDFPageImage[]> => {
  const arrayBuffer = await file.arrayBuffer();
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const images: PDFPageImage[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 }); // Use high scale for quality
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;

    const dataUrl = canvas.toDataURL(format, quality);
    
    images.push({
      id: i,
      dataUrl,
      pageNumber: i,
      width: viewport.width,
      height: viewport.height
    });

    onProgress(i, numPages);
  }

  return images;
};
