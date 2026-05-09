import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  try {
    const candidates = store.getAllCandidates();
    return NextResponse.json({ success: true, data: candidates });
  } catch (error) {
    console.error('Get candidates error:', error);
    return NextResponse.json(
      { error: 'Нэр дэвшигчдийн жагсаалт авахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID шаардлагатай' }, 
        { status: 400 }
      );
    }

    const deleted = store.deleteCandidate(id);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Нэр дэвшигч олдсонгүй' }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete candidate error:', error);
    return NextResponse.json(
      { error: 'Устгахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID болон статус шаардлагатай' }, 
        { status: 400 }
      );
    }

    const validStatuses = ['new', 'reviewed', 'shortlisted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Буруу статус' }, 
        { status: 400 }
      );
    }

    const candidate = store.updateCandidateStatus(id, status);
    
    if (!candidate) {
      return NextResponse.json(
        { error: 'Нэр дэвшигч олдсонгүй' }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: candidate });
  } catch (error) {
    console.error('Update candidate error:', error);
    return NextResponse.json(
      { error: 'Шинэчлэхэд алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}
