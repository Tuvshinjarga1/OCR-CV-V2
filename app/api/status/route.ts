import { NextResponse } from 'next/server';
import { checkGroqStatus } from '@/lib/llm';

export async function GET() {
  try {
    // Check Groq API status
    const groqStatus = await checkGroqStatus();

    // System status
    const status = {
      system: {
        status: 'operational',
        uptime: process.uptime(),
        memory: process.memoryUsage()
      },
      services: {
        groq: groqStatus,
        pdfParser: {
          available: true,
          message: 'pdf-parse идэвхтэй (Үнэгүй)',
          limits: 'Хязгааргүй'
        },
        docxParser: {
          available: true,
          message: 'mammoth идэвхтэй (Үнэгүй)',
          limits: 'Хязгааргүй'
        },
        storage: {
          available: true,
          message: 'In-memory store идэвхтэй',
          type: 'Санах ой дээрх хадгалалт'
        }
      },
      freeTierLimits: {
        groq: {
          rpm: '30 хүсэлт/минут',
          rpd: '14,400 хүсэлт/өдөр',
          model: 'llama-3.3-70b-versatile'
        }
      },
      version: '1.0.0',
      lastChecked: new Date().toISOString()
    };

    return NextResponse.json({ success: true, data: status });
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: 'Системийн төлөв шалгахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}
