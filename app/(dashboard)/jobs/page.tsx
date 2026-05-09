'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
import { Plus, Briefcase, Trash2, Users, Search, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Job, Candidate } from '@/lib/types';

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<string>('');
  const [matching, setMatching] = useState(false);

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

  const handleMatch = async () => {
    if (!selectedJob || !selectedCandidate) {
      toast.error('Нэр дэвшигч сонгоно уу');
      return;
    }

    setMatching(true);

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: selectedJob.id,
          candidateId: selectedCandidate,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Тохирол: ${data.data.overall}%`, {
          description: `${data.data.candidate} - ${data.data.job}`,
        });
        setMatchDialogOpen(false);
        setSelectedCandidate('');
      } else {
        toast.error(data.error || 'Алдаа гарлаа');
      }
    } catch (error) {
      console.error('Error matching:', error);
      toast.error('Тохирол шалгахад алдаа гарлаа');
    } finally {
      setMatching(false);
    }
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
              <DialogDescription>
                Ажлын байрны мэдээллийг оруулна уу
              </DialogDescription>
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

      {/* Jobs Grid */}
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
                    <CardDescription>
                      {job.minExperience}+ жилийн туршлага
                    </CardDescription>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {job.description}
              </p>

              {job.requiredSkills.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    Шаардлагатай:
                  </p>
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
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    Хүссэн:
                  </p>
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
                  onClick={() => {
                    setSelectedJob(job);
                    setMatchDialogOpen(true);
                  }}
                >
                  <Search className="mr-2 h-4 w-4" />
                  Тохирол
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
              <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Ажлын байр бүртгэгдээгүй байна</p>
              <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Ажлын байр нэмэх
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Match Dialog */}
      <Dialog open={matchDialogOpen} onOpenChange={setMatchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Тохирол шалгах</DialogTitle>
            <DialogDescription>
              {selectedJob?.title} албан тушаалд нэр дэвшигч сонгоно уу
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Нэр дэвшигч</Label>
              <Select value={selectedCandidate} onValueChange={setSelectedCandidate}>
                <SelectTrigger>
                  <SelectValue placeholder="Нэр дэвшигч сонгох" />
                </SelectTrigger>
                <SelectContent>
                  {candidates.map((candidate) => (
                    <SelectItem key={candidate.id} value={candidate.id}>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{candidate.extractedData.personalInfo.name}</span>
                        <span className="text-muted-foreground">
                          ({candidate.extractedData.totalYearsExperience} жил)
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setMatchDialogOpen(false)}>
              Болих
            </Button>
            <Button onClick={handleMatch} disabled={matching || !selectedCandidate}>
              {matching && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Тохирол шалгах
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
