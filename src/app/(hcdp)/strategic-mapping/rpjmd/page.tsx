/**
 * RPJMD Cascade Management Page
 * Based on hcdp.xlsx template structure:
 * Vision → Mission → Goal → Target → Indicator → Strategy → OPD Assignment → Position Assignment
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
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Target,
  TrendingUp,
  ChevronRight,
  ChevronDown,
  Building2,
  User,
  Flag,
  Layers,
  ListChecks,
  Users,
} from 'lucide-react';
import {
  getRPJMDVisions,
  getRPJMDMissions,
  getRPJMDStrategies,
  getRPJMDGoals,
  getRPJMDTargetsNew,
  getRPJMDPolicyDirections,
  getRPJMDOPDAssignments,
  getRPJMDPositionAssignments,
  getUnits,
  getPositions,
  getProgramPrioritasOutcomes,
  createRPJMDVision,
  createRPJMDMission,
  createRPJMDStrategy,
  createRPJMDGoal,
  createRPJMDTargetNew,
  createRPJMDPolicyDirection,
  createRPJMDOPDAssignment,
  createRPJMDPositionAssignment,
  createProgramPrioritasOutcome,
  createProgramPrioritasIndicator,
  createProgramPrioritasProgram,
  createProgramPrioritasNote,
  updateRPJMDVision,
  updateRPJMDMission,
  updateRPJMDStrategy,
  updateRPJMDGoal,
  updateRPJMDTargetNew,
  updateRPJMDPolicyDirection,
  updateRPJMDOPDAssignment,
  updateRPJMDPositionAssignment,
  updateProgramPrioritasOutcome,
  updateProgramPrioritasIndicator,
  updateProgramPrioritasProgram,
  updateProgramPrioritasNote,
  deleteRPJMDVision,
  deleteRPJMDMission,
  deleteRPJMDStrategy,
  deleteRPJMDGoal,
  deleteRPJMDTargetNew,
  deleteRPJMDPolicyDirection,
  deleteRPJMDOPDAssignment,
  deleteRPJMDPositionAssignment,
  deleteProgramPrioritasOutcome,
  deleteProgramPrioritasIndicator,
  deleteProgramPrioritasProgram,
  deleteProgramPrioritasNote,
} from '@/lib/hcdp/supabase';
import type {
  RPJMDVision,
  RPJMDMission,
  RPJMDStrategy,
  RPJMDGoal,
  RPJMDTarget,
  RPJMDPolicyDirection,
  RPJMDOPDAssignment,
  RPJMDPositionAssignment,
  ProgramPrioritasOutcome,
  ProgramPrioritasIndicator,
  ProgramPrioritasProgram,
  ProgramPrioritasNote as ProgramPrioritasNoteType,
  Unit,
  Position,
} from '@/types/hcdp';

type CascadeLevel = 'vision' | 'mission' | 'strategy' | 'goal' | 'target' | 'policy' | 'opd' | 'position';

export default function RPJMDPage() {
  const [visions, setVisions] = useState<(RPJMDVision & { 
    missions?: (RPJMDMission & { 
      strategies?: (RPJMDStrategy & { 
        goals?: RPJMDGoal[] 
      })[] 
    })[] 
  })[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [selectedLevel, setSelectedLevel] = useState<CascadeLevel>('vision');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const visionsResult = await getRPJMDVisions();
    if (visionsResult.success && visionsResult.data) {
      setVisions(visionsResult.data);
    }
    const unitsResult = await getUnits();
    if (unitsResult.success && unitsResult.data) {
      setUnits(unitsResult.data);
    }
    const positionsResult = await getPositions();
    if (positionsResult.success && positionsResult.data) {
      setPositions(positionsResult.data);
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

  function openCreateDialog(level: CascadeLevel, parentId?: string) {
    setSelectedLevel(level);
    setSelectedId(parentId || null);
    setEditingItem(null);

    // Initialize form data based on level
    switch (level) {
      case 'vision':
        setFormData({
          vision_text: '',
          rpjmd_period: new Date().getFullYear().toString(),
          region_name: '',
          description: '',
          status: 'active',
        });
        break;
      case 'mission':
        setFormData({
          vision_id: parentId,
          mission_number: 1,
          mission_text: '',
          description: '',
          status: 'active',
        });
        break;
      case 'strategy':
        setFormData({
          mission_id: parentId,
          strategy_number: 1,
          strategy_name: '',
          description: '',
          status: 'active',
        });
        break;
      case 'goal':
        setFormData({
          strategy_id: parentId,
          goal_number: 1,
          goal_text: '',
          description: '',
          status: 'active',
        });
        break;
      case 'target':
        setFormData({
          goal_id: parentId,
          target_number: 1,
          target_text: '',
          description: '',
          status: 'active',
        });
        break;
      case 'policy':
        setFormData({
          target_id: parentId,
          policy_number: 1,
          policy_name: '',
          description: '',
          status: 'active',
        });
        break;
      case 'opd':
        setFormData({
          policy_direction_id: parentId,
          opd_name: '',
          opd_code: '',
          assignment_type: 'pengampu' as const,
          priority: 1,
          description: '',
          status: 'active',
        });
        break;
      case 'position':
        setFormData({
          opd_assignment_id: parentId,
          position_name: '',
          position_code: '',
          echelon_level: 'ii_a' as const,
          person_in_charge: '',
          description: '',
          status: 'active',
        });
        break;
    }
    setDialogOpen(true);
  }

  function openEditDialog(level: CascadeLevel, item: any) {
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
        case 'vision':
          result = editingItem
            ? await updateRPJMDVision(editingItem.id, formData)
            : await createRPJMDVision(formData);
          break;
        case 'mission':
          result = editingItem
            ? await updateRPJMDMission(editingItem.id, formData)
            : await createRPJMDMission(formData);
          break;
        case 'strategy':
          result = editingItem
            ? await updateRPJMDStrategy(editingItem.id, formData)
            : await createRPJMDStrategy(formData);
          break;
        case 'goal':
          result = editingItem
            ? await updateRPJMDGoal(editingItem.id, formData)
            : await createRPJMDGoal(formData);
          break;
        case 'target':
          result = editingItem
            ? await updateRPJMDTargetNew(editingItem.id, formData)
            : await createRPJMDTargetNew(formData);
          break;
        case 'policy':
          result = editingItem
            ? await updateRPJMDPolicyDirection(editingItem.id, formData)
            : await createRPJMDPolicyDirection(formData);
          break;
        case 'opd':
          result = editingItem
            ? await updateRPJMDOPDAssignment(editingItem.id, formData)
            : await createRPJMDOPDAssignment(formData);
          break;
        case 'position':
          result = editingItem
            ? await updateRPJMDPositionAssignment(editingItem.id, formData)
            : await createRPJMDPositionAssignment(formData);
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
      toast.error('Gagal menyimpan data');
    }
  }

  async function handleDelete(level: CascadeLevel, item: any) {
    if (!confirm(`Hapus ${level} "${item.name || item.text || item.id}"?`)) return;

    try {
      let result;

      switch (level) {
        case 'vision':
          result = await deleteRPJMDVision(item.id);
          break;
        case 'mission':
          result = await deleteRPJMDMission(item.id);
          break;
        case 'strategy':
          result = await deleteRPJMDStrategy(item.id);
          break;
        case 'goal':
          result = await deleteRPJMDGoal(item.id);
          break;
        case 'target':
          result = await deleteRPJMDTargetNew(item.id);
          break;
        case 'policy':
          result = await deleteRPJMDPolicyDirection(item.id);
          break;
        case 'opd':
          result = await deleteRPJMDOPDAssignment(item.id);
          break;
        case 'position':
          result = await deleteRPJMDPositionAssignment(item.id);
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

  function renderCascadeTree() {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      );
    }

    if (visions.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Target className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No RPJMD Data</h3>
          <p className="text-muted-foreground mb-4">
            Start by creating a new Vision (Visi Kepala Daerah)
          </p>
          <Button onClick={() => openCreateDialog('vision')}>
            <Plus className="mr-2 h-4 w-4" />
            Add Vision
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {visions.map((vision) => (
          <CascadeNode
            key={vision.id}
            level="vision"
            item={vision}
            expandedItems={expandedItems}
            toggleExpand={toggleExpand}
            onAdd={openCreateDialog}
            onEdit={openEditDialog}
            onDelete={handleDelete}
            units={units}
            positions={positions}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">RPJMD Cascade</h1>
          <p className="text-muted-foreground">
            Rencana Pembangunan Jangka Menengah Daerah
          </p>
        </div>
        <Button onClick={() => openCreateDialog('vision')}>
          <Plus className="mr-2 h-4 w-4" />
          Add Vision
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visions</CardTitle>
            <Flag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Missions</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visions.reduce((acc, v) => acc + (v.missions?.length || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Strategies</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visions.reduce(
                (acc, v) =>
                  acc +
                  (v.missions?.reduce(
                    (acc2, m) => acc2 + ((m as any).strategies?.length || 0),
                    0
                  ) || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Goals</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visions.reduce(
                (acc, v) =>
                  acc +
                  (v.missions?.reduce(
                    (acc2, m) =>
                      acc2 +
                      ((m as any).strategies?.reduce(
                        (acc3, s) => acc3 + ((s as any).goals?.length || 0),
                        0
                      ) || 0),
                    0
                  ) || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Targets</CardTitle>
            <ListChecks className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visions.reduce(
                (acc, v) =>
                  acc +
                  (v.missions?.reduce(
                    (acc2, m) =>
                      acc2 +
                      ((m as any).strategies?.reduce(
                        (acc3, s) =>
                          acc3 +
                          ((s as any).goals?.reduce(
                            (acc4, g) => acc4 + ((g as any).targets?.length || 0),
                            0
                          ) || 0),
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
            RPJMD Cascade Structure
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderCascadeTree()}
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
                {selectedLevel === 'vision' && 'Create/update Vision (Visi Kepala Daerah)'}
                {selectedLevel === 'mission' && 'Create/update Mission (Misi)'}
                {selectedLevel === 'strategy' && 'Create/update Strategy (Strategi)'}
                {selectedLevel === 'goal' && 'Create/update Goal (Tujuan)'}
                {selectedLevel === 'target' && 'Create/update Target (Sasaran)'}
                {selectedLevel === 'policy' && 'Create/update Policy Direction (Arah Kebijakan)'}
                {selectedLevel === 'opd' && 'Create/update OPD Assignment (Organisasi Perangkat Daerah)'}
                {selectedLevel === 'position' && 'Create/update Position Assignment (Jabatan Eselon II)'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {selectedLevel === 'vision' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="vision_text">Vision Text</Label>
                    <Textarea
                      id="vision_text"
                      value={formData.vision_text || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, vision_text: e.target.value })
                      }
                      rows={3}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="rpjmd_period">RPJMD Period</Label>
                      <Input
                        id="rpjmd_period"
                        value={formData.rpjmd_period || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, rpjmd_period: e.target.value })
                        }
                        placeholder="e.g., 2025-2029"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="region_name">Region Name</Label>
                      <Input
                        id="region_name"
                        value={formData.region_name || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, region_name: e.target.value })
                        }
                        placeholder="e.g., Kabupaten X"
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

              {selectedLevel === 'mission' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="mission_number">Mission Number</Label>
                    <Input
                      id="mission_number"
                      type="number"
                      value={formData.mission_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, mission_number: parseInt(e.target.value) })
                      }
                      min={1}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="mission_text">Mission Text</Label>
                    <Textarea
                      id="mission_text"
                      value={formData.mission_text || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, mission_text: e.target.value })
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
                </>
              )}

              {selectedLevel === 'strategy' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="strategy_number">Strategy Number (Optional)</Label>
                    <Input
                      id="strategy_number"
                      type="number"
                      value={formData.strategy_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, strategy_number: parseInt(e.target.value) })
                      }
                      min={1}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="strategy_name">Strategy Name</Label>
                    <Textarea
                      id="strategy_name"
                      value={formData.strategy_name || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, strategy_name: e.target.value })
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
                </>
              )}

              {selectedLevel === 'goal' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="goal_number">Goal Number (Optional)</Label>
                    <Input
                      id="goal_number"
                      type="number"
                      value={formData.goal_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, goal_number: parseInt(e.target.value) })
                      }
                      min={1}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="goal_text">Goal Text</Label>
                    <Textarea
                      id="goal_text"
                      value={formData.goal_text || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, goal_text: e.target.value })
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
                </>
              )}

              {selectedLevel === 'target' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="target_number">Target Number (Optional)</Label>
                    <Input
                      id="target_number"
                      type="number"
                      value={formData.target_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, target_number: parseInt(e.target.value) })
                      }
                      min={1}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="target_text">Target Text</Label>
                    <Textarea
                      id="target_text"
                      value={formData.target_text || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, target_text: e.target.value })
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
                </>
              )}

              {selectedLevel === 'policy' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="policy_number">Policy Number (Optional)</Label>
                    <Input
                      id="policy_number"
                      type="number"
                      value={formData.policy_number || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, policy_number: parseInt(e.target.value) })
                      }
                      min={1}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="policy_name">Policy Name</Label>
                    <Textarea
                      id="policy_name"
                      value={formData.policy_name || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, policy_name: e.target.value })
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
                </>
              )}

              {selectedLevel === 'opd' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="opd_name">OPD Name</Label>
                    <Input
                      id="opd_name"
                      value={formData.opd_name || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, opd_name: e.target.value })
                      }
                      placeholder="e.g., Dinas Kesehatan, Dinas Pendidikan"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="opd_code">OPD Code</Label>
                    <Input
                      id="opd_code"
                      value={formData.opd_code || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, opd_code: e.target.value })
                      }
                      placeholder="e.g., DISKES, DISPEN"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="assignment_type">Assignment Type</Label>
                    <Select
                      value={formData.assignment_type || 'pengampu'}
                      onValueChange={(value: 'pengampu' | 'pendukung') =>
                        setFormData({ ...formData, assignment_type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pengampu">Pengampu (Leading)</SelectItem>
                        <SelectItem value="pendukung">Pendukung (Supporting)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Input
                      id="priority"
                      type="number"
                      value={formData.priority || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, priority: parseInt(e.target.value) })
                      }
                      min={1}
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
                </>
              )}

              {selectedLevel === 'position' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="position_name">Position Name</Label>
                    <Input
                      id="position_name"
                      value={formData.position_name || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, position_name: e.target.value })
                      }
                      placeholder="e.g., Kepala Dinas, Sekretaris Dinas"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="position_code">Position Code</Label>
                    <Input
                      id="position_code"
                      value={formData.position_code || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, position_code: e.target.value })
                      }
                      placeholder="e.g., KADIS, SEKDIS"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="echelon_level">Echelon Level</Label>
                    <Select
                      value={formData.echelon_level || 'ii_a'}
                      onValueChange={(value: 'ii_a' | 'ii_b' | 'iii' | 'iv') =>
                        setFormData({ ...formData, echelon_level: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ii_a">Echelon IIa</SelectItem>
                        <SelectItem value="ii_b">Echelon IIb</SelectItem>
                        <SelectItem value="iii">Echelon III</SelectItem>
                        <SelectItem value="iv">Echelon IV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="person_in_charge">Person In Charge (NIP + Nama)</Label>
                    <Input
                      id="person_in_charge"
                      value={formData.person_in_charge || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, person_in_charge: e.target.value })
                      }
                      placeholder="e.g., 19800101 200501 1 001 - John Doe"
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

// Recursive cascade node component
function CascadeNode({
  level,
  item,
  expandedItems,
  toggleExpand,
  onAdd,
  onEdit,
  onDelete,
  units,
  positions,
}: any) {
  const isExpanded = expandedItems.has(item.id);
  const hasChildren = hasChildrenForLevel(level, item);

  function getIcon(lvl: string) {
    switch (lvl) {
      case 'vision':
        return <Flag className="h-4 w-4 text-primary" />;
      case 'mission':
        return <Layers className="h-4 w-4 text-blue-500" />;
      case 'strategy':
        return <Target className="h-4 w-4 text-green-500" />;
      case 'goal':
        return <TrendingUp className="h-4 w-4 text-orange-500" />;
      case 'target':
        return <ListChecks className="h-4 w-4 text-purple-500" />;
      case 'policy':
        return <Users className="h-4 w-4 text-gray-500" />;
      case 'opd':
        return <Building2 className="h-4 w-4 text-red-500" />;
      case 'position':
        return <User className="h-4 w-4 text-cyan-500" />;
      default:
        return <ChevronRight className="h-4 w-4" />;
    }
  }

  function getLevelName(lvl: string) {
    switch (lvl) {
      case 'vision':
        return 'Visi';
      case 'mission':
        return 'Misi';
      case 'strategy':
        return 'Strategi';
      case 'goal':
        return 'Tujuan';
      case 'target':
        return 'Sasaran';
      case 'policy':
        return 'Arah Kebijakan';
      case 'opd':
        return 'OPD';
      case 'position':
        return 'Jabatan';
      default:
        return lvl;
    }
  }

  function getNextLevel(lvl: string): CascadeLevel | null {
    switch (lvl) {
      case 'vision':
        return 'mission';
      case 'mission':
        return 'strategy';
      case 'strategy':
        return 'goal';
      case 'goal':
        return 'target';
      case 'target':
        return 'policy';
      case 'policy':
        return 'opd';
      case 'opd':
        return 'position';
      default:
        return null;
    }
  }

  function getChildren(lvl: string, data: any): any[] {
    switch (lvl) {
      case 'vision':
        return data.missions || [];
      case 'mission':
        return data.strategies || [];
      case 'strategy':
        return data.goals || [];
      case 'goal':
        return data.targets || [];
      case 'target':
        return data.policy_directions || [];
      case 'policy':
        return data.opd_assignments || [];
      case 'opd':
        return data.position_assignments || [];
      default:
        return [];
    }
  }

  function getText(lvl: string, data: any): string {
    switch (lvl) {
      case 'vision':
        return data.vision_text;
      case 'mission':
        return `Misi ${data.mission_number}: ${data.mission_text}`;
      case 'strategy':
        return data.strategy_name;
      case 'goal':
        return data.goal_text;
      case 'target':
        return data.target_text;
      case 'policy':
        return data.policy_name;
      case 'opd':
        return `${data.assignment_type === 'pengampu' ? '👉' : '🤝'} ${data.opd_name}`;
      case 'position':
        return `${data.position_name}${data.person_in_charge ? ` - ${data.person_in_charge}` : ''}`;
      default:
        return 'Unknown';
    }
  }

  const nextLevel = getNextLevel(level);

  return (
    <div className="border rounded-lg mb-2">
      <div className="flex items-center gap-2 p-3 bg-muted/50">
        <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(item.id)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              {hasChildren ? (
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
        {getIcon(level)}
        <span className="font-semibold text-sm">{getLevelName(level)}</span>
        <span className="text-sm text-muted-foreground flex-1 ml-2">
          {getText(level, item)}
        </span>
        <div className="flex gap-1">
          {nextLevel && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAdd(nextLevel, item.id)}
            >
              <Plus className="h-3 w-3" />
              <span className="ml-1 text-xs">Add {getLevelName(nextLevel)}</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(level, item)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(level, item)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <Collapsible open={isExpanded} onOpenChange={() => toggleExpand(item.id)}>
        <CollapsibleContent>
          <div className="p-3 pl-8 space-y-2 bg-muted/20">
            {getChildren(level, item).map((child: any) => (
              <CascadeNode
                key={child.id}
                level={nextLevel || 'position'}
                item={child}
                expandedItems={expandedItems}
                toggleExpand={toggleExpand}
                onAdd={onAdd}
                onEdit={onEdit}
                onDelete={onDelete}
                units={units}
                positions={positions}
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function hasChildrenForLevel(level: string, item: any): boolean {
  switch (level) {
    case 'vision':
      return item.missions && item.missions.length > 0;
    case 'mission':
      return item.strategies && item.strategies.length > 0;
    case 'strategy':
      return item.goals && item.goals.length > 0;
    case 'goal':
      return item.targets && item.targets.length > 0;
    case 'target':
      return item.policy_directions && item.policy_directions.length > 0;
    case 'policy':
      return item.opd_assignments && item.opd_assignments.length > 0;
    case 'opd':
      return item.position_assignments && item.position_assignments.length > 0;
    default:
      return false;
  }
}
