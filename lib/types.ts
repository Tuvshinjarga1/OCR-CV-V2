// CV/Resume Analysis System Types

export interface PersonalInfo {
  name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  startYear: number | null;
  endYear: number | null;
  gpa: string | null;
}

export interface Experience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  duration: string;
  description: string;
  achievements: string[];
  technologies: string[];
}

export interface TechnicalSkill {
  name: string;
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
}

export interface Language {
  name: string;
  level: string;
}

export interface Skills {
  technical: TechnicalSkill[];
  soft: string[];
  languages: Language[];
  tools: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  year: number | null;
}

export interface ExtractedCVData {
  personalInfo: PersonalInfo;
  summary: string;
  education: Education[];
  experience: Experience[];
  skills: Skills;
  certifications: Certification[];
  totalYearsExperience: number;
}

export interface Candidate {
  id: string;
  fileName: string;
  rawText: string;
  extractedData: ExtractedCVData;
  status: 'new' | 'reviewed' | 'shortlisted' | 'rejected';
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperience: number;
  createdAt: string;
}

export interface MatchBreakdown {
  skills: number;
  experience: number;
  education: number;
  languages: number;
}

export interface MatchResult {
  id: string;
  candidateId: string;
  jobId: string;
  overall: number;
  breakdown: MatchBreakdown;
  strengths: string[];
  gaps: string[];
  reasoning: string;
  createdAt: string;
}

export interface UploadProgress {
  stage: 'uploading' | 'extracting' | 'analyzing' | 'saving' | 'complete' | 'error';
  progress: number;
  message: string;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
