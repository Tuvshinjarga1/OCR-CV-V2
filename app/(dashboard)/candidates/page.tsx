'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Trash2,
  User,
  Mail,
  MapPin,
  Briefcase,
  X,
  ArrowUpDown,
  Sparkles,
  GraduationCap,
  Languages,
  Award,
  Calendar,
  Phone,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Candidate } from '@/lib/types';

const STATUS_CONFIG = {
  new: { label: 'Шинэ', variant: 'default' as const, dot: 'bg-blue-500' },
  reviewed: { label: 'Хянагдсан', variant: 'secondary' as const, dot: 'bg-amber-500' },
  shortlisted: { label: 'Сонгогдсон', variant: 'default' as const, className: 'bg-green-500 hover:bg-green-600', dot: 'bg-green-500' },
  rejected: { label: 'Татгалзсан', variant: 'destructive' as const, dot: 'bg-red-500' },
};

type StatusKey = keyof typeof STATUS_CONFIG;
const STATUS_KEYS: StatusKey[] = ['new', 'reviewed', 'shortlisted', 'rejected'];

type SortKey = 'date-desc' | 'date-asc' | 'name-asc' | 'exp-desc' | 'exp-asc';

const SORT_LABELS: Record<SortKey, string> = {
  'date-desc': 'Шинэ өмнө',
  'date-asc': 'Хуучин өмнө',
  'name-asc': 'Нэр (А→Я)',
  'exp-desc': 'Туршлага (их)',
  'exp-asc': 'Туршлага (бага)',
};

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<Set<StatusKey>>(new Set());
  const [skillsFilter, setSkillsFilter] = useState<Set<string>>(new Set());
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [minExperience, setMinExperience] = useState<string>('');
  const [maxExperience, setMaxExperience] = useState<string>('');
  const [educationFilter, setEducationFilter] = useState<Set<string>>(new Set());
  const [languagesFilter, setLanguagesFilter] = useState<Set<string>>(new Set());
  const [certFilter, setCertFilter] = useState<'any' | 'has' | 'none'>('any');
  const [contactFilter, setContactFilter] = useState<{ email: boolean; phone: boolean; linkedin: boolean }>({
    email: false,
    phone: false,
    linkedin: false,
  });
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortKey>('date-desc');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const fetchCandidates = async () => {
    try {
      const response = await fetch('/api/candidates');
      const data = await response.json();
      if (data.success) {
        setCandidates(data.data);
      }
    } catch (error) {
      console.error('Error fetching candidates:', error);
      toast.error('Нэр дэвшигчдийн жагсаалт авахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Устгахдаа итгэлтэй байна уу?')) return;

    try {
      const response = await fetch(`/api/candidates?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setCandidates(candidates.filter((c) => c.id !== id));
        toast.success('Амжилттай устгагдлаа');
      } else {
        toast.error('Устгахад алдаа гарлаа');
      }
    } catch (error) {
      console.error('Error deleting candidate:', error);
      toast.error('Устгахад алдаа гарлаа');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const response = await fetch('/api/candidates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });

      if (response.ok) {
        setCandidates(
          candidates.map((c) => (c.id === id ? { ...c, status: status as Candidate['status'] } : c))
        );
        toast.success('Статус шинэчлэгдлээ');
      } else {
        toast.error('Статус шинэчлэхэд алдаа гарлаа');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Статус шинэчлэхэд алдаа гарлаа');
    }
  };

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minExperience === '' ? -Infinity : Number(minExperience);
    const max = maxExperience === '' ? Infinity : Number(maxExperience);
    const from = dateFrom ? new Date(dateFrom).getTime() : -Infinity;
    const to = dateTo ? new Date(dateTo).getTime() + 24 * 60 * 60 * 1000 - 1 : Infinity;

    const result = candidates.filter((candidate) => {
      const data = candidate.extractedData;
      const allSkillNames = [
        ...(data.skills?.technical?.map((t) => t.name) || []),
        ...(data.skills?.tools || []),
      ].map((s) => s.toLowerCase());

      const candidateLanguages = (data.skills?.languages || []).map((l) =>
        l.name.toLowerCase()
      );
      const candidateDegrees = (data.education || []).map((e) =>
        (e.degree || '').toLowerCase()
      );

      // Search across name / email / position / skills
      const matchesSearch = !q
        ? true
        : data.personalInfo.name.toLowerCase().includes(q) ||
          (data.personalInfo.email?.toLowerCase().includes(q) ?? false) ||
          (data.personalInfo.location?.toLowerCase().includes(q) ?? false) ||
          data.experience.some((exp) => exp.position.toLowerCase().includes(q)) ||
          allSkillNames.some((s) => s.includes(q));

      // Status (multi)
      const matchesStatus =
        statusFilter.size === 0 || statusFilter.has(candidate.status);

      // Skills (multi, AND)
      const matchesSkills =
        skillsFilter.size === 0 ||
        Array.from(skillsFilter).every((s) =>
          allSkillNames.includes(s.toLowerCase())
        );

      // Location
      const matchesLocation =
        locationFilter === 'all' ||
        (data.personalInfo.location || '').toLowerCase() === locationFilter.toLowerCase();

      // Experience range
      const years = data.totalYearsExperience ?? 0;
      const matchesExp = years >= min && years <= max;

      // Education (multi, OR — at least one degree contains a selected keyword)
      const matchesEducation =
        educationFilter.size === 0 ||
        Array.from(educationFilter).some((deg) =>
          candidateDegrees.some((d) => d.includes(deg.toLowerCase()))
        );

      // Languages (multi, AND)
      const matchesLanguages =
        languagesFilter.size === 0 ||
        Array.from(languagesFilter).every((l) =>
          candidateLanguages.includes(l.toLowerCase())
        );

      // Certifications
      const certCount = (data.certifications || []).length;
      const matchesCert =
        certFilter === 'any' ||
        (certFilter === 'has' ? certCount > 0 : certCount === 0);

      // Contact requirements
      const matchesContact =
        (!contactFilter.email || !!data.personalInfo.email) &&
        (!contactFilter.phone || !!data.personalInfo.phone) &&
        (!contactFilter.linkedin || !!data.personalInfo.linkedin);

      // Date range (createdAt)
      const created = new Date(candidate.createdAt).getTime();
      const matchesDate = created >= from && created <= to;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSkills &&
        matchesLocation &&
        matchesExp &&
        matchesEducation &&
        matchesLanguages &&
        matchesCert &&
        matchesContact &&
        matchesDate
      );
    });

    // Sort
    const sorted = [...result];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'date-asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'name-asc':
          return a.extractedData.personalInfo.name.localeCompare(
            b.extractedData.personalInfo.name,
            'mn'
          );
        case 'exp-desc':
          return (b.extractedData.totalYearsExperience ?? 0) - (a.extractedData.totalYearsExperience ?? 0);
        case 'exp-asc':
          return (a.extractedData.totalYearsExperience ?? 0) - (b.extractedData.totalYearsExperience ?? 0);
      }
    });
    return sorted;
  }, [
    candidates,
    search,
    statusFilter,
    skillsFilter,
    locationFilter,
    minExperience,
    maxExperience,
    educationFilter,
    languagesFilter,
    certFilter,
    contactFilter,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  // Derived facets for filter UI
  const allSkills = useMemo(() => {
    const map = new Map<string, number>();
    candidates.forEach((c) => {
      const skills = [
        ...(c.extractedData.skills?.technical?.map((t) => t.name) || []),
        ...(c.extractedData.skills?.tools || []),
      ];
      skills.forEach((s) => {
        const k = s.trim();
        if (!k) return;
        map.set(k, (map.get(k) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
      .map(([name, count]) => ({ name, count }));
  }, [candidates]);

  const allLocations = useMemo(() => {
    const set = new Set<string>();
    candidates.forEach((c) => {
      const loc = c.extractedData.personalInfo.location;
      if (loc) set.add(loc);
    });
    return Array.from(set).sort();
  }, [candidates]);

  const allLanguages = useMemo(() => {
    const map = new Map<string, number>();
    candidates.forEach((c) => {
      (c.extractedData.skills?.languages || []).forEach((l) => {
        const k = l.name?.trim();
        if (!k) return;
        map.set(k, (map.get(k) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [candidates]);

  // Common degree keywords detected from candidate data
  const allDegrees = useMemo(() => {
    const keywords = ['Bachelor', 'Master', 'PhD', 'Diploma', 'Бакалавр', 'Магистр', 'Доктор', 'Диплом'];
    const found = new Map<string, number>();
    candidates.forEach((c) => {
      (c.extractedData.education || []).forEach((e) => {
        const deg = (e.degree || '').toString();
        keywords.forEach((kw) => {
          if (deg.toLowerCase().includes(kw.toLowerCase())) {
            found.set(kw, (found.get(kw) || 0) + 1);
          }
        });
      });
    });
    return Array.from(found.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [candidates]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusKey, number> = { new: 0, reviewed: 0, shortlisted: 0, rejected: 0 };
    candidates.forEach((c) => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return counts;
  }, [candidates]);

  const toggleStatus = (s: StatusKey) => {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const toggleSkill = (s: string) => {
    setSkillsFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const toggleEducation = (s: string) => {
    setEducationFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const toggleLanguage = (s: string) => {
    setLanguagesFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const activeFilterCount =
    statusFilter.size +
    skillsFilter.size +
    educationFilter.size +
    languagesFilter.size +
    (locationFilter !== 'all' ? 1 : 0) +
    (minExperience !== '' ? 1 : 0) +
    (maxExperience !== '' ? 1 : 0) +
    (certFilter !== 'any' ? 1 : 0) +
    (contactFilter.email ? 1 : 0) +
    (contactFilter.phone ? 1 : 0) +
    (contactFilter.linkedin ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter(new Set());
    setSkillsFilter(new Set());
    setLocationFilter('all');
    setMinExperience('');
    setMaxExperience('');
    setEducationFilter(new Set());
    setLanguagesFilter(new Set());
    setCertFilter('any');
    setContactFilter({ email: false, phone: false, linkedin: false });
    setDateFrom('');
    setDateTo('');
    setSortBy('date-desc');
  };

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

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Нэр дэвшигчдийн сан</h1>
              <p className="text-cyan-100">Нийт {candidates.length} нэр дэвшигч бүртгэгдсэн</p>
            </div>
          </div>
          <Button asChild className="bg-white text-blue-700 hover:bg-blue-50">
            <Link href="/upload">CV Байршуулах</Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4 p-4">
          {/* Top row: search + sort + reset */}
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Нэр, имэйл, албан тушаал, ур чадвараар хайх..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
              <SelectTrigger className="md:w-[200px]">
                <ArrowUpDown className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {SORT_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {activeFilterCount > 0 && (
              <Button variant="outline" onClick={resetFilters}>
                <X className="mr-2 h-4 w-4" />
                Цэвэрлэх ({activeFilterCount})
              </Button>
            )}
          </div>

          {/* Status pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Статус:</span>
            {STATUS_KEYS.map((s) => {
              const active = statusFilter.has(s);
              const cfg = STATUS_CONFIG[s];
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleStatus(s)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background hover:bg-muted'
                  )}
                >
                  <span className={cn('h-2 w-2 rounded-full', cfg.dot)} />
                  {cfg.label}
                  <span
                    className={cn(
                      'rounded-full px-1.5 text-[10px]',
                      active ? 'bg-primary-foreground/20' : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {statusCounts[s] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Advanced filters row */}
          <div className="grid gap-3 md:grid-cols-4">
            {/* Location */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Байршил</label>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger>
                  <MapPin className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Бүгд" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Бүгд</SelectItem>
                  {allLocations.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Min experience */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Туршлага (минимум, жил)</label>
              <Input
                type="number"
                min={0}
                placeholder="0"
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
              />
            </div>

            {/* Max experience */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Туршлага (максимум, жил)</label>
              <Input
                type="number"
                min={0}
                placeholder="хязгааргүй"
                value={maxExperience}
                onChange={(e) => setMaxExperience(e.target.value)}
              />
            </div>

            {/* Skills multi-select */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Ур чадвар</label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {skillsFilter.size > 0 ? `${skillsFilter.size} сонгосон` : 'Сонгох'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="max-h-[320px] w-64 overflow-y-auto">
                  <DropdownMenuLabel>Түгээмэл ур чадварууд</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {allSkills.length === 0 && (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      Ур чадвар олдсонгүй
                    </div>
                  )}
                  {allSkills.map((s) => (
                    <DropdownMenuCheckboxItem
                      key={s.name}
                      checked={skillsFilter.has(s.name)}
                      onCheckedChange={() => toggleSkill(s.name)}
                      onSelect={(e) => e.preventDefault()}
                    >
                      <span className="flex-1 truncate">{s.name}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{s.count}</span>
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Active skill chips */}
          {skillsFilter.size > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-muted-foreground">Сонгосон ур чадвар:</span>
              {Array.from(skillsFilter).map((s) => (
                <Badge
                  key={s}
                  variant="secondary"
                  className="cursor-pointer gap-1"
                  onClick={() => toggleSkill(s)}
                >
                  {s}
                  <X className="h-3 w-3" />
                </Badge>
              ))}
            </div>
          )}

          {/* Advanced filters toggle */}
          <div className="border-t pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced((v) => !v)}
              className="text-xs"
            >
              <Filter className="mr-2 h-3 w-3" />
              Дэвшилтэт шүүлтүүр
              {showAdvanced ? (
                <ChevronUp className="ml-2 h-3 w-3" />
              ) : (
                <ChevronDown className="ml-2 h-3 w-3" />
              )}
            </Button>
          </div>

          {showAdvanced && (
            <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
              <div className="grid gap-3 md:grid-cols-3">
                {/* Education */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Боловсрол</label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <GraduationCap className="mr-2 h-4 w-4" />
                        {educationFilter.size > 0
                          ? `${educationFilter.size} сонгосон`
                          : 'Зэрэг сонгох'}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuLabel>Боловсролын зэрэг</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {allDegrees.length === 0 && (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          Зэрэг олдсонгүй
                        </div>
                      )}
                      {allDegrees.map((d) => (
                        <DropdownMenuCheckboxItem
                          key={d.name}
                          checked={educationFilter.has(d.name)}
                          onCheckedChange={() => toggleEducation(d.name)}
                          onSelect={(e) => e.preventDefault()}
                        >
                          <span className="flex-1 truncate">{d.name}</span>
                          <span className="ml-2 text-xs text-muted-foreground">{d.count}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Languages */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Гадаад хэл</label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <Languages className="mr-2 h-4 w-4" />
                        {languagesFilter.size > 0
                          ? `${languagesFilter.size} сонгосон`
                          : 'Хэл сонгох'}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="max-h-80 w-56 overflow-y-auto">
                      <DropdownMenuLabel>Хэл</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {allLanguages.length === 0 && (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          Хэл олдсонгүй
                        </div>
                      )}
                      {allLanguages.map((l) => (
                        <DropdownMenuCheckboxItem
                          key={l.name}
                          checked={languagesFilter.has(l.name)}
                          onCheckedChange={() => toggleLanguage(l.name)}
                          onSelect={(e) => e.preventDefault()}
                        >
                          <span className="flex-1 truncate">{l.name}</span>
                          <span className="ml-2 text-xs text-muted-foreground">{l.count}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Certifications */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Гэрчилгээ</label>
                  <Select value={certFilter} onValueChange={(v) => setCertFilter(v as typeof certFilter)}>
                    <SelectTrigger>
                      <Award className="mr-2 h-4 w-4" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Бүгд</SelectItem>
                      <SelectItem value="has">Гэрчилгээтэй</SelectItem>
                      <SelectItem value="none">Гэрчилгээгүй</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {/* Date from */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    <Calendar className="mr-1 inline h-3 w-3" />
                    Бүртгэгдсэн (эхлэх)
                  </label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </div>

                {/* Date to */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    <Calendar className="mr-1 inline h-3 w-3" />
                    Бүртгэгдсэн (дуусах)
                  </label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </div>

                {/* Contact requirements */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Холбоо барих</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setContactFilter((c) => ({ ...c, email: !c.email }))}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                        contactFilter.email
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background hover:bg-muted'
                      )}
                    >
                      <Mail className="h-3 w-3" /> Имэйл
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactFilter((c) => ({ ...c, phone: !c.phone }))}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                        contactFilter.phone
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background hover:bg-muted'
                      )}
                    >
                      <Phone className="h-3 w-3" /> Утас
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setContactFilter((c) => ({ ...c, linkedin: !c.linkedin }))
                      }
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                        contactFilter.linkedin
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background hover:bg-muted'
                      )}
                    >
                      LinkedIn
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Нэр дэвшигчдийн жагсаалт</CardTitle>
          <CardDescription>
            {filteredCandidates.length} нэр дэвшигч харуулж байна
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Нэр</TableHead>
                <TableHead>Холбоо барих</TableHead>
                <TableHead>Туршлага</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Огноо</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCandidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{candidate.extractedData.personalInfo.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {candidate.extractedData.experience[0]?.position || 'Тодорхойгүй'}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {candidate.extractedData.personalInfo.email && (
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="truncate max-w-[200px]">
                            {candidate.extractedData.personalInfo.email}
                          </span>
                        </div>
                      )}
                      {candidate.extractedData.personalInfo.location && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">
                            {candidate.extractedData.personalInfo.location}
                          </span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <span>{candidate.extractedData.totalYearsExperience} жил</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Badge
                          variant={STATUS_CONFIG[candidate.status].variant}
                          className={cn(
                            'cursor-pointer',
                            (STATUS_CONFIG[candidate.status] as { className?: string }).className
                          )}
                        >
                          {STATUS_CONFIG[candidate.status].label}
                        </Badge>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleStatusChange(candidate.id, 'new')}>
                          Шинэ
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(candidate.id, 'reviewed')}>
                          Хянагдсан
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(candidate.id, 'shortlisted')}>
                          Сонгогдсон
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(candidate.id, 'rejected')}>
                          Татгалзсан
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(candidate.createdAt).toLocaleDateString('mn-MN')}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/candidates/${candidate.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            Дэлгэрэнгүй
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(candidate.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Устгах
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredCandidates.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    Нэр дэвшигч олдсонгүй
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
