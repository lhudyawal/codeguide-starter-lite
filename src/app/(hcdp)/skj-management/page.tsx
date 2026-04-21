/**
 * SKJ (Standar Kompetensi Jabatan) Management
 * Manage competency standards for positions from employees table
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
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
import { Progress } from '@/components/ui/progress';
import {
  Award,
  Search,
  Loader2,
  Users,
  Filter,
  RefreshCw,
  BookOpen,
} from 'lucide-react';

interface Jabatan {
  name: string;
  count: number;
  has_skj: boolean;
}

export default function SkjManagementPage() {
  const [jabatans, setJabatans] = useState<Jabatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJabatan, setTotalJabatan] = useState(0);

  useEffect(() => {
    fetchJabatan();
  }, [currentPage, pageSize]);

  const fetchJabatan = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/skj/positions');
      const data = await response.json();

      if (data.success) {
        // Client-side search & pagination
        let filtered = data.data;
        if (searchTerm) {
          filtered = filtered.filter((j: Jabatan) => 
            j.name.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        setTotalJabatan(filtered.length);
        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        setJabatans(filtered.slice(start, end));
        setTotalPages(Math.ceil(filtered.length / pageSize));
      } else {
        toast.error(data.error || 'Gagal memuat data jabatan');
      }
    } catch (error) {
      console.error('Error fetching jabatan:', error);
      toast.error('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
    setTimeout(() => fetchJabatan(), 500);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Award className="h-8 w-8" />
          SKJ Management
        </h1>
        <p className="text-muted-foreground mt-2">
          Standar Kompetensi Jabatan - Daftar jabatan dari data pegawai
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Jabatan</CardTitle>
              <CardDescription>
                Total {totalJabatan} jabatan dari data pegawai
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchJabatan}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari jabatan..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(parseInt(v)); setCurrentPage(1); }}>
              <SelectTrigger className="w-[120px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 / page</SelectItem>
                <SelectItem value="10">10 / page</SelectItem>
                <SelectItem value="25">25 / page</SelectItem>
                <SelectItem value="50">50 / page</SelectItem>
                <SelectItem value="100">100 / page</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : jabatans.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Tidak ada data jabatan</p>
              <p className="text-sm mt-2">Import data pegawai ke Supabase terlebih dahulu</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">No</TableHead>
                      <TableHead>Jabatan</TableHead>
                      <TableHead className="w-32">Jumlah Pegawai</TableHead>
                      <TableHead className="w-32">Status SKJ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jabatans.map((jabatan, index) => (
                      <TableRow key={jabatan.name}>
                        <TableCell className="font-medium">
                          {((currentPage - 1) * pageSize) + index + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {jabatan.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            {jabatan.count} pegawai
                          </div>
                        </TableCell>
                        <TableCell>
                          {jabatan.has_skj ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              <BookOpen className="h-3 w-3 mr-1" />
                              Ada SKJ
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                              Belum Ada
                            </Badge>
                          )}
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
                    Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalJabatan)} of {totalJabatan} jabatan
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
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
