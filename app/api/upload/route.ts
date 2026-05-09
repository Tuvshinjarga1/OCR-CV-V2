import { NextRequest, NextResponse } from 'next/server';
import { smartExtract, isSupported } from '@/lib/pdf';
import { extractCVData } from '@/lib/llm';
import { store } from '@/lib/store';

// Allow longer processing time for OCR
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'Файл оруулна уу' }, 
        { status: 400 }
      );
    }

    // Validate file type
    if (!isSupported(file.type)) {
      return NextResponse.json(
        { error: 'Дэмжигдээгүй файлын төрөл. PDF, DOCX, эсвэл TXT файл оруулна уу.' }, 
        { status: 400 }
      );
    }

    // Validate file size (max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Файлын хэмжээ хэт их байна. 10MB-аас бага файл оруулна уу.' }, 
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Step 1: Extract text from document (FREE - pdf-parse/mammoth/tesseract)
    const { text, method, pageCount } = await smartExtract(buffer, file.type);

    // OCR'd content is often shorter; relax the threshold for image inputs.
    const minLength = method === 'ocr-image' || method === 'ocr-pdf' ? 20 : 50;

    if (!text || text.length < minLength) {
      return NextResponse.json(
        { error: 'Файлаас хангалттай текст олдсонгүй. Өөр файл оруулна уу.' },
        { status: 400 }
      );
    }

    // Step 2: Extract structured data using Groq AI (FREE)
    const extractedData = await extractCVData(text);

    // Step 3: Save to store
    const candidate = store.addCandidate({
      fileName: file.name,
      rawText: text,
      extractedData
    });

    return NextResponse.json({
      success: true,
      data: {
        id: candidate.id,
        fileName: file.name,
        extractedData,
        extractionMethod: method,
        pageCount,
        textLength: text.length
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    const message = error instanceof Error ? error.message : 'Серверийн алдаа';
    
    return NextResponse.json(
      { error: message }, 
      { status: 500 }
    );
  }
}
