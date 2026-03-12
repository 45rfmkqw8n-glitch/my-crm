import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Upload, 
  FileSpreadsheet, 
  Users,
  Phone,
  CheckCircle2,
  AlertCircle,
  Download,
  Clock,
  Trash2
} from 'lucide-react';
import type { User, ColdCall } from '@/types';

interface ParsedData {
  headers: string[];
  rows: string[][];
}

export function UploadPage() {
  const { currentUser } = useAuth();
  const { addColdCalls, addLead, getUsersByRole, uploadBatches } = useData();
  const [teamLeaders, setTeamLeaders] = useState<User[]>([]);
  const [selectedTeamLeader, setSelectedTeamLeader] = useState('');
  const [uploadType, setUploadType] = useState<'cold_calls' | 'leads'>('cold_calls');
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<{ success: number; failed: number } | null>(null);

  useEffect(() => {
    setTeamLeaders(getUsersByRole('team_leader'));
  }, [getUsersByRole]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return;

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const rows = lines.slice(1).map(line => 
      line.split(',').map(cell => cell.trim().replace(/"/g, ''))
    );

    setParsedData({ headers, rows });
    setUploadResult(null);
  };

  const processUpload = async () => {
    if (!parsedData || !selectedTeamLeader) return;

    setIsUploading(true);
    setUploadProgress(0);

    const teamLeader = teamLeaders.find(tl => tl.id === selectedTeamLeader);
    if (!teamLeader) return;

    let success = 0;
    let failed = 0;

    if (uploadType === 'cold_calls') {
      const coldCalls: Omit<ColdCall, 'id' | 'createdAt' | 'updatedAt' | 'callNotes'>[] = [];

      for (const row of parsedData.rows) {
        try {
          const firstName = row[0] || '';
          const lastName = row[1] || '';
          const phone = row[2] || '';
          const email = row[3] || '';
          const address = row[4] || '';
          const city = row[5] || '';
          const state = row[6] || '';
          const zipCode = row[7] || '';

          if (firstName && lastName && phone) {
            coldCalls.push({
              firstName,
              lastName,
              phone,
              email: email || undefined,
              address: address || undefined,
              city: city || undefined,
              state: state || undefined,
              zipCode: zipCode || undefined,
              status: 'pending',
              teamId: teamLeader.teamId,
              uploadedBy: currentUser?.id || '',
              callAttempts: 0,
              convertedToLead: false,
            });
            success++;
          } else {
            failed++;
          }
        } catch {
          failed++;
        }
        setUploadProgress(Math.round((success + failed) / parsedData.rows.length * 100));
      }

      if (coldCalls.length > 0) {
        addColdCalls(coldCalls);
      }
    } else {
      // Process leads
      for (const row of parsedData.rows) {
        try {
          const firstName = row[0] || '';
          const lastName = row[1] || '';
          const email = row[2] || '';
          const phone = row[3] || '';
          const propertyType = row[4] as any;
          const budgetMin = row[5] ? Number(row[5]) : undefined;
          const budgetMax = row[6] ? Number(row[6]) : undefined;
          const location = row[7] || '';
          const priority = (row[8] as any) || 'medium';

          if (firstName && lastName && email && phone) {
            addLead({
              source: 'upload',
              firstName,
              lastName,
              email,
              phone,
              propertyType: ['residential', 'commercial', 'land', 'rental'].includes(propertyType) ? propertyType : undefined,
              budgetMin,
              budgetMax,
              location: location || undefined,
              status: 'new',
              priority: ['low', 'medium', 'high', 'urgent'].includes(priority) ? priority : 'medium',
              teamId: teamLeader.teamId,
              assignedBy: selectedTeamLeader,
              createdBy: currentUser?.id || '',
            });
            success++;
          } else {
            failed++;
          }
        } catch {
          failed++;
        }
        setUploadProgress(Math.round((success + failed) / parsedData.rows.length * 100));
      }
    }

    setUploadResult({ success, failed });
    setIsUploading(false);
    setParsedData(null);
  };

  const downloadTemplate = () => {
    let csv = '';
    if (uploadType === 'cold_calls') {
      csv = 'First Name,Last Name,Phone,Email,Address,City,State,Zip Code\n';
      csv += 'John,Doe,+15551234567,john@example.com,123 Main St,New York,NY,10001\n';
      csv += 'Jane,Smith,+15559876543,jane@example.com,456 Oak Ave,Los Angeles,CA,90001\n';
    } else {
      csv = 'First Name,Last Name,Email,Phone,Property Type,Budget Min,Budget Max,Location,Priority\n';
      csv += 'John,Doe,john@example.com,+15551234567,residential,300000,500000,New York,medium\n';
      csv += 'Jane,Smith,jane@example.com,+15559876543,commercial,1000000,2000000,Los Angeles,high\n';
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${uploadType}_template.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Data Upload</h1>
        <p className="text-gray-500 mt-1">Upload cold calls and leads data for your teams</p>
      </div>

      {/* Upload Type Selection */}
      <Tabs value={uploadType} onValueChange={(v) => { setUploadType(v as any); setParsedData(null); setUploadResult(null); }}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="cold_calls" className="gap-2">
            <Phone className="w-4 h-4" />
            Cold Calls
          </TabsTrigger>
          <TabsTrigger value="leads" className="gap-2">
            <Users className="w-4 h-4" />
            Leads
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cold_calls" className="mt-6 space-y-6">
          <UploadSection
            uploadType="cold_calls"
            teamLeaders={teamLeaders}
            selectedTeamLeader={selectedTeamLeader}
            onSelectTeamLeader={setSelectedTeamLeader}
            onFileUpload={handleFileUpload}
            onDownloadTemplate={downloadTemplate}
            parsedData={parsedData}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            uploadResult={uploadResult}
            onProcessUpload={processUpload}
          />
        </TabsContent>

        <TabsContent value="leads" className="mt-6 space-y-6">
          <UploadSection
            uploadType="leads"
            teamLeaders={teamLeaders}
            selectedTeamLeader={selectedTeamLeader}
            onSelectTeamLeader={setSelectedTeamLeader}
            onFileUpload={handleFileUpload}
            onDownloadTemplate={downloadTemplate}
            parsedData={parsedData}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            uploadResult={uploadResult}
            onProcessUpload={processUpload}
          />
        </TabsContent>
      </Tabs>

      {/* Recent Uploads */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Uploads</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {uploadBatches.length > 0 ? (
              uploadBatches.slice().reverse().slice(0, 10).map((batch) => (
                <div key={batch.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      batch.status === 'completed' ? 'bg-green-100' : 
                      batch.status === 'failed' ? 'bg-red-100' : 'bg-blue-100'
                    }`}>
                      {batch.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-green-600" /> :
                       batch.status === 'failed' ? <AlertCircle className="w-5 h-5 text-red-600" /> :
                       <Clock className="w-5 h-5 text-blue-600" />}
                    </div>
                    <div>
                      <p className="font-medium">{batch.filename}</p>
                      <p className="text-sm text-gray-500">
                        {batch.type === 'cold_calls' ? 'Cold Calls' : 'Leads'} • 
                        {' '}{batch.totalRecords} records • 
                        {' '}{new Date(batch.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">{batch.processedRecords} success</p>
                      {batch.failedRecords > 0 && (
                        <p className="text-sm text-red-600">{batch.failedRecords} failed</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <Upload className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No uploads yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface UploadSectionProps {
  uploadType: 'cold_calls' | 'leads';
  teamLeaders: User[];
  selectedTeamLeader: string;
  onSelectTeamLeader: (id: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDownloadTemplate: () => void;
  parsedData: ParsedData | null;
  isUploading: boolean;
  uploadProgress: number;
  uploadResult: { success: number; failed: number } | null;
  onProcessUpload: () => void;
}

function UploadSection({
  uploadType,
  teamLeaders,
  selectedTeamLeader,
  onSelectTeamLeader,
  onFileUpload,
  onDownloadTemplate,
  parsedData,
  isUploading,
  uploadProgress,
  uploadResult,
  onProcessUpload,
}: UploadSectionProps) {
  return (
    <div className="space-y-6">
      {/* Team Leader Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Select Team Leader</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedTeamLeader} onValueChange={onSelectTeamLeader}>
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder="Choose a team leader to assign data to" />
            </SelectTrigger>
            <SelectContent>
              {teamLeaders.map(tl => (
                <SelectItem key={tl.id} value={tl.id}>
                  {tl.name} ({tl.email})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* File Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">2. Upload CSV File</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={onDownloadTemplate} className="gap-2">
                <Download className="w-4 h-4" />
                Download Template
              </Button>
            </div>

            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-[#0070d6] transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={onFileUpload}
                className="hidden"
                id={`file-upload-${uploadType}`}
              />
              <label 
                htmlFor={`file-upload-${uploadType}`}
                className="cursor-pointer flex flex-col items-center"
              >
                <div className="w-16 h-16 bg-[#0070d6]/10 rounded-full flex items-center justify-center mb-4">
                  <FileSpreadsheet className="w-8 h-8 text-[#0070d6]" />
                </div>
                <p className="font-medium text-gray-900">Click to upload CSV file</p>
                <p className="text-sm text-gray-500 mt-1">or drag and drop</p>
              </label>
            </div>

            {parsedData && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-blue-900">
                      File parsed: {parsedData.rows.length} records found
                    </span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {}}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      {parsedData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">3. Preview Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {parsedData.headers.map((header, i) => (
                      <th key={i} className="text-left p-2 font-medium text-gray-500">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsedData.rows.slice(0, 5).map((row, i) => (
                    <tr key={i} className="border-b last:border-0">
                      {row.map((cell, j) => (
                        <td key={j} className="p-2 text-gray-700">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsedData.rows.length > 5 && (
                <p className="text-center text-sm text-gray-500 mt-4">
                  ... and {parsedData.rows.length - 5} more records
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload Progress */}
      {isUploading && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Uploading...</span>
                <span className="text-gray-500">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload Result */}
      {uploadResult && (
        <Card className={uploadResult.failed > 0 ? 'border-yellow-200' : 'border-green-200'}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                uploadResult.failed > 0 ? 'bg-yellow-100' : 'bg-green-100'
              }`}>
                {uploadResult.failed > 0 ? 
                  <AlertCircle className="w-6 h-6 text-yellow-600" /> : 
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                }
              </div>
              <div>
                <p className="font-medium text-lg">
                  {uploadResult.failed > 0 ? 'Upload completed with warnings' : 'Upload successful!'}
                </p>
                <p className="text-gray-500">
                  {uploadResult.success} records imported successfully
                  {uploadResult.failed > 0 && `, ${uploadResult.failed} failed`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Process Button */}
      {parsedData && !isUploading && !uploadResult && (
        <Button 
          onClick={onProcessUpload}
          disabled={!selectedTeamLeader}
          className="w-full bg-[#0070d6] hover:bg-[#004c91] h-12 text-lg"
        >
          <Upload className="w-5 h-5 mr-2" />
          Process {parsedData.rows.length} Records
        </Button>
      )}
    </div>
  );
}
