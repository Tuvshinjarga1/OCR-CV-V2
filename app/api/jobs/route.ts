import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  try {
    const jobs = store.getAllJobs();
    return NextResponse.json({ success: true, data: jobs });
  } catch (error) {
    console.error('Get jobs error:', error);
    return NextResponse.json(
      { error: 'Ажлын байрны жагсаалт авахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, requiredSkills, preferredSkills, minExperience } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Гарчиг болон тайлбар шаардлагатай' }, 
        { status: 400 }
      );
    }

    const job = store.addJob({
      title,
      description,
      requiredSkills: requiredSkills || [],
      preferredSkills: preferredSkills || [],
      minExperience: minExperience || 0
    });

    return NextResponse.json({ success: true, data: job });
  } catch (error) {
    console.error('Create job error:', error);
    return NextResponse.json(
      { error: 'Ажлын байр үүсгэхэд алдаа гарлаа' }, 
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

    const deleted = store.deleteJob(id);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Ажлын байр олдсонгүй' }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete job error:', error);
    return NextResponse.json(
      { error: 'Устгахад алдаа гарлаа' }, 
      { status: 500 }
    );
  }
}
