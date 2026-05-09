'use client';

import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  Image as ImageIcon,
  ScanLine,
  Sparkles,
  FileType2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface UploadState {
  stage: 'idle' | 'uploading' | 'extracting' | 'analyzing' | 'complete' | 'error';
  progress: number;
  message: string;
  result?: {
    id: string;
    fileName: string;
    extractedData: {
      personalInfo: { name: string };
    };
    extractionMethod?: string;
    textLength?: number;
  };
  error?: string;
}

const STAGE_MESSAGES = {
  idle: 'Файл сонгоно уу',
  uploading: 'Файл хүлээн авч байна...',
  extracting: 'Текст / OCR задлаж байна...',
  analyzing: 'Groq AI шинжилгээ хийж байна...',
  complete: 'Дууслаа ✓',
  error: 'Алдаа гарлаа',
};

const METHOD_LABELS: Record<string, string> = {
  'pdf-parse': 'PDF текст задлалт',
  'docx-parse': 'Word файл',
  'text-direct': 'Цэвэр текст',
  'ocr-image': 'Зураг OCR (Tesseract)',
  'ocr-pdf': 'Скан PDF OCR',
};

export default function UploadPage() {
  const [uploadState, setUploadState] = useState<UploadState>({
    stage: 'idle',
    progress: 0,
    message: STAGE_MESSAGES.idle,
  });
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (pickedFile && pickedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(pickedFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [pickedFile]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
      'image/png',
      'image/jpeg',
      'image/webp',
    ];

    if (!validTypes.includes(file.type)) {
      toast.error('Дэмжигдээгүй файлын төрөл. PDF, DOCX, TXT, эсвэл зураг (PNG/JPG/WEBP) оруулна уу.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Файлын хэмжээ хэт их байна. 10MB-аас бага файл оруулна уу.');
      return;
    }

    setPickedFile(file);
    const isImage = file.type.startsWith('image/');

    try {
      setUploadState({
        stage: 'uploading',
        progress: 15,
        message: STAGE_MESSAGES.uploading,
      });
      await new Promise((r) => setTimeout(r, 300));

      setUploadState({
        stage: 'extracting',
        progress: isImage ? 35 : 45,
        message: isImage
          ? 'Зургаас Tesseract OCR-ээр текст уншиж байна... (анхны удаа хэлний өгөгдөл татна)'
          : STAGE_MESSAGES.extracting,
      });

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      setUploadState((s) => ({
        ...s,
        stage: 'analyzing',
        progress: 75,
        message: STAGE_MESSAGES.analyzing,
      }));

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Байршуулахад алдаа гарлаа');
      }

      setUploadState({
        stage: 'complete',
        progress: 100,
        message: STAGE_MESSAGES.complete,
        result: data.data,
      });

      toast.success('CV амжилттай шинжлэгдлээ!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Алдаа гарлаа';
      setUploadState({
        stage: 'error',
        progress: 0,
        message: STAGE_MESSAGES.error,
        error: message,
      });
      toast.error(message);
    }
  }, []);

  const isBusy =
    uploadState.stage === 'uploading' ||
    uploadState.stage === 'extracting' ||
    uploadState.stage === 'analyzing';

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
    disabled: isBusy,
  });

  const resetUpload = () => {
    setPickedFile(null);
    setPreviewUrl(null);
    setUploadState({
      stage: 'idle',
      progress: 0,
      message: STAGE_MESSAGES.idle,
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Hero header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-12 -left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Upload className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">CV Байршуулах</h1>
            <p className="text-blue-100">
              PDF, DOCX, TXT, эсвэл <span className="font-semibold">зураг (OCR)</span> оруулж автоматаар шинжлүүлнэ
            </p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <Badge className="bg-white/15 text-white hover:bg-white/25"><FileType2 className="mr-1 h-3 w-3" /> PDF</Badge>
          <Badge className="bg-white/15 text-white hover:bg-white/25"><FileText className="mr-1 h-3 w-3" /> DOCX / TXT</Badge>
          <Badge className="bg-white/15 text-white hover:bg-white/25"><ImageIcon className="mr-1 h-3 w-3" /> PNG / JPG / WEBP</Badge>
          <Badge className="bg-emerald-400/30 text-white hover:bg-emerald-400/40"><ScanLine className="mr-1 h-3 w-3" /> OCR (Mongolian + English)</Badge>
        </div>
      </div>

      {/* Upload Card */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-500" />
            Файл оруулах
          </CardTitle>
          <CardDescription>
            Файлаа чирж оруулах эсвэл дарж сонгоно уу. Зураг бол Tesseract.js OCR ажиллана.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            {...getRootProps()}
            className={cn(
              'relative flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all',
              isDragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 scale-[1.01]'
                : 'border-muted-foreground/25 hover:border-blue-400 hover:bg-muted/40',
              isBusy && 'pointer-events-none opacity-80'
            )}
          >
            <input {...getInputProps()} />

            {uploadState.stage === 'idle' && !previewUrl && (
              <>
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-md">
                  <Upload className="h-8 w-8" />
                </div>
                <p className="mb-1 text-lg font-medium">
                  {isDragActive ? 'Файлаа энд тавина уу' : 'Файл чирж оруулах'}
                </p>
                <p className="text-sm text-muted-foreground">эсвэл дарж сонгоно уу</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  PDF, DOCX, TXT, PNG, JPG, WEBP — хамгийн ихдээ 10MB
                </p>
              </>
            )}

            {uploadState.stage === 'idle' && previewUrl && (
              <div className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="preview"
                  className="mx-auto max-h-48 rounded-lg border shadow-sm"
                />
                <p className="mt-3 text-sm text-muted-foreground">{pickedFile?.name}</p>
              </div>
            )}

            {isBusy && (
              <div className="w-full max-w-md text-center">
                <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-blue-500" />
                <p className="mb-2 text-lg font-medium">{uploadState.message}</p>
                <Progress value={uploadState.progress} className="w-full" />
                <p className="mt-2 text-xs text-muted-foreground">{uploadState.progress}%</p>
              </div>
            )}

            {uploadState.stage === 'complete' && uploadState.result && (
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950">
                  <CheckCircle className="h-9 w-9 text-green-600 dark:text-green-400" />
                </div>
                <p className="mb-1 text-lg font-medium text-green-600 dark:text-green-400">
                  Амжилттай!
                </p>
                <p className="text-sm text-muted-foreground">
                  {uploadState.result.extractedData.personalInfo.name} — {uploadState.result.fileName}
                </p>
                {uploadState.result.extractionMethod && (
                  <Badge variant="secondary" className="mt-3">
                    {METHOD_LABELS[uploadState.result.extractionMethod] || uploadState.result.extractionMethod}
                    {uploadState.result.textLength
                      ? ` · ${uploadState.result.textLength.toLocaleString()} тэмдэгт`
                      : ''}
                  </Badge>
                )}
              </div>
            )}

            {uploadState.stage === 'error' && (
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
                  <AlertCircle className="h-9 w-9 text-destructive" />
                </div>
                <p className="mb-1 text-lg font-medium text-destructive">Алдаа гарлаа</p>
                <p className="text-sm text-muted-foreground">{uploadState.error}</p>
              </div>
            )}
          </div>

          {(uploadState.stage === 'complete' || uploadState.stage === 'error') && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={resetUpload} className="flex-1">
                <X className="mr-2 h-4 w-4" />
                Дахин оруулах
              </Button>
              {uploadState.stage === 'complete' && uploadState.result && (
                <Button asChild className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <Link href={`/candidates/${uploadState.result.id}`}>
                    <FileText className="mr-2 h-4 w-4" />
                    Дэлгэрэнгүй харах
                  </Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <p className="font-medium">unpdf · mammoth</p>
              <p className="text-xs text-muted-foreground">PDF / DOCX задлалт</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950">
              <ScanLine className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
            </div>
            <div>
              <p className="font-medium">Tesseract.js OCR</p>
              <p className="text-xs text-muted-foreground">Зураг + Скан PDF</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950">
              <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <p className="font-medium">Groq AI</p>
              <p className="text-xs text-muted-foreground">LLM шинжилгээ · Үнэгүй</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
