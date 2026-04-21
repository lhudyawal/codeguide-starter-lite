/**
 * Competency Repository Page - Updated with searchable jabatan select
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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, BookOpen, Award, GitCompare, Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getCompetencyDictionary,
  getPositions,
  getPositionCompetencyStandards,
} from '@/lib/hcdp/supabase';
import {
  createCompetencyAction,
  updateCompetencyAction,
  deleteCompetencyAction,
  createPositionCompetencyStandardAction,
} from '@/lib/hcdp/actions';
import type { CompetencyDictionary, Position, PositionCompetencyStandard } from '@/types/hcdp';

const COMPETENCY_TYPE_LABELS: Record<'technical' | 'managerial' | 'sociocultural', string> = {
  technical: 'Teknis',
  managerial: 'Manajerial',
  sociocultural: 'Sosio-kultural',
};
const POSITION_TYPE_LABELS: Record<'jpt' | 'administrator' | 'pengawas' | 'pelaksana', string> = {
  jpt: 'JPT',
  administrator: 'Administrator',
  pengawas: 'Pengawas',
  pelaksana: 'Pelaksana',
};
const CATEGORY_TYPE_LABELS: Record<'struktural' | 'fungsional' | 'pelaksana', string> = {
  struktural: 'Struktural',
  fungsional: 'Fungsional',
  pelaksana: 'Pelaksana',
};

export default function CompetencyRepositoryPage() {
  const [activeTab, setActiveTab] = useState('dictionary');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Competency Repository</h1>
        <p className="text-muted-foreground">
          Manage competency dictionary and position competency standards (SKJ)
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="dictionary">Competency Dictionary</TabsTrigger>
          <TabsTrigger value="standards">Position Standards (SKJ)</TabsTrigger>
        </TabsList>
        <TabsContent value="dictionary" className="space-y-4">
          <CompetencyDictionaryTab />
        </TabsContent>
        <TabsContent value="standards" className="space-y-4">
          <PositionStandardsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CompetencyDictionaryTab() {
  const [competencies, setCompetencies] = useState<CompetencyDictionary[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCompetency, setEditingCompetency] = useState<CompetencyDictionary | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'technical' | 'managerial' | 'sociocultural'>('all');
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    competency_type: 'managerial' as 'technical' | 'managerial' | 'sociocultural',
    category: '',
    description: '',
    is_active: true,
  });

  useEffect(() => { loadCompetencies(); }, []);

  async function loadCompetencies() {
    const result = await getCompetencyDictionary();
    if (result.success && result.data) setCompetencies(result.data);
    setLoading(false);
  }

  function openCreateDialog() {
    setEditingCompetency(null);
    setFormData({ code: '', name: '', competency_type: 'managerial', category: '', description: '', is_active: true });
    setDialogOpen(true);
  }

  function openEditDialog(competency: CompetencyDictionary) {
    setEditingCompetency(competency);
    setFormData({
      code: competency.code, name: competency.name, competency_type: competency.competency_type,
      category: competency.category || '', description: competency.description || '', is_active: competency.is_active,
    });
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      let result;
      if (editingCompetency) result = await updateCompetencyAction(editingCompetency.id, formData);
      else result = await createCompetencyAction(formData);
      if (result.success) {
        toast.success(editingCompetency ? 'Competency updated' : 'Competency created');
        setDialogOpen(false); loadCompetencies();
      } else toast.error(result.error || 'An error occurred');
    } catch { toast.error('Failed to save competency'); }
  }

  async function handleDelete(id: string) {
    const result = await deleteCompetencyAction(id);
    if (result.success) { toast.success('Competency deleted'); loadCompetencies(); }
    else toast.error('Failed to delete competency');
  }

  const filteredCompetencies = competencies.filter(c =>
    filterType === 'all' || c.competency_type === filterType
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="technical">Teknis</SelectItem>
              <SelectItem value="managerial">Manajerial</SelectItem>
              <SelectItem value="sociocultural">Sosio-kultural</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openCreateDialog}><Plus className="mr-2 h-4 w-4" />Add Competency</Button>
      </div>

      <Card>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filteredCompetencies.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No competencies found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompetencies.map((competency) => (
                  <TableRow key={competency.id}>
                    <TableCell className="font-mono text-sm">{competency.code}</TableCell>
                    <TableCell className="font-medium">{competency.name}</TableCell>
                    <TableCell><Badge variant="outline">{COMPETENCY_TYPE_LABELS[competency.competency_type]}</Badge></TableCell>
                    <TableCell>{competency.category || '-'}</TableCell>
                    <TableCell>{competency.is_active ? <Badge variant="default">Active</Badge> : <Badge variant="secondary">Inactive</Badge>}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(competency)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(competency.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCompetency ? 'Edit Competency' : 'Add Competency'}</DialogTitle>
            <DialogDescription>{editingCompetency ? 'Update competency details' : 'Create a new competency entry'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2"><Label htmlFor="code">Code</Label><Input id="code" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} placeholder="e.g., TECH-001" required /></div>
            <div className="grid gap-2"><Label htmlFor="name">Name</Label><Input id="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required /></div>
            <div className="grid gap-2"><Label htmlFor="competency_type">Type</Label>
              <Select value={formData.competency_type} onValueChange={(v: any) => setFormData({ ...formData, competency_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(COMPETENCY_TYPE_LABELS).map(([value, label]) => (<SelectItem key={value} value={value}>{label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label htmlFor="category">Category</Label><Input id="category" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} /></div>
            <div className="grid gap-2"><Label htmlFor="description">Description</Label><Textarea id="description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} /></div>
            <DialogFooter><Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PositionStandardsTab() {
  const [jabatans, setJabatans] = useState<{ name: string; position_id?: string }[]>([]);
  const [selectedJabatan, setSelectedJabatan] = useState('');
  const [selectedPositionId, setSelectedPositionId] = useState<string>('');
  const [standards, setStandards] = useState<PositionCompetencyStandard[]>([]);
  const [competencies, setCompetencies] = useState<CompetencyDictionary[]>([]);
  const [loading, setLoading] = useState(true);
  const [openJabatanSelect, setOpenJabatanSelect] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    competency_id: '',
    competency_type: 'managerial' as 'technical' | 'managerial' | 'sociocultural',
    position_type: 'jpt' as 'jpt' | 'administrator' | 'pengawas' | 'pelaksana',
    category_type: 'struktural' as 'struktural' | 'fungsional' | 'pelaksana',
    minimum_level: 1,
    weight: 0,
    is_mandatory: false,
    notes: '',
  });

  useEffect(() => {
    loadJabatan();
    loadCompetencies();
  }, []);

  useEffect(() => {
    if (selectedPositionId) loadStandards();
  }, [selectedPositionId]);

  async function loadJabatan() {
    try {
      const response = await fetch('/api/skj/positions');
      const data = await response.json();
      if (data.success) setJabatans(data.data.map((j: any) => ({ name: j.name, position_id: j.position_id })));
    } catch (error) { console.error('Error loading jabatan:', error); }
    setLoading(false);
  }

  async function loadCompetencies() {
    const result = await getCompetencyDictionary({ isActive: true });
    if (result.success && result.data) setCompetencies(result.data);
  }

  async function loadStandards() {
    if (!selectedPositionId) return;
    const result = await getPositionCompetencyStandards(selectedPositionId);
    if (result.success && result.data) setStandards(result.data);
  }

  async function handleJabatanSelect(jabatanName: string) {
  setSelectedJabatan(jabatanName);
  
  const existing = jabatans.find(j => j.name === jabatanName);
  if (existing?.position_id) {
    setSelectedPositionId(existing.position_id);
    return;
  }

  try {
    const { createClient } = await import('@supabase/supabase-js');
    
    // GUNAKAN ANON KEY untuk Client Side, bukan Service Role Key!
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Cek keberadaan posisi
    const { data: existingPos, error: fetchError } = await supabase
      .from('positions')
      .select('id')
      .eq('name', jabatanName)
      .maybeSingle(); // Menggunakan maybeSingle lebih aman daripada single() jika data belum tentu ada

    if (fetchError) {
      console.error('Fetch Error Details:', fetchError.message, fetchError.details);
      throw fetchError;
    }

    if (existingPos) {
      setSelectedPositionId(existingPos.id);
      setJabatans(prev => prev.map(j => 
        j.name === jabatanName ? { ...j, position_id: existingPos.id } : j
      ));
      return;
    }

    // Jika belum ada, buat baru
    const { data: newPos, error: insertError } = await supabase
      .from('positions')
      .insert({
        name: jabatanName,
        code: jabatanName.substring(0, 50).toUpperCase().replace(/\s+/g, '_'),
        position_type: formData.position_type,
        position_category: formData.category_type,
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('Insert Error Details:', insertError.message, insertError.details);
      throw insertError;
    }

    if (newPos) {
      setSelectedPositionId(newPos.id);
      setJabatans(prev => prev.map(j => 
        j.name === jabatanName ? { ...j, position_id: newPos.id } : j
      ));
    }
  } catch (error: any) {
    // Log error agar tidak muncul sebagai "{}"
    console.error('Full Error Object:', error);
    toast.error(`Gagal memproses data jabatan: ${error.message || 'Unknown Error'}`);
  }
  }

  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  
  // Validasi: Harus ada jabatan yang dipilih dan kompetensi yang ditentukan
  if (!selectedJabatan || !formData.competency_id) {
    toast.error('Pilih jabatan dan kompetensi terlebih dahulu');
    return;
  }

  try {
    setSubmitting(true);

    // Jika karena suatu alasan selectedPositionId masih kosong (misal proses async belum selesai)
    // Kita lakukan pengecekan ulang atau pembuatan ID di sini bisa jadi backup, 
    // tapi asumsi kita handleJabatanSelect sudah mengurusnya.
    
    if (!selectedPositionId) {
      toast.error('ID Jabatan belum siap. Silakan pilih ulang jabatan.');
      return;
    }

    const result = await createPositionCompetencyStandardAction({
      ...formData,
      position_id: selectedPositionId,
    });

    if (result.success) {
      toast.success('Standar kompetensi berhasil disimpan');
      loadStandards(); // Refresh list standar di sebelah kanan
      
      // Reset form kompetensi, tapi biarkan jabatan, type, dan category tetap
      // agar user bisa menambah kompetensi lain untuk jabatan yang sama dengan cepat
      setFormData(prev => ({ 
        ...prev, 
        competency_id: '', 
        notes: '',
        minimum_level: 1,
        weight: 0 
      }));
    } else {
      toast.error(result.error || 'Gagal menyimpan data');
    }
  } catch (error) {
    console.error('Submit Error:', error);
    toast.error('Terjadi kesalahan saat menyimpan standar');
  } finally {
    setSubmitting(false);
  }
}

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add Position Competency Standard</CardTitle>
            <CardDescription>Define required competency levels for a position (SKJ)</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Searchable Jabatan Select */}
              <div className="grid gap-2">
                <Label>Jabatan</Label>
                <Popover open={openJabatanSelect} onOpenChange={setOpenJabatanSelect}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" aria-expanded={openJabatanSelect} className="w-full justify-between">
                      {selectedJabatan || 'Pilih jabatan...'}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Cari jabatan..." className="h-9" />
                      <CommandList>
                        <CommandEmpty>Tidak ada jabatan ditemukan.</CommandEmpty>
                        <CommandGroup>
                          {jabatans.map((jabatan) => (
                            <CommandItem
                              key={jabatan.name}
                              value={jabatan.name}
                              onSelect={(value) => {
                                handleJabatanSelect(value);
                                setOpenJabatanSelect(false);
                              }}
                            >
                              {jabatan.name}
                              <Check className={cn("ml-auto h-4 w-4", selectedJabatan === jabatan.name ? "opacity-100" : "opacity-0")} />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Competency Select */}
              <div className="grid grid-cols-3 gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="competency_id">Competency</Label>
                  <Select value={formData.competency_id} onValueChange={(value) => setFormData({ ...formData, competency_id: value })}>
                    <SelectTrigger><SelectValue placeholder="Select competency" /></SelectTrigger>
                    <SelectContent>
                    {competencies.map((competency) => (
                      <SelectItem key={competency.id} value={competency.id}>
                        {competency.name} ({COMPETENCY_TYPE_LABELS[competency.competency_type]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="position_type">Position Type</Label>
                  <Select value={formData.position_type} onValueChange={(value: any) => setFormData({ ...formData, position_type: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(POSITION_TYPE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category_type">Position Category</Label>
                  <Select value={formData.category_type} onValueChange={(value: any) => setFormData({ ...formData, category_type: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(CATEGORY_TYPE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="competency_type">Type</Label>
                  <Select value={formData.competency_type} onValueChange={(value: any) => setFormData({ ...formData, competency_type: value })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(COMPETENCY_TYPE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="minimum_level">Minimum Level (1-5)</Label>
                  <Input id="minimum_level" type="number" min={1} max={5} value={formData.minimum_level} onChange={e => setFormData({ ...formData, minimum_level: parseInt(e.target.value) })} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="weight">Weight (%)</Label>
                  <Input id="weight" type="number" min={0} max={100} step={0.01} value={formData.weight} onChange={e => setFormData({ ...formData, weight: parseFloat(e.target.value) })} />
                </div>
                <div className="flex items-end">
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.is_mandatory} onChange={e => setFormData({ ...formData, is_mandatory: e.target.checked })} className="h-4 w-4" />
                    Mandatory
                  </Label>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} rows={2} />
              </div>

              <Button type="submit" disabled={!selectedPositionId || !formData.competency_id || submitting}>
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Add Standard
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Position Competency Standards</CardTitle>
            <CardDescription>{selectedJabatan || 'Select a jabatan to view standards'}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : standards.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {selectedJabatan ? 'No competency standards defined for this position' : 'Select a jabatan to view standards'}
              </div>
            ) : (
              <div className="space-y-2">
                {standards.map((standard) => (
                  <div key={standard.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">{standard.competency?.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Type: {COMPETENCY_TYPE_LABELS[standard.competency_type]} •
                        Min Level: {standard.minimum_level} •
                        Weight: {standard.weight}%
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {standard.is_mandatory && <Badge variant="default">Mandatory</Badge>}
                      <Badge variant="outline">Level {standard.minimum_level}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
