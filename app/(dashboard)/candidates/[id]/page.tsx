'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  GraduationCap,
  Briefcase,
  Award,
  Code,
  Languages,
  Calendar,
  Building,
  CheckCircle,
  Star,
} from 'lucide-react';
import type { Candidate, MatchResult } from '@/lib/types';

const STATUS_CONFIG = {
  new: { label: 'Шинэ', className: 'bg-blue-500' },
  reviewed: { label: 'Хянагдсан', className: 'bg-yellow-500' },
  shortlisted: { label: 'Сонгогдсон', className: 'bg-green-500' },
  rejected: { label: 'Татгалзсан', className: 'bg-red-500' },
};

const PROFICIENCY_COLORS = {
  beginner: 'bg-gray-200',
  intermediate: 'bg-blue-200',
  advanced: 'bg-green-200',
  expert: 'bg-purple-200',
};

const PROFICIENCY_LABELS = {
  beginner: 'Анхан шат',
  intermediate: 'Дунд',
  advanced: 'Дэвшилтэт',
  expert: 'Мэргэжилтэн',
};

export default function CandidateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        const response = await fetch(`/api/candidates/${id}`);
        const data = await response.json();
        if (data.success) {
          setCandidate(data.data.candidate);
          setMatches(data.data.matches);
        }
      } catch (error) {
        console.error('Error fetching candidate:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidate();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Ачааллаж байна...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="flex h-full flex-col items-center justify-center">
        <p className="text-muted-foreground">Нэр дэвшигч олдсонгүй</p>
        <Button asChild className="mt-4">
          <Link href="/candidates">Буцах</Link>
        </Button>
      </div>
    );
  }

  const { personalInfo, summary, education, experience, skills, certifications, totalYearsExperience } =
    candidate.extractedData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/candidates">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{personalInfo.name}</h1>
            <Badge className={STATUS_CONFIG[candidate.status].className}>
              {STATUS_CONFIG[candidate.status].label}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            {experience[0]?.position || 'Тодорхойгүй'} • {totalYearsExperience} жилийн туршлага
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Contact Info */}
        <div className="space-y-6">
          {/* Contact Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Холбоо барих
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {personalInfo.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{personalInfo.email}</span>
                </div>
              )}
              {personalInfo.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{personalInfo.phone}</span>
                </div>
              )}
              {personalInfo.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{personalInfo.location}</span>
                </div>
              )}
              {personalInfo.linkedin && (
                <div className="flex items-center gap-3">
                  <Linkedin className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={`https://${personalInfo.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    LinkedIn
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Languages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5" />
                Хэлний мэдлэг
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {skills.languages.map((lang, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span>{lang.name}</span>
                  <Badge variant="secondary">{lang.level}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                Хэрэгслүүд
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {skills.tools.map((tool, idx) => (
                  <Badge key={idx} variant="outline">
                    {tool}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Ерөнхий</TabsTrigger>
              <TabsTrigger value="experience">Туршлага</TabsTrigger>
              <TabsTrigger value="education">Боловсрол</TabsTrigger>
              <TabsTrigger value="skills">Ур чадвар</TabsTrigger>
              <TabsTrigger value="matches">Тохирол</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Товч танилцуулга</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{summary}</p>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <Briefcase className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-2xl font-bold">{totalYearsExperience}</p>
                      <p className="text-sm text-muted-foreground">Жилийн туршлага</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <GraduationCap className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-2xl font-bold">{education.length}</p>
                      <p className="text-sm text-muted-foreground">Боловсрол</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <Award className="h-8 w-8 text-primary" />
                    <div>
                      <p className="text-2xl font-bold">{certifications.length}</p>
                      <p className="text-sm text-muted-foreground">Сертификат</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Top Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>Гол ур чадварууд</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 md:grid-cols-2">
                    {skills.technical.slice(0, 6).map((skill, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{skill.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {skill.yearsOfExperience} жил
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={
                              skill.proficiency === 'expert'
                                ? 100
                                : skill.proficiency === 'advanced'
                                ? 75
                                : skill.proficiency === 'intermediate'
                                ? 50
                                : 25
                            }
                            className="h-2"
                          />
                          <Badge variant="secondary" className={`text-xs ${PROFICIENCY_COLORS[skill.proficiency]}`}>
                            {PROFICIENCY_LABELS[skill.proficiency]}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Experience Tab */}
            <TabsContent value="experience" className="space-y-4">
              {experience.map((exp, idx) => (
                <Card key={idx}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <Building className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{exp.position}</h3>
                          <p className="text-muted-foreground">{exp.company}</p>
                          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {exp.startDate} - {exp.endDate} ({exp.duration})
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {exp.description && (
                      <p className="mt-4 text-muted-foreground">{exp.description}</p>
                    )}

                    {exp.achievements.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium mb-2">Амжилтууд:</p>
                        <ul className="space-y-1">
                          {exp.achievements.map((achievement, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {exp.technologies.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {exp.technologies.map((tech, i) => (
                          <Badge key={i} variant="secondary">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Education Tab */}
            <TabsContent value="education" className="space-y-4">
              {education.map((edu, idx) => (
                <Card key={idx}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <GraduationCap className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{edu.institution}</h3>
                        <p className="text-muted-foreground">
                          {edu.degree} - {edu.field}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {edu.startYear} - {edu.endYear}
                          </span>
                          {edu.gpa && <Badge variant="outline">GPA: {edu.gpa}</Badge>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {certifications.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Сертификатууд
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {certifications.map((cert, idx) => (
                      <div key={idx} className="flex items-center gap-4">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <div>
                          <p className="font-medium">{cert.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {cert.issuer} • {cert.year}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Skills Tab */}
            <TabsContent value="skills" className="space-y-6">
              {/* Technical Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>Техникийн ур чадвар</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    {skills.technical.map((skill, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{skill.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {skill.yearsOfExperience} жил
                          </span>
                        </div>
                        <Progress
                          value={
                            skill.proficiency === 'expert'
                              ? 100
                              : skill.proficiency === 'advanced'
                              ? 75
                              : skill.proficiency === 'intermediate'
                              ? 50
                              : 25
                          }
                          className="h-2"
                        />
                        <p className="text-xs text-muted-foreground">
                          {PROFICIENCY_LABELS[skill.proficiency]}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Soft Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>Зөөлөн ур чадвар</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {skills.soft.map((skill, idx) => (
                      <Badge key={idx} variant="secondary" className="text-sm py-1 px-3">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Matches Tab */}
            <TabsContent value="matches" className="space-y-4">
              {matches.length > 0 ? (
                matches.map((match) => (
                  <Card key={match.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">Ажлын байртай тохирол</h3>
                        <div className="text-2xl font-bold text-primary">{match.overall}%</div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-4 mb-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold">{match.breakdown.skills}%</p>
                          <p className="text-xs text-muted-foreground">Ур чадвар</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold">{match.breakdown.experience}%</p>
                          <p className="text-xs text-muted-foreground">Туршлага</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold">{match.breakdown.education}%</p>
                          <p className="text-xs text-muted-foreground">Боловсрол</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold">{match.breakdown.languages}%</p>
                          <p className="text-xs text-muted-foreground">Хэл</p>
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="font-medium text-green-600 mb-2">Давуу талууд</p>
                          <ul className="space-y-1">
                            {match.strengths.map((s, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-medium text-yellow-600 mb-2">Сайжруулах талууд</p>
                          <ul className="space-y-1">
                            {match.gaps.map((g, i) => (
                              <li key={i} className="text-sm text-muted-foreground">
                                • {g}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <p className="mt-4 text-sm text-muted-foreground">{match.reasoning}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">Тохирол үнэлгээ хийгдээгүй байна</p>
                    <Button asChild className="mt-4">
                      <Link href="/jobs">Ажлын байр сонгох</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
