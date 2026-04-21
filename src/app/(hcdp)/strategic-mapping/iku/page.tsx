/**
 * IKU (Indikator Kinerja Utama) Management Page
 * Manage Key Performance Indicators cascaded from RPJMD to positions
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Target, Link2, Link, TrendingUp } from 'lucide-react';
import { getIKUs, getRPJMDTargets, getPositions, getUnits } from '@/lib/hcdp/supabase';
import { createIKUAction, updateIKUAction, deleteIKUAction } from '@/lib/hcdp/actions';
import type { IKU, RPJMDTarget, Position, Unit } from '@/types/hcdp';

const INDICATOR_TYPE_LABELS: Record<'outcome' | 'output' | 'input' | 'process', string> = {
  outcome: 'Outcome (Dampak)',
  output: 'Output (Keluaran)',
  input: 'Input (Masukan)',
  process: 'Proses',
};

const EVALUATION_PERIOD_LABELS: Record<'monthly' | 'quarterly' | 'semesterly' | 'annual', string> = {
  monthly: 'Bulanan',
  quarterly: 'Triwulanan',
  semesterly: 'Semesteran',
  annual: 'Tahunan',
};

export default function IKUPage() {
  const [ikus, setIkus] = useState<(IKU & {
    rpjmd_target?: { name: string; code: string } | null;
    position?: { name: string; code: string } | null;
    unit?: { name: string; code: string } | null;
  })[]>([]);
  const [rpjmdTargets, setRpjmdTargets] = useState<RPJMDTarget[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIKU, setEditingIKU] = useState<IKU | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    rpjmd_target_id: '',
    position_id: '',
    unit_id: '',
    indicator_type: 'outcome' as 'outcome' | 'output' | 'input' | 'process',
    measurement_unit: '',
    baseline_value: 0,
    target_value: 0,
    realization_value: 0,
    weight: 0,
    evaluation_period: 'annual' as 'monthly' | 'quarterly' | 'semesterly' | 'annual',
    status: 'active' as 'draft' | 'active' | 'archived',
  });

  useEffect(() => {
    loadIKUs();
    loadReferenceData();
  }, []);

  async function loadIKUs() {
    const result = await getIKUs();
    if (result.success && result.data) {
      setIkus(result.data);
    }
    setLoading(false);
  }

  async function loadReferenceData() {
    const [rpjmdRes, positionsRes, unitsRes] = await Promise.all([
      getRPJMDTargets(),
      getPositions(),
      getUnits(),
    ]);

    if (rpjmdRes.success && rpjmdRes.data) {
      setRpjmdTargets(rpjmdRes.data);
    }
    if (positionsRes.success && positionsRes.data) {
      setPositions(positionsRes.data);
    }
    if (unitsRes.success && unitsRes.data) {
      setUnits(unitsRes.data);
    }
  }

  function openCreateDialog() {
    setEditingIKU(null);
    setFormData({
      code: '',
      name: '',
      description: '',
      rpjmd_target_id: '',
      position_id: '',
      unit_id: '',
      indicator_type: 'outcome',
      measurement_unit: '',
      baseline_value: 0,
      target_value: 0,
      realization_value: 0,
      weight: 0,
      evaluation_period: 'annual',
      status: 'active',
    });
    setDialogOpen(true);
  }

  function openEditDialog(iku: IKU) {
    setEditingIKU(iku);
    setFormData({
      code: iku.code,
      name: iku.name,
      description: iku.description || '',
      rpjmd_target_id: iku.rpjmd_target_id || '',
      position_id: iku.position_id || '',
      unit_id: iku.unit_id || '',
      indicator_type: iku.indicator_type,
      measurement_unit: iku.measurement_unit || '',
      baseline_value: iku.baseline_value || 0,
      target_value: iku.target_value || 0,
      realization_value: iku.realization_value || 0,
      weight: iku.weight || 0,
      evaluation_period: iku.evaluation_period,
      status: iku.status,
    });
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        rpjmd_target_id: formData.rpjmd_target_id === 'none' ? null : formData.rpjmd_target_id,
        position_id: formData.position_id === 'none' ? null : formData.position_id,
        unit_id: formData.unit_id === 'none' ? null : formData.unit_id,
      };

      let result;
      if (editingIKU) {
        result = await updateIKUAction(editingIKU.id, data);
      } else {
        result = await createIKUAction(data);
      }

      if (result.success) {
        toast.success(editingIKU ? 'IKU berhasil diperbarui' : 'IKU berhasil dibuat');
        setDialogOpen(false);
        loadIKUs();
      } else {
        toast.error(result.error || 'Terjadi kesalahan');
      }
    } catch (error) {
      toast.error('Gagal menyimpan IKU');
    }
  }

  async function handleDelete(iku: IKU) {
    if (!confirm(`Hapus IKU "${iku.name}"?`)) return;

    try {
      const result = await deleteIKUAction(iku.id);
      if (result.success) {
        toast.success('IKU berhasil dihapus');
        loadIKUs();
      } else {
        toast.error('Gagal menghapus IKU');
      }
    } catch (error) {
      toast.error('Gagal menghapus IKU');
    }
  }

  // Calculate summary
  const activeIKUs = ikus.filter(i => i.status === 'active');
  const totalWeight = activeIKUs.reduce((acc, i) => acc + (i.weight || 0), 0);
  const avgAchievement = activeIKUs.length > 0
    ? activeIKUs.reduce((acc, i) => {
        if (i.target_value && i.realization_value) {
          return acc + (i.realization_value / i.target_value * 100);
        }
        return acc;
      }, 0) / activeIKUs.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">IKU (Indikator Kinerja Utama)</h1>
          <p className="text-muted-foreground">
            Key Performance Indicators cascaded from RPJMD to positions
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Add IKU
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingIKU ? 'Edit IKU' : 'Add New IKU'}
                </DialogTitle>
                <DialogDescription>
                  {editingIKU
                    ? 'Update Key Performance Indicator'
                    : 'Create a new performance indicator'}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="code">IKU Code</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="e.g., IKU-001"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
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
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="name">IKU Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Persentase Masyarakat Miskin"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="rpjmd_target_id">Linked RPJMD Target</Label>
                    <Select
                      value={formData.rpjmd_target_id}
                      onValueChange={(value) => setFormData({ ...formData, rpjmd_target_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select RPJMD target" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No linkage</SelectItem>
                        {rpjmdTargets.map((target) => (
                          <SelectItem key={target.id} value={target.id}>
                            {target.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="position_id">Linked Position</Label>
                    <Select
                      value={formData.position_id}
                      onValueChange={(value) => setFormData({ ...formData, position_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No specific position</SelectItem>
                        {positions.map((position) => (
                          <SelectItem key={position.id} value={position.id}>
                            {position.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="unit_id">Unit</Label>
                  <Select
                    value={formData.unit_id}
                    onValueChange={(value) => setFormData({ ...formData, unit_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No specific unit</SelectItem>
                      {units.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="indicator_type">Indicator Type</Label>
                    <Select
                      value={formData.indicator_type}
                      onValueChange={(value: 'outcome' | 'output' | 'input' | 'process') =>
                        setFormData({ ...formData, indicator_type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(INDICATOR_TYPE_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="evaluation_period">Evaluation Period</Label>
                    <Select
                      value={formData.evaluation_period}
                      onValueChange={(value: 'monthly' | 'quarterly' | 'semesterly' | 'annual') =>
                        setFormData({ ...formData, evaluation_period: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(EVALUATION_PERIOD_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="measurement_unit">Measurement Unit</Label>
                  <Input
                    id="measurement_unit"
                    value={formData.measurement_unit}
                    onChange={(e) => setFormData({ ...formData, measurement_unit: e.target.value })}
                    placeholder="e.g., %, Rupiah, Jumlah"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="baseline_value">Baseline</Label>
                    <Input
                      id="baseline_value"
                      type="number"
                      step="0.01"
                      value={formData.baseline_value}
                      onChange={(e) => setFormData({ ...formData, baseline_value: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="target_value">Target</Label>
                    <Input
                      id="target_value"
                      type="number"
                      step="0.01"
                      value={formData.target_value}
                      onChange={(e) => setFormData({ ...formData, target_value: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="realization_value">Realization</Label>
                    <Input
                      id="realization_value"
                      type="number"
                      step="0.01"
                      value={formData.realization_value}
                      onChange={(e) => setFormData({ ...formData, realization_value: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="weight">Weight (%)</Label>
                  <Input
                    id="weight"
                    type="number"
                    min={0}
                    max={100}
                    step={0.01}
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingIKU ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total IKU</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeIKUs.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Weight</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWeight.toFixed(1)}%</div>
            {totalWeight !== 100 && (
              <p className="text-xs text-amber-500 mt-1">
                Should be 100%
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Achievement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgAchievement.toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Linked to RPJMD</CardTitle>
            <Link className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeIKUs.filter(i => i.rpjmd_target_id).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* IKU Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Linked To</TableHead>
              <TableHead>Baseline → Target</TableHead>
              <TableHead>Realization</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : ikus.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                  No IKUs found. Click "Add IKU" to create one.
                </TableCell>
              </TableRow>
            ) : (
              ikus.map((iku) => (
                <TableRow key={iku.id}>
                  <TableCell className="font-mono text-sm">{iku.code}</TableCell>
                  <TableCell className="font-medium max-w-[250px]">{iku.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {INDICATOR_TYPE_LABELS[iku.indicator_type]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {iku.rpjmd_target ? (
                      <div className="flex items-center gap-1">
                        <Link2 className="h-3 w-3" />
                        <span className="truncate max-w-[150px]">{iku.rpjmd_target.name}</span>
                      </div>
                    ) : iku.position ? (
                      <div className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        <span className="truncate max-w-[150px]">{iku.position.name}</span>
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {iku.baseline_value?.toLocaleString('id-ID')} → {iku.target_value?.toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell className="text-sm">
                    {iku.realization_value?.toLocaleString('id-ID') || '-'}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {iku.weight?.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-sm">
                    {EVALUATION_PERIOD_LABELS[iku.evaluation_period]}
                  </TableCell>
                  <TableCell>
                    <Badge variant={iku.status === 'active' ? 'default' : iku.status === 'draft' ? 'secondary' : 'outline'}>
                      {iku.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(iku)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(iku)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
