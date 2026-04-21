/**
 * Program Prioritas Management Page
 * Cascade: Sasaran (RPJMD Target) → Outcome → Indikator → Program Prioritas → Keterangan
 */

'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { toast } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  ChevronDown,
  Target,
  TrendingUp,
  ListChecks,
  FileText,
} from 'lucide-react';
import {
  getRPJMDTargetsNew,
  getProgramPrioritasOutcomes,
  getRPJMDOPDAssignments,
  createProgramPrioritasOutcome,
  createProgramPrioritasIndicator,
  createProgramPrioritasProgram,
  createProgramPrioritasNote,
  updateProgramPrioritasOutcome,
  updateProgramPrioritasIndicator,
  updateProgramPrioritasProgram,
  updateProgramPrioritasNote,
  deleteProgramPrioritasOutcome,
  deleteProgramPrioritasIndicator,
  deleteProgramPrioritasProgram,
  deleteProgramPrioritasNote,
} from '@/lib/hcdp/supabase';
import type {
  RPJMDTarget,
  ProgramPrioritasOutcome,
  ProgramPrioritasIndicator,
  ProgramPrioritasProgram,
  ProgramPrioritasNote as ProgramPrioritasNoteType,
  RPJMDOPDAssignment,
} from '@/types/hcdp';

type ProgramPrioritasLevel = 'outcome' | 'indicator' | 'program' | 'note';

interface OutcomeWithDetails extends ProgramPrioritasOutcome {
  indicators?: (ProgramPrioritasIndicator & {
    programs?: (ProgramPrioritasProgram & {
      notes?: ProgramPrioritasNoteType[];
    })[];
  })[];
}

export default function ProgramPrioritasPage() {
  const [targets, setTargets] = useState<RPJMDTarget[]>([]);
  const [opdAssignments, setOpdAssignments] = useState<RPJMDOPDAssignment[]>([]);
  const [outcomes, setOutcomes] = useState<OutcomeWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [selectedLevel, setSelectedLevel] = useState<ProgramPrioritasLevel>('outcome');
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    // Load all RPJMD Targets
    const targetsResult = await getRPJMDTargetsNew();
    if (targetsResult.success && targetsResult.data) {
      setTargets(targetsResult.data);
    }
    // Load all OPD Assignments
    const opdResult = await getRPJMDOPDAssignments();
    if (opdResult.success && opdResult.data) {
      setOpdAssignments(opdResult.data);
    }
    // Load all outcomes with nested data
    const outcomesResult = await getProgramPrioritasOutcomes();
    if (outcomesResult.success && outcomesResult.data) {
      setOutcomes(outcomesResult.data);
    }
    setLoading(false);
  }

  function toggleExpand(id: string) {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  }

  function openCreateDialog(level: ProgramPrioritasLevel, targetId?: string, parentId?: string) {
    setSelectedLevel(level);
    setSelectedTargetId(targetId || null);
    setSelectedParentId(parentId || null);
    setEditingItem(null);

    switch (level) {
      case 'outcome':
        setFormData({
          rpjmd_target_id: targetId,
          outcome_number: 1,
          outcome_text: '',
          description: '',
          status: 'active',
        });
        break;
      case 'indicator':
        setFormData({
          outcome_id: parentId,
          indicator_number: 1,
          indicator_name: '',
          baseline_value: 0,
          target_value: 0,
          target_year: new Date().getFullYear(),
          measurement_unit: '',
          description: '',
          status: 'active',
        });
        break;
      case 'program':
        setFormData({
          program_code: '',
          program_name: '',
          description: '',
          lead_opd_id: '',
          indicator_ids: parentId ? [parentId] : [], // Support multiple indicators
          budget_estimate: 0,
          timeline_start: '',
          timeline_end: '',
          status: 'active',
        });
        break;
      case 'note':
        setFormData({
          program_id: parentId,
          note_number: 1,
          note_text: '',
          note_type: 'catatan' as const,
          status: 'active',
        });
        break;
    }
    setDialogOpen(true);
  }

  function openEditDialog(level: ProgramPrioritasLevel, item: any) {
    setSelectedLevel(level);
    setEditingItem(item);
    setFormData(item);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      let result;

      switch (selectedLevel) {
        case 'outcome':
          result = editingItem
            ? await updateProgramPrioritasOutcome(editingItem.id, formData)
            : await createProgramPrioritasOutcome(formData);
          break;
        case 'indicator':
          result = editingItem
            ? await updateProgramPrioritasIndicator(editingItem.id, formData)
            : await createProgramPrioritasIndicator(formData);
          break;
        case 'program':
          result = editingItem
            ? await updateProgramPrioritasProgram(editingItem.id, formData)
            : await createProgramPrioritasProgram(formData);
          break;
        case 'note':
          result = editingItem
            ? await updateProgramPrioritasNote(editingItem.id, formData)
            : await createProgramPrioritasNote(formData);
          break;
      }

      if (result?.success) {
        toast.success(editingItem ? 'Data berhasil diperbarui' : 'Data berhasil dibuat');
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

  async function handleDelete(level: ProgramPrioritasLevel, item: any) {
    if (!confirm(`Hapus ${level} "${item.outcome_text || item.indicator_name || item.program_name || item.note_text || item.id}"?`)) return;

    try {
      let result;

      switch (level) {
        case 'outcome':
          result = await deleteProgramPrioritasOutcome(item.id);
          break;
        case 'indicator':
          result = await deleteProgramPrioritasIndicator(item.id);
          break;
        case 'program':
          result = await deleteProgramPrioritasProgram(item.id);
          break;
        case 'note':
          result = await deleteProgramPrioritasNote(item.id);
          break;
      }

      if (result?.success) {
        toast.success('Data berhasil dihapus');
        loadData();
      } else {
        toast.error('Gagal menghapus data');
      }
    } catch (error) {
      toast.error('Gagal menghapus data');
    }
  }

  function getTargetName(targetId: string) {
    const target = targets.find(t => t.id === targetId);
    return target ? `Sasaran: ${target.target_text}` : 'Unknown Target';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Program Prioritas</h1>
          <p className="text-muted-foreground">
            Cascade: Sasaran → Outcome → Indikator → Program Prioritas → Keterangan
          </p>
        </div>
        {targets.length > 0 && (
          <Select
            value={selectedTargetId || ''}
            onValueChange={(value) => {
              setSelectedTargetId(value);
              openCreateDialog('outcome', value);
            }}
          >
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Pilih Sasaran untuk add Outcome" />
            </SelectTrigger>
            <SelectContent>
              {targets.map((target) => (
                <SelectItem key={target.id} value={target.id}>
                  {target.target_text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outcomes</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{outcomes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Indicators</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {outcomes.reduce((acc, o) => acc + (o.indicators?.length || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programs</CardTitle>
            <ListChecks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {outcomes.reduce(
                (acc, o) =>
                  acc +
                  (o.indicators?.reduce(
                    (acc2, i) => acc2 + ((i as any).programs?.length || 0),
                    0
                  ) || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Keterangan</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {outcomes.reduce(
                (acc, o) =>
                  acc +
                  (o.indicators?.reduce(
                    (acc2, i) =>
                      acc2 +
                      ((i as any).programs?.reduce(
                        (acc3, p) => acc3 + ((p as any).notes?.length || 0),
                        0
                      ) || 0),
                    0
                  ) || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cascade Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListChecks className="h-5 w-5" />
            Program Prioritas Structure
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : outcomes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Target className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Program Prioritas Data</h3>
              <p className="text-muted-foreground mb-4">
                Start by selecting a Sasaran (Target) from the dropdown above
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {outcomes.map((outcome) => (
                <ProgramPrioritasNode
                  key={outcome.id}
                  outcome={outcome}
                  expandedItems={expandedItems}
                  toggleExpand={toggleExpand}
                  onAdd={openCreateDialog}
                  onEdit={openEditDialog}
                  onDelete={handleDelete}
                  getTargetName={getTargetName}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog for creating/editing */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'Edit' : 'Add New'}{' '}
                {selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)}
              </DialogTitle>
              <DialogDescription>
                {selectedLevel === 'outcome' && 'Create/update Outcome linked to Sasaran'}
                {selectedLevel === 'indicator' && 'Create/update Indicator for Outcome'}
                {selectedLevel === 'program' && 'Create/update Program Prioritas'}
                {selectedLevel === 'note' && 'Create/update Keterangan (Catatan/Kendala/Rekomendasi)'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {selectedLevel === 'outcome' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="outcome_number">Outcome Number</Label>
                    <Input
                      id="outcome_number"
                      type="number"
                      value={formData.outcome_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, outcome_number: parseInt(e.target.value) })
                      }
                      min={1}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="outcome_text">Outcome Text</Label>
                    <Textarea
                      id="outcome_text"
                      value={formData.outcome_text || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, outcome_text: e.target.value })
                      }
                      rows={3}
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
                      rows={2}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status || 'active'}
                      onValueChange={(value: 'draft' | 'active' | 'archived') =>
                        setFormData({ ...formData, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {selectedLevel === 'indicator' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="indicator_number">Indicator Number</Label>
                    <Input
                      id="indicator_number"
                      type="number"
                      value={formData.indicator_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, indicator_number: parseInt(e.target.value) })
                      }
                      min={1}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="indicator_name">Indicator Name</Label>
                    <Textarea
                      id="indicator_name"
                      value={formData.indicator_name || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, indicator_name: e.target.value })
                      }
                      rows={2}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="baseline_value">Baseline Value</Label>
                      <Input
                        id="baseline_value"
                        type="number"
                        value={formData.baseline_value || 0}
                        onChange={(e) =>
                          setFormData({ ...formData, baseline_value: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="target_value">Target Value</Label>
                      <Input
                        id="target_value"
                        type="number"
                        value={formData.target_value || 0}
                        onChange={(e) =>
                          setFormData({ ...formData, target_value: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="target_year">Target Year</Label>
                      <Input
                        id="target_year"
                        type="number"
                        value={formData.target_year || new Date().getFullYear()}
                        onChange={(e) =>
                          setFormData({ ...formData, target_year: parseInt(e.target.value) })
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="measurement_unit">Measurement Unit</Label>
                      <Input
                        id="measurement_unit"
                        value={formData.measurement_unit || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, measurement_unit: e.target.value })
                        }
                        placeholder="e.g., %, orang, unit"
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      rows={2}
                    />
                  </div>
                </>
              )}

              {selectedLevel === 'program' && (
                <>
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
                    <Label htmlFor="program_name">Program Name</Label>
                    <Textarea
                      id="program_name"
                      value={formData.program_name || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, program_name: e.target.value })
                      }
                      rows={2}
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
                      rows={2}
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
                    <Label>Indicators (Select multiple)</Label>
                    <div className="border rounded-md p-3 space-y-2 max-h-48 overflow-y-auto">
                      {outcomes.flatMap(outcome => 
                        outcome.indicators?.map(indicator => (
                          <div key={indicator.id} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id={`indicator-${indicator.id}`}
                              checked={formData.indicator_ids?.includes(indicator.id)}
                              onChange={(e) => {
                                const currentIds = formData.indicator_ids || [];
                                if (e.target.checked) {
                                  setFormData({ 
                                    ...formData, 
                                    indicator_ids: [...currentIds, indicator.id] 
                                  });
                                } else {
                                  setFormData({ 
                                    ...formData, 
                                    indicator_ids: currentIds.filter(id => id !== indicator.id) 
                                  });
                                }
                              }}
                              className="h-4 w-4"
                            />
                            <Label htmlFor={`indicator-${indicator.id}`} className="text-sm flex-1">
                              {indicator.indicator_number}. {indicator.indicator_name}
                            </Label>
                          </div>
                        )) || []
                      )}
                      {outcomes.every(o => !o.indicators || o.indicators.length === 0) && (
                        <p className="text-sm text-muted-foreground">No indicators available</p>
                      )}
                    </div>
                  </div>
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
                </>
              )}

              {selectedLevel === 'note' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="note_number">Note Number</Label>
                    <Input
                      id="note_number"
                      type="number"
                      value={formData.note_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, note_number: parseInt(e.target.value) })
                      }
                      min={1}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="note_type">Note Type</Label>
                    <Select
                      value={formData.note_type || 'catatan'}
                      onValueChange={(value: 'catatan' | 'kendala' | 'rekomendasi' | 'lainnya') =>
                        setFormData({ ...formData, note_type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="catatan">Catatan</SelectItem>
                        <SelectItem value="kendala">Kendala</SelectItem>
                        <SelectItem value="rekomendasi">Rekomendasi</SelectItem>
                        <SelectItem value="lainnya">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="note_text">Note Text</Label>
                    <Textarea
                      id="note_text"
                      value={formData.note_text || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, note_text: e.target.value })
                      }
                      rows={3}
                      required
                    />
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingItem ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Program Prioritas Node Component
function ProgramPrioritasNode({
  outcome,
  expandedItems,
  toggleExpand,
  onAdd,
  onEdit,
  onDelete,
  getTargetName,
}: any) {
  const isExpanded = expandedItems.has(outcome.id);

  return (
    <div className="border rounded-lg mb-2 bg-card">
      {/* Outcome Level */}
      <div className="flex items-center gap-2 p-3 bg-purple-500/10 border-b">
        <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(outcome.id)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              {outcome.indicators && outcome.indicators.length > 0 ? (
                isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )
              ) : (
                <div className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </Collapsible>
        <Target className="h-4 w-4 text-purple-400" />
        <span className="font-semibold text-sm">Outcome</span>
        <span className="text-sm text-muted-foreground flex-1 ml-2">
          {outcome.outcome_number}. {outcome.outcome_text}
        </span>
        <Badge variant="secondary" className="text-xs">
          {getTargetName(outcome.rpjmd_target_id)}
        </Badge>
        <div className="flex gap-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onAdd('indicator', outcome.rpjmd_target_id, outcome.id)}
          >
            <Plus className="h-3 w-3" />
            <span className="ml-1 text-xs">Add Indikator</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit('outcome', outcome)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete('outcome', outcome)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(outcome.id)}>
        <CollapsibleContent>
          <div className="p-3 pl-8 space-y-2">
            {/* Indicators */}
            {outcome.indicators?.map((indicator: any) => (
              <IndicatorNode
                key={indicator.id}
                indicator={indicator}
                outcomeId={outcome.id}
                expandedItems={expandedItems}
                toggleExpand={toggleExpand}
                onAdd={onAdd}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            {(!outcome.indicators || outcome.indicators.length === 0) && (
              <p className="text-sm text-muted-foreground pl-8 py-2">No indicators yet</p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

// Indicator Node Component
function IndicatorNode({
  indicator,
  outcomeId,
  expandedItems,
  toggleExpand,
  onAdd,
  onEdit,
  onDelete,
}: any) {
  const isExpanded = expandedItems.has(indicator.id);

  return (
    <div className="border rounded-lg mb-2 bg-blue-500/10">
      <div className="flex items-center gap-2 p-3">
        <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(indicator.id)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              {indicator.programs && indicator.programs.length > 0 ? (
                isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )
              ) : (
                <div className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </Collapsible>
        <TrendingUp className="h-4 w-4 text-blue-400" />
        <span className="font-semibold text-sm">Indikator</span>
        <span className="text-sm text-muted-foreground flex-1 ml-2">
          {indicator.indicator_number}. {indicator.indicator_name}
          {indicator.measurement_unit && ` (${indicator.measurement_unit})`}
          {indicator.target_value !== undefined && ` → ${indicator.target_value}`}
        </span>
        <div className="flex gap-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onAdd('program', outcomeId, indicator.id)}
          >
            <Plus className="h-3 w-3" />
            <span className="ml-1 text-xs">Add Program</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit('indicator', indicator)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete('indicator', indicator)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(indicator.id)}>
        <CollapsibleContent>
          <div className="p-3 pl-8 space-y-2">
            {/* Programs */}
            {indicator.programs?.map((program: any) => (
              <ProgramNode
                key={program.id}
                program={program}
                indicatorId={indicator.id}
                expandedItems={expandedItems}
                toggleExpand={toggleExpand}
                onAdd={onAdd}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            {(!indicator.programs || indicator.programs.length === 0) && (
              <p className="text-sm text-muted-foreground pl-8 py-2">No programs yet</p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

// Program Node Component
function ProgramNode({
  program,
  indicatorId,
  expandedItems,
  toggleExpand,
  onAdd,
  onEdit,
  onDelete,
}: any) {
  const isExpanded = expandedItems.has(program.id);

  return (
    <div className="border rounded-lg mb-2 bg-green-500/10">
      <div className="flex items-center gap-2 p-3">
        <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(program.id)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              {program.notes && program.notes.length > 0 ? (
                isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )
              ) : (
                <div className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </Collapsible>
        <ListChecks className="h-4 w-4 text-green-400" />
        <span className="font-semibold text-sm">Program</span>
        <span className="text-sm text-muted-foreground flex-1 ml-2">
          {program.program_code && `${program.program_code} - `}
          {program.program_name}
          {program.lead_opd && ` (${program.lead_opd})`}
        </span>
        <div className="flex gap-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onAdd('note', indicatorId, program.id)}
          >
            <Plus className="h-3 w-3" />
            <span className="ml-1 text-xs">Add Keterangan</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit('program', program)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete('program', program)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(program.id)}>
        <CollapsibleContent>
          <div className="p-3 pl-8 space-y-2">
            {/* Notes */}
            {program.notes?.map((note: any) => (
              <NoteNode
                key={note.id}
                note={note}
                programId={program.id}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            {(!program.notes || program.notes.length === 0) && (
              <p className="text-sm text-muted-foreground pl-8 py-2">No notes yet</p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

// Note Node Component
function NoteNode({ note, programId, onEdit, onDelete }: any) {
  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case 'catatan':
        return 'bg-muted/50 border-muted';
      case 'kendala':
        return 'bg-destructive/10 border-destructive/30';
      case 'rekomendasi':
        return 'bg-blue-500/10 border-blue-500/30';
      default:
        return 'bg-yellow-500/10 border-yellow-500/30';
    }
  };

  const getNoteTypeIcon = (type: string) => {
    switch (type) {
      case 'catatan':
        return '📝';
      case 'kendala':
        return '⚠️';
      case 'rekomendasi':
        return '💡';
      default:
        return '📌';
    }
  };

  return (
    <div className={`border rounded-lg p-3 ${getNoteTypeColor(note.note_type)}`}>
      <div className="flex items-center gap-2">
        <span className="text-lg">{getNoteTypeIcon(note.note_type)}</span>
        <span className="font-semibold text-sm capitalize">{note.note_type}</span>
        <span className="text-sm text-muted-foreground flex-1 ml-2">
          {note.note_text}
        </span>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit('note', note)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete('note', note)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  );
}
