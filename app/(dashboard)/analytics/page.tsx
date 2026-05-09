'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { Users, Briefcase, TrendingUp, Award, Target, Percent } from 'lucide-react';

interface Analytics {
  totalCandidates: number;
  totalJobs: number;
  totalMatches: number;
  statusCounts: {
    new: number;
    reviewed: number;
    shortlisted: number;
    rejected: number;
  };
  avgExperience: number;
  topSkills: { skill: string; count: number }[];
  educationLevels: Record<string, number>;
  avgMatchScore: number;
}

const STATUS_COLORS = ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444'];
const CHART_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAnalytics(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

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

  if (!analytics) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Мэдээлэл олдсонгүй</p>
      </div>
    );
  }

  const statusPieData = [
    { name: 'Шинэ', value: analytics.statusCounts.new, color: '#3b82f6' },
    { name: 'Хянагдсан', value: analytics.statusCounts.reviewed, color: '#f59e0b' },
    { name: 'Сонгогдсон', value: analytics.statusCounts.shortlisted, color: '#22c55e' },
    { name: 'Татгалзсан', value: analytics.statusCounts.rejected, color: '#ef4444' },
  ];

  const educationData = Object.entries(analytics.educationLevels).map(([name, value]) => ({
    name,
    value,
  }));

  // Mock experience distribution data
  const experienceDistribution = [
    { range: '0-2 жил', count: 3 },
    { range: '2-4 жил', count: 5 },
    { range: '4-6 жил', count: 4 },
    { range: '6-8 жил', count: 2 },
    { range: '8+ жил', count: 1 },
  ];

  // Radar chart data for top skills
  const radarData = analytics.topSkills.slice(0, 6).map((s) => ({
    skill: s.skill,
    A: s.count,
    fullMark: Math.max(...analytics.topSkills.map((t) => t.count)),
  }));

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-6 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Аналитик</h1>
            <p className="text-indigo-100">CV шинжилгээний дэлгэрэнгүй статистик</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="flex items-center gap-4 p-6">
            <Users className="h-10 w-10 opacity-80" />
            <div>
              <p className="text-3xl font-bold">{analytics.totalCandidates}</p>
              <p className="text-blue-100">Нийт нэр дэвшигч</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardContent className="flex items-center gap-4 p-6">
            <Briefcase className="h-10 w-10 opacity-80" />
            <div>
              <p className="text-3xl font-bold">{analytics.totalJobs}</p>
              <p className="text-green-100">Ажлын байр</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="flex items-center gap-4 p-6">
            <TrendingUp className="h-10 w-10 opacity-80" />
            <div>
              <p className="text-3xl font-bold">{analytics.avgExperience}</p>
              <p className="text-purple-100">Дундаж туршлага (жил)</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardContent className="flex items-center gap-4 p-6">
            <Percent className="h-10 w-10 opacity-80" />
            <div>
              <p className="text-3xl font-bold">{analytics.avgMatchScore}%</p>
              <p className="text-orange-100">Дундаж тохирол</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Статусын хуваарилалт</CardTitle>
            <CardDescription>Нэр дэвшигчдийн одоогийн статус</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-center gap-4">
              {statusPieData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Skills Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Түгээмэл ур чадварууд</CardTitle>
            <CardDescription>Хамгийн их дурдагдсан ур чадварууд</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topSkills} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" />
                  <YAxis dataKey="skill" type="category" width={100} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {analytics.topSkills.map((_, idx) => (
                      <Cell key={`bar-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Experience Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Туршлагын хуваарилалт</CardTitle>
            <CardDescription>Нэр дэвшигчдийн туршлагын жилээр</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={experienceDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {experienceDistribution.map((_, idx) => (
                      <Cell key={`exp-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Education Levels */}
        <Card>
          <CardHeader>
            <CardTitle>Боловсролын түвшин</CardTitle>
            <CardDescription>Нэр дэвшигчдийн боловсрол</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={educationData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {educationData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skills Radar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Ур чадварын радар</CardTitle>
          <CardDescription>Топ 6 ур чадварын харьцуулалт</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="skill" />
                <PolarRadiusAxis />
                <Radar
                  name="Тоо"
                  dataKey="A"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <Award className="h-6 w-6 text-green-600 dark:text-green-300" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Сонгогдсон хувь</p>
              <p className="text-2xl font-bold">
                {analytics.totalCandidates > 0
                  ? Math.round((analytics.statusCounts.shortlisted / analytics.totalCandidates) * 100)
                  : 0}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
              <Target className="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Нийт тохирол</p>
              <p className="text-2xl font-bold">{analytics.totalMatches}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
              <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Хянагдаагүй</p>
              <p className="text-2xl font-bold">{analytics.statusCounts.new}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
