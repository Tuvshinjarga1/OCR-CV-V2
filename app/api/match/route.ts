import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { matchJobToCandidate } from '@/lib/llm';

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  try {
    const jobId = new URL(req.url).searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json(
        { error: 'jobId шаардлагатай' },
        { status: 400 }
      );
    }

    const job = store.getJobById(jobId);
    if (!job) {
      return NextResponse.json(
        { error: 'Ажлын байр олдсонгүй' },
        { status: 404 }
      );
    }

    const matches = store.getMatchesForJob(jobId);
    return NextResponse.json({ success: true, data: matches });
  } catch (error) {
    console.error('Get matches error:', error);
    return NextResponse.json(
      { error: 'Тохирлын жагсаалт авахад алдаа гарлаа' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { candidateId, jobId } = body;

    if (!candidateId || !jobId) {
      return NextResponse.json(
        { error: 'Нэр дэвшигч болон ажлын байрны ID шаардлагатай' }, 
        { status: 400 }
      );
    }

    const candidate = store.getCandidateById(candidateId);
    const job = store.getJobById(jobId);

    if (!candidate) {
      return NextResponse.json(
        { error: 'Нэр дэвшигч олдсонгүй' }, 
        { status: 404 }
      );
    }

    if (!job) {
      return NextResponse.json(
        { error: 'Ажлын байр олдсонгүй' }, 
        { status: 404 }
      );
    }

    // Use Groq AI to match candidate with job (FREE)
    const matchResult = await matchJobToCandidate(
      {
        description: job.description,
        requiredSkills: job.requiredSkills,
        preferredSkills: job.preferredSkills,
        minExperience: job.minExperience
      },
      candidate.extractedData
    );

    // Save match result
    const match = store.addMatch({
      candidateId,
      jobId,
      overall: matchResult.overall,
      breakdown: matchResult.breakdown,
      strengths: matchResult.strengths,
      gaps: matchResult.gaps,
      reasoning: matchResult.reasoning
    });

    return NextResponse.json({ 
      success: true, 
      data: {
        ...match,
        candidate: candidate.extractedData.personalInfo.name,
        job: job.title
      }
    });
  } catch (error) {
    console.error('Match error:', error);
    
    const message = error instanceof Error ? error.message : 'Серверийн алдаа';
    
    return NextResponse.json(
      { error: message }, 
      { status: 500 }
    );
  }
}
