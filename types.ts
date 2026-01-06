
export enum ImageFormat {
  PNG = 'image/png',
  JPEG = 'image/jpeg'
}

export interface PDFPageImage {
  id: number;
  dataUrl: string;
  pageNumber: number;
  width: number;
  height: number;
}

export interface AIAnalysis {
  summary: string;
  suggestedFileName: string;
  keywords: string[];
}
