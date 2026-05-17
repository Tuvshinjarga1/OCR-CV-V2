import type { Candidate, Job, MatchBreakdown, MatchResult } from './types';

function normalizeSkill(s: string): string {
  return s.trim().toLowerCase();
}

function getCandidateSkills(candidate: Candidate): string[] {
  const data = candidate.extractedData;
  return [
    ...(data.skills?.technical?.map((t) => t.name) || []),
    ...(data.skills?.tools || []),
    ...(data.skills?.soft || []),
  ].map(normalizeSkill);
}

function skillMatches(candidateSkills: string[], required: string): boolean {
  const req = normalizeSkill(required);
  return candidateSkills.some((cs) => cs.includes(req) || req.includes(cs));
}

export interface CandidateJobScore {
  candidateId: string;
  overall: number;
  breakdown: MatchBreakdown;
  matchedRequired: string[];
  missingRequired: string[];
  matchedPreferred: string[];
  source: 'ai' | 'heuristic';
}

export function scoreCandidateForJob(job: Job, candidate: Candidate): CandidateJobScore {
  const skills = getCandidateSkills(candidate);

  const matchedRequired = job.requiredSkills.filter((s) => skillMatches(skills, s));
  const missingRequired = job.requiredSkills.filter((s) => !skillMatches(skills, s));
  const matchedPreferred = job.preferredSkills.filter((s) => skillMatches(skills, s));

  const requiredCount = job.requiredSkills.length;
  let skillsScore =
    requiredCount === 0
      ? 75
      : Math.round((matchedRequired.length / requiredCount) * 100);

  const preferredCount = job.preferredSkills.length;
  if (preferredCount > 0) {
    const preferredBonus = Math.round((matchedPreferred.length / preferredCount) * 15);
    skillsScore = Math.min(100, skillsScore + preferredBonus);
  }

  const years = candidate.extractedData.totalYearsExperience || 0;
  const minExp = job.minExperience || 0;
  let experienceScore = 100;
  if (minExp > 0) {
    if (years >= minExp) {
      experienceScore = Math.min(100, 75 + Math.round(((years - minExp) / (minExp + 2)) * 25));
    } else {
      experienceScore = Math.max(0, Math.round((years / minExp) * 75));
    }
  } else if (years === 0) {
    experienceScore = 55;
  }

  const edu = candidate.extractedData.education || [];
  const educationScore =
    edu.length === 0 ? 45 : Math.min(100, 55 + Math.min(edu.length, 3) * 15);

  const langs = candidate.extractedData.skills?.languages || [];
  const languagesScore =
    langs.length === 0 ? 50 : Math.min(100, 60 + Math.min(langs.length, 3) * 12);

  const breakdown: MatchBreakdown = {
    skills: skillsScore,
    experience: experienceScore,
    education: educationScore,
    languages: languagesScore,
  };

  const overall = Math.round(
    breakdown.skills * 0.4 +
      breakdown.experience * 0.3 +
      breakdown.education * 0.15 +
      breakdown.languages * 0.15
  );

  return {
    candidateId: candidate.id,
    overall,
    breakdown,
    matchedRequired,
    missingRequired,
    matchedPreferred,
    source: 'heuristic',
  };
}

export function rankCandidatesForJob(
  job: Job,
  candidates: Candidate[],
  savedMatches: MatchResult[] = []
): CandidateJobScore[] {
  const matchByCandidate = new Map(
    savedMatches.map((m) => [m.candidateId, m])
  );

  return candidates
    .map((candidate) => {
      const saved = matchByCandidate.get(candidate.id);
      if (saved) {
        return {
          candidateId: candidate.id,
          overall: saved.overall,
          breakdown: saved.breakdown,
          matchedRequired: job.requiredSkills.filter((s) =>
            skillMatches(getCandidateSkills(candidate), s)
          ),
          missingRequired: job.requiredSkills.filter(
            (s) => !skillMatches(getCandidateSkills(candidate), s)
          ),
          matchedPreferred: job.preferredSkills.filter((s) =>
            skillMatches(getCandidateSkills(candidate), s)
          ),
          source: 'ai' as const,
        };
      }
      return scoreCandidateForJob(job, candidate);
    })
    .sort((a, b) => b.overall - a.overall);
}
