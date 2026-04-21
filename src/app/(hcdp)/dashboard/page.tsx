/**
 * e-HCDP Dashboard
 * Main analytics and overview page
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getDashboardStatsAction,
  getHCReadinessIndexAction,
  getCompetencyGapChartsAction,
  getTrainingPrioritiesAction,
} from '@/lib/hcdp/actions';
import type { DashboardStats, HCReadinessIndex, CompetencyGapChart, TrainingPriorityItem } from '@/types/hcdp';
import {
  Users,
  Award,
  GitCompare,
  GraduationCap,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  DollarSign,
} from 'lucide-react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [readinessIndex, setReadinessIndex] = useState<HCReadinessIndex[]>([]);
  const [gapCharts, setGapCharts] = useState<CompetencyGapChart[]>([]);
  const [trainingPriorities, setTrainingPriorities] = useState<TrainingPriorityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [statsRes, readinessRes, gapsRes, prioritiesRes] = await Promise.all([
          getDashboardStatsAction(),
          getHCReadinessIndexAction(),
          getCompetencyGapChartsAction(),
          getTrainingPrioritiesAction(),
        ]);

        if (statsRes.success && statsRes.data) {
          setStats(statsRes.data);
        }

        if (readinessRes.success && readinessRes.data) {
          setReadinessIndex(readinessRes.data);
        }

        if (gapsRes.success && gapsRes.data) {
          setGapCharts(gapsRes.data);
        }

        if (prioritiesRes.success && prioritiesRes.data) {
          setTrainingPriorities(prioritiesRes.data);
        }
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const readinessData = readinessIndex.map(item => ({
    name: item.unit_name,
    score: item.readiness_score,
    category: item.readiness_category,
  }));

  const gapPriorityData = gapCharts.length > 0 ? [
    { name: 'Critical', value: gapCharts.reduce((acc, curr) => acc + curr.critical_count, 0), color: COLORS[0] },
    { name: 'High', value: gapCharts.reduce((acc, curr) => acc + curr.high_count, 0), color: COLORS[1] },
    { name: 'Medium', value: gapCharts.reduce((acc, curr) => acc + curr.medium_count, 0), color: COLORS[2] },
    { name: 'Low', value: gapCharts.reduce((acc, curr) => acc + curr.low_count, 0), color: COLORS[3] },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Human Capital Development Plan Overview
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={stats?.totalEmployees || 0}
          icon={Users}
          loading={loading}
        />
        <StatCard
          title="Total Positions"
          value={stats?.totalPositions || 0}
          icon={Award}
          loading={loading}
        />
        <StatCard
          title="Total Gaps"
          value={stats?.totalGaps || 0}
          description={`${stats?.criticalGaps || 0} Critical`}
          icon={GitCompare}
          variant={stats?.totalGaps ? 'warning' : 'default'}
          loading={loading}
        />
        <StatCard
          title="Active Development Plans"
          value={stats?.activeDevelopmentPlans || 0}
          description={`${stats?.completedDevelopmentPlans || 0} Completed`}
          icon={GraduationCap}
          loading={loading}
        />
      </div>

      {/* Readiness Index & Gap Distribution */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              HC Readiness Index by Unit
            </CardTitle>
            <CardDescription>
              Average readiness score per organizational unit
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : readinessData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={readinessData} layout="vertical">
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Gap Distribution by Priority
            </CardTitle>
            <CardDescription>
              Breakdown of competency gaps by severity
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : gapPriorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={gapPriorityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {gapPriorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No gap data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Training Priorities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Training Priority Matrix
            </CardTitle>
          <CardDescription>
            Recommended training programs based on gap analysis and budget impact
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[300px] w-full" />
          ) : trainingPriorities.length > 0 ? (
            <div className="space-y-4">
              {trainingPriorities.slice(0, 5).map((item, index) => (
                <div
                  key={item.training_program_id}
                  className="flex items-center justify-between border-b pb-4 last:border-0"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{index + 1}. {item.training_name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted">
                        {item.program_type}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {item.affected_employees} employees affected • 
                      {item.critical_gaps} critical gaps • 
                      {item.high_gaps} high priority gaps
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      Rp {item.total_budget.toLocaleString('id-ID')}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Priority: {item.priority_score}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
              No training priorities calculated
            </div>
          )}
        </CardContent>
      </Card>

      {/* Average Readiness Score */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Overall Readiness
            </CardTitle>
            <CardDescription>
              Average competency readiness across organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[100px] w-full" />
            ) : (
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl font-bold">
                    {stats?.avgReadinessScore || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    out of 100
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Training Programs
            </CardTitle>
            <CardDescription>
              Available development programs
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[100px] w-full" />
            ) : (
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl font-bold">
                    {stats?.totalTrainingPrograms || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    active programs
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  variant = 'default',
  loading,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  description?: string;
  variant?: 'default' | 'warning';
  loading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn(
          "h-4 w-4",
          variant === 'warning' ? 'text-amber-500' : 'text-muted-foreground'
        )} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <>
            <div className="text-2xl font-bold">{value.toLocaleString('id-ID')}</div>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

import { BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
export const dynamic = 'force-dynamic';
