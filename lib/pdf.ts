import type { Buffer } from "node:buffer";
import mammoth from 'mammoth';

// unpdf is a serverless-friendly wrapper around pdfjs that does NOT require
// worker setup, so it works inside Turbopack/Next.js Node runtime.
async function extractPdfText(buf: Buffer): Promise<string> {
  const { extractText: unpdfExtractText } = await import("unpdf");
  const { text } = await unpdfExtractText(new Uint8Array(buf), { mergePages: true });
  return typeof text === "string" ? text : "";
}

// OCR via tesseract.js — supports Mongolian Cyrillic + English by default.
// Language data is fetched from the tessdata CDN on first use and cached.
async function extractImageText(buf: Buffer, mimeType: string): Promise<string> {
  const TesseractMod = await import('tesseract.js');
  const Tesseract: any = (TesseractMod as any).default ?? TesseractMod;

  const base64 = buf.toString('base64');
  const dataUrl = `data:${mimeType};base64,${base64}`;

  const langs = process.env.TESSERACT_LANGS || 'eng+mon';

  const { data } = await Tesseract.recognize(dataUrl, langs, {
    logger: () => {},
  });

  return typeof data?.text === 'string' ? data.text : '';
}

export interface ExtractionResult {
  text: string;
  method: 'pdf-parse' | 'docx-parse' | 'text-direct' | 'ocr-image' | 'ocr-pdf';
  pageCount?: number;
}

export async function smartExtract(
  buffer: Buffer,
  mimeType: string
): Promise<ExtractionResult> {
  // Image files → OCR
  if (mimeType.startsWith('image/')) {
    try {
      const text = await extractImageText(buffer, mimeType);
      return {
        text: cleanText(text),
        method: 'ocr-image',
      };
    } catch (error) {
      console.error('OCR error:', error);
      throw new Error('Зургаас текст уншихад алдаа гарлаа (OCR)');
    }
  }

  // PDF files
  if (mimeType === 'application/pdf') {
    try {
      const text = await extractPdfText(buffer);

      // Check if PDF has extractable text
      if (text.trim().length > 100) {
        return {
          text: cleanText(text),
          method: 'pdf-parse',
        };
      }

      // No extractable text → scanned PDF, try OCR fallback
      try {
        const ocrText = await extractImageText(buffer, 'application/pdf');
        if (ocrText.trim().length > 50) {
          return {
            text: cleanText(ocrText),
            method: 'ocr-pdf',
          };
        }
      } catch (ocrErr) {
        console.error('PDF OCR fallback error:', ocrErr);
      }

      return {
        text: text.trim() || 'Энэ PDF файлаас текст олдсонгүй. Скан хийсэн баримт байж магадгүй.',
        method: 'pdf-parse',
      };
    } catch (error) {
      console.error('PDF parse error:', error);
      throw new Error('PDF файл уншихад алдаа гарлаа');
    }
  }

  // Word documents
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return { 
        text: cleanText(result.value), 
        method: 'docx-parse' 
      };
    } catch (error) {
      console.error('DOCX parse error:', error);
      throw new Error('Word файл уншихад алдаа гарлаа');
    }
  }

  // Plain text
  if (mimeType === 'text/plain') {
    return { 
      text: cleanText(buffer.toString('utf-8')), 
      method: 'text-direct' 
    };
  }

  throw new Error(`Дэмжигдээгүй файлын төрөл: ${mimeType}`);
}

// Clean and normalize extracted text
function cleanText(text: string): string {
  return text
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    // Remove excessive newlines
    .replace(/\n{3,}/g, '\n\n')
    // Trim
    .trim();
}

// Supported file types
export const SUPPORTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
  'text/plain': ['.txt'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
};

export function isSupported(mimeType: string): boolean {
  return Object.keys(SUPPORTED_TYPES).includes(mimeType);
}
