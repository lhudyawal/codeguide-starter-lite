/**
 * Development Plans Page
 * Manage Individual Development Plans (IDP) for employees
 */

'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { toast } from 'sonner';
import { Plus, GraduationCap, CheckCircle, XCircle, Clock } from 'lucide-react';
import {
  getDevelopmentPlans,
  getEmployees,
  getTrainingPrograms,
  getGapAnalysis,
} from '@/lib/hcdp/supabase';
import {
  createDevelopmentPlanAction,
  updateDevelopmentPlanAction,
  approveDevelopmentPlanAction,
  rejectDevelopmentPlanAction,
} from '@/lib/hcdp/actions';
import type { DevelopmentPlan, Employee, TrainingProgram, GapAnalysis } from '@/types/hcdp';

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-500',
  submitted: 'bg-blue-500',
  approved: 'bg-green-500',
  rejected: 'bg-red-500',
  in_progress: 'bg-yellow-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-gray-400',
};

const PRIORITY_LABELS: Record<string, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export default function DevelopmentPlansPage() {
  const [plans, setPlans] = useState<(DevelopmentPlan & {
    employee: { full_name: string; nip: string };
    gap_analysis?: { gap: number; priority: string } | null;
    training_program?: { name: string; program_type: string } | null;
  })[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [trainingPrograms, setTrainingPrograms] = useState<TrainingProgram[]>([]);
  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [formData, setFormData] = useState({
    employee_id: '',
    gap_analysis_id: '',
    training_program_id: '',
    development_type: 'training' as 'training' | 'non_training',
    priority: 'medium' as 'critical' | 'high' | 'medium' | 'low',
    target_completion_date: '',
    budget_estimate: 0,
  });

  useEffect(() => {
    loadPlans();
    loadReferenceData();
  }, []);

  async function loadPlans() {
    const result = await getDevelopmentPlans();
    if (result.success && result.data) {
      setPlans(result.data);
    }
    setLoading(false);
  }

  async function loadReferenceData() {
    const [employeesRes, programsRes, gapsRes] = await Promise.all([
      getEmployees(),
      getTrainingPrograms(),
      getGapAnalysis(),
    ]);

    if (employeesRes.success && employeesRes.data) {
      setEmployees(employeesRes.data);
    }
    if (programsRes.success && programsRes.data) {
      setTrainingPrograms(programsRes.data);
    }
    if (gapsRes.success && gapsRes.data) {
      setGapAnalysis(gapsRes.data);
    }
  }

  function openCreateDialog() {
    setFormData({
      employee_id: '',
      gap_analysis_id: '',
      training_program_id: '',
      development_type: 'training',
      priority: 'medium',
      target_completion_date: '',
      budget_estimate: 0,
    });
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const result = await createDevelopmentPlanAction(formData);

      if (result.success) {
        toast.success('Development plan created');
        setDialogOpen(false);
        loadPlans();
      } else {
        toast.error('An error occurred');
      }
    } catch (error) {
      toast.error('Failed to create development plan');
    }
  }

  async function handleApprove(planId: string) {
    try {
      const result = await approveDevelopmentPlanAction(planId);
      if (result.success) {
        toast.success('Development plan approved');
        loadPlans();
      } else {
        toast.error('Failed to approve');
      }
    } catch (error) {
      toast.error('Failed to approve development plan');
    }
  }

  async function handleReject(planId: string) {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      const result = await rejectDevelopmentPlanAction(planId, reason);
      if (result.success) {
        toast.success('Development plan rejected');
        loadPlans();
      } else {
        toast.error('Failed to reject');
      }
    } catch (error) {
      toast.error('Failed to reject development plan');
    }
  }

  const filteredPlans = plans.filter(plan => {
    if (filterStatus !== 'all' && plan.status !== filterStatus) return false;
    if (filterPriority !== 'all' && plan.priority !== filterPriority) return false;
    return true;
  });

  const stats = {
    total: plans.length,
    draft: plans.filter(p => p.status === 'draft').length,
    submitted: plans.filter(p => p.status === 'submitted').length,
    approved: plans.filter(p => p.status === 'approved').length,
    inProgress: plans.filter(p => p.status === 'in_progress').length,
    completed: plans.filter(p => p.status === 'completed').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Development Plans</h1>
          <p className="text-muted-foreground">
            Individual Development Plans (IDP) for employees
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Add Plan
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Add Development Plan</DialogTitle>
                <DialogDescription>
                  Create a new individual development plan
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="employee_id">Employee</Label>
                  <Select
                    value={formData.employee_id}
                    onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee.id} value={employee.id}>
                          {employee.full_name} ({employee.nip})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="gap_analysis_id">Related Gap (Optional)</Label>
                  <Select
                    value={formData.gap_analysis_id}
                    onValueChange={(value) => setFormData({ ...formData, gap_analysis_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gap" />
                    </SelectTrigger>
                    <SelectContent>
                      {gapAnalysis.map((gap) => (
                        <SelectItem key={gap.id} value={gap.id}>
                          Gap: {gap.priority} priority
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="training_program_id">Training Program (Optional)</Label>
                  <Select
                    value={formData.training_program_id}
                    onValueChange={(value) => setFormData({ ...formData, training_program_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                    <SelectContent>
                      {trainingPrograms.map((program) => (
                        <SelectItem key={program.id} value={program.id}>
                          {program.name} ({program.program_type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="development_type">Type</Label>
                    <Select
                      value={formData.development_type}
                      onValueChange={(value: 'training' | 'non_training') =>
                        setFormData({ ...formData, development_type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="training">Training</SelectItem>
                        <SelectItem value="non_training">Non-Training</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value: 'critical' | 'high' | 'medium' | 'low') =>
                        setFormData({ ...formData, priority: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="target_completion_date">Target Date</Label>
                    <Input
                      id="target_completion_date"
                      type="date"
                      value={formData.target_completion_date}
                      onChange={(e) => setFormData({ ...formData, target_completion_date: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="budget_estimate">Budget Estimate</Label>
                    <Input
                      id="budget_estimate"
                      type="number"
                      min={0}
                      value={formData.budget_estimate}
                      onChange={(e) => setFormData({ ...formData, budget_estimate: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Plan</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft</CardTitle>
            <Clock className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draft}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Submitted</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.submitted}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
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

      {/* Plans Table */}
      <Card>
        <CardHeader>
          <CardTitle>Development Plans</CardTitle>
          <CardDescription>
            Track employee development activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filteredPlans.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No development plans found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Development Type</TableHead>
                  <TableHead>Training Program</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Target Date</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPlans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{plan.employee.full_name}</div>
                        <div className="text-xs text-muted-foreground">{plan.employee.nip}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {plan.development_type === 'training' ? 'Training' : 'Non-Training'}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      {plan.training_program?.name || '-'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          plan.priority === 'critical' ? 'destructive' :
                          plan.priority === 'high' ? 'default' :
                          plan.priority === 'medium' ? 'secondary' : 'outline'
                        }
                      >
                        {PRIORITY_LABELS[plan.priority]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {plan.target_completion_date || '-'}
                    </TableCell>
                    <TableCell>
                      {plan.budget_estimate ? (
                        <div className="text-sm">
                          Rp {plan.budget_estimate.toLocaleString('id-ID')}
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[plan.status]}`} />
                        <span className="text-sm">{STATUS_LABELS[plan.status]}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {plan.status === 'submitted' && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleApprove(plan.id)}
                            >
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleReject(plan.id)}
                            >
                              <XCircle className="h-4 w-4 text-red-500" />
                            </Button>
                          </>
                        )}
                      </div>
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
