/**
 * Program Prioritas List Page
 * Table view with pagination, search, and OPD management
 */

'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Download,
  Eye,
  Building2,
  Users,
  ListChecks,
} from 'lucide-react';
import {
  getProgramPrioritasPrograms,
  getProgramPrioritasOutcomes,
  getRPJMDOPDAssignments,
  updateProgramPrioritasProgram,
  deleteProgramPrioritasProgram,
  createProgramPrioritasProgram,
} from '@/lib/hcdp/supabase';
import type {
  ProgramPrioritasProgram,
  ProgramPrioritasIndicator,
  RPJMDOPDAssignment,
} from '@/types/hcdp';

interface ProgramWithDetails extends ProgramPrioritasProgram {
  indicators?: ProgramPrioritasIndicator[];
  lead_opd?: RPJMDOPDAssignment;
  support_opds?: RPJMDOPDAssignment[];
}

const ITEMS_PER_PAGE = 10;

export default function ProgramPrioritasListPage() {
  const router = useRouter();
  const [programs, setPrograms] = useState<ProgramWithDetails[]>([]);
  const [opdAssignments, setOpdAssignments] = useState<RPJMDOPDAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramWithDetails | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [selectedTab, setSelectedTab] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    
    // Load OPD Assignments
    const opdResult = await getRPJMDOPDAssignments();
    if (opdResult.success && opdResult.data) {
      setOpdAssignments(opdResult.data);
    }

    // Load Programs
    const programsResult = await getProgramPrioritasPrograms();
    if (programsResult.success && programsResult.data) {
      setPrograms(programsResult.data);
      setTotalItems(programsResult.data.length);
    }
    
    setLoading(false);
  }

  // Filter programs based on search and filters
  const filteredPrograms = programs.filter((program) => {
    const matchesSearch = searchQuery === '' || 
      program.program_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      program.program_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      program.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || program.status === statusFilter;
    
    const matchesTab = selectedTab === 'all' || 
      (selectedTab === 'lead' && program.lead_opd_id) ||
      (selectedTab === 'support' && program.support_opd_ids?.length > 0);

    return matchesSearch && matchesStatus && matchesTab;
  });

  // Pagination
  const totalPages = Math.ceil(filteredPrograms.length / ITEMS_PER_PAGE);
  const paginatedPrograms = filteredPrograms.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  function handlePageChange(page: number) {
    setCurrentPage(page);
  }

  function openCreateDialog() {
    setEditingProgram(null);
    setFormData({
      program_code: '',
      program_name: '',
      description: '',
      lead_opd_id: '',
      support_opd_ids: [],
      indicator_ids: [],
      budget_estimate: 0,
      timeline_start: '',
      timeline_end: '',
      status: 'active',
    });
    setDialogOpen(true);
  }

  function openEditDialog(program: ProgramWithDetails) {
    setEditingProgram(program);
    setFormData({
      program_code: program.program_code || '',
      program_name: program.program_name || '',
      description: program.description || '',
      lead_opd_id: program.lead_opd_id || '',
      support_opd_ids: program.support_opd_ids || [],
      indicator_ids: program.indicator_ids || [],
      budget_estimate: program.budget_estimate || 0,
      timeline_start: program.timeline_start || '',
      timeline_end: program.timeline_end || '',
      status: program.status || 'active',
    });
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const result = editingProgram
        ? await updateProgramPrioritasProgram(editingProgram.id, formData)
        : await createProgramPrioritasProgram(formData);

      if (result?.success) {
        toast.success(editingProgram ? 'Program berhasil diperbarui' : 'Program berhasil dibuat');
        setDialogOpen(false);
        loadData();
      } else {
        toast.error(result?.error || 'Terjadi kesalahan');
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Gagal menyimpan data');
    }
  }

  async function handleDelete(program: ProgramWithDetails) {
    if (!confirm(`Hapus program "${program.program_name}"?`)) return;

    try {
      const result = await deleteProgramPrioritasProgram(program.id);

      if (result?.success) {
        toast.success('Program berhasil dihapus');
        loadData();
      } else {
        toast.error('Gagal menghapus data');
      }
    } catch (error) {
      toast.error('Gagal menghapus data');
    }
  }

  function getOpdName(opdId: string) {
    const opd = opdAssignments.find(o => o.id === opdId);
    return opd ? opd.opd_name : 'Unknown';
  }

  function getStatusBadgeColor(status: string) {
    switch (status) {
      case 'active':
        return 'default';
      case 'draft':
        return 'secondary';
      case 'archived':
        return 'outline';
      case 'completed':
        return 'destructive';
      default:
        return 'outline';
    }
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Program Prioritas</h1>
          <p className="text-muted-foreground">
            Manage program prioritas dengan Lead OPD dan Support OPD
          </p>
        </div>
        {/* <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Program
        </Button> */}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Program</CardTitle>
            <ListChecks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{programs.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Programs</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {programs.filter(p => p.status === 'active').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lead OPD Programs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {programs.filter(p => p.lead_opd_id).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(programs.reduce((sum, p) => sum + (p.budget_estimate || 0), 0))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Search and filter programs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search programs..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="mt-4">
            <TabsList>
              <TabsTrigger value="all">All Programs</TabsTrigger>
              <TabsTrigger value="lead">Lead OPD</TabsTrigger>
              <TabsTrigger value="support">Support OPD</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Program List</CardTitle>
          <CardDescription>
            Showing {paginatedPrograms.length} of {filteredPrograms.length} programs
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : paginatedPrograms.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ListChecks className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Programs Found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Start by adding a new program'}
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Button onClick={openCreateDialog}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Program
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Code</TableHead>
                      <TableHead>Program Name</TableHead>
                      <TableHead>Lead OPD</TableHead>
                      <TableHead>Support OPD</TableHead>
                      <TableHead className="text-right">Budget</TableHead>
                      <TableHead className="text-center">Timeline</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedPrograms.map((program) => (
                      <TableRow key={program.id}>
                        <TableCell className="font-mono text-sm">
                          {program.program_code || '-'}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{program.program_name}</div>
                            {program.description && (
                              <div className="text-sm text-muted-foreground line-clamp-1">
                                {program.description}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {program.lead_opd_id ? (
                            <Badge variant="default">
                              {getOpdName(program.lead_opd_id)}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {program.support_opd_ids && program.support_opd_ids.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {program.support_opd_ids.slice(0, 3).map((opdId) => (
                                <Badge key={opdId} variant="outline" className="text-xs">
                                  {getOpdName(opdId).split(' ').slice(0, 2).join(' ')}
                                </Badge>
                              ))}
                              {program.support_opd_ids.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{program.support_opd_ids.length - 3}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {program.budget_estimate ? (
                            <div className="font-medium">
                              {formatCurrency(program.budget_estimate)}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="text-sm">
                            <div>{formatDate(program.timeline_start)}</div>
                            <div className="text-muted-foreground">
                              {formatDate(program.timeline_end)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={getStatusBadgeColor(program.status || 'draft')}>
                            {program.status || 'draft'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(program)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(program)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages} ({filteredPrograms.length} total programs)
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handlePageChange(pageNum)}
                          className="w-8"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog for creating/editing */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>
                {editingProgram ? 'Edit' : 'Add New'} Program Prioritas
              </DialogTitle>
              <DialogDescription>
                {editingProgram
                  ? 'Update program details and OPD assignments'
                  : 'Create a new program prioritas'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="program_code">Program Code</Label>
                  <Input
                    id="program_code"
                    value={formData.program_code || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, program_code: e.target.value })
                    }
                    placeholder="e.g., PROG-001"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status || 'draft'}
                    onValueChange={(value: 'draft' | 'active' | 'completed' | 'archived') =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="program_name">Program Name</Label>
                <Input
                  id="program_name"
                  value={formData.program_name || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, program_name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="lead_opd_id">Lead OPD</Label>
                <Select
                  value={formData.lead_opd_id || ''}
                  onValueChange={(value) =>
                    setFormData({ ...formData, lead_opd_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Lead OPD" />
                  </SelectTrigger>
                  <SelectContent>
                    {opdAssignments.map((opd) => (
                      <SelectItem key={opd.id} value={opd.id}>
                        {opd.opd_name} {opd.opd_code && `(${opd.opd_code})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Support OPD (Select multiple)</Label>
                <div className="border rounded-md p-3 space-y-2 max-h-48 overflow-y-auto">
                  {opdAssignments.map((opd) => (
                    <div key={opd.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`support-opd-${opd.id}`}
                        checked={formData.support_opd_ids?.includes(opd.id)}
                        onChange={(e) => {
                          const currentIds = formData.support_opd_ids || [];
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              support_opd_ids: [...currentIds, opd.id],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              support_opd_ids: currentIds.filter((id: string) => id !== opd.id),
                            });
                          }
                        }}
                        className="h-4 w-4"
                      />
                      <Label htmlFor={`support-opd-${opd.id}`} className="text-sm flex-1">
                        {opd.opd_name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="budget_estimate">Budget Estimate (Rp)</Label>
                  <Input
                    id="budget_estimate"
                    type="number"
                    value={formData.budget_estimate || 0}
                    onChange={(e) =>
                      setFormData({ ...formData, budget_estimate: parseFloat(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="timeline_start">Start Date</Label>
                  <Input
                    id="timeline_start"
                    type="date"
                    value={formData.timeline_start || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, timeline_start: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="timeline_end">End Date</Label>
                  <Input
                    id="timeline_end"
                    type="date"
                    value={formData.timeline_end || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, timeline_end: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingProgram ? 'Update' : 'Create'} Program
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
