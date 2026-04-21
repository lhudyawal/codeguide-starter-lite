/**
 * Policy Direction - OPD Assignment Page
 * Assign OPD to Policy Directions (Arah Kebijakan)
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
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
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
import { toast } from 'sonner';
import { Plus, Trash2, Link, Building2, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getRPJMDPolicyDirections,
  getRPJMDOPDAssignments,
  createRPJMDOPDAssignment,
  deleteRPJMDOPDAssignment,
} from '@/lib/hcdp/supabase';
import type { RPJMDPolicyDirection, RPJMDOPDAssignment } from '@/types/hcdp';

export default function PolicyDirectionOPDPage() {
  const [policyDirections, setPolicyDirections] = useState<(RPJMDPolicyDirection & {
    opd_assignments?: RPJMDOPDAssignment[];
  })[]>([]);
  const [allOpds, setAllOpds] = useState<RPJMDOPDAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPolicyDirection, setSelectedPolicyDirection] = useState<string>('');
  const [selectedPolicyName, setSelectedPolicyName] = useState<string>('');
  const [formData, setFormData] = useState<Partial<RPJMDOPDAssignment>>({
    opd_name: '',
    assignment_type: 'pengampu',
    priority: 1,
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    
    // Load policy directions with their OPD assignments
    const policyResult = await getRPJMDPolicyDirections();
    if (policyResult.success && policyResult.data) {
      setPolicyDirections(policyResult.data);
    }

    // Load all OPDs (master data) for dropdown
    const opdResult = await getRPJMDOPDAssignments();
    if (opdResult.success && opdResult.data) {
      // Filter only OPDs that are not assigned yet (policy_direction_id is null)
      const unassignedOpds = (opdResult.data as any[]).filter(
        (opd: any) => !opd.policy_direction_id || opd.policy_direction_id === null
      );
      setAllOpds(unassignedOpds);
    }

    setLoading(false);
    setCurrentPage(1); // Reset to first page when data loads
  }

  // Pagination calculations
  const totalPages = Math.ceil(policyDirections.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = policyDirections.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  function openAssignDialog(policyId: string, policyName: string) {
    setSelectedPolicyDirection(policyId);
    setSelectedPolicyName(policyName);
    setFormData({
      policy_direction_id: policyId,
      opd_name: '',
      assignment_type: 'pengampu',
      priority: 1,
    });
    setDialogOpen(true);
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();

    try {
      const result = await createRPJMDOPDAssignment({
        ...formData,
        policy_direction_id: selectedPolicyDirection,
      });

      if (result?.success) {
        toast.success('OPD berhasil diassign ke Arah Kebijakan');
        setDialogOpen(false);
        loadData();
      } else {
        toast.error(result?.error || 'Terjadi kesalahan');
      }
    } catch (error) {
      toast.error('Gagal menyimpan data');
    }
  }

  async function handleUnassign(opd: RPJMDOPDAssignment) {
    if (!confirm(`Remove OPD "${opd.opd_name}" from this Policy Direction?`)) return;

    try {
      const result = await deleteRPJMDOPDAssignment(opd.id);

      if (result?.success) {
        toast.success('OPD berhasil dihapus dari Arah Kebijakan');
        loadData();
      } else {
        toast.error('Gagal menghapus data');
      }
    } catch (error) {
      toast.error('Gagal menghapus data');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Policy Direction - OPD Assignment</h1>
          <p className="text-muted-foreground">
            Assign OPD ke Arah Kebijakan dari struktur RPJMD
          </p>
        </div>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            Instruksi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Pastikan sudah input <strong>OPD</strong> di menu <strong>OPD Management</strong></li>
            <li>Pastikan sudah input <strong>Arah Kebijakan</strong> di menu <strong>RPJMD Cascade</strong></li>
            <li>Klik tombol <strong>+ Assign OPD</strong> pada Arah Kebijakan yang diinginkan</li>
            <li>Pilih OPD dari dropdown yang tersedia</li>
            <li>Set sebagai <strong>Pengampu</strong> atau <strong>Pendukung</strong></li>
          </ol>
        </CardContent>
      </Card>

      {/* Policy Directions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Daftar Arah Kebijakan
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : policyDirections.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Policy Directions</h3>
              <p className="text-muted-foreground">
                Create Policy Directions (Arah Kebijakan) in the RPJMD Cascade first
              </p>
            </div>
          ) : (
            <div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No</TableHead>
                    <TableHead className="min-w-[300px] max-w-[400px]">Policy Name</TableHead>
                    <TableHead className="min-w-[150px]">OPD Pengampu</TableHead>
                    <TableHead className="min-w-[150px]">OPD Pendukung</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentData.map((pd, index) => {
                    const pengampu = pd.opd_assignments?.filter(opd => opd.assignment_type === 'pengampu') || [];
                    const pendukung = pd.opd_assignments?.filter(opd => opd.assignment_type === 'pendukung') || [];
                    const actualIndex = startIndex + index;

                    return (
                      <TableRow key={pd.id}>
                        <TableCell className="text-muted-foreground">{actualIndex + 1}</TableCell>
                        <TableCell className="font-medium min-w-[300px] max-w-[400px]">
                          <div className="flex items-start gap-2">
                            <Link className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <span className="text-sm whitespace-normal break-words">
                              {pd.policy_name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {pengampu.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {pengampu.map((opd) => (
                                <Badge
                                  key={opd.id}
                                  variant="default"
                                  className="flex items-center gap-1 text-xs"
                                >
                                  <Building2 className="h-3 w-3" />
                                  {opd.opd_name}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground italic">Belum terisi</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {pendukung.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {pendukung.map((opd) => (
                                <Badge
                                  key={opd.id}
                                  variant="secondary"
                                  className="flex items-center gap-1 text-xs"
                                >
                                  <Building2 className="h-3 w-3" />
                                  {opd.opd_name}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground italic">Belum terisi</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openAssignDialog(pd.id, pd.policy_name)}
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Assign OPD
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t px-4 py-3">
                  <div className="text-sm text-muted-foreground">
                    Showing {startIndex + 1} to {Math.min(endIndex, policyDirections.length)} of {policyDirections.length} entries
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(currentPage - 1)}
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
                            onClick={() => goToPage(pageNum)}
                            className="w-8 h-8 p-0"
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog for assigning OPD */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleAssign}>
            <DialogHeader>
              <DialogTitle>Assign OPD to Policy Direction</DialogTitle>
              <DialogDescription>
                Assign OPD to: <strong>{selectedPolicyName}</strong>
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="opd_id">Select OPD *</Label>
                <Select
                  value={formData.opd_name || ''}
                  onValueChange={(value) => {
                    const selectedOpd = allOpds.find(opd => opd.opd_name === value);
                    setFormData({ 
                      ...formData, 
                      opd_name: value,
                      opd_code: selectedOpd?.opd_code || '',
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select OPD" />
                  </SelectTrigger>
                  <SelectContent>
                    {allOpds.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No available OPD. Please create OPD in OPD Management first.
                      </div>
                    ) : (
                      allOpds.map((opd) => (
                        <SelectItem key={opd.id} value={opd.opd_name}>
                          {opd.opd_name} {opd.opd_code && `(${opd.opd_code})`}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Only shows OPD that are not assigned to any Policy Direction
                </p>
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
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  min={1}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={allOpds.length === 0}>
                Assign OPD
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
