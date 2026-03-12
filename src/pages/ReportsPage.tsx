import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Plus, 
  Filter, 
  MessageSquare,
  Clock,
  User
} from 'lucide-react';
import type { Report, ReportType, ReportStatus } from '@/types';

const REPORT_TYPES: ReportType[] = ['support', 'lead_issue', 'deal_update', 'general', 'escalation'];
const REPORT_STATUSES: ReportStatus[] = ['open', 'in_progress', 'resolved', 'closed'];

const TYPE_COLORS: Record<ReportType, string> = {
  support: 'bg-blue-100 text-blue-700',
  lead_issue: 'bg-orange-100 text-orange-700',
  deal_update: 'bg-green-100 text-green-700',
  general: 'bg-gray-100 text-gray-700',
  escalation: 'bg-red-100 text-red-700',
};

const STATUS_COLORS: Record<ReportStatus, string> = {
  open: 'bg-red-100 text-red-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-700',
};

const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

function ReportDetailDialog({ 
  report, 
  isOpen, 
  onClose, 
  onUpdate 
}: { 
  report: Report | null; 
  isOpen: boolean; 
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Report>) => void;
}) {
  const { currentUser, hasRole } = useAuth();
  const { addReportComment } = useData();
  const [newComment, setNewComment] = useState('');
  const [localReport, setLocalReport] = useState<Report | null>(report);

  useEffect(() => {
    setLocalReport(report);
  }, [report]);

  if (!localReport) return null;

  const handleAddComment = () => {
    if (!newComment.trim() || !currentUser) return;
    
    addReportComment(localReport.id, {
      content: newComment,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
      createdByRole: currentUser.role,
    });
    setNewComment('');
  };

  const handleStatusChange = (status: ReportStatus) => {
    onUpdate(localReport.id, { status });
    setLocalReport({ ...localReport, status });
  };

  const canUpdateStatus = hasRole(['team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">Report Details</DialogTitle>
            <div className="flex gap-2">
              <Badge className={TYPE_COLORS[localReport.type]}>
                {localReport.type.replace('_', ' ')}
              </Badge>
              <Badge className={STATUS_COLORS[localReport.status]}>
                {localReport.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6">
            {/* Report Info */}
            <div>
              <h3 className="font-semibold text-gray-900 text-lg mb-2">{localReport.title}</h3>
              <p className="text-gray-600">{localReport.description}</p>
              
              <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  Created by {localReport.createdByName}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {new Date(localReport.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <Separator />

            {/* Priority & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-2">Priority</p>
                <Badge className={PRIORITY_COLORS[localReport.priority]}>
                  {localReport.priority}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">Status</p>
                {canUpdateStatus ? (
                  <Select value={localReport.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORT_STATUSES.map(status => (
                        <SelectItem key={status} value={status}>
                          <span className="capitalize">{status.replace('_', ' ')}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={STATUS_COLORS[localReport.status]}>
                    {localReport.status.replace('_', ' ')}
                  </Badge>
                )}
              </div>
            </div>

            <Separator />

            {/* Comments */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Comments & Updates</h3>
              
              {/* Add Comment */}
              <div className="flex gap-2 mb-4">
                <Textarea
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1"
                  rows={2}
                />
                <Button onClick={handleAddComment} className="bg-[#0070d6]">
                  <MessageSquare className="w-4 h-4" />
                </Button>
              </div>

              {/* Comments List */}
              <div className="space-y-3">
                {localReport.comments.length > 0 ? (
                  localReport.comments.map((comment) => (
                    <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm">{comment.content}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <span>{comment.createdByName}</span>
                        <span>•</span>
                        <span className="capitalize">{comment.createdByRole.replace('_', ' ')}</span>
                        <span>•</span>
                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No comments yet</p>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function AddReportDialog({ 
  isOpen, 
  onClose, 
  onAdd 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onAdd: (report: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => void;
}) {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'general' as ReportType,
    priority: 'medium' as const,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    onAdd({
      title: formData.title,
      description: formData.description,
      type: formData.type,
      status: 'open',
      priority: formData.priority,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
      createdByRole: currentUser.role,
      teamId: currentUser.teamId,
      teamLeaderId: currentUser.teamLeaderId,
      salesManagerId: currentUser.salesManagerId,
      directorId: currentUser.directorId,
      franchiseOwnerId: currentUser.franchiseOwnerId,
    });
    onClose();
    setFormData({
      title: '',
      description: '',
      type: 'general',
      priority: 'medium',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Report</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input 
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="Brief title for your report"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Type *</Label>
            <Select value={formData.type} onValueChange={v => setFormData({ ...formData, type: v as ReportType })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="support">Support Request</SelectItem>
                <SelectItem value="lead_issue">Lead Issue</SelectItem>
                <SelectItem value="deal_update">Deal Update</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="escalation">Escalation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Priority *</Label>
            <Select value={formData.priority} onValueChange={v => setFormData({ ...formData, priority: v as any })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Description *</Label>
            <Textarea 
              required
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide detailed information about your request..."
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="bg-[#0070d6]">Submit Report</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ReportsPage() {
  const { getReportsForCurrentUser, updateReport, addReport } = useData();
  const [reports, setReports] = useState<Report[]>([]);
  const [typeFilter, setTypeFilter] = useState<ReportType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    setReports(getReportsForCurrentUser());
  }, [getReportsForCurrentUser]);

  const filteredReports = reports.filter(report => {
    const matchesType = typeFilter === 'all' || report.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesType && matchesStatus;
  });

  const handleUpdateReport = (id: string, updates: Partial<Report>) => {
    updateReport(id, updates);
    setReports(getReportsForCurrentUser());
  };

  const handleAddReport = (reportData: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => {
    addReport(reportData);
    setReports(getReportsForCurrentUser());
  };

  const openReportDetail = (report: Report) => {
    setSelectedReport(report);
    setIsDetailOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Requests</h1>
          <p className="text-gray-500 mt-1">Submit and track support requests and issues</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-[#0070d6] gap-2">
          <Plus className="w-4 h-4" />
          New Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold">{reports.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Open</p>
            <p className="text-2xl font-bold text-red-600">{reports.filter(r => r.status === 'open').length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">In Progress</p>
            <p className="text-2xl font-bold text-yellow-600">{reports.filter(r => r.status === 'in_progress').length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Resolved</p>
            <p className="text-2xl font-bold text-green-600">{reports.filter(r => r.status === 'resolved').length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as ReportType | 'all')}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {REPORT_TYPES.map(type => (
                  <SelectItem key={type} value={type}>
                    <span className="capitalize">{type.replace('_', ' ')}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ReportStatus | 'all')}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {REPORT_STATUSES.map(status => (
                  <SelectItem key={status} value={status}>
                    <span className="capitalize">{status.replace('_', ' ')}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Reports ({filteredReports.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (
                <div 
                  key={report.id} 
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => openReportDetail(report)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <FileText className="w-5 h-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{report.title}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span>By {report.createdByName}</span>
                        <span>•</span>
                        <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={TYPE_COLORS[report.type]}>
                      {report.type.replace('_', ' ')}
                    </Badge>
                    <Badge className={PRIORITY_COLORS[report.priority]}>
                      {report.priority}
                    </Badge>
                    <Badge className={STATUS_COLORS[report.status]}>
                      {report.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">No reports found</p>
                <p className="text-sm">Create a new report to get started</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <ReportDetailDialog
        report={selectedReport}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdate={handleUpdateReport}
      />

      <AddReportDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddReport}
      />
    </div>
  );
}
