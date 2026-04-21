/**
 * OPD Management Page
 * Lists OPD/Perangkat Daerah from employees table
 * With search and pagination
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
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
  Building2,
  Search,
  Loader2,
  Users,
  Filter,
  RefreshCw,
  ListChecks,
} from 'lucide-react';

interface OPDData {
  name: string;
  count: number;
  has_programs: boolean;
}

export default function OPDManagementPage() {
  const [allData, setAllData] = useState<OPDData[]>([]); // Simpan data asli dari API
  const [opds, setOPDs] = useState<OPDData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOPD, setTotalOPD] = useState(0);

  useEffect(() => {
    fetchOPD();
  }, [currentPage, pageSize]);

  const fetchOPD = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/opd/list');
      const data = await response.json();

      if (data.success) {
        setAllData(data.data); // Simpan semua data dari backend (hasil revisi sebelumnya)
      } else {
        toast.error(data.error || 'Gagal memuat data OPD');
      }
    } catch (error) {
      console.error('Error fetching OPD:', error);
      toast.error('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Ambil data hanya sekali saat mount
  useEffect(() => {
    fetchOPD();
  }, [fetchOPD]);

  // Efek untuk menangani Filter dan Pagination (Client-side)
  useEffect(() => {
    // 1. Filter berdasarkan search term
    let filtered = allData;
    if (searchTerm) {
      filtered = allData.filter((opd: OPDData) => 
        opd.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Hitung total berdasarkan hasil filter
    setTotalOPD(filtered.length);
    const calculatedTotalPages = Math.ceil(filtered.length / pageSize);
    setTotalPages(calculatedTotalPages);

    // 3. Pastikan currentPage tidak melampaui totalPages hasil filter
    if (currentPage > calculatedTotalPages && calculatedTotalPages > 0) {
      setCurrentPage(1);
    }

    // 4. Potong data untuk pagination
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    setOPDs(filtered.slice(start, end));
  }, [allData, searchTerm, currentPage, pageSize]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset ke halaman pertama saat mencari
  };
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Building2 className="h-8 w-8" />
          OPD Management
        </h1>
        <p className="text-muted-foreground mt-2">
          Daftar Perangkat Daerah dari data pegawai
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar OPD/Perangkat Daerah</CardTitle>
              <CardDescription>
                Total {totalOPD} OPD dari data pegawai
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchOPD}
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
                  placeholder="Cari OPD/Perangkat Daerah..."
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
          ) : opds.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Tidak ada data OPD</p>
              <p className="text-sm mt-2">Import data pegawai ke Supabase terlebih dahulu</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">No</TableHead>
                      <TableHead>OPD/Perangkat Daerah</TableHead>
                      <TableHead className="w-32">Jumlah Pegawai</TableHead>
                      <TableHead className="w-32">Status Program</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {opds.map((opd, index) => (
                      <TableRow key={opd.name}>
                        <TableCell className="font-medium">
                          {((currentPage - 1) * pageSize) + index + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {opd.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            {opd.count} pegawai
                          </div>
                        </TableCell>
                        <TableCell>
                          {opd.has_programs ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              <ListChecks className="h-3 w-3 mr-1" />
                              Ada Program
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
                    Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalOPD)} of {totalOPD} OPD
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
