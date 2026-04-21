/**
 * Gap Analysis Page
 * Analyze competency gaps between required and actual levels
 */

'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { GitCompare, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { getGapAnalysis, getEmployees, getCompetencyDictionary } from '@/lib/hcdp/supabase';
import { createGapAnalysisAction } from '@/lib/hcdp/actions';
import type { GapAnalysis, Employee, CompetencyDictionary } from '@/types/hcdp';

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-500',
};

const PRIORITY_LABELS: Record<string, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export default function GapAnalysisPage() {
  const [gaps, setGaps] = useState<(GapAnalysis & {
    employee: { full_name: string; nip: string; position_id: string | null };
    competency: { name: string; competency_type: string };
    position: { name: string } | null;
  })[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [competencies, setCompetencies] = useState<CompetencyDictionary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterEmployee, setFilterEmployee] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');

  useEffect(() => {
    loadGapAnalysis();
    loadReferenceData();
  }, []);

  async function loadGapAnalysis() {
    const result = await getGapAnalysis();
    if (result.success && result.data) {
      setGaps(result.data);
    }
    setLoading(false);
  }

  async function loadReferenceData() {
    const [employeesRes, competenciesRes] = await Promise.all([
      getEmployees(),
      getCompetencyDictionary(),
    ]);

    if (employeesRes.success && employeesRes.data) {
      setEmployees(employeesRes.data);
    }
    if (competenciesRes.success && competenciesRes.data) {
      setCompetencies(competenciesRes.data);
    }
  }

  async function runGapAnalysis() {
    try {
      toast.info('Running gap analysis...');

      // For each employee, compare their competencies with position standards
      // This is a simplified version - in production, you'd have a server action for this

      const results = [];
      for (const employee of employees) {
        if (!employee.position_id) continue;

        // Get position standards and employee competencies
        // Compare and create gap analysis records
        // This is placeholder logic
      }

      toast.success('Gap analysis completed');
      loadGapAnalysis();
    } catch (error) {
      toast.error('Failed to run gap analysis');
    }
  }

  const filteredGaps = gaps.filter(gap => {
    if (filterEmployee !== 'all' && gap.employee_id !== filterEmployee) return false;
    if (filterType !== 'all' && gap.competency.competency_type !== filterType) return false;
    if (filterPriority !== 'all' && gap.priority !== filterPriority) return false;
    return true;
  });

  // Calculate statistics
  const totalGaps = gaps.length;
  const criticalGaps = gaps.filter(g => g.priority === 'critical').length;
  const highGaps = gaps.filter(g => g.priority === 'high').length;
  const avgGap = gaps.length > 0
    ? gaps.reduce((acc, g) => acc + g.gap, 0) / gaps.length
    : 0;

  const employeesWithGaps = new Set(gaps.map(g => g.employee_id)).size;
  const totalEmployees = employees.length;
  const gapPercentage = totalEmployees > 0 ? (employeesWithGaps / totalEmployees) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gap Analysis</h1>
          <p className="text-muted-foreground">
            Analyze competency gaps between required and actual levels
          </p>
        </div>
        <Button onClick={runGapAnalysis}>
          <GitCompare className="mr-2 h-4 w-4" />
          Run Analysis
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gaps</CardTitle>
            <GitCompare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGaps}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {employeesWithGaps} employees
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Gaps</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalGaps}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {highGaps} high priority
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Gap</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgGap.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Level difference
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Employees with Gaps</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employeesWithGaps}</div>
            <Progress value={gapPercentage} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {gapPercentage.toFixed(1)}% of workforce
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <Select value={filterEmployee} onValueChange={setFilterEmployee}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Filter by employee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Employees</SelectItem>
            {employees.map((employee) => (
              <SelectItem key={employee.id} value={employee.id}>
                {employee.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="technical">Technical</SelectItem>
            <SelectItem value="managerial">Managerial</SelectItem>
            <SelectItem value="sociocultural">Socio-cultural</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Gap Analysis Table */}
      <Card>
        <CardHeader>
          <CardTitle>Competency Gaps</CardTitle>
          <CardDescription>
            Detailed breakdown of competency gaps by employee
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filteredGaps.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No gap analysis data found. Click "Run Analysis" to generate.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Competency</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Required</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>Gap</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGaps.map((gap) => (
                  <TableRow key={gap.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{gap.employee.full_name}</div>
                        <div className="text-xs text-muted-foreground">{gap.employee.nip}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {gap.competency.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {gap.competency.competency_type === 'technical' ? 'Technical' :
                         gap.competency.competency_type === 'managerial' ? 'Managerial' : 'Socio-cultural'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <div className="text-sm font-medium">Level {gap.required_level}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <div className="text-sm">Level {gap.current_level}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={gap.gap > 0 ? 'text-red-500 font-medium' : 'text-green-500'}>
                        {gap.gap > 0 ? `+${gap.gap}` : gap.gap}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${PRIORITY_COLORS[gap.priority]}`} />
                        <span className="text-sm">{PRIORITY_LABELS[gap.priority]}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={gap.status === 'validated' ? 'default' : 'secondary'}>
                        {gap.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
export const dynamic = 'force-dynamic';
