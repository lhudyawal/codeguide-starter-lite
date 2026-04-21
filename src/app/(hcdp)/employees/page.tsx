/**
 * Employees Management Page
 * Manage employee data with search and pagination
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import {
  Users,
  Search,
  Eye,
  Trash2,
  Loader2,
  Filter,
  RefreshCw,
  GraduationCap,
  Building2,
  Mail,
  Phone,
  Calendar,
  FileText,
} from 'lucide-react';

interface Employee {
  nip: string | null;
  nama: string | null;
  jabatan: string | null;
  opd: string | null;
  pendidikan: string | null;
  program_studi: string | null;
  total_diklat: number;
}

interface EmployeeDetail extends Employee {
  training_history: Array<{
    id: string;
    diklat_name: string;
    diklat_type: string;
    penyelenggara: string | null;
    location: string | null;
    start_date: string | null;
    end_date: string | null;
    duration_hours: number | null;
    certificate_number: string | null;
    notes: string | null;
  }>;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEmployees, setTotalEmployees] = useState(0);
  
  // Filters
  const [opdFilter, setOpdFilter] = useState<string>('all');
  const [jabatanFilter, setJabatanFilter] = useState('');
  const [filterOptions, setFilterOptions] = useState<{
    opd: string[];
    jabatan: string[];
  }>({ opd: [], jabatan: [] });

  // Dialogs
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeDetail | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchFilterOptions();
  }, [currentPage, pageSize]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
      });
      
      if (searchTerm) params.set('search', searchTerm);
      if (opdFilter !== 'all') params.set('opd', opdFilter);
      if (jabatanFilter) params.set('jabatan', jabatanFilter);
      
      const response = await fetch(`/api/employees?${params}`);
      const data = await response.json();

      if (data.success) {
        setEmployees(data.data);
        setTotalPages(data.pagination.totalPages);
        setTotalEmployees(data.pagination.total);
      } else {
        toast.error(data.error || 'Gagal memuat data pegawai');
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast.error('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const response = await fetch('/api/employees/filters');
      const data = await response.json();
      
      if (data.success) {
        setFilterOptions(data.data);
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
    setTimeout(() => fetchEmployees(), 500);
  };

  const openDetailDialog = async (employee: Employee) => {
    try {
      const response = await fetch(`/api/employees/${employee.nip}`);
      const data = await response.json();
      
      if (data.success) {
        setSelectedEmployee(data.data);
        setDetailDialogOpen(true);
      } else {
        toast.error('Gagal memuat detail pegawai');
      }
    } catch (error) {
      console.error('Error fetching employee detail:', error);
      toast.error('Terjadi kesalahan saat memuat detail');
    }
  };

  const openDeleteDialog = (employee: Employee) => {
    setSelectedEmployee(employee as EmployeeDetail);
    setDeleteDialogOpen(true);
  };

  const handleDeleteEmployee = async () => {
    if (!selectedEmployee) return;

    try {
      setSubmitting(true);
      const response = await fetch(`/api/employees/${selectedEmployee.nip}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Pegawai berhasil dihapus');
        setDeleteDialogOpen(false);
        setSelectedEmployee(null);
        setCurrentPage(1);
        fetchEmployees();
      } else {
        toast.error(data.error || 'Gagal menghapus pegawai');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('Terjadi kesalahan saat menghapus pegawai');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Users className="h-8 w-8" />
          Employees
        </h1>
        <p className="text-muted-foreground mt-2">
          Kelola data pegawai yang diimport dari Supabase
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Pegawai</CardTitle>
              <CardDescription>
                Total {totalEmployees} pegawai terdaftar
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchEmployees}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-6 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari NIP, nama, jabatan, pendidikan..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={opdFilter} onValueChange={(v) => { setOpdFilter(v); setCurrentPage(1); setTimeout(() => fetchEmployees(), 300); }}>
              <SelectTrigger className="w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="OPD" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua OPD</SelectItem>
                {filterOptions.opd.map((opd) => (
                  <SelectItem key={opd} value={opd}>{opd}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Tidak ada data pegawai</p>
              <p className="text-sm mt-2">Import data pegawai ke Supabase terlebih dahulu</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>NIP</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Jabatan</TableHead>
                      <TableHead>OPD</TableHead>
                      <TableHead>Pendidikan</TableHead>
                      <TableHead>Riwayat Diklat</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee.nip}>
                        <TableCell className="font-mono text-sm">
                          {employee.nip || '-'}
                        </TableCell>
                        <TableCell className="font-medium">
                          {employee.nama || '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            {employee.jabatan || '-'}
                          </div>
                        </TableCell>
                        <TableCell>
                          {employee.opd || '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div>{employee.pendidikan || '-'}</div>
                              {employee.program_studi && (
                                <div className="text-xs text-muted-foreground">{employee.program_studi}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            <FileText className="h-3 w-3 mr-1" />
                            {employee.total_diklat || 0} diklat
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDetailDialog(employee)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => openDeleteDialog(employee)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalEmployees)} of {totalEmployees} employees
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                    <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(parseInt(v)); setCurrentPage(1); }}>
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 / page</SelectItem>
                        <SelectItem value="10">10 / page</SelectItem>
                        <SelectItem value="25">25 / page</SelectItem>
                        <SelectItem value="50">50 / page</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Pegawai</DialogTitle>
            <DialogDescription>
              Informasi lengkap pegawai dan riwayat diklat
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">NIP</h3>
                  <p className="font-mono">{selectedEmployee.nip || '-'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Nama</h3>
                  <p className="font-medium">{selectedEmployee.nama || '-'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Jabatan</h3>
                  <p>{selectedEmployee.jabatan || '-'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">OPD</h3>
                  <p>{selectedEmployee.opd || '-'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Pendidikan</h3>
                  <p>{selectedEmployee.pendidikan || '-'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Program Studi</h3>
                  <p>{selectedEmployee.program_studi || '-'}</p>
                </div>
              </div>

              {/* Training History */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Riwayat Diklat ({selectedEmployee.training_history.length})
                </h3>
                {selectedEmployee.training_history.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">Belum ada riwayat diklat</p>
                ) : (
                  <div className="space-y-3">
                    {selectedEmployee.training_history.map((training) => (
                      <div key={training.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold">{training.diklat_name}</h4>
                            <p className="text-sm text-muted-foreground">{training.diklat_type}</p>
                          </div>
                          <Badge>{training.penyelenggara || '-'}</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {formatDate(training.start_date)} - {formatDate(training.end_date)}
                            </span>
                          </div>
                          {training.duration_hours && (
                            <div>{training.duration_hours} jam</div>
                          )}
                          {training.certificate_number && (
                            <div className="col-span-2">
                              No. Sertifikat: <code className="bg-muted px-1 py-0.5 rounded text-xs">{training.certificate_number}</code>
                            </div>
                          )}
                          {training.notes && (
                            <div className="col-span-2 text-muted-foreground text-xs">
                              {training.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Pegawai</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus pegawai ini? Tindakan ini tidak dapat dibatalkan.
              <div className="mt-4 p-3 bg-muted rounded-md">
                <p className="font-medium">{selectedEmployee?.full_name}</p>
                <p className="text-sm text-muted-foreground">NIP: {selectedEmployee?.nip || '-'}</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEmployee}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus Pegawai'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
