'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Plus, Briefcase, Trash2, Search, Loader2, Filter, Sparkles, Eye, X, Users } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { rankCandidatesForJob, type CandidateJobScore } from '@/lib/matching';
import type { Job, Candidate, MatchResult } from '@/lib/types';

const STATUS_CONFIG = {
  new: { label: 'Шинэ', variant: 'default' as const },
  reviewed: { label: 'Хянагдсан', variant: 'secondary' as const },
  shortlisted: { label: 'Сонгогдсон', variant: 'default' as const, className: 'bg-green-500 hover:bg-green-600' },
  rejected: { label: 'Татгалзсан', variant: 'destructive' as const },
};

type StatusKey = keyof typeof STATUS_CONFIG;

type MatchSortKey = 'score-desc' | 'score-asc' | 'name-asc' | 'exp-desc';

const MATCH_SORT_LABELS: Record<MatchSortKey, string> = {
  'score-desc': 'Тохирол (их→бага)',
  'score-asc': 'Тохирол (бага→их)',
  'name-asc': 'Нэр (А→Я)',
  'exp-desc': 'Туршлага (их)',
};

function scoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-amber-600';
  return 'text-red-600';
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [savedMatches, setSavedMatches] = useState<MatchResult[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [aiMatchingId, setAiMatchingId] = useState<string | null>(null);

  const [matchSearch, setMatchSearch] = useState('');
  const [minScore, setMinScore] = useState('');
  const [statusFilter, setStatusFilter] = useState<Set<StatusKey>>(new Set());
  const [minExpFilter, setMinExpFilter] = useState('');
  const [maxExpFilter, setMaxExpFilter] = useState('');
  const [onlyMissingSkills, setOnlyMissingSkills] = useState(false);
  const [matchSort, setMatchSort] = useState<MatchSortKey>('score-desc');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requiredSkills: '',
    preferredSkills: '',
    minExperience: '0',
  });

  const fetchData = async () => {
    try {
      const [jobsRes, candidatesRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/candidates'),
      ]);

      const jobsData = await jobsRes.json();
      const candidatesData = await candidatesRes.json();

      if (jobsData.success) setJobs(jobsData.data);
      if (candidatesData.success) setCandidates(candidatesData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Мэдээлэл авахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openMatchDialog = async (job: Job) => {
    setSelectedJob(job);
    setMatchDialogOpen(true);
    setMatchSearch('');
    setMinScore('');
    setStatusFilter(new Set());
    setMinExpFilter('');
    setMaxExpFilter('');
    setOnlyMissingSkills(false);
    setMatchSort('score-desc');
    setSavedMatches([]);
    setLoadingMatches(true);

    try {
      const res = await fetch(`/api/match?jobId=${job.id}`);
      const data = await res.json();
      if (data.success) setSavedMatches(data.data);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoadingMatches(false);
    }
  };

  const rankedScores = useMemo(() => {
    if (!selectedJob) return [];
    return rankCandidatesForJob(selectedJob, candidates, savedMatches);
  }, [selectedJob, candidates, savedMatches]);

  const scoreMap = useMemo(
    () => new Map(rankedScores.map((s) => [s.candidateId, s])),
    [rankedScores]
  );

  const filteredMatchCandidates = useMemo(() => {
    if (!selectedJob) return [];

    const q = matchSearch.trim().toLowerCase();
    const min = minScore === '' ? 0 : Number(minScore);
    const minExp = minExpFilter === '' ? -Infinity : Number(minExpFilter);
    const maxExp = maxExpFilter === '' ? Infinity : Number(maxExpFilter);

    let list = candidates.filter((candidate) => {
      const score = scoreMap.get(candidate.id);
      if (!score) return false;

      const data = candidate.extractedData;
      const years = data.totalYearsExperience || 0;

      const matchesSearch =
        !q ||
        data.personalInfo.name.toLowerCase().includes(q) ||
        (data.personalInfo.email?.toLowerCase().includes(q) ?? false) ||
        data.experience.some((exp) => exp.position.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter.size === 0 || statusFilter.has(candidate.status);

      const matchesScore = score.overall >= min;
      const matchesExp = years >= minExp && years <= maxExp;
      const matchesSkills = !onlyMissingSkills || score.missingRequired.length === 0;

      return matchesSearch && matchesStatus && matchesScore && matchesExp && matchesSkills;
    });

    list = [...list].sort((a, b) => {
      const scoreA = scoreMap.get(a.id)!.overall;
      const scoreB = scoreMap.get(b.id)!.overall;
      switch (matchSort) {
        case 'score-asc':
          return scoreA - scoreB;
        case 'name-asc':
          return a.extractedData.personalInfo.name.localeCompare(
            b.extractedData.personalInfo.name,
            'mn'
          );
        case 'exp-desc':
          return (
            (b.extractedData.totalYearsExperience || 0) -
            (a.extractedData.totalYearsExperience || 0)
          );
        default:
          return scoreB - scoreA;
      }
    });

    return list;
  }, [
    selectedJob,
    candidates,
    scoreMap,
    matchSearch,
    minScore,
    statusFilter,
    minExpFilter,
    maxExpFilter,
    onlyMissingSkills,
    matchSort,
  ]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (matchSearch.trim()) n++;
    if (minScore !== '') n++;
    if (statusFilter.size > 0) n++;
    if (minExpFilter !== '' || maxExpFilter !== '') n++;
    if (onlyMissingSkills) n++;
    return n;
  }, [matchSearch, minScore, statusFilter, minExpFilter, maxExpFilter, onlyMissingSkills]);

  const clearMatchFilters = () => {
    setMatchSearch('');
    setMinScore('');
    setStatusFilter(new Set());
    setMinExpFilter('');
    setMaxExpFilter('');
    setOnlyMissingSkills(false);
  };

  const handleAiMatch = async (candidateId: string) => {
    if (!selectedJob) return;

    setAiMatchingId(candidateId);

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: selectedJob.id,
          candidateId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const newMatch: MatchResult = {
          id: data.data.id,
          candidateId: data.data.candidateId,
          jobId: data.data.jobId,
          overall: data.data.overall,
          breakdown: data.data.breakdown,
          strengths: data.data.strengths,
          gaps: data.data.gaps,
          reasoning: data.data.reasoning,
          createdAt: data.data.createdAt,
        };
        setSavedMatches((prev) => {
          const rest = prev.filter((m) => m.candidateId !== candidateId);
          return [newMatch, ...rest];
        });
        toast.success(`AI тохирол: ${data.data.overall}%`, {
          description: data.data.candidate,
        });
      } else {
        toast.error(data.error || 'Алдаа гарлаа');
      }
    } catch (error) {
      console.error('Error matching:', error);
      toast.error('AI тохирол шалгахад алдаа гарлаа');
    } finally {
      setAiMatchingId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          requiredSkills: formData.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
          preferredSkills: formData.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean),
          minExperience: parseInt(formData.minExperience) || 0,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setJobs([data.data, ...jobs]);
        setDialogOpen(false);
        setFormData({
          title: '',
          description: '',
          requiredSkills: '',
          preferredSkills: '',
          minExperience: '0',
        });
        toast.success('Ажлын байр амжилттай нэмэгдлээ');
      } else {
        toast.error(data.error || 'Алдаа гарлаа');
      }
    } catch (error) {
      console.error('Error creating job:', error);
      toast.error('Ажлын байр үүсгэхэд алдаа гарлаа');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Устгахдаа итгэлтэй байна уу?')) return;

    try {
      const response = await fetch(`/api/jobs?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setJobs(jobs.filter((j) => j.id !== id));
        toast.success('Амжилттай устгагдлаа');
      } else {
        toast.error('Устгахад алдаа гарлаа');
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Устгахад алдаа гарлаа');
    }
  };

  const renderCandidateRow = (candidate: Candidate, score: CandidateJobScore) => {
    const data = candidate.extractedData;
    const statusCfg = STATUS_CONFIG[candidate.status];

    return (
      <div
        key={candidate.id}
        className="rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/30"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{data.personalInfo.name}</span>
              <Badge variant={statusCfg.variant} className={statusCfg.className}>
                {statusCfg.label}
              </Badge>
              {score.source === 'ai' && (
                <Badge variant="outline" className="gap-1 text-xs">
                  <Sparkles className="h-3 w-3" />
                  AI
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span>{data.totalYearsExperience} жилийн туршлага</span>
              {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
            </div>
            {score.matchedRequired.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {score.matchedRequired.slice(0, 5).map((skill) => (
                  <Badge key={skill} variant="default" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            )}
            {score.missingRequired.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {score.missingRequired.slice(0, 4).map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs text-muted-foreground">
                    {skill} ✗
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2 sm:w-44">
            <div className="text-right">
              <span className={cn('text-2xl font-bold tabular-nums', scoreColor(score.overall))}>
                {score.overall}%
              </span>
              <p className="text-xs text-muted-foreground">нийт тохирол</p>
            </div>
            <Progress value={score.overall} className="h-2 w-full" />
            <div className="grid w-full grid-cols-2 gap-1 text-xs text-muted-foreground">
              <span>Ур чадвар: {score.breakdown.skills}%</span>
              <span>Туршлага: {score.breakdown.experience}%</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/candidates/${candidate.id}`}>
                  <Eye className="mr-1 h-3.5 w-3.5" />
                  Харах
                </Link>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={aiMatchingId === candidate.id}
                onClick={() => handleAiMatch(candidate.id)}
              >
                {aiMatchingId === candidate.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="mr-1 h-3.5 w-3.5" />
                )}
                AI
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-2 text-muted-foreground">Ачааллаж байна...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 p-6 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Ажлын байр</h1>
              <p className="text-emerald-100">Нийт {jobs.length} ажлын байр бүртгэгдсэн</p>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-white text-emerald-700 hover:bg-emerald-50">
                <Plus className="mr-2 h-4 w-4" />
                Ажлын байр нэмэх
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Шинэ ажлын байр</DialogTitle>
                <DialogDescription>Ажлын байрны мэдээллийг оруулна уу</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Гарчиг</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ахлах программист"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Тайлбар</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Ажлын байрны дэлгэрэнгүй тайлбар..."
                    rows={4}
                    required
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="requiredSkills">Шаардлагатай ур чадвар</Label>
                    <Input
                      id="requiredSkills"
                      value={formData.requiredSkills}
                      onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
                      placeholder="React, Node.js, SQL (таслалаар тусгаарла)"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="preferredSkills">Хүссэн ур чадвар</Label>
                    <Input
                      id="preferredSkills"
                      value={formData.preferredSkills}
                      onChange={(e) => setFormData({ ...formData, preferredSkills: e.target.value })}
                      placeholder="TypeScript, Docker (таслалаар тусгаарла)"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="minExperience">Минимум туршлага (жил)</Label>
                  <Input
                    id="minExperience"
                    type="number"
                    min="0"
                    value={formData.minExperience}
                    onChange={(e) => setFormData({ ...formData, minExperience: e.target.value })}
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Болих
                  </Button>
                  <Button type="submit">Нэмэх</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <Card key={job.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Briefcase className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{job.title}</CardTitle>
                    <CardDescription>{job.minExperience}+ жилийн туршлага</CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="line-clamp-2 text-sm text-muted-foreground">{job.description}</p>

              {job.requiredSkills.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Шаардлагатай:</p>
                  <div className="flex flex-wrap gap-1">
                    {job.requiredSkills.slice(0, 4).map((skill, idx) => (
                      <Badge key={idx} variant="default" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {job.requiredSkills.length > 4 && (
                      <Badge variant="secondary" className="text-xs">
                        +{job.requiredSkills.length - 4}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {job.preferredSkills.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Хүссэн:</p>
                  <div className="flex flex-wrap gap-1">
                    {job.preferredSkills.slice(0, 3).map((skill, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openMatchDialog(job)}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Тохирох хүмүүс
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(job.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {jobs.length === 0 && (
          <Card className="md:col-span-2 lg:col-span-3">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Briefcase className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">Ажлын байр бүртгэгдээгүй байна</p>
              <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Ажлын байр нэмэх
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={matchDialogOpen} onOpenChange={setMatchDialogOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Тохирох нэр дэвшигчид
            </DialogTitle>
            <DialogDescription>
              {selectedJob?.title} — нэр дэвшигчдийг тохирлын оноогоор эрэмбэлсэн
            </DialogDescription>
          </DialogHeader>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Нэр, имэйл, албан тушаал..."
                  value={matchSearch}
                  onChange={(e) => setMatchSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Мин %"
                  value={minScore}
                  onChange={(e) => setMinScore(e.target.value)}
                  className="w-24"
                />

                <Select value={matchSort} onValueChange={(v) => setMatchSort(v as MatchSortKey)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(MATCH_SORT_LABELS) as MatchSortKey[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {MATCH_SORT_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Filter className="h-4 w-4" />
                      Шүүлт
                      {activeFilterCount > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Статус</DropdownMenuLabel>
                    {(Object.keys(STATUS_CONFIG) as StatusKey[]).map((key) => (
                      <DropdownMenuCheckboxItem
                        key={key}
                        checked={statusFilter.has(key)}
                        onCheckedChange={(checked) => {
                          setStatusFilter((prev) => {
                            const next = new Set(prev);
                            if (checked) next.add(key);
                            else next.delete(key);
                            return next;
                          });
                        }}
                      >
                        {STATUS_CONFIG[key].label}
                      </DropdownMenuCheckboxItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                      checked={onlyMissingSkills}
                      onCheckedChange={setOnlyMissingSkills}
                    >
                      Бүх шаардлагатай ур чадвартай
                    </DropdownMenuCheckboxItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearMatchFilters}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Input
                type="number"
                min={0}
                placeholder="Туршлага мин (жил)"
                value={minExpFilter}
                onChange={(e) => setMinExpFilter(e.target.value)}
                className="w-36"
              />
              <Input
                type="number"
                min={0}
                placeholder="Туршлага макс (жил)"
                value={maxExpFilter}
                onChange={(e) => setMaxExpFilter(e.target.value)}
                className="w-36"
              />
            </div>

            {loadingMatches ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredMatchCandidates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Users className="mb-3 h-10 w-10 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {candidates.length === 0
                    ? 'Нэр дэвшигч бүртгэгдээгүй байна'
                    : 'Шүүлтэнд тохирох нэр дэвшигч олдсонгүй'}
                </p>
                {activeFilterCount > 0 && (
                  <Button variant="link" className="mt-2" onClick={clearMatchFilters}>
                    Шүүлтийг цэвэрлэх
                  </Button>
                )}
              </div>
            ) : (
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                <p className="text-sm text-muted-foreground">
                  {filteredMatchCandidates.length} / {candidates.length} нэр дэвшигч
                </p>
                {filteredMatchCandidates.map((candidate) =>
                  renderCandidateRow(candidate, scoreMap.get(candidate.id)!)
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setMatchDialogOpen(false)}>
              Хаах
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
