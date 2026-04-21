/**
 * Reports Page
 * Generate and export HCDP documents (PDF/Excel)
 */

'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileText, Download, FileSpreadsheet, Printer, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function ReportsPage() {
  const [reportType, setReportType] = useState<'individual' | 'organizational'>('individual');
  const [format, setFormat] = useState<'pdf' | 'excel'>('pdf');
  const [employeeId, setEmployeeId] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());

  const handleGenerateReport = async () => {
    try {
      toast.info('Generating report...');

      // In production, this would call an API endpoint to generate the report
      // For now, we'll simulate the process

      await new Promise(resolve => setTimeout(resolve, 2000));

      toast.success(`Report generated successfully in ${format.toUpperCase()} format`);

      // Simulate download
      if (format === 'pdf') {
        // In production: window.open(`/api/reports/hcdp/${employeeId}.pdf`, '_blank');
        toast.info('Opening report in new window...');
      } else {
        // In production: trigger Excel download
        toast.info('Downloading Excel file...');
      }
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handlePreview = () => {
    toast.info('Preview functionality coming soon');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Export</h1>
        <p className="text-muted-foreground">
          Generate and export HCDP documents
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Report Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Report Configuration
            </CardTitle>
            <CardDescription>
              Configure report parameters and generate
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Report Type</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={reportType === 'individual' ? 'default' : 'outline'}
                  onClick={() => setReportType('individual')}
                  className="w-full"
                >
                  Individual HCDP
                </Button>
                <Button
                  variant={reportType === 'organizational' ? 'default' : 'outline'}
                  onClick={() => setReportType('organizational')}
                  className="w-full"
                >
                  Organizational HCDP
                </Button>
              </div>
            </div>

            {reportType === 'individual' && (
              <div className="space-y-2">
                <Label htmlFor="employee">Select Employee</Label>
                <Select value={employeeId} onValueChange={setEmployeeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="emp1">John Doe (199001012020011001)</SelectItem>
                    <SelectItem value="emp2">Jane Smith (199102022021012001)</SelectItem>
                    <SelectItem value="emp3">Bob Wilson (199203032022011001)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {reportType === 'organizational' && (
              <div className="space-y-2">
                <Label>Report Scope</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select scope" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Units</SelectItem>
                    <SelectItem value="unit">Specific Unit</SelectItem>
                    <SelectItem value="position">Specific Position</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="year">Report Year</Label>
              <Select value={year.toString()} onValueChange={(v) => setYear(parseInt(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2026">2026</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2023">2023</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Output Format</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={format === 'pdf' ? 'default' : 'outline'}
                  onClick={() => setFormat('pdf')}
                  className="w-full"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  PDF
                </Button>
                <Button
                  variant={format === 'excel' ? 'default' : 'outline'}
                  onClick={() => setFormat('excel')}
                  className="w-full"
                >
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Excel
                </Button>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleGenerateReport}
              disabled={reportType === 'individual' && !employeeId}
            >
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handlePreview}>
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </Button>
              <Button variant="outline" className="flex-1" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Available Reports */}
        <Card>
          <CardHeader>
            <CardTitle>Available Reports</CardTitle>
            <CardDescription>
              Quick access to common HCDP reports
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ReportCard
              title="Individual HCDP"
              description="Complete development plan for individual employee"
              icon={FileText}
              onGenerate={() => {
                setReportType('individual');
                toast.info('Select employee to generate');
              }}
            />
            <ReportCard
              title="Organizational HCDP Summary"
              description="Aggregated HCDP report for entire organization"
              icon={FileSpreadsheet}
              onGenerate={() => {
                setReportType('organizational');
                toast.info('Configuring organizational report');
              }}
            />
            <ReportCard
              title="Competency Gap Report"
              description="Detailed analysis of competency gaps by unit"
              icon={FileText}
              onGenerate={() => {
                toast.info('Generating gap report');
              }}
            />
            <ReportCard
              title="Training Priority Matrix"
              description="Recommended training programs based on gap analysis"
              icon={FileSpreadsheet}
              onGenerate={() => {
                toast.info('Generating training priority report');
              }}
            />
            <ReportCard
              title="HC Readiness Index"
              description="Human capital readiness score by organizational unit"
              icon={FileText}
              onGenerate={() => {
                toast.info('Generating readiness index report');
              }}
            />
            <ReportCard
              title="Budget Impact Analysis"
              description="Cost analysis of proposed development programs"
              icon={FileSpreadsheet}
              onGenerate={() => {
                toast.info('Generating budget analysis report');
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* Report History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
          <CardDescription>
            Previously generated reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No recent reports. Generate your first report to see it here.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ReportCard({
  title,
  description,
  icon: Icon,
  onGenerate,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  onGenerate: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-muted rounded-lg">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div>
          <div className="font-medium">{title}</div>
          <div className="text-sm text-muted-foreground">{description}</div>
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={onGenerate}>
        <Download className="h-4 w-4" />
      </Button>
    </div>
  );
}
