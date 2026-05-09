import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  try {
    const analytics = store.getAnalytics();
    return NextResponse.json({ success: true, data: analytics });
  } catch (error) {
    console.error('Get analytics error:', error);
    return NextResponse.json(
      { error: 'Аналитик авахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}
