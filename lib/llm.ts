// FREE: Groq AI - Free tier: 30 RPM, 14,400 RPD
// https://console.groq.com/

import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const EXTRACTION_PROMPT = `Та CV/Resume шинжилгээний мэргэжилтэн. Доорх CV-г уншиж бүх мэдээллийг бүтэцжүүлсэн JSON хэлбэрээр гаргана уу.

CV ТЕКСТ:
{cv_text}

Дараах JSON форматаар яг хариулна уу (бусад тайлбар бүү бич):
{
  "personalInfo": {
    "name": "Бүтэн нэр",
    "email": "имэйл эсвэл null",
    "phone": "утас эсвэл null",
    "location": "хаяг эсвэл null",
    "linkedin": "LinkedIn URL эсвэл null"
  },
  "summary": "Богино тайлбар (2-3 өгүүлбэр монголоор)",
  "education": [{
    "institution": "Сургуулийн нэр",
    "degree": "Бакалавр/Магистр/Доктор",
    "field": "Мэргэжил",
    "startYear": 2018,
    "endYear": 2022,
    "gpa": "GPA эсвэл null"
  }],
  "experience": [{
    "company": "Компани",
    "position": "Албан тушаал",
    "startDate": "2022-01",
    "endDate": "2024-06 эсвэл Present",
    "duration": "2 жил 5 сар",
    "description": "Үүрэг",
    "achievements": ["амжилт 1", "амжилт 2"],
    "technologies": ["Python", "React"]
  }],
  "skills": {
    "technical": [{"name": "Python", "proficiency": "advanced", "yearsOfExperience": 4}],
    "soft": ["Манлайлал", "Багаар ажиллах"],
    "languages": [
      {"name": "Монгол", "level": "Native"},
      {"name": "Англи", "level": "C1"}
    ],
    "tools": ["Git", "Docker"]
  },
  "certifications": [{"name": "Гэрчилгээ", "issuer": "Байгууллага", "year": 2022}],
  "totalYearsExperience": 5
}`;

export async function extractCVData(cvText: string) {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile', // FREE: Best quality model on Groq
    messages: [
      {
        role: 'system',
        content: 'Та CV/Resume шинжилгээний мэргэжилтэн. Зөвхөн JSON формат хариулна уу.'
      },
      {
        role: 'user',
        content: EXTRACTION_PROMPT.replace('{cv_text}', cvText)
      }
    ],
    temperature: 0.1, // Low temp for consistent extraction
    max_tokens: 4096,
    response_format: { type: 'json_object' }
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from Groq');
  }

  return JSON.parse(content);
}

const MATCH_PROMPT = `Та HR мэргэжилтэн. CV-г ажлын байрны шаардлагатай харьцуулж үнэлгээ хий.

АЖЛЫН БАЙР:
{job_description}

ШААРДЛАГАТАЙ УР ЧАДВАР: {required_skills}
ХҮСЭХ УР ЧАДВАР: {preferred_skills}
МИНИМУМ ТУРШЛАГА: {min_experience} жил

НЭР ДЭВШИГЧ:
{candidate_data}

JSON хариу (зөвхөн JSON бич):
{
  "overall": 85,
  "breakdown": {
    "skills": 90,
    "experience": 80,
    "education": 85,
    "languages": 80
  },
  "strengths": ["давуу тал 1", "давуу тал 2"],
  "gaps": ["сул тал 1", "сул тал 2"],
  "reasoning": "Дэлгэрэнгүй тайлбар монголоор"
}`;

export async function matchJobToCandidate(job: {
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperience: number;
}, candidate: unknown) {
  const prompt = MATCH_PROMPT
    .replace('{job_description}', job.description)
    .replace('{required_skills}', job.requiredSkills.join(', '))
    .replace('{preferred_skills}', job.preferredSkills.join(', '))
    .replace('{min_experience}', job.minExperience.toString())
    .replace('{candidate_data}', JSON.stringify(candidate, null, 2));

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'Та HR мэргэжилтэн. CV-г ажлын байрны шаардлагатай харьцуулж үнэлнэ. Зөвхөн JSON хариулна уу.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.2,
    max_tokens: 2048,
    response_format: { type: 'json_object' }
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from Groq');
  }

  return JSON.parse(content);
}

// Check API quota status (for system status page)
export async function checkGroqStatus(): Promise<{
  available: boolean;
  model: string;
  message: string;
}> {
  try {
    // Make a minimal request to check status
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 5
    });

    return {
      available: !!completion.choices[0],
      model: 'llama-3.3-70b-versatile',
      message: 'Groq API идэвхтэй'
    };
  } catch (error) {
    return {
      available: false,
      model: 'llama-3.3-70b-versatile',
      message: error instanceof Error ? error.message : 'Холболт амжилтгүй'
    };
  }
}
