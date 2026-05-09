import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const candidate = store.getCandidateById(id);

    if (!candidate) {
      return NextResponse.json(
        { error: 'Нэр дэвшигч олдсонгүй' }, 
        { status: 404 }
      );
    }

    const matches = store.getMatchesForCandidate(id);

    return NextResponse.json({ 
      success: true, 
      data: { candidate, matches } 
    });
  } catch (error) {
    console.error('Get candidate error:', error);
    return NextResponse.json(
      { error: 'Нэр дэвшигч авахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}
