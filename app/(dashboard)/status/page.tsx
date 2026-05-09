'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  RefreshCw, 
  Server, 
  Database, 
  FileText,
  Zap,
  Clock,
  HardDrive
} from 'lucide-react';

interface SystemStatus {
  system: {
    status: string;
    uptime: number;
    memory: {
      heapUsed: number;
      heapTotal: number;
      rss: number;
    };
  };
  services: {
    groq: {
      available: boolean;
      model: string;
      message: string;
    };
    pdfParser: {
      available: boolean;
      message: string;
      limits: string;
    };
    docxParser: {
      available: boolean;
      message: string;
      limits: string;
    };
    storage: {
      available: boolean;
      message: string;
      type: string;
    };
  };
  freeTierLimits: {
    groq: {
      rpm: string;
      rpd: string;
      model: string;
    };
  };
  version: string;
  lastChecked: string;
}

function formatBytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function formatUptime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}ц ${minutes}м`;
}

export default function StatusPage() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/status');
      const data = await response.json();
      if (data.success) {
        setStatus(data.data);
      }
    } catch (error) {
      console.error('Error fetching status:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStatus();
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Шалгаж байна...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 p-6 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/20 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
              <Server className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Системийн төлөв</h1>
              <p className="text-slate-300">API болон сервисүүдийн төлөв байдал</p>
            </div>
          </div>
          <Button onClick={handleRefresh} disabled={refreshing} className="bg-white text-slate-800 hover:bg-slate-100">
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Шинэчлэх
          </Button>
        </div>
      </div>

      {/* Overall Status */}
      <Card className="border-l-4 border-l-green-500">
        <CardContent className="flex items-center gap-4 p-6">
          <CheckCircle className="h-10 w-10 text-green-500" />
          <div>
            <h2 className="text-xl font-semibold">Систем хэвийн ажиллаж байна</h2>
            <p className="text-muted-foreground">
              Бүх сервисүүд идэвхтэй • Хувилбар {status?.version}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Services Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Groq AI */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Groq AI
              </CardTitle>
              {status?.services.groq.available ? (
                <Badge className="bg-green-500">Идэвхтэй</Badge>
              ) : (
                <Badge variant="destructive">Идэвхгүй</Badge>
              )}
            </div>
            <CardDescription>LLM шинжилгээний үйлчилгээ</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Загвар</span>
              <span className="font-medium">{status?.services.groq.model}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Хязгаар (минут)</span>
              <span className="font-medium">{status?.freeTierLimits.groq.rpm}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Хязгаар (өдөр)</span>
              <span className="font-medium">{status?.freeTierLimits.groq.rpd}</span>
            </div>
            <div className="rounded-lg bg-green-50 dark:bg-green-950 p-3 mt-4">
              <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Үнэгүй - $0 зардал
              </p>
            </div>
          </CardContent>
        </Card>

        {/* PDF Parser */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                PDF Parser
              </CardTitle>
              {status?.services.pdfParser.available ? (
                <Badge className="bg-green-500">Идэвхтэй</Badge>
              ) : (
                <Badge variant="destructive">Идэвхгүй</Badge>
              )}
            </div>
            <CardDescription>unpdf номын сан</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Төлөв</span>
              <span className="font-medium">{status?.services.pdfParser.message}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Хязгаар</span>
              <span className="font-medium">{status?.services.pdfParser.limits}</span>
            </div>
            <div className="rounded-lg bg-green-50 dark:bg-green-950 p-3 mt-4">
              <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Нээлттэй эх - Үнэгүй
              </p>
            </div>
          </CardContent>
        </Card>

        {/* DOCX Parser */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                DOCX Parser
              </CardTitle>
              {status?.services.docxParser.available ? (
                <Badge className="bg-green-500">Идэвхтэй</Badge>
              ) : (
                <Badge variant="destructive">Идэвхгүй</Badge>
              )}
            </div>
            <CardDescription>mammoth номын сан</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Төлөв</span>
              <span className="font-medium">{status?.services.docxParser.message}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Хязгаар</span>
              <span className="font-medium">{status?.services.docxParser.limits}</span>
            </div>
            <div className="rounded-lg bg-green-50 dark:bg-green-950 p-3 mt-4">
              <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Нээлттэй эх - Үнэгүй
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Storage */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Хадгалалт
              </CardTitle>
              {status?.services.storage.available ? (
                <Badge className="bg-green-500">Идэвхтэй</Badge>
              ) : (
                <Badge variant="destructive">Идэвхгүй</Badge>
              )}
            </div>
            <CardDescription>{status?.services.storage.type}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Төлөв</span>
              <span className="font-medium">{status?.services.storage.message}</span>
            </div>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-3 mt-4">
              <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Демо горим - сервер дахин эхлэхэд арилна
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Resources */}
      {status && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Системийн нөөц
            </CardTitle>
            <CardDescription>Серверийн ачааллын мэдээлэл</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
                  <Clock className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ажиллаж буй хугацаа</p>
                  <p className="text-xl font-bold">{formatUptime(status.system.uptime)}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900">
                  <HardDrive className="h-6 w-6 text-green-600 dark:text-green-300" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Heap ашиглалт</p>
                  <p className="text-xl font-bold">
                    {formatBytes(status.system.memory.heapUsed)} / {formatBytes(status.system.memory.heapTotal)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900">
                  <Server className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">RSS санах ой</p>
                  <p className="text-xl font-bold">{formatBytes(status.system.memory.rss)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Free Tier Info */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Технологиуд
          </CardTitle>
          <CardDescription>
            Энэ систем бүхэлдээ нээлттэй эхийн технологиуд дээр суурилсан
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-white dark:bg-gray-900 p-4 shadow-sm">
              <h3 className="font-semibold">Groq AI</h3>
              <p className="text-sm text-muted-foreground">LLM шинжилгээ</p>
              <p className="mt-2 text-xs text-green-600">Үнэгүй tier: 14,400 хүсэлт/өдөр</p>
            </div>
            <div className="rounded-lg bg-white dark:bg-gray-900 p-4 shadow-sm">
              <h3 className="font-semibold">pdf-parse</h3>
              <p className="text-sm text-muted-foreground">PDF текст задлалт</p>
              <p className="mt-2 text-xs text-green-600">Нээлттэй эх - хязгааргүй</p>
            </div>
            <div className="rounded-lg bg-white dark:bg-gray-900 p-4 shadow-sm">
              <h3 className="font-semibold">mammoth</h3>
              <p className="text-sm text-muted-foreground">DOCX текст задлалт</p>
              <p className="mt-2 text-xs text-green-600">Нээлттэй эх - хязгааргүй</p>
            </div>
            <div className="rounded-lg bg-white dark:bg-gray-900 p-4 shadow-sm">
              <h3 className="font-semibold">Tesseract.js</h3>
              <p className="text-sm text-muted-foreground">OCR (скан хийсэн PDF)</p>
              <p className="mt-2 text-xs text-green-600">Нээлттэй эх - хязгааргүй</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Last Checked */}
      {status && (
        <p className="text-center text-sm text-muted-foreground">
          Сүүлд шалгасан: {new Date(status.lastChecked).toLocaleString('mn-MN')}
        </p>
      )}
    </div>
  );
}
